/// Stable, machine-readable findings (schema forma.diagnostics/1).
module Forma.Presentation.Diagnostics

open System.Text.Json.Nodes
open Forma.Presentation.Html

type Severity =
    | Error
    | Warning
    | Info

type Diagnostic =
    { Id: string
      Severity: Severity
      File: string
      Line: int
      Column: int
      /// Element path from the document root, for example `body > header.forma-site-header > a`.
      Path: string
      /// The contract the finding is judged against, with its version.
      Contract: string
      Message: string
      Fix: string
      Alternatives: string list
      Examples: string list
      /// Composition invocations the element was expanded through, innermost first.
      Via: string list }

let severityName severity =
    match severity with
    | Error -> "error"
    | Warning -> "warning"
    | Info -> "info"

let finding id severity (origin: Origin) path contract message fix : Diagnostic =
    { Id = id; Severity = severity; File = origin.File; Line = origin.Line; Column = origin.Column; Path = path
      Contract = contract; Message = message; Fix = fix; Alternatives = []; Examples = []; Via = origin.Via }

let withAlternatives alternatives (d: Diagnostic) = { d with Alternatives = alternatives }
let withExamples examples (d: Diagnostic) = { d with Examples = examples }

let private strings (items: string list) : JsonNode = Json.strings items

let toJson (d: Diagnostic) : JsonNode =
    let o = JsonObject()
    o.["id"] <- JsonValue.Create d.Id
    o.["severity"] <- JsonValue.Create(severityName d.Severity)
    o.["file"] <- JsonValue.Create d.File
    o.["line"] <- JsonValue.Create d.Line
    o.["column"] <- JsonValue.Create d.Column
    o.["path"] <- JsonValue.Create d.Path
    o.["contract"] <- JsonValue.Create d.Contract
    o.["message"] <- JsonValue.Create d.Message
    o.["fix"] <- JsonValue.Create d.Fix
    o.["alternatives"] <- strings d.Alternatives
    o.["examples"] <- strings d.Examples
    o.["via"] <- strings d.Via
    o

let report (tool: string) (diagnostics: Diagnostic list) : JsonNode =
    let count severity = diagnostics |> List.filter (fun d -> d.Severity = severity) |> List.length
    let o = JsonObject()
    o.["schema"] <- JsonValue.Create "forma.diagnostics/1"
    o.["tool"] <- JsonValue.Create tool
    o.["errors"] <- JsonValue.Create(count Error)
    o.["warnings"] <- JsonValue.Create(count Warning)
    o.["diagnostics"] <- Json.array (diagnostics |> List.map toJson)
    o

let text (d: Diagnostic) : string =
    let extra =
        [ (if d.Fix = "" then None else Some("  fix: " + d.Fix))
          (if d.Alternatives.IsEmpty then None else Some("  alternatives: " + String.concat ", " d.Alternatives))
          (if d.Examples.IsEmpty then None else Some("  examples: " + String.concat ", " d.Examples))
          (if d.Via.IsEmpty then None else Some("  expanded from: " + String.concat " < " d.Via)) ]
        |> List.choose id
    sprintf "%s:%d:%d %s %s %s\n  at: %s\n  contract: %s" d.File d.Line d.Column (severityName d.Severity) d.Id d.Message d.Path d.Contract
    :: extra
    |> String.concat "\n"

let hasErrors (diagnostics: Diagnostic list) = diagnostics |> List.exists (fun d -> d.Severity = Error)
