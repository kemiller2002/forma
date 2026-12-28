module Forma.Presentation.Program

open System
open System.Diagnostics
open System.IO
open System.Text.Json
open System.Text.Json.Nodes
open Forma.Presentation.Html
open Forma.Presentation.Diagnostics
open Forma.Presentation.Registry
open Forma.Presentation.Policy
open Forma.Presentation.Validate
open Forma.Presentation.Expand
open Forma.Presentation.Assets

open Forma.Presentation.Cli
open Forma.Presentation.Guide

let private pagesIn (root: string) : string list =
    Directory.GetFiles(root, "*", SearchOption.AllDirectories)
    |> Array.filter (fun path -> pageExtensions.Contains((Path.GetExtension(path: string) |> string).ToLowerInvariant()))
    |> Array.sort
    |> List.ofArray

let private checkFile (ctx: Context) (path: string) : Diagnostic list =
    let folder = Path.GetDirectoryName(Path.GetFullPath path) |> Option.ofObj
    let root = ctx.AssetRoot |> Option.orElse folder |> Option.map (Path.GetFullPath >> Path.TrimEndingDirectorySeparator)
    // A page outside the asset root says nothing about where its site will sit, so its addresses are read as written.
    let below = Option.map2 (fun (root: string) (folder: string) -> Path.GetRelativePath(root, folder) |> slashed) root folder
    let ctx = { ctx with AssetRoot = root; PageFolder = below |> Option.filter (fun path -> path <> ".." && not (path.StartsWith "../") && not (Path.IsPathRooted path)) }
    validate ctx (parse path (Files.readText path))

/// A deploy directory: every HTML file is checked and every stylesheet must be named by the policy.
let private checkDirectory (ctx: Context) (root: string) : Diagnostic list =
    let files pattern = Directory.GetFiles(root, pattern, SearchOption.AllDirectories) |> Array.sort |> List.ofArray
    let relative (path: string) = Path.GetRelativePath(root, path) |> slashed
    let allowed = ctx.Policy.Stylesheets |> List.map (fun s -> s.Href.TrimStart('.', '/')) |> Set.ofList
    let stray =
        files "*.css"
        |> List.filter (fun path -> not (allowed.Contains(relative path)))
        |> List.map (fun path ->
            finding "FORMA-P044" Error (origin path) "" "presentation-policy/1#stylesheets" (sprintf "Stylesheet file '%s' is in the deploy directory but not named by the policy." (relative path))
                "Remove it. Application CSS needs a reviewed policy entry.")
    stray @ (pagesIn root |> List.collect (checkFile { ctx with AssetRoot = Some root }))

let private runCheck (args: Args) : int =
    match trust args with
    | None -> eprintfn "%s" usage; 2
    | Some(ctx, pins) ->
        let missing (path: string) =
            [ finding "FORMA-P045" Error (origin path) "" "presentation-policy/1#inputs" (sprintf "Input '%s' does not exist." path) "Write the file first, or correct the path." ]
        let check (path: string) =
            if Directory.Exists path then checkDirectory ctx path
            elif File.Exists path then checkFile ctx path
            else missing path
        let findings = args.Positional |> List.collect check
        // The compatibility checker judges finished HTML and knows nothing of where it came from.
        let notStrict =
            if one args "--profile" = Some "strict" then
                [ finding "FORMA-S007" Error (origin (args.Positional |> List.tryHead |> Option.defaultValue "")) "" Strict.profile "check validates authored HTML. It cannot establish the strict profile, whatever it finds."
                      "Compile the page from strict source with `compile`, then `verify --profile strict` the build manifest." ]
            else []
        let all = pins @ notStrict @ findings
        match one args "--known" with
        | None -> emit args all
        | Some list ->
            let remaining, known = Known.apply list args.Positional all
            let code = emit args remaining
            eprintfn "%d known finding(s), listed with a reason in %s." known list
            code

