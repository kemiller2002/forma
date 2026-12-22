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

let private version = "0.1.0"

let private usage =
    """forma-presentation 0.1.0: validate canonical Forma HTML, or compile restricted .forma source to it

  registry  --hooks FILE --patterns DIR... [--layouts DIR...] --out FILE         build the presentation registry
  check     PATH... --registry FILE --policy FILE           validate HTML files or deploy directories
  compile   SOURCE... --lib FILE... --registry FILE --policy FILE --out DIR
  verify    --manifest FILE [--lib FILE...] --registry FILE --policy FILE
  probe     SOURCE... --registry FILE --policy FILE       print each source that compiles, with its page and tree
  describe  CLASS --registry FILE                           one component's classes, attributes and patterns
  find      TERM... --registry FILE [--guide FILE]          components whose name (or, with --guide, catalog text) holds every TERM

  --profile strict         require the strict component-first profile (forma-strict-source/1): the policy must
                           claim it and pin its libraries; check, which validates authored HTML, cannot satisfy it
  --json                   machine-readable output (forma.diagnostics/1)
  --audit                  report findings but exit 0 (check only)
  --registry-sha256 HEX    pin supplied by the protected build
  --policy-sha256 HEX      pin supplied by the protected build
  --asset-root DIR         resolve policy assets here and verify their digests

Exit codes: 0 clean, 2 invalid arguments, 3 findings."""

type private Args = { Positional: string list; Options: Map<string, string list> }

let private flags = set [ "--json"; "--audit" ]

let rec private parseArgs (args: string list) (acc: Args) : Args =
    match args with
    | [] -> { acc with Positional = List.rev acc.Positional }
    | flag :: rest when flags.Contains flag -> parseArgs rest { acc with Options = acc.Options.Add(flag, []) }
    | name :: value :: rest when name.StartsWith "--" ->
        let existing = Map.tryFind name acc.Options |> Option.defaultValue []
        parseArgs rest { acc with Options = acc.Options.Add(name, existing @ [ value ]) }
    | value :: rest -> parseArgs rest { acc with Positional = value :: acc.Positional }

let private one (args: Args) name = Map.tryFind name args.Options |> Option.bind List.tryHead
let private many (args: Args) name = Map.tryFind name args.Options |> Option.defaultValue []
let private has (args: Args) name = args.Options.ContainsKey name

let private jsonOptions = JsonSerializerOptions(WriteIndented = true)
let private writeJson (node: JsonNode) = node.ToJsonString jsonOptions

/// `claim` says what a clean result establishes, so that a pass of the compatibility checker is never read
/// as strict qualification (FCR-R125).
let private emitAs (claim: string) (args: Args) (diagnostics: Diagnostic list) : int =
    if has args "--json" then
        let json = report ("forma-presentation " + version) diagnostics
        json.["profile"] <- JsonValue.Create claim
        printfn "%s" (writeJson json)
    else
        eprintfn "Profile: %s" claim
        diagnostics |> List.iter (text >> eprintfn "%s")
        let count severity = diagnostics |> List.filter (fun d -> d.Severity = severity) |> List.length
        eprintfn "%d error(s), %d warning(s)" (count Error) (count Warning)
    if hasErrors diagnostics && not (has args "--audit") then 3 else 0

let private compatibility = "compatibility (authored HTML validated; not strict qualification)"
let private emit (args: Args) (diagnostics: Diagnostic list) : int = emitAs compatibility args diagnostics

let private origin file = { File = file; Line = 1; Column = 1; Via = [] }

