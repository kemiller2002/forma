/// The presentation registry (schema forma.presentation-registry/1): every
/// public class and Forma attribute, derived from the built CSS hook index and
/// the canonical patterns. Nothing in it is written by hand.
module Forma.Presentation.Registry

open System
open System.IO
open System.Security.Cryptography
open System.Text
open System.Text.Json.Nodes
open Forma.Presentation.Html

type ClassInfo =
    { Kind: string
      Root: string
      /// Element names the class is seen on in canonical patterns. Empty: no pattern uses it.
      Tags: Set<string>
      Patterns: string list
      /// True when a canonical pattern uses this element class outside its block.
      Detached: bool }

type AttributeInfo =
    { /// Root class -> values. "*" holds uses on elements with no Forma class.
      Values: Map<string, Set<string>>
      /// "css": values enumerated by selectors. "pattern": observed in patterns only.
      Source: string }

type Registry =
    { Forma: string
      Digest: string
      Classes: Map<string, ClassInfo>
      Attributes: Map<string, AttributeInfo>
      /// Component input custom properties an inline style may set -> the roots that read them.
      Properties: Map<string, Set<string>>
      /// Layout-family contracts (forma.layout-family/1), as published; parsed by Layout.
      Layouts: JsonNode list }

let sha256 (text: string) =
    SHA256.HashData(Encoding.UTF8.GetBytes text) |> Convert.ToHexString |> fun s -> s.ToLowerInvariant()

let sha256File (path: string) =
    SHA256.HashData(Files.readBytes path) |> Convert.ToHexString |> fun s -> s.ToLowerInvariant()

let rootOf (className: string) =
    let cut (marker: string) (s: string) = match s.IndexOf marker with | -1 -> s | i -> s.Substring(0, i)
    className |> cut "__" |> cut "--"

let kindOf (className: string) =
    if className.Contains "--" then "modifier" elif className.Contains "__" then "element" else "root"

let private str = Json.str
let private items = Json.items
let private fields = Json.fields

let isFormaAttribute (name: string) = name.StartsWith "data-forma-"

/// One class or attribute use in a pattern.
type private Use =
    | ClassUse of name: string * tag: string * pattern: string * insideBlock: bool
    | AttributeUse of name: string * value: string * roots: string list
    | PropertyUse of name: string * roots: string list

/// The custom properties an inline style sets, and whether it sets anything else.
let styleProperties (style: string) : string list * bool =
    let declarations = style.Split(';', StringSplitOptions.RemoveEmptyEntries) |> List.ofArray |> List.map (fun d -> d.Trim()) |> List.filter ((<>) "")
    let names = declarations |> List.map (fun d -> match d.IndexOf ':' with | -1 -> d | i -> d.Substring(0, i).Trim())
    names |> List.filter (fun n -> n.StartsWith "--"), names |> List.exists (fun n -> not (n.StartsWith "--"))

let rec private uses (pattern: string) (ancestors: Set<string>) (el: Element) : Use list =
    let own = classes el |> List.filter (fun c -> c.StartsWith "forma-")
    let scope = own |> List.filter (fun c -> not (c.Contains "__")) |> List.map rootOf |> Set.ofList |> Set.union ancestors
    let classUses = own |> List.map (fun c -> ClassUse(c, el.Tag, pattern, scope.Contains(rootOf c)))
    let roots = match own |> List.map rootOf |> List.distinct with | [] -> [ "*" ] | rs -> rs
    let attributeUses =
        el.Attrs
        |> List.filter (fst >> isFormaAttribute)
        |> List.map (fun (n, v) -> AttributeUse(n, defaultArg v "", roots))
    let propertyUses =
        attr "style" el
        |> Option.map (fun style -> styleProperties style |> fst |> List.map (fun n -> PropertyUse(n, (if scope.IsEmpty then [ "*" ] else Set.toList scope))))
        |> Option.defaultValue []
    classUses @ attributeUses @ propertyUses @ (childElements el |> List.collect (uses pattern scope))

let private patternUses (patternsDirs: string list) : Use list =
    patternsDirs
    |> List.collect (fun dir -> Directory.GetFiles(dir, "*.html") |> Array.sort |> List.ofArray)
    |> List.collect (fun path ->
        parse path (Files.readText path)
        |> List.choose (function Element e -> Some e | _ -> None)
        |> List.collect (uses (Path.GetFileName(path: string) |> string) Set.empty))