let private runPin (args: Args) : int =
    match args.Positional, one args "--registry" with
    | [ policy ], Some registry ->
        let changes = Pin.write (Registry.load registry) (one args "--asset-root") policy
        changes |> List.iter (fun (name, before, after) -> printfn "%s: %s -> %s" name (if before = "" then "none" else before) after)
        printfn "%s: %d digest(s) changed." policy changes.Length
        0
    | _ -> eprintfn "pin takes one policy and --registry."; 2

let private assetElements (policy: Policy) (nodes: Node list) : Node list =
    let synthetic tag attrs = Element { Tag = tag; Attrs = attrs; Children = []; Origin = origin policy.Path }
    let rec map (nodes: Node list) =
        nodes
        |> List.collect (function
            | Element e when e.Tag = "policy-stylesheets" -> policy.Stylesheets |> List.map (fun s -> synthetic "link" [ "rel", Some "stylesheet"; "href", Some s.Href ])
            | Element e when e.Tag = "policy-scripts" -> policy.Scripts |> List.map (fun s -> synthetic "script" [ "type", Some "module"; "src", Some s.Href ])
            | Element e -> [ Element { e with Children = map e.Children } ]
            | other -> [ other ])
    map nodes

/// How many elements one invocation of each composition can become, capped just above the limit. Worked out
/// in rounds over the whole library, never by following one composition into the next.
let private sizesOf (library: Library) : Map<string, int64> =
    let rec tags (nodes: Node list) : string list = nodes |> List.collect (function Element e -> e.Tag :: tags e.Children | _ -> [])
    let uses = library |> Map.map (fun _ c -> tags c.Body)
    let limit = 100000L
    let grown (sizes: Map<string, int64>) = uses |> Map.map (fun _ used -> used |> List.fold (fun sum tag -> min (limit + 1L) (sum + 1L + (Map.tryFind tag sizes |> Option.defaultValue 0L))) 0L)
    List.fold (fun sizes _ -> grown sizes) (uses |> Map.map (fun _ _ -> 0L)) [ 1..17 ]
let private sizeCache = Runtime.CompilerServices.ConditionalWeakTable<Library, Map<string, int64>>()
let private expandedSizes (library: Library) : Map<string, int64> = sizeCache.GetValue(library, fun l -> sizesOf l)

let private loadLibraries (paths: string list) : Library * Diagnostic list =
    // A library is bounded as a source is: nested 100,000 deep it never answered, and twenty-two compositions
    // each using the next twice asked for four gigabytes (eighth round).
    let bounded (path: string) = let text = Files.readText path in if nesting text > 512 then failwithf "Library '%s' nests elements more than 512 deep." path else text
    let loaded = paths |> List.map (fun path -> loadLibrary path (bounded path))
    let compositions = loaded |> List.collect fst
    if expandedSizes (compositions |> List.map (fun c -> c.Name, c) |> Map.ofList) |> Map.exists (fun _ size -> size > 100000L) then failwith "A composition library expands one invocation to more than 100,000 elements."
    let duplicates =
        compositions
        |> List.groupBy (fun c -> c.Name)
        |> List.filter (fun (_, group) -> group.Length > 1)
        |> List.map (fun (name, group) -> finding "FORMA-C009" Error group.[1].Origin ("composition " + name) "forma-source/1" (sprintf "Composition '%s' is defined more than once." name) "Give each composition one definition.")
    compositions |> List.map (fun c -> c.Name, c) |> Map.ofList, (loaded |> List.collect snd) @ duplicates

let private isStrict (ctx: Context) = ctx.Policy.Profile = Strict.profile
let private claimOf (ctx: Context) = if isStrict ctx then Strict.profile else compatibility