/// Loads the registry and policy and checks the pins a protected build supplies.
let private trust (args: Args) : (Context * Diagnostic list) option =
    match one args "--registry", one args "--policy" with
    | Some registryPath, Some policyPath ->
        let registry = Registry.load registryPath
        let policy = Policy.load policyPath
        let pin name actual subject path =
            match one args name with
            | Some expected when expected <> actual ->
                [ finding "FORMA-P040" Error (origin path) "" "presentation-policy/1#pins" (sprintf "%s digest %s does not match the pin %s supplied by the build." subject actual expected)
                      "The registry and policy are changed only through a reviewed release; restore the pinned file." ]
            | _ -> []
        let declared =
            if policy.RegistrySha256 <> "" && policy.RegistrySha256 <> registry.Digest then
                [ finding "FORMA-P040" Error (origin policyPath) "" "presentation-policy/1#pins" (sprintf "The policy pins registry %s but the registry supplied is %s." policy.RegistrySha256 registry.Digest)
                      "Upgrade the policy pin together with the Forma release, in a reviewed change." ]
            else []
        let ctx = { Registry = registry; Policy = policy; Today = DateTime.UtcNow.ToString "yyyy-MM-dd"; AssetRoot = one args "--asset-root" }
        Some(ctx, declared @ pin "--registry-sha256" registry.Digest "Registry" registryPath @ pin "--policy-sha256" policy.Digest "Policy" policyPath)
    | _ -> None

/// Files a web server serves as a page, whatever the case of the extension. A scan for one spelling of one
/// extension leaves every other spelling unexamined (adversarial trial of 2026-12-22).
let private pageExtensions = set [ ".html"; ".htm"; ".xhtml"; ".xht"; ".shtml"; ".mhtml" ]
let private pagesIn (root: string) : string list =
    Directory.GetFiles(root, "*", SearchOption.AllDirectories)
    |> Array.filter (fun path -> pageExtensions.Contains((Path.GetExtension(path: string) |> string).ToLowerInvariant()))
    |> Array.sort
    |> List.ofArray

let private checkFile (ctx: Context) (path: string) : Diagnostic list =
    let ctx = { ctx with AssetRoot = ctx.AssetRoot |> Option.orElse (Path.GetDirectoryName(Path.GetFullPath path) |> Option.ofObj) }
    validate ctx (parse path (File.ReadAllText path))

/// A deploy directory: every HTML file is checked and every stylesheet must be named by the policy.
let private checkDirectory (ctx: Context) (root: string) : Diagnostic list =
    let files pattern = Directory.GetFiles(root, pattern, SearchOption.AllDirectories) |> Array.sort |> List.ofArray
    let relative (path: string) = Path.GetRelativePath(root, path).Replace('\\', '/')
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
        emit args (pins @ notStrict @ findings)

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

let private loadLibraries (paths: string list) : Library * Diagnostic list =
    let loaded = paths |> List.map (fun path -> loadLibrary path (File.ReadAllText path))
    let compositions = loaded |> List.collect fst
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
    let source = parse path (File.ReadAllText path)
    let nodes, expansion = expand library [] false source
    // Strict: the source is judged against the slot grammars before expansion, and the expanded page must
    // carry one layout claim that a library produced. The expanded page is validated either way.
    let expansion = if isStrict ctx then Strict.sourceFindings path library source @ Strict.claimFindings path nodes @ expansion else expansion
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

/// Pure. The image files a page shows from beside itself: relative addresses with no scheme, as written.
let rec private localImages (nodes: Node list) : string list =
    nodes
    |> List.collect (function
        | Element e ->
            let own =
                if e.Tag <> "img" then []
                else
                    e.Attrs
                    |> List.choose (function | "src", Some(value: string) -> Some value | _ -> None)
                    // Every address without a scheme or a leading slash is a file beside the page. None is
                    // left out for looking odd: an address the build skips is an image nothing vouches for.
                    // An address from the site's root is not left out either: the build cannot carry it. Nor
                    // is one with a colon that is no scheme ("./x:/../../a.svg", "a.svg?v:1"): what counts is
                    // the scheme the rules read, and where they read none the file is the build's to carry.
                    |> List.filter (fun value -> (Validate.scheme value).IsNone && not (value.StartsWith "#") && value <> "")
            own @ localImages e.Children
        | _ -> [])

