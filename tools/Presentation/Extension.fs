/// A presentation extension (schema forma.presentation-extension/1): a named,
/// versioned, separately owned set of classes with its own stylesheet, for
/// presentation Forma does not offer (a brand's wordmark, a game's cards).
/// FCR-R110. It is not an escape hatch: the classes are declared one by one,
/// the stylesheet may style only those classes, and nothing is accepted until
/// someone other than the owner has approved this exact version.
module Forma.Presentation.Extension

open System
open System.IO
open System.Text.RegularExpressions
open System.Text.Json.Nodes

type ExtensionClass =
    { /// "root" opens the extension component; "part" must sit on or inside its root.
      Kind: string
      Of: string
      Elements: Set<string> }

type Extension =
    { Path: string
      Name: string
      Version: string
      Owner: string
      Prefix: string
      /// The Forma version this extension was reviewed against.
      Forma: string
      StylesheetHref: string
      StylesheetSha256: string
      /// The stylesheet's text, when its source file could be read.
      Stylesheet: string option
      Classes: Map<string, ExtensionClass>
      ApprovedBy: string
      Expires: string }

let private str = Json.str

let load (path: string) : Extension =
    let json = Json.parse (File.ReadAllText path)
    let directory = Path.GetDirectoryName(Path.GetFullPath path) |> Option.ofObj |> Option.defaultValue "."
    let sheet = json.["stylesheet"]
    let child (name: string) (node: JsonNode | null) : JsonNode | null = match node with | null -> null | n -> n.[name]
    let source = Path.Combine(directory, str (child "source" sheet))
    { Path = path
      Name = str json.["name"]
      Version = str json.["version"]
      Owner = str json.["owner"]
      Prefix = str json.["prefix"]
      Forma = str json.["forma"]
      StylesheetHref = str (child "href" sheet)
      StylesheetSha256 = str (child "sha256" sheet)
      Stylesheet = (if str (child "source" sheet) <> "" && File.Exists source then Some(File.ReadAllText source) else None)
      Classes =
        Json.fields json.["classes"]
        |> List.map (fun (name, node) ->
            name, { Kind = str node.["kind"]; Of = str node.["of"]; Elements = Json.items node.["elements"] |> List.map str |> Set.ofList })
        |> Map.ofList
      ApprovedBy = str (child "approvedBy" json.["approval"])
      Expires = str (child "expires" json.["approval"]) }

/// One style rule or at-rule header of a stylesheet, with its declarations when it has any.
type private Rule = { Prelude: string; Body: string; Nested: bool }

/// Pure. Splits CSS into rules, descending into the at-rules that only group other rules.
let rec private rules (css: string) : Rule list =
    let rec scan (start: int) (acc: Rule list) =
        match css.IndexOf('{', start) with
        | -1 -> List.rev acc
        | opening ->
            let rec closing (at: int) (depth: int) =
                if at >= css.Length then css.Length
                elif css.[at] = '{' then closing (at + 1) (depth + 1)
                elif css.[at] = '}' then (if depth = 1 then at else closing (at + 1) (depth - 1))
                else closing (at + 1) depth
            let close = closing (opening + 1) 1
            let prelude = css.Substring(start, opening - start).Trim()
            let body = css.Substring(opening + 1, max 0 (close - opening - 1))
            let grouping = [ "@media"; "@container"; "@supports"; "@layer" ] |> List.exists (fun name -> prelude.StartsWith name)
            let found = if grouping then { Prelude = prelude; Body = ""; Nested = true } :: rules body else [ { Prelude = prelude; Body = body; Nested = false } ]
            scan (min css.Length (close + 1)) (List.rev found @ acc)
    scan 0 []

/// Pure. What a stylesheet does that an extension's stylesheet may not: one sentence per violation.
/// It may style only its own declared classes, so it cannot restyle Forma, a bare element or the page.
let stylesheetViolations (prefix: string) (declared: Set<string>) (css: string) : string list =
    let text = Regex.Replace(css, @"/\*[\s\S]*?\*/", "")
    let classesIn (selector: string) = [ for m in Regex.Matches(selector, @"\.(-?[_a-zA-Z][_a-zA-Z0-9-]*)") -> m.Groups.[1].Value ]
    rules text
    |> List.collect (fun rule ->
        if rule.Nested then []
        elif rule.Prelude.StartsWith "@keyframes" then
            (if (rule.Prelude.Substring 10).Trim().StartsWith prefix then [] else [ sprintf "'%s' names an animation without the prefix '%s'." rule.Prelude prefix ])
        elif rule.Prelude.StartsWith "@" then [ sprintf "'%s' is not allowed in an extension stylesheet." (rule.Prelude.Split(' ').[0]) ]
        else
            let selectors = rule.Prelude.Split(',') |> Array.map (fun s -> s.Trim()) |> Array.filter ((<>) "") |> List.ofArray
            let unscoped = selectors |> List.filter (fun s -> classesIn s |> List.exists declared.Contains |> not)
            let foreign = selectors |> List.filter (fun s -> classesIn s |> List.exists (fun c -> not (declared.Contains c)) || s.Contains "[data-forma-")
            let properties = [ for m in Regex.Matches(rule.Body, @"(?:^|;)\s*(--[_a-zA-Z0-9-]+)\s*:") -> m.Groups.[1].Value ]
            (unscoped |> List.map (sprintf "Selector '%s' names no class of this extension, so it would style something the extension does not own."))
            @ (foreign |> List.filter (fun s -> not (List.contains s unscoped)) |> List.map (sprintf "Selector '%s' names a class or Forma attribute outside this extension."))
            @ (if rule.Body.Contains "!important" then [ sprintf "'%s' uses !important." rule.Prelude ] else [])
            @ (properties |> List.filter (fun p -> not (p.StartsWith("--" + prefix))) |> List.distinct |> List.map (fun p -> sprintf "'%s' sets %s; an extension may set only custom properties that start with --%s." rule.Prelude p prefix)))

/// Pure. Why this extension is not in force, if it is not: one sentence per reason.
let problems (formaVersion: string) (today: string) (extension: Extension) : string list =
    let prefixOk = extension.Prefix.Length > 1 && extension.Prefix.EndsWith "-" && not (extension.Prefix.StartsWith "forma")
    [ if not prefixOk then sprintf "its prefix '%s' must be a name of its own ending in '-', and never Forma's" extension.Prefix
      if prefixOk then
          yield! extension.Classes |> Map.toList |> List.filter (fun (name, _) -> not (name.StartsWith extension.Prefix)) |> List.map (fun (name, _) -> sprintf "class '%s' does not start with its prefix '%s'" name extension.Prefix)
      if extension.ApprovedBy.Trim() = "" then "it has not been approved"
      elif extension.ApprovedBy = extension.Owner then "its approver is its owner"
      if extension.Expires = "" then "its approval has no expiry date"
      elif String.CompareOrdinal(extension.Expires, today) < 0 then sprintf "its approval expired on %s" extension.Expires
      if extension.Forma <> formaVersion then sprintf "it was reviewed against Forma %s and this registry is Forma %s" extension.Forma formaVersion
      match extension.Stylesheet with
      | None -> "its stylesheet source could not be read"
      | Some css when Registry.sha256 css <> extension.StylesheetSha256 -> "its stylesheet does not match the digest that was approved"
      | Some _ -> () ]
