/// The commands that describe: the registry, one entry of it, and a search of the usage guide.
module Forma.Presentation.Guide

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

let runRegistry (args: Args) : int =
    match one args "--hooks", many args "--patterns", one args "--out" with
    | Some hooks, (_ :: _ as patterns), Some out ->
        let registry = Registry.build hooks patterns
        // Family contracts travel inside the registry, so one pinned digest covers classes and layouts alike.
        let contracts =
            many args "--layouts"
            |> List.collect (fun dir -> Directory.GetFiles(dir, "*.json", SearchOption.AllDirectories) |> Array.sort |> List.ofArray)
            |> List.map (fun file -> Json.parse (Files.readText file))
            |> List.filter (fun json -> Json.str json.["schema"] = "forma.layout-family/1")
        registry.["layouts"] <- Json.array contracts
        File.WriteAllText(out, writeJson registry + "\n")
        let loaded = Registry.load out
        eprintfn "Registry for Forma %s: %d classes, %d attributes, sha256 %s" loaded.Forma loaded.Classes.Count loaded.Attributes.Count loaded.Digest
        0
    | _ -> eprintfn "%s" usage; 2

let strings = Json.strings

/// A file of the package this tool ships in, found upwards from the tool itself.
let private shipped (relative: string) : string option =
    let rec above (directory: DirectoryInfo | null) =
        match directory with
        | null -> None
        | d when File.Exists(Path.Combine(d.FullName, relative)) -> Some(Path.Combine(d.FullName, relative))
        | d -> above d.Parent
    above (DirectoryInfo AppContext.BaseDirectory)

/// The registry asked for, or the package's own. An author looking for a component has no other to name.
let private registryFor (args: Args) = one args "--registry" |> Option.orElseWith (fun () -> shipped "dist/presentation/registry.json")
let private noRegistry (command: string) =
    eprintfn "%s needs a registry, and this package has none built. Give one: --registry FILE (in the installed package, dist/presentation/registry.json)." command
    2

/// A composition of a library the package ships, with what the library says of it.
type private Shipped = { Library: string; Says: string; Composition: Composition }

let private shippedCompositions () : Shipped list =
    match shipped "compositions/form-sectioned.forma" |> Option.bind (Path.GetDirectoryName >> Option.ofObj) with
    | None -> []
    | Some directory ->
        Directory.GetFiles(directory, "*.forma")
        |> Array.sort
        |> List.ofArray
        |> List.collect (fun file ->
            let source = Files.readText file
            let words (text: string) = text.Split([| ' '; '\n'; '\r'; '\t' |], StringSplitOptions.RemoveEmptyEntries) |> String.concat " "
            let said =
                parse file source
                |> List.fold (fun (says, all) node ->
                    match node with
                    | Comment text -> words text, all
                    | Element e -> "", (attr "name" e |> Option.defaultValue "", says) :: all
                    | _ -> says, all) ("", [])
                |> snd
                |> Map.ofList
            loadLibrary file source |> fst |> List.map (fun c -> { Library = "compositions/" + Path.GetFileName file; Says = Map.tryFind c.Name said |> Option.defaultValue ""; Composition = c }))

/// A strict library declares what each slot takes; one that does not cannot be used under the strict profile.
let private strictCompositions () =
    let all = shippedCompositions ()
    let strict = all |> List.groupBy _.Library |> List.filter (fun (_, cs) -> cs |> List.forall (fun c -> c.Composition.Slots |> Set.forall c.Composition.SlotContent.ContainsKey)) |> List.map fst |> Set.ofList
    all |> List.filter (fun c -> strict.Contains c.Library)

let private classesOf (c: Composition) =
    c.Body |> List.collect (function Element e -> e :: descendants e | _ -> []) |> List.collect classes |> Set.ofList

/// Whether a strict page can have a component: the compositions that write one of its classes.
let private strictLine (strict: Shipped list) (owned: string list) =
    match strict |> List.filter (fun s -> not (Set.intersect (classesOf s.Composition) (Set.ofList owned)).IsEmpty) |> List.map _.Composition.Name with
    | [] -> "strict profile: no composition writes this, so a strict page cannot have it"
    | names -> sprintf "strict profile: %s" (String.concat ", " names)

let private describeComposition (s: Shipped) : JsonObject =
    let c = s.Composition
    let o = JsonObject()
    o.["composition"] <- JsonValue.Create c.Name
    o.["version"] <- JsonValue.Create c.Version
    o.["library"] <- JsonValue.Create s.Library
    if s.Says <> "" then o.["says"] <- JsonValue.Create s.Says
    let parameters = JsonObject()
    c.Params
    |> List.iter (fun (name, required) ->
        let takes = if c.Flags.Contains name then "flag" else c.Choices |> Map.tryFind name |> Option.map (String.concat " | ") |> Option.defaultValue "text"
        parameters.[name] <- JsonValue.Create(if required then "required: " + takes else "optional: " + takes))
    o.["parameters"] <- parameters
    let slots = JsonObject()
    c.Slots
    |> Set.iter (fun slot ->
        let takes = c.SlotAllow |> Map.tryFind slot |> Option.map Set.toList |> Option.defaultValue (c.SlotContent |> Map.tryFind slot |> Option.toList)
        slots.[(if slot = "" then "(default)" else slot)] <- strings takes)
    o.["slots"] <- slots
    o