/// The libraries a build may use. Under the strict profile they are the ones the policy pins, by digest;
/// a library named on the command line that the policy does not pin is refused (FCR-R128).
let private governedLibraries (ctx: Context) (args: Args) (fallback: string list) : string list * Diagnostic list =
    let refuse path message fix = finding "FORMA-S006" Error (origin path) "" Strict.profile message fix
    let requested = many args "--lib"
    match ctx.Policy.Profile with
    | "" ->
        (if requested.IsEmpty then fallback else requested),
        (if one args "--profile" = Some "strict" then [ refuse ctx.Policy.Path "The strict profile was required, but the policy does not claim it." (sprintf "A strict consumer's policy sets \"profile\": \"%s\" and pins its libraries. A build cannot be switched to the permissive profile silently." Strict.profile) ] else [])
    | p when p = Strict.profile ->
        let pinned = ctx.Policy.Libraries
        let full (path: string) = Path.GetFullPath path
        let unpinned =
            requested
            |> List.filter (fun r -> pinned |> List.exists (fun l -> full l.Href = full r) |> not)
            |> List.map (fun r -> refuse r "This composition library is not pinned by the policy." "Under the strict profile a page cannot bring its own library. A new library needs a reviewed policy entry.")
        let broken =
            pinned
            |> List.collect (fun l ->
                if not (File.Exists l.Href) then [ refuse l.Href "A composition library pinned by the policy is missing." "Restore the library." ]
                elif sha256File l.Href <> l.Sha256 then [ refuse l.Href "A composition library does not match the digest the policy pins." "A library changes only through a reviewed policy change." ]
                else [])
        let none = if pinned.IsEmpty then [ refuse ctx.Policy.Path "The strict profile is claimed but the policy pins no composition library." "Pin the approved libraries under \"libraries\"." ] else []
        (pinned |> List.filter (fun l -> File.Exists l.Href) |> List.map (fun l -> l.Href)), unpinned @ broken @ none
    | other -> [], [ refuse ctx.Policy.Path (sprintf "The policy claims an unknown profile '%s'." other) (sprintf "Use \"%s\" or leave the profile out." Strict.profile) ]

/// Compiles one source to HTML text and findings. Findings on expanded nodes name the composition they came through.
let private compileSource (ctx: Context) (library: Library) (path: string) : string * Diagnostic list =
    let written = Files.readText path
    // Looked at before anything walks the tree: ten thousand elements one inside the other overflowed the
    // stack, and two hundred thousand never finished (seventh round).
    if nesting written > 512 then "", [ finding "FORMA-P045" Error (origin path) "" "forma.build-manifest/1" "The source nests elements more than 512 deep." "Flatten the content." ] else
    if written.Length > 4194304 then "", [ finding "FORMA-P045" Error (origin path) "" "forma.build-manifest/1" "The source is larger than 4 MB." "A page source is one page; split it." ] else
    let source = parse path written
    // What the page would become is counted before it is built: a 175-byte source and a 3 KB library asked
    // for two gigabytes (ninth round).
    let sizes = expandedSizes library
    let rec count (nodes: Node list) : int64 = nodes |> List.fold (fun sum node -> match node with | Element e -> sum + 1L + (Map.tryFind e.Tag sizes |> Option.defaultValue 0L) + count e.Children | _ -> sum) 0L
    if count source > 200000L then "", [ finding "FORMA-P045" Error (origin path) "" "forma.build-manifest/1" "The page would expand to more than 200,000 elements." "Split the page." ] else
    let nodes, expansion = expand library [] false source
    let malformed =
        if isStrict ctx then recovered path written |> List.map (fun (message, origin) -> finding "FORMA-S001" Error origin "" Strict.profile message "Write each element with its own start and end tag, in order.")
        else []
    // Strict: the source is judged against the slot grammars before expansion, and the expanded page must
    // carry one layout claim that a library produced. The expanded page is validated either way.
    let expansion = if isStrict ctx then Strict.sourceFindings path library source @ Strict.claimFindings path nodes @ Shape.findings Strict.profile nodes @ ((Strict.addressFindings path nodes @ Strict.addressFindings path source) |> List.distinctBy (fun d -> d.Id, d.Message, d.Line, d.Column)) @ malformed @ expansion else expansion
    let nodes = assetElements ctx.Policy nodes |> List.filter (function Text t when t.Trim() = "" -> false | _ -> true)
    let located (d: Diagnostic) = d
    let isDocument = nodes |> List.exists (function Element e -> e.Tag = "html" | _ -> false)
    let html = (if isDocument then "<!doctype html>\n" else "") + (write nodes).Trim() + "\n"
    // The page as written must read back as the tree that was judged. Every rule looked at the tree; a
    // browser gets the bytes. In the third adversarial round the two differed three ways (a bare '<' in text,
    // a dropped comment, an unclosed declaration), and each difference was live markup no rule had seen.
    let reread =
        if canonical (parse path html) = canonical nodes then []
        else
            [ finding "FORMA-P048" Error (origin path) "" "forma.build-manifest/1" "The page as written does not read back as the tree that was judged, so it is not written." "This is a defect in the compiler or a construct it cannot write faithfully. Simplify the source near any '<', comment or declaration, and report it." ]
    html, expansion @ (validate ctx nodes |> List.map located) @ reread