/// The images a compiled page needs, each with the file it comes from, and a finding for each that the build
/// cannot carry. A page that shows an image the build did not bring is a broken page (found by rendering one).
let private pageAssets (source: string) (html: string) : (string * string) list * Diagnostic list =
    let folder = Path.GetDirectoryName(Path.GetFullPath source) |> Option.ofObj |> Option.defaultValue "."
    let judged =
        localImages (parse source html)
        |> List.distinct
        |> List.map (fun name ->
            let file = Path.GetFullPath(Path.Combine(folder, name))
            // A link, or a directory that is one, would have the build publish a file from somewhere else.
            let linked =
                name.Split('/')
                |> Array.scan (fun (soFar: string) part -> Path.Combine(soFar, part)) folder
                |> Array.skip 1
                |> Array.exists (fun step -> (File.Exists step || Directory.Exists step) && (File.GetAttributes step).HasFlag FileAttributes.ReparsePoint)
            let plain = name |> Seq.forall (fun ch -> Char.IsAsciiLetterOrDigit ch || ch = '.' || ch = '-' || ch = '_' || ch = '/')
            let taken = pageExtensions.Contains((Path.GetExtension(name: string) |> string).ToLowerInvariant()) || name.EndsWith ".json" || name.EndsWith ".forma"
            if not plain then
                Choice2Of2(finding "FORMA-P047" Error (origin source) "" "forma.build-manifest/1" (sprintf "The image address '%s' is not a plain file name, so the build cannot say which file it shows." name) "Name the image with letters, digits, dots, hyphens and underscores, with no query, fragment or character reference.")
            elif taken then
                Choice2Of2(finding "FORMA-P047" Error (origin source) "" "forma.build-manifest/1" (sprintf "'%s' is a page, a manifest or a source, not an image the build can carry." name) "Show an image file.")
            elif linked then
                Choice2Of2(finding "FORMA-P047" Error (origin source) "" "forma.build-manifest/1" (sprintf "The image '%s' is a link to a file elsewhere, so the build will not carry it." name) "Put the image file itself beside the page source.")
            elif name.Split('/') |> Array.contains ".." || not (file.StartsWith(folder + string Path.DirectorySeparatorChar)) then
                Choice2Of2(finding "FORMA-P047" Error (origin source) "" "forma.build-manifest/1" (sprintf "The image '%s' lies outside the page's own directory, so the build cannot carry it." name) "Keep the image beside the page source, or give a full https address.")
            elif not (File.Exists file) then
                Choice2Of2(finding "FORMA-P047" Error (origin source) "" "forma.build-manifest/1" (sprintf "The page shows the image '%s', and there is no such file beside its source." name) "Add the file beside the page source, or correct the address.")
            else Choice1Of2(name, file))
    judged |> List.choose (function Choice1Of2 asset -> Some asset | _ -> None), judged |> List.choose (function Choice2Of2 d -> Some d | _ -> None)