let runDescribe (args: Args) : int =
    match args.Positional, registryFor args with
    | [ name ], None when shippedCompositions () |> List.forall (fun s -> s.Composition.Name <> name) -> noRegistry "describe"
    | [ name ], _ when shippedCompositions () |> List.exists (fun s -> s.Composition.Name = name) ->
        shippedCompositions () |> List.find (fun s -> s.Composition.Name = name) |> describeComposition |> writeJson |> printfn "%s"
        0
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
            o.["strict"] <- strings (strictCompositions () |> List.filter (fun s -> not (Set.intersect (classesOf s.Composition) (members |> List.map fst |> Set.ofList)).IsEmpty) |> List.map _.Composition.Name)
            printfn "%s" (writeJson o)
            0
    | _ -> eprintfn "%s" usage; 2

/// One catalog component as the guide file carries it (forma.presentation-guide/1).
type GuideEntry =
    { Slug: string
      Name: string
      Summary: string
      Owns: string list
      Prose: string list
      Hooks: (string * string) list
      Status: string
      KnownFailures: string list }

let loadGuide (path: string) : GuideEntry list =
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
    Json.parse (Files.readText path) |> Json.child "components" |> Json.items |> List.map entry

/// Components whose catalog text holds every term, best first: a term in the
/// name or a class counts for more than one in a sentence. Each result carries
/// the hooks that mention a term, so the author sees the attribute to write.
let searchGuide (guide: GuideEntry list) (terms: string list) : (GuideEntry * (string * string) list) list =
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
let statusLine (entry: GuideEntry) : string option =
    match entry.Status, entry.KnownFailures with
    | "", _ -> None
    | status, [] -> Some(sprintf "status: %s (not certified)" status)
    | status, failures -> Some(sprintf "status: %s (not certified); known to split a word, cut text off or overflow %s" status (String.concat "; " failures))

let runFind (args: Args) : int =
    match args.Positional, registryFor args with
    | _ :: _, None -> noRegistry "find"
    | term :: more, Some registryPath ->
        let registry = Registry.load registryPath
        let terms = term :: more
        let strict = strictCompositions ()
        let nothing () =
            printfn "No component mentions %s. Forma may not offer this: record it as a gap, do not approximate it with another component or invent a class. Or try one word, or a more general one." (String.concat " and " terms)
        // The library's own words about a composition are searched as well as its name.
        let named = strict |> List.filter (fun s -> terms |> List.forall (fun t -> (s.Composition.Name + " " + s.Says).Contains(t, StringComparison.OrdinalIgnoreCase)))
        let listNamed () =
            named |> List.iter (fun s -> printfn "%s  (strict composition, %s) %s" s.Composition.Name s.Library (if s.Says.Length > 160 then s.Says.Substring(0, 160) + "…" else s.Says))
        // The package's guide goes with the package's registry; with a registry of the caller's, the caller names one.
        match one args "--guide" |> Option.orElseWith (fun () -> if has args "--registry" then None else shipped "dist/presentation/guide.json") with
        | None ->
            let found = registry.Classes |> Map.toList |> List.filter (fun (name, info) -> info.Kind = "root" && terms |> List.forall name.Contains) |> List.map fst
            found |> List.iter (fun name ->
                printfn "%s" name
                printfn "    %s" (strictLine strict (registry.Classes |> Map.toList |> List.filter (fun (_, info) -> info.Root = name) |> List.map fst)))
            listNamed ()
            if found.IsEmpty && named.IsEmpty then nothing ()
        | Some guidePath ->
            let results = searchGuide (loadGuide guidePath) terms
            results
            |> List.iter (fun (entry, hooks) ->
                printfn "%s  (%s) %s" (entry.Owns @ (entry.Hooks |> List.map fst |> List.filter (fun name -> name.StartsWith "forma-" && kindOf name = "root")) |> List.tryHead |> Option.defaultValue entry.Slug) entry.Name entry.Summary
                hooks |> List.iter (fun (name, description) -> printfn "    %s: %s" name description)
                statusLine entry |> Option.iter (printfn "    %s")
                printfn "    %s" (strictLine strict (entry.Owns @ (entry.Hooks |> List.map fst |> List.filter (fun name -> name.StartsWith "forma-")))))
            listNamed ()
            if results.IsEmpty && named.IsEmpty then nothing ()
        0
    | _ -> eprintfn "%s" usage; 2