let private manifestJson (ctx: Context) (libraries: string list) (root: string) (assets: (string * string) list) (compiled: (string * string * string) list) : JsonNode =
    let entry (path: string) (digest: string) =
        let o = JsonObject()
        o.["path"] <- JsonValue.Create(slashed path)
        o.["sha256"] <- JsonValue.Create digest
        o :> JsonNode
    let entries (nodes: JsonNode list) = Json.array nodes
    let o = JsonObject()
    o.["schema"] <- JsonValue.Create "forma.build-manifest/1"
    o.["profile"] <- JsonValue.Create ctx.Policy.Profile
    o.["compiler"] <- JsonValue.Create version
    o.["forma"] <- JsonValue.Create ctx.Registry.Forma
    o.["registrySha256"] <- JsonValue.Create ctx.Registry.Digest
    o.["policySha256"] <- JsonValue.Create ctx.Policy.Digest
    o.["libraries"] <- entries (libraries |> List.map (fun l -> entry (Path.GetRelativePath(root, l)) (sha256File l)))
    o.["sources"] <- entries (compiled |> List.map (fun (source, _, _) -> entry (Path.GetRelativePath(root, source)) (sha256File source)))
    o.["outputs"] <- entries (compiled |> List.map (fun (_, output, html) -> entry output (sha256 html)))
    o.["assets"] <- entries (assets |> List.map (fun (name, file) -> entry name (carriedDigest file)))
    o

/// `probe`: compiles each source on its own and prints, for those with no error, the page and the canonical
/// form of the tree that was judged. It writes nothing to disk. The differential corpus is made with it.
let private runProbe (args: Args) : int =
    match trust args with
    | Some(ctx, _) ->
        let libraries, _ = governedLibraries ctx args []
        let library, _ = loadLibraries libraries
        let passed =
            args.Positional
            |> List.choose (fun source ->
                let html, findings = compileSource ctx library source
                if hasErrors findings then None
                else
                    let o = JsonObject()
                    o.["source"] <- JsonValue.Create(Path.GetFileName(source: string) |> string)
                    o.["html"] <- JsonValue.Create html
                    o.["tree"] <- JsonValue.Create(canonical (parse source html))
                    Some(o :> JsonNode))
        printfn "%s" (writeJson (Json.array passed))
        0
    | None -> eprintfn "%s" usage; 2

let private outputName (source: string) = (Path.GetFileNameWithoutExtension(source: string) |> string) + ".html"

