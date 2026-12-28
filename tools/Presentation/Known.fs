/// The findings a consumer has not fixed yet (schema forma.known-findings/1), for `check --known FILE`. The list
/// must say exactly what the checker says: a finding that is not listed is reported as ever, and an entry whose
/// finding has gone, or changed in number, is an error. A list can therefore only shrink on purpose, and a page
/// with old findings is still held to having no new ones.
module Forma.Presentation.Known

open System.IO
open Forma.Presentation.Html
open Forma.Presentation.Diagnostics

let private contract = "forma.known-findings/1"

type private Entry = { Rule: string; File: string; Message: string; Count: int; Reason: string }

let private load (path: string) : Entry list =
    let json = Json.parse (Files.readText path)
    if Json.str json.["schema"] <> contract then failwithf "'%s' is not a known-findings list (schema %s)." path contract
    Json.items json.["findings"]
    |> List.map (fun e ->
        { Rule = Json.str e.["rule"]; File = Json.str e.["file"]; Message = Json.str e.["message"]; Reason = (Json.str e.["reason"]).Trim()
          Count = (match e.["count"] with | null -> 1 | n -> n.GetValue<int>()) })

/// Whether the pins hold, whether an extension is approved and whether the files are the build's: a list a
/// page's author writes says nothing about those.
let private excusable (rule: string) = rule.StartsWith "FORMA-P" && not (rule.StartsWith "FORMA-P04" || rule.StartsWith "FORMA-P09")

/// The page as the list names it: below the directory that was checked, or the file's own name. Files named
/// alike go by the path they were given: one's fixed finding must not excuse the other's new one.
let private pageName (inputs: string list) (file: string) =
    inputs
    |> List.tryFind (fun input -> Directory.Exists input && Path.GetFullPath(file).StartsWith(Path.GetFullPath(input).TrimEnd('/', '\\') + string Path.DirectorySeparatorChar))
    |> Option.map (fun input -> Path.GetRelativePath(input, file).Replace('\\', '/'))
    |> Option.defaultWith (fun () ->
        let name (path: string) = Path.GetFileName path |> string
        if (inputs |> List.filter (fun input -> name input = name file)).Length > 1 then file.Replace('\\', '/') else name file)

/// The findings that remain once the listed ones are set aside, and how many were.
let apply (path: string) (inputs: string list) (diagnostics: Diagnostic list) : Diagnostic list * int =
    let entries = load path
    let key (d: Diagnostic) = d.Id, pageName inputs d.File, d.Message
    let found = diagnostics |> List.countBy key |> Map.ofList
    let wrong entry problem fix = finding "FORMA-P049" Error { File = path; Line = 1; Column = 1; Via = [] } "" contract (sprintf "%s in %s, \"%s\": %s" entry.Rule entry.File entry.Message problem) fix
    let judged =
        entries
        |> List.mapi (fun index entry ->
            let id = entry.Rule, entry.File, entry.Message
            let actual = Map.tryFind id found |> Option.defaultValue 0
            let earlier = entries |> List.take index |> List.exists (fun e -> (e.Rule, e.File, e.Message) = id)
            if earlier then Choice2Of2(wrong entry "listed twice." "Keep one entry, with the count.")
            elif not (excusable entry.Rule) then Choice2Of2(wrong entry "this rule cannot be listed." "Fix it: it says whether the pinned files and approvals hold.")
            elif entry.Reason = "" then Choice2Of2(wrong entry "the entry gives no reason." "Say why it is not fixed yet, and what would remove it.")
            elif actual = 0 then Choice2Of2(wrong entry "the finding has gone." "Remove the entry.")
            elif actual <> entry.Count then Choice2Of2(wrong entry (sprintf "listed %d time(s), found %d." entry.Count actual) "Fix the new ones, or lower the count to what is left.")
            else Choice1Of2 id)
    let excused = judged |> List.choose (function Choice1Of2 id -> Some id | Choice2Of2 _ -> None) |> Set.ofList
    let known, remaining = diagnostics |> List.partition (key >> excused.Contains)
    (judged |> List.choose (function Choice2Of2 d -> Some d | Choice1Of2 _ -> None)) @ remaining, known.Length