let private manifestJson (ctx: Context) (libraries: string list) (root: string) (assets: (string * string) list) (compiled: (string * string * string) list) : JsonNode =
    let entry (path: string) (digest: string) =
        let o = JsonObject()
        o.["path"] <- JsonValue.Create(path.Replace('\\', '/'))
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
    o.["assets"] <- entries (assets |> List.map (fun (name, file) -> entry name (sha256File file)))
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
        let carried = compiled |> List.map (fun (source, (html, _)) -> pageAssets source html)
        let assets = carried |> List.collect fst |> List.distinct
        // One name, two different files: one page would show the other's image.
        let clashes =
            assets
            |> List.groupBy fst
            |> List.filter (fun (_, files) -> files.Length > 1)
            |> List.map (fun (name, files) -> finding "FORMA-P046" Error (origin (snd files.[1])) "" "forma.build-manifest/1" (sprintf "%s would all be written to '%s'." (files |> List.map snd |> String.concat ", ") name) "Give each image a distinct name.")
        let findings = pins @ libraryFindings @ collisions @ clashes @ (compiled |> List.collect (snd >> snd)) @ (carried |> List.collect snd)
        if hasErrors findings then
            // Fail closed: nothing is written, and a previous output directory is left untouched.
            emit args findings |> ignore
            eprintfn "No output written."
            3
        else
            let staging = outDir.TrimEnd('/', '\\') + ".staging"
            if Directory.Exists staging then Directory.Delete(staging, true)
            Directory.CreateDirectory staging |> ignore
            let outputs = compiled |> List.map (fun (source, (html, _)) -> source, outputName source, html)
            outputs |> List.iter (fun (_, name, html) -> File.WriteAllText(Path.Combine(staging, name), html))
            assets |> List.iter (fun (name, file) ->
                let target = Path.Combine(staging, name)
                Directory.CreateDirectory(Path.GetDirectoryName target |> Option.ofObj |> Option.defaultValue staging) |> ignore
                File.Copy(file, target, true))
            File.WriteAllText(Path.Combine(staging, "forma.build.json"), writeJson (manifestJson ctx libraries (Directory.GetCurrentDirectory()) assets outputs) + "\n")
            // Keep assets a previous build or install placed beside the pages.
            if Directory.Exists outDir then
                Directory.GetFileSystemEntries outDir
                |> Array.filter (fun entry -> not (File.Exists(Path.Combine(staging, (Path.GetFileName(entry: string) |> string)))) && Path.GetExtension entry <> ".html")
                |> Array.iter (fun entry -> Directory.Move(entry, Path.Combine(staging, (Path.GetFileName(entry: string) |> string))))
                Directory.Delete(outDir, true)
            Directory.Move(staging, outDir)
            let code = emit args findings
            eprintfn "Compiled %d source(s) to %s in %d ms." outputs.Length outDir clock.ElapsedMilliseconds
            code
    | _ -> eprintfn "%s" usage; 2

let private runVerify (args: Args) : int =
    match trust args, one args "--manifest" with
    | Some(ctx, pins), Some manifestPath ->
        let manifest = Json.parse (File.ReadAllText manifestPath)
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
        let derived =
            entries "sources"
            |> List.map (fun (source, digest) ->
                if not (File.Exists source) then None, [ tamper source "A source named by the manifest is missing." "Restore the source." ]
                elif sha256File source <> digest then None, [ tamper source "The source changed after the build." "Rebuild in the protected pipeline." ]
                else
                    let html, findings = compileSource ctx library source
                    let carried, missing = pageAssets source html
                    let output = Path.Combine(outDir, outputName source)
                    let recorded = entries "outputs" |> List.tryFind (fun (path, _) -> path = outputName source) |> Option.map snd
                    Some(outputName source, carried),
                    findings @ missing
                    @ (if not (File.Exists output) then [ tamper output "A generated page is missing." "Rebuild." ]
                       elif File.ReadAllText output <> html || recorded <> Some(sha256 html) then
                           [ tamper output "The generated page differs from a clean rebuild of its source." "Generated HTML is never edited by hand; change the source and rebuild." ]
                       else []))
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
                elif sha256File file <> sha256File original || recorded <> Some(sha256File original) then [ tamper file "An image changed after the build." "Change the image beside the page source and rebuild." ]
                else [])
        // Strict: every file in the output is one the build wrote or carried, or one the policy pins. A file
        // nobody vouches for can be shown or fetched from a deployed directory (adversarial trial, third round).
        let unaccounted =
            if not (isStrict ctx) then []
            else
                let relative (path: string) = Path.GetRelativePath(outDir, path).Replace('\\', '/')
                let known =
                    Set.unionMany [ expected
                                    carried |> List.map fst |> Set.ofList
                                    ctx.Policy.Stylesheets @ ctx.Policy.Scripts |> List.map (fun a -> a.Href) |> Set.ofList
                                    set [ relative (Path.GetFullPath manifestPath) ] ]
                Directory.GetFiles(outDir, "*", SearchOption.AllDirectories)
                |> Array.sort |> List.ofArray
                |> List.filter (fun path -> not (known.Contains(relative path)) && not (pageExtensions.Contains((Path.GetExtension(path: string) |> string).ToLowerInvariant())))
                |> List.map (fun path -> finding "FORMA-P043" Error (origin path) "" "forma.build-manifest/1" "This file was not written or carried by the build, and the policy does not pin it." "Remove it, or have a page show it so the build carries it.")
        // A manifest that names no page proves nothing about the directory it sits in.
        let empty =
            if (entries "sources").IsEmpty || (entries "outputs").IsEmpty then [ tamper manifestPath "The manifest names no source or no output, so nothing was verified." "Verify the manifest the build wrote." ] else []
        let foreign =
            pagesIn outDir
            |> List.filter (fun path -> not (expected.Contains(Path.GetRelativePath(outDir, path).Replace('\\', '/'))))
            |> List.map (fun path -> finding "FORMA-P043" Error (origin path) "" "forma.build-manifest/1" "This page was not produced by the build." "Pages reach deployment only through the compiler. Remove it or add its source.")
        emit args (pins @ libraryTamper @ libraryFindings @ pinsMatch @ empty @ rebuilt @ invented @ assets @ foreign @ unaccounted)
    | _ -> eprintfn "%s" usage; 2