let private runCompile (args: Args) : int =
    match trust args, one args "--out" with
    | _ when args.Positional.IsEmpty -> eprintfn "compile needs at least one source."; 2
    | _, Some outDir when outDir.Trim() = "" || File.Exists outDir || Path.GetFullPath outDir = Directory.GetCurrentDirectory() -> eprintfn "--out must name a directory of the build's own, not a file or the working directory."; 2
    | Some(ctx, _), Some outDir when isStrict ctx && (Output.refusal outDir).IsSome ->
        eprintfn "--out %s; a strict build will not replace it." (Output.refusal outDir |> Option.defaultValue "")
        2
    | Some _, Some outDir when (let under = Path.GetFullPath(outDir).TrimEnd('/') + "/" in args.Positional @ many args "--lib" @ (one args "--policy" |> Option.toList) @ (one args "--registry" |> Option.toList) |> List.exists (fun input -> (Path.GetFullPath input).StartsWith under)) ->
        eprintfn "--out names a directory that holds an input of this build; the output would replace it."
        2
    | Some(ctx, pins), Some outDir ->
        let clock = Stopwatch.StartNew()
        let libraries, governance = governedLibraries ctx args []
        let library, libraryFindings = loadLibraries libraries
        let libraryFindings = governance @ libraryFindings @ (if isStrict ctx then Strict.libraryFindings library else [])
        let emit = emitAs (claimOf ctx)
        let compiled = args.Positional |> List.map (fun source -> source, compileSource ctx library source)
        // Two sources that would write the same page: one would silently replace the other.
        let collisions =
            args.Positional
            |> List.groupBy outputName
            |> List.filter (fun (_, sources) -> sources.Length > 1)
            |> List.map (fun (name, sources) -> finding "FORMA-P046" Error (origin sources.[1]) "" "forma.build-manifest/1" (sprintf "%s would all be written to '%s'." (String.concat ", " sources) name) "Give each source a distinct file name.")
        let carried = compiled |> List.map (fun (source, (html, _)) -> pageAssets ctx.Policy.ApprovedImages source html)
        let assets = carried |> List.collect fst |> List.distinct
        let written = assets |> List.distinctBy fst
        // One name, two different files: one page would show the other's image.
        let clashes =
            assets
            |> List.groupBy fst
            |> List.filter (fun (_, files) -> files |> List.map (snd >> carriedDigest) |> List.distinct |> List.length > 1)
            |> List.map (fun (name, files) -> finding "FORMA-P046" Error (origin (snd files.[1])) "" "forma.build-manifest/1" (sprintf "%s would all be written to '%s'." (files |> List.map snd |> String.concat ", ") name) "Give each image a distinct name.")
        let findings = pins @ libraryFindings @ collisions @ clashes @ (compiled |> List.collect (snd >> snd)) @ (carried |> List.collect snd)
        if hasErrors findings then
            // Fail closed: nothing is written, and a previous output directory is left untouched.
            emit args findings |> ignore
            eprintfn "No output written."
            3
        else
            // A directory of this build's own, so that nothing of anyone else's is ever deleted, and removed
            // again if the build cannot finish.
            let staging = Path.GetFullPath(outDir).TrimEnd('/', '\\') + ".staging-" + Guid.NewGuid().ToString "N"
            // A signal is answered at one of two points, never between: before anything is written, or after
            // everything is staged and before the output is touched. Answered on its own thread while the build
            // went on, it left the previous output half removed, or no output at all (ninth round).
            let stopped = ref false
            let heard (signal: Runtime.InteropServices.PosixSignal) =
                Runtime.InteropServices.PosixSignalRegistration.Create(signal, fun context -> context.Cancel <- true; stopped.Value <- true)
            use _term = heard Runtime.InteropServices.PosixSignal.SIGTERM
            use _int = heard Runtime.InteropServices.PosixSignal.SIGINT
            use _hup = heard Runtime.InteropServices.PosixSignal.SIGHUP
            use _quit = heard Runtime.InteropServices.PosixSignal.SIGQUIT
            Directory.CreateDirectory staging |> ignore
            try
             let outputs = compiled |> List.map (fun (source, (html, _)) -> source, outputName source, html)
             outputs |> List.iter (fun (_, name, html) -> File.WriteAllText(Path.Combine(staging, name), html))
             written |> List.iter (fun (name, file) ->
                let target = Path.Combine(staging, name)
                Directory.CreateDirectory(Path.GetDirectoryName target |> Option.ofObj |> Option.defaultValue staging) |> ignore
                File.WriteAllBytes(target, carriedBytes file))
             File.WriteAllText(Path.Combine(staging, "forma.build.json"), writeJson (manifestJson ctx libraries (Directory.GetCurrentDirectory()) written outputs) + "\n")
             if stopped.Value then
                eprintfn "Interrupted. No output written."
                130
             else
             if isStrict ctx then Output.replace staging outDir else (if Directory.Exists outDir then Output.merge staging outDir else Directory.Move(staging, outDir))
             let code = emit args findings
             eprintfn "Compiled %d source(s) to %s in %d ms." outputs.Length outDir clock.ElapsedMilliseconds
             code
            finally
                if Directory.Exists staging then Directory.Delete(staging, true)
    | _ -> eprintfn "%s" usage; 2

