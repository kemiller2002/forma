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
            |> List.map (fun file -> Json.parse (File.ReadAllText file))
            |> List.filter (fun json -> Json.str json.["schema"] = "forma.layout-family/1")
        registry.["layouts"] <- Json.array contracts
        File.WriteAllText(out, writeJson registry + "\n")
        let loaded = Registry.load out
        eprintfn "Registry for Forma %s: %d classes, %d attributes, sha256 %s" loaded.Forma loaded.Classes.Count loaded.Attributes.Count loaded.Digest
        0
    | _ -> eprintfn "%s" usage; 2

let strings = Json.strings

let runDescribe (args: Args) : int =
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
    Json.parse (File.ReadAllText path) |> Json.child "components" |> Json.items |> List.map entry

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