let private runRegistry (args: Args) : int =
    match one args "--hooks", many args "--patterns", one args "--out" with
    | Some hooks, (_ :: _ as patterns), Some out ->
        let registry = Registry.build hooks patterns
        // Family contracts travel inside the registry, so one pinned digest covers classes and layouts alike.
        let contracts =
            many args "--layouts"
            |> List.collect (fun dir -> Directory.GetFiles(dir, "*.json", SearchOption.AllDirectories) |> Array.sort |> List.ofArray)
            |> List.map (fun file -> Json.parse (File.ReadAllText file))
            |> List.filter (fun json -> Json.str json.["schema"] = "forma.layout-family/1")
        registry.["layouts"] <- Json.array contracts
        File.WriteAllText(out, writeJson registry + "\n")
        let loaded = Registry.load out
        eprintfn "Registry for Forma %s: %d classes, %d attributes, sha256 %s" loaded.Forma loaded.Classes.Count loaded.Attributes.Count loaded.Digest
        0
    | _ -> eprintfn "%s" usage; 2

let private strings = Json.strings

let private runDescribe (args: Args) : int =
    match args.Positional, one args "--registry" with
    | [ name ], Some registryPath ->
        let registry = Registry.load registryPath
        let root = rootOf name
        let members = registry.Classes |> Map.toList |> List.filter (fun (_, info) -> info.Root = root)
        if members.IsEmpty then
            eprintfn "No component '%s'. Nearest: %s" name (String.concat ", " (nearest registry name))
            3
        else
            let o = JsonObject()
            o.["component"] <- JsonValue.Create root
            o.["forma"] <- JsonValue.Create registry.Forma
            let classes = JsonObject()
            members |> List.iter (fun (className, info) -> classes.[className] <- strings info.Tags)
            o.["classes"] <- classes
            let attributes = JsonObject()
            registry.Attributes
            |> Map.toList
            |> List.choose (fun (attribute, info) -> Map.tryFind root info.Values |> Option.map (fun values -> attribute, values))
            |> List.iter (fun (attribute, values) -> attributes.[attribute] <- strings values)
            o.["attributes"] <- attributes
            o.["patterns"] <- strings (members |> List.collect (fun (_, info) -> info.Patterns) |> List.distinct |> List.map ((+) "patterns/"))
            printfn "%s" (writeJson o)
            0
    | _ -> eprintfn "%s" usage; 2

/// One catalog component as the guide file carries it (forma.presentation-guide/1).
type private GuideEntry =
    { Slug: string
      Name: string
      Summary: string
      Owns: string list
      Prose: string list
      Hooks: (string * string) list
      Status: string
      KnownFailures: string list }

let private loadGuide (path: string) : GuideEntry list =
    let entry (node: JsonNode) =
        let strings name = Json.items (Json.child name node) |> List.map Json.str
        { Slug = Json.str (Json.child "slug" node)
          Name = Json.str (Json.child "name" node)
          Summary = Json.str (Json.child "summary" node)
          Owns = strings "owns"
          Prose = strings "useWhen" @ strings "states"
          Hooks = Json.items (Json.child "hooks" node) |> List.map (fun hook -> Json.str (Json.child "name" hook), Json.str (Json.child "description" hook))
          Status = Json.str (Json.child "status" node)
          KnownFailures = strings "knownFailures" }
    Json.parse (File.ReadAllText path) |> Json.child "components" |> Json.items |> List.map entry

