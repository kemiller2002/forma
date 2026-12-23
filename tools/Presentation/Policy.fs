/// The consumer policy (schema forma.presentation-policy/1). It names the
/// pinned registry, the only stylesheets and scripts a page may load, reviewed
/// exceptions, and the Limen view contract. A protected build passes the
/// policy's own digest from outside the repository being checked.
module Forma.Presentation.Policy

open System.IO
open System.Text.Json.Nodes

type Asset = { Href: string; Sha256: string }

type Exception =
    { Class: string
      Rule: string
      Rationale: string
      Owner: string
      ApprovedBy: string
      Expires: string }

type ViewContract =
    { Scalars: Set<string>
      Lists: Map<string, Set<string>>
      Events: Set<string> }

type Policy =
    { Path: string
      Digest: string
      RegistrySha256: string
      Stylesheets: Asset list
      Scripts: Asset list
      Exceptions: Exception list
      /// Presentation extensions the page may use (FCR-R110), each pinned by digest.
      Extensions: (Asset * Extension.Extension option) list
      /// The authoring profile the policy claims: "" is compatibility (authored HTML is validated),
      /// "forma-strict-source/1" is strict (pages are compiled from approved compositions only).
      Profile: string
      /// Composition libraries a strict build may use, each pinned by digest (FCR-R128).
      Libraries: Asset list
      /// SHA-256 digests of the SVG files the policy's owner approves ("images": [{ "href", "sha256" }]).
      /// The compiler does not read an SVG; it carries one only if its bytes are these.
      ApprovedImages: Set<string>
      View: ViewContract option }

let private str = Json.str
let private items = Json.items
let private fields = Json.fields

let private asset (node: JsonNode | null) = match node with | null -> { Href = ""; Sha256 = "" } | n -> { Href = str n.["href"]; Sha256 = str n.["sha256"] }

/// Reads a Limen view contract (limen docs/28-view-contracts.md).
let loadView (path: string) : ViewContract =
    let json = Json.parse (Files.readText path)
    let view = fields json.["view"]
    let isList (value: JsonNode) = match value with | :? JsonObject as o -> o.ContainsKey "list" | _ -> false
    { Scalars = view |> List.filter (snd >> isList >> not) |> List.map fst |> Set.ofList
      Lists =
        view
        |> List.filter (snd >> isList)
        |> List.map (fun (name, value) -> name, fields value.["list"] |> List.map fst |> Set.ofList)
        |> Map.ofList
      Events = fields json.["events"] |> List.map fst |> Set.ofList }

let load (path: string) : Policy =
    let text = Files.readText path
    let json = Json.parse text
    let directory = Path.GetDirectoryName(Path.GetFullPath path) |> Option.ofObj |> Option.defaultValue "."
    { Path = path
      Digest = Registry.sha256File path
      RegistrySha256 = (match json.["registry"] with | null -> "" | r -> str r.["sha256"])
      Stylesheets = items json.["stylesheets"] |> List.map asset
      Scripts = items json.["scripts"] |> List.map asset
      Exceptions =
        items json.["exceptions"]
        |> List.map (fun e ->
            { Class = str e.["class"]; Rule = str e.["rule"]; Rationale = str e.["rationale"]; Owner = str e.["owner"]
              ApprovedBy = str e.["approvedBy"]; Expires = str e.["expires"] })
      Extensions =
        items json.["extensions"]
        |> List.map (fun e ->
            let pinned = asset e
            let file = Path.Combine(directory, pinned.Href)
            pinned, (if File.Exists file && Registry.sha256File file = pinned.Sha256 then Some(Extension.load file) else None))
      Profile = str json.["profile"]
      Libraries = items json.["libraries"] |> List.map (fun l -> let pinned = asset l in { pinned with Href = Path.Combine(directory, pinned.Href) })
      ApprovedImages = items json.["images"] |> List.map (fun i -> (asset i).Sha256.ToLowerInvariant()) |> List.filter ((<>) "") |> Set.ofList
      View = (match str json.["viewContract"] with | "" -> None | relative -> Some(loadView (Path.Combine(directory, relative)))) }