let private runVerify (args: Args) : int =
    match trust args, one args "--manifest" with
    | _ when not args.Positional.IsEmpty -> eprintfn "verify takes no source; it reads them from the manifest."; 2
    | Some(ctx, pins), Some manifestPath ->
        let manifest = Json.parse (Files.readText manifestPath)
        let outDir = Path.GetDirectoryName(Path.GetFullPath manifestPath) |> Option.ofObj |> Option.defaultValue "."
        let str = Json.str
        let entries (name: string) = Json.items manifest.[name] |> List.map (fun e -> str e.["path"], str e.["sha256"])
        let tamper file message fix = finding "FORMA-P042" Error (origin file) "" "forma.build-manifest/1" message fix
        // The manifest names the libraries the build used. Verification rebuilds with those unless
        // the caller supplies them, and refuses a library that changed after the build either way.
        let recordedLibraries = entries "libraries"
        let libraryPaths, governance = governedLibraries ctx args (recordedLibraries |> List.map fst)
        let emit = emitAs (claimOf ctx)
        // A manifest written under one profile cannot be presented under another.
        let profileMatch =
            if str manifest.["profile"] <> ctx.Policy.Profile then
                [ finding "FORMA-S007" Error (origin manifestPath) "" Strict.profile (sprintf "The build was made under profile '%s' but the policy claims '%s'." (str manifest.["profile"]) ctx.Policy.Profile) "Rebuild under the policy's profile. A compatibility build is not strict evidence." ]
            else []
        let libraryTamper =
            recordedLibraries
            |> List.collect (fun (path, digest) ->
                if not (File.Exists path) then [ tamper path "A composition library named by the manifest is missing." "Restore the library." ]
                elif sha256File path <> digest then [ tamper path "A composition library changed after the build." "Rebuild in the protected pipeline." ]
                else [])
        let library, libraryFindings = loadLibraries libraryPaths
        let libraryFindings = governance @ profileMatch @ libraryFindings @ (if isStrict ctx then Strict.libraryFindings library else [])
        let pinsMatch =
            [ (if str manifest.["registrySha256"] <> ctx.Registry.Digest then [ tamper manifestPath "The build used a different registry than the one supplied." "Rebuild from the pinned registry." ] else [])
              (if str manifest.["policySha256"] <> ctx.Policy.Digest then [ tamper manifestPath "The build used a different policy than the one supplied." "Rebuild from the pinned policy." ] else []) ]
            |> List.concat
        // What belongs in the output is worked out again from the sources, never taken from the manifest's
        // own lists. The manifest sits in the directory it describes and is not signed: read as the
        // authority on what is "known", it let anyone who could write there add a page under "outputs" or a
        // file under "assets" and have both vouched for (adversarial trial, fourth round).
        let built =
            entries "sources"
            |> List.map (fun (source, digest) ->
                if not (File.Exists source) then None, [ tamper source "A source named by the manifest is missing." "Restore the source." ]
                elif sha256File source <> digest then None, [ tamper source "The source changed after the build." "Rebuild in the protected pipeline." ]
                else
                    let html, findings = compileSource ctx library source
                    let carried, missing = pageAssets ctx.Policy.ApprovedImages source html
                    let output = Path.Combine(outDir, outputName source)
                    let recorded = entries "outputs" |> List.tryFind (fun (path, _) -> path = outputName source) |> Option.map snd
                    Some(outputName source, carried, source, html),
                    findings @ missing
                    @ (if not (File.Exists output) then [ tamper output "A generated page is missing." "Rebuild." ]
                       // The file's bytes, not its text: read as text, the same page in UTF-16 or behind a byte-order
                       // mark compared equal, and one in UTF-32 that no browser shows as the page (seventh round).
                       elif sha256File output <> sha256 html || recorded <> Some(sha256 html) then
                           [ tamper output "The generated page differs from a clean rebuild of its source." "Generated HTML is never edited by hand; change the source and rebuild." ]
                       else []))
        let derived = built |> List.map (fun (page, findings) -> page |> Option.map (fun (name, carried, _, _) -> name, carried), findings)
        let pages = built |> List.choose fst |> List.map (fun (name, _, source, html) -> source, name, html)
        let rebuilt = derived |> List.collect snd
        let expected = derived |> List.choose (fst >> Option.map fst) |> Set.ofList
        let carried = derived |> List.choose fst |> List.collect snd |> List.distinct
        let listed (name: string) = match manifest.[name] with | null -> [] | _ -> entries name
        // The manifest may name only what the rebuild accounts for.
        let invented =
            (listed "outputs" |> List.filter (fun (path, _) -> not (expected.Contains path)) |> List.map (fun (path, _) -> tamper (Path.Combine(outDir, path)) "The manifest lists a page that no source it names produces." "Pages reach deployment only through the compiler."))
            @ (listed "assets" |> List.filter (fun (path, _) -> carried |> List.exists (fst >> (=) path) |> not) |> List.map (fun (path, _) -> tamper (Path.Combine(outDir, path)) "The manifest lists a file that no page of the build shows." "Only images the pages show are carried."))
        // An image the build carried is part of the page: it must still be the file beside the source.
        let assets =
            carried
            |> List.collect (fun (name, original) ->
                let file = Path.Combine(outDir, name)
                let recorded = listed "assets" |> List.tryFind (fst >> (=) name) |> Option.map snd
                if not (File.Exists file) then [ tamper file "An image the build carried is missing." "Rebuild." ]
                elif sha256File file <> carriedDigest original || recorded <> Some(carriedDigest original) then [ tamper file "An image changed after the build." "Change the image beside the page source and rebuild." ]
                else [])
        // Strict: every file in the output is one the build wrote or carried, or one the policy pins. A file
        // nobody vouches for can be shown or fetched from a deployed directory (adversarial trial, third round).
        let unaccounted =
            if not (isStrict ctx) then []
            else
                let relative (path: string) = Path.GetRelativePath(outDir, path) |> slashed
                let known =
                    Set.unionMany [ expected
                                    carried |> List.map fst |> Set.ofList
                                    ctx.Policy.Stylesheets @ ctx.Policy.Scripts |> List.map (fun a -> a.Href) |> Set.ofList
                                    set [ relative (Path.GetFullPath manifestPath) ] ]
                let all = Files.entries outDir
                // A pinned file in the output is the pinned file: named as known and never read, it could
                // differ from its pin in every byte (ninth round).
                let repinned =
                    ctx.Policy.Stylesheets @ ctx.Policy.Scripts
                    |> List.filter (fun a -> let file = Path.Combine(outDir, a.Href) in File.Exists file && sha256File file <> a.Sha256)
                    |> List.map (fun a -> tamper (Path.Combine(outDir, a.Href)) "A file the policy pins does not match its pin." "Install the pinned file.")
                let holds (directory: string) = known |> Set.exists (fun name -> name.StartsWith(relative directory + "/"))
                // A directory is there only to hold something of the build; an entry that cannot be opened
                // under its listed name hides whatever lies below it.
                repinned @
                (all |> List.filter (fun path -> (Directory.Exists path && not (Files.isLink path) && not (holds path)) || (not (Directory.Exists path) && not (Files.isLink path) && not (Files.plain path)))
                 |> List.map (fun path -> finding "FORMA-P043" Error (origin path) "" "forma.build-manifest/1" "This entry is a directory that holds nothing of the build, or cannot be read under its name." "Remove it."))
                @ (all |> List.filter Files.plain
                |> List.filter (fun path -> not (known.Contains(relative path)) && not (pageExtensions.Contains((Path.GetExtension(path: string) |> string).ToLowerInvariant())))
                |> List.map (fun path -> finding "FORMA-P043" Error (origin path) "" "forma.build-manifest/1" "This file was not written or carried by the build, and the policy does not pin it." "Remove it, or have a page show it so the build carries it."))
        // A manifest that names no page proves nothing about the directory it sits in.
        // A link in the output is whatever its target holds tomorrow; verified today, it vouches for nothing.
        let links =
            outDir :: Files.entries outDir |> List.filter Files.isLink
            |> List.map (fun path -> finding "FORMA-P043" Error (origin path) "" "forma.build-manifest/1" "This entry is a link, so what the directory serves can change without the directory changing." "Put the file itself in the output.")
        // The manifest is the one this build writes, byte for byte: extra keys, a second entry for a name,
        // another schema or library list all passed while only the entries looked for were read (seventh round).
        let exact =
            let wanted = writeJson (manifestJson ctx libraryPaths (Directory.GetCurrentDirectory()) (carried |> List.distinctBy fst) pages) + "\n"
            let sources = entries "sources" |> List.map fst
            // Named as the build names it, and listing each source once: under another name the directory
            // held no manifest a deployment would look for, and a source listed 8,000 times passed.
            if Path.GetFileName manifestPath <> "forma.build.json" || (sources |> List.map outputName |> List.distinct).Length <> sources.Length then [ tamper manifestPath "The manifest is not named forma.build.json, or lists two sources for one page." "Verify the manifest the build wrote, unaltered." ]
            // Warnings do not excuse the check: with a library that drew one, any manifest passed.
            elif hasErrors rebuilt || not libraryTamper.IsEmpty || pages.Length <> (entries "sources").Length then []
            elif Files.readBytes manifestPath <> Text.Encoding.UTF8.GetBytes wanted then [ tamper manifestPath "The manifest is not the one this build writes." "Verify the manifest the build wrote, unaltered." ]
            else []
        let empty =
            if (entries "sources").IsEmpty || (entries "outputs").IsEmpty then [ tamper manifestPath "The manifest names no source or no output, so nothing was verified." "Verify the manifest the build wrote." ] else []
        let foreign =
            pagesIn outDir
            |> List.filter (fun path -> not (expected.Contains(Path.GetRelativePath(outDir, path) |> slashed)))
            |> List.map (fun path -> finding "FORMA-P043" Error (origin path) "" "forma.build-manifest/1" "This page was not produced by the build." "Pages reach deployment only through the compiler. Remove it or add its source.")
        emit args (pins @ libraryTamper @ libraryFindings @ pinsMatch @ empty @ rebuilt @ invented @ assets @ foreign @ unaccounted @ links @ exact)
    | _ -> eprintfn "%s" usage; 2

[<EntryPoint>]
let main argv =
    match List.ofArray argv with
    | command :: rest ->
        let args = parseArgs rest { Positional = []; Options = Map.empty }
        match misuse command args with
        | Some problem -> eprintfn "%s" problem; 2
        | None ->
        // --audit reports without failing, for the compatibility check alone. On compile or verify it would
        // turn every refused build into a success for a pipeline that reads the exit code.
        if command <> "check" && has args "--audit" then
            eprintfn "--audit applies to check only; %s does not accept it." command
            2
        else
        // A file that cannot be read as what it should be (a manifest that is not a manifest, a missing
        // registry) ends in one line and exit 2, not in a stack trace.
        try
          match command with
          | "registry" -> runRegistry args
          | "check" -> runCheck args
          | "compile" -> runCompile args
          | "verify" -> runVerify args
          | "pin" -> runPin args
          | "probe" -> runProbe args
          | "describe" -> runDescribe args
          | "find" -> runFind args
          | _ -> eprintfn "%s" usage; 2
        with error ->
            eprintfn "forma-presentation %s could not run: %s" command error.Message
            2
    | [] -> eprintfn "%s" usage; 2