/// Builds the registry from the hook index (tools/presentation-registry/hooks.mjs) and patterns/.
let build (hooksPath: string) (patternsDirs: string list) : JsonNode =
    let hooks = Json.parse (Files.readText hooksPath)
    let observed = patternUses patternsDirs
    let classUses = observed |> List.choose (function ClassUse(n, t, p, inside) -> Some(n, (t, p, inside)) | _ -> None) |> List.groupBy fst |> Map.ofList
    let cssClasses = items hooks.["classes"] |> List.map str
    let classNames = cssClasses @ (classUses |> Map.toList |> List.map fst) |> List.distinct |> List.sort
    let declaredTags = items hooks.["elements"] |> List.map (fun e -> str e.["class"], items e.["tags"] |> List.map str) |> Map.ofList
    let classes = JsonObject()
    classNames
    |> List.iter (fun name ->
        let seen = classUses |> Map.tryFind name |> Option.defaultValue [] |> List.map snd
        let o = JsonObject()
        o.["kind"] <- JsonValue.Create(kindOf name)
        o.["root"] <- JsonValue.Create(rootOf name)
        o.["source"] <- JsonValue.Create(if List.contains name cssClasses then "css" else "pattern")
        o.["tags"] <- Json.strings (seen |> List.map (fun (t, _, _) -> t) |> List.append (declaredTags |> Map.tryFind name |> Option.defaultValue []) |> List.distinct |> List.sort)
        o.["patterns"] <- Json.strings (seen |> List.map (fun (_, p, _) -> p) |> List.distinct |> List.sort |> List.truncate 3)
        if seen |> List.exists (fun (_, _, inside) -> not inside) then o.["detached"] <- JsonValue.Create true
        classes.[name] <- o)
    let cssAttributes =
        items hooks.["attributes"]
        |> List.filter (fun a -> isFormaAttribute (str a.["name"]))
        |> List.map (fun a -> str a.["name"], str a.["root"], items a.["values"] |> List.map str)
    let patternAttributes =
        observed |> List.collect (function AttributeUse(n, v, roots) -> roots |> List.map (fun r -> n, r, [ v ]) | _ -> [])
    let attributes = JsonObject()
    cssAttributes @ patternAttributes
    |> List.groupBy (fun (n, _, _) -> n)
    |> List.sortBy fst
    |> List.iter (fun (name, group) ->
        let o = JsonObject()
        o.["source"] <- JsonValue.Create(if cssAttributes |> List.exists (fun (n, _, _) -> n = name) then "css" else "pattern")
        let on = JsonObject()
        group
        |> List.groupBy (fun (_, r, _) -> r)
        |> List.sortBy fst
        |> List.iter (fun (root, uses) ->
            on.[root] <- Json.strings (uses |> List.collect (fun (_, _, vs) -> vs) |> List.distinct |> List.sort))
        o.["on"] <- on
        attributes.[name] <- o)
    let properties = JsonObject()
    (items hooks.["properties"] |> List.map (fun p -> str p.["name"], [ str p.["root"] ]))
    @ (observed |> List.choose (function PropertyUse(n, roots) -> Some(n, roots) | _ -> None))
    |> List.groupBy fst
    |> List.sortBy fst
    |> List.iter (fun (name, group) -> properties.[name] <- Json.strings (group |> List.collect snd |> List.distinct |> List.sort))
    let body = JsonObject()
    body.["schema"] <- JsonValue.Create "forma.presentation-registry/1"
    body.["forma"] <- JsonValue.Create(str hooks.["forma"])
    body.["sources"] <- (match hooks.["sources"] with | null -> null | n -> n.DeepClone())
    body.["classes"] <- classes
    body.["attributes"] <- attributes
    body.["properties"] <- properties
    body

let load (path: string) : Registry =
    let text = Files.readText path
    let json = Json.parse text
    let classes =
        fields json.["classes"]
        |> List.map (fun (name, value) ->
            let v = value
            name,
            { Kind = str v.["kind"]
              Root = str v.["root"]
              Tags = items v.["tags"] |> List.map str |> Set.ofList
              Patterns = items v.["patterns"] |> List.map str
              Detached = (match v.["detached"] with | null -> false | d -> d.GetValue<bool>()) })
        |> Map.ofList
    let attributes =
        fields json.["attributes"]
        |> List.map (fun (name, value) ->
            let v = value
            name,
            { Source = str v.["source"]
              Values = fields v.["on"] |> List.map (fun (root, values) -> root, items values |> List.map str |> Set.ofList) |> Map.ofList })
        |> Map.ofList
    let properties = fields json.["properties"] |> List.map (fun (name, roots) -> name, items roots |> List.map str |> Set.ofList) |> Map.ofList
    { Forma = str json.["forma"]; Digest = sha256File path; Classes = classes; Attributes = attributes; Properties = properties; Layouts = items json.["layouts"] }

let contract (registry: Registry) (subject: string) = sprintf "presentation-registry/forma@%s#%s" registry.Forma subject

/// Levenshtein distance, used to suggest registered names for an unknown one.
let private distance (a: string) (b: string) =
    let row0 = [ 0 .. b.Length ]
    a
    |> Seq.fold
        (fun (previous: int list) ca ->
            b
            |> Seq.indexed
            |> Seq.fold
                (fun (row: int list) (j, cb) ->
                    let cost = if ca = cb then 0 else 1
                    let best = List.min [ row.Head + 1; previous.[j + 1] + 1; previous.[j] + cost ]
                    best :: row)
                [ previous.Head + 1 ]
            |> List.rev)
        row0
    |> List.last

let nearest (registry: Registry) (name: string) : string list =
    let root = rootOf name
    let sameRoot = registry.Classes |> Map.toList |> List.filter (fun (_, info) -> info.Root = root) |> List.map fst
    let close =
        registry.Classes
        |> Map.toList
        |> List.map (fun (candidate, _) -> candidate, distance name candidate)
        |> List.filter (fun (_, d) -> d <= max 2 (name.Length / 4))
        |> List.sortBy snd
        |> List.map fst
    sameRoot @ close |> List.distinct |> List.truncate 6