/// Components whose catalog text holds every term, best first: a term in the
/// name or a class counts for more than one in a sentence. Each result carries
/// the hooks that mention a term, so the author sees the attribute to write.
let private searchGuide (guide: GuideEntry list) (terms: string list) : (GuideEntry * (string * string) list) list =
    /// A term matches where a word starts with it: "bar" finds "bar" and "bars", not "toolbar".
    let holds (term: string) (text: string) =
        let rec from (start: int) =
            match text.IndexOf(term, start, StringComparison.OrdinalIgnoreCase) with
            | -1 -> false
            | 0 -> true
            | at when not (Char.IsLetter text.[at - 1]) -> true
            | at -> from (at + 1)
        term <> "" && from 0
    let hookText (name: string, description: string) = name + " " + description
    let score (entry: GuideEntry) (term: string) =
        if entry.Name :: entry.Slug :: entry.Owns |> List.exists (holds term) then Some 3
        elif holds term entry.Summary then Some 2
        elif entry.Prose @ (entry.Hooks |> List.map hookText) |> List.exists (holds term) then Some 1
        else None
    guide
    |> List.choose (fun entry ->
        let scores = terms |> List.map (score entry)
        if scores |> List.forall Option.isSome then
            let hooks = entry.Hooks |> List.filter (fun hook -> terms |> List.exists (fun term -> holds term (hookText hook)))
            Some(scores |> List.sumBy (Option.defaultValue 0), entry, hooks)
        else None)
    |> List.sortBy (fun (total, entry, _) -> -total, entry.Slug)
    |> List.map (fun (_, entry, hooks) -> entry, hooks)

/// The capability status a guide entry carries (FCR-R109). Nothing is certified by a guide file; an entry
/// with failures on record says where, so an author can choose knowing them.
let private statusLine (entry: GuideEntry) : string option =
    match entry.Status, entry.KnownFailures with
    | "", _ -> None
    | status, [] -> Some(sprintf "status: %s (not certified)" status)
    | status, failures -> Some(sprintf "status: %s (not certified); known to split a word, cut text off or overflow %s" status (String.concat "; " failures))

let private runFind (args: Args) : int =
    match args.Positional, one args "--registry" with
    | term :: more, Some registryPath ->
        let registry = Registry.load registryPath
        let terms = term :: more
        match one args "--guide" with
        | None ->
            registry.Classes |> Map.toList |> List.filter (fun (name, info) -> info.Kind = "root" && terms |> List.forall name.Contains) |> List.iter (fst >> printfn "%s")
        | Some guidePath ->
            let results = searchGuide (loadGuide guidePath) terms
            results
            |> List.iter (fun (entry, hooks) ->
                printfn "%s  (%s) %s" (entry.Owns @ (entry.Hooks |> List.map fst |> List.filter (fun name -> name.StartsWith "forma-" && kindOf name = "root")) |> List.tryHead |> Option.defaultValue entry.Slug) entry.Name entry.Summary
                hooks |> List.iter (fun (name, description) -> printfn "    %s: %s" name description)
                statusLine entry |> Option.iter (printfn "    %s"))
            if results.IsEmpty then printfn "No component mentions %s. Forma may not offer this: record it as a gap, do not approximate it with another component or invent a class. Or try one word, or a more general one." (String.concat " and " terms)
        0
    | _ -> eprintfn "%s" usage; 2

[<EntryPoint>]
let main argv =
    match List.ofArray argv with
    | command :: rest ->
        let args = parseArgs rest { Positional = []; Options = Map.empty }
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
          | "probe" -> runProbe args
          | "describe" -> runDescribe args
          | "find" -> runFind args
          | _ -> eprintfn "%s" usage; 2
        with error ->
            eprintfn "forma-presentation %s could not run: %s" command error.Message
            2
    | [] -> eprintfn "%s" usage; 2
