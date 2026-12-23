/// Layout-family contracts (schema forma.layout-family/1, FCR-R117 to R120). A page claims a family and version
/// with data-layout-id and data-layout-version; the contract, which travels inside the pinned registry, says
/// what the claimed element must be and hold. Only what markup can prove is checked here: the contract marks
/// its other invariants "rendered", and those belong to the rendered gate.
module Forma.Presentation.Layout

open System.Text.Json.Nodes
open Forma.Presentation.Html
open Forma.Presentation.Diagnostics

type Count = { Element: string; Min: int; Max: int option }

type Region =
    { Name: string
      Elements: Set<string>
      Min: int
      Max: int option
      /// "first", "last" or "" for anywhere.
      Position: string
      Contains: Count list
      /// The heading tag the region must open with, or "".
      FirstHeading: string
      /// Regions of the region itself: what its direct children must be. Empty where the contract does not say.
      Regions: Region list
      RefuseOtherChildren: bool }

type Ownership = { Element: string; RequiresChild: string; RequiresParent: string }

type Contract =
    { Id: string
      Version: string
      Status: string
      RootElements: Set<string>
      RootClasses: string list
      Regions: Region list
      RefuseOtherChildren: bool
      SingleHeading: string
      NoSkippedLevels: bool
      Ownership: Ownership list
      /// Tags, or the literal "[data-layout-id]", that may not appear inside the claimed element.
      RefuseInside: string list }

let private str = Json.str
let private integer (node: JsonNode | null) : int option = match node with | null -> None | n -> Some(n.GetValue<int>())
let private flag (node: JsonNode | null) = match node with | null -> false | n -> n.GetValue<bool>()
let private at (name: string) (node: JsonNode | null) : JsonNode | null = match node with | null -> null | n -> n.[name]
let private tags (node: JsonNode | null) = Json.items node |> List.map str

let rec private region (r: JsonNode) : Region =
    { Name = str r.["name"]
      Elements = tags r.["elements"] |> Set.ofList
      Min = integer r.["min"] |> Option.defaultValue 0
      Max = integer r.["max"]
      Position = str r.["position"]
      Contains = Json.items r.["contains"] |> List.map (fun c -> { Element = str c.["element"]; Min = integer c.["min"] |> Option.defaultValue 0; Max = integer c.["max"] })
      FirstHeading = str r.["firstHeading"]
      Regions = Json.items r.["regions"] |> List.map region
      RefuseOtherChildren = str r.["otherChildren"] = "refuse" }

let parse (json: JsonNode) : Contract =
    { Id = str json.["id"]
      Version = str json.["version"]
      Status = str json.["status"]
      RootElements = tags (at "elements" json.["root"]) |> Set.ofList
      RootClasses = tags (at "classes" json.["root"])
      Regions = Json.items json.["regions"] |> List.map region
      RefuseOtherChildren = str json.["otherChildren"] = "refuse"
      SingleHeading = str (at "single" json.["headings"])
      NoSkippedLevels = flag (at "noSkippedLevels" json.["headings"])
      Ownership = Json.items json.["ownership"] |> List.map (fun o -> { Element = str o.["element"]; RequiresChild = str o.["requiresChild"]; RequiresParent = str o.["requiresParent"] })
      RefuseInside = tags json.["refuseInside"] }

let private headingLevel (tag: string) = if tag.Length = 2 && tag.[0] = 'h' && tag.[1] >= '1' && tag.[1] <= '6' then Some(int tag.[1] - int '0') else None
let private list (names: string seq) = names |> Seq.map (sprintf "<%s>") |> String.concat ", "
let private range (min: int) (max: int option) =
    match max with
    | Some m when m = min -> sprintf "exactly %d" min
    | Some m -> sprintf "%d to %d" min m
    | None -> sprintf "at least %d" min

/// Pure. Every way the claimed element departs from its contract.
let private against (contract: Contract) (path: string) (root: Element) : Diagnostic list =
    let subject = sprintf "layout-family/%s@%s" contract.Id contract.Version
    let report id (el: Element) message fix = finding id Error el.Origin path subject message fix
    let inside = descendants root
    let rootShape =
        (if contract.RootElements.Contains root.Tag then []
         else [ report "FORMA-P061" root (sprintf "%s is claimed on <%s>; the contract allows it on %s." contract.Id root.Tag (list contract.RootElements)) "Claim the family on one of those elements." ])
        @ (contract.RootClasses
           |> List.filter (fun c -> not (List.contains c (classes root)))
           |> List.map (fun c -> report "FORMA-P061" root (sprintf "%s needs class '%s' on the claimed element." contract.Id c) (sprintf "Add class '%s'." c)))
    // The regions of one container (the claimed element, or a region that has regions of its own), and then
    // of each region found in it.
    let rec within (container: Element) (place: string) (regions: Region list) (refuse: bool) : Diagnostic list =
        let children = childElements container
        let regionOf (el: Element) = regions |> List.tryFind (fun r -> r.Elements.Contains el.Tag)
        let cardinality =
            regions
            |> List.collect (fun region ->
                let found = children |> List.filter (fun c -> region.Elements.Contains c.Tag)
                let tooFew = found.Length < region.Min
                let tooMany = region.Max |> Option.exists (fun m -> found.Length > m)
                (if tooFew || tooMany then
                    [ report "FORMA-P062" (if tooMany then found.[found.Length - 1] else container)
                          (sprintf "%s has %d '%s' region(s) (%s); the contract asks for %s." contract.Id found.Length region.Name (list region.Elements) (range region.Min region.Max))
                          (sprintf "Give the document %s '%s' region(s) as direct children of %s." (range region.Min region.Max) region.Name place) ]
                 else [])
                // A region of several members comes first only if every member does: together they are the
                // leading children, in order. One member at the top does not place the others.
                @ (let astray (found: Element list) (children: Element list) =
                       List.zip found (List.truncate found.Length children)
                       |> List.tryPick (fun (member', child) -> if obj.ReferenceEquals(member', child) then None else Some member')
                   match region.Position with
                   | "first" ->
                       astray found children
                       |> Option.map (fun el -> report "FORMA-P062" el (sprintf "The '%s' region must come first in %s." region.Name contract.Id) "Move it before every other region; source order is reading order.")
                       |> Option.toList
                   | "last" ->
                       astray (List.rev found) (List.rev children)
                       |> Option.map (fun el -> report "FORMA-P062" el (sprintf "The '%s' region must come last in %s." region.Name contract.Id) "Move it after every other region; source order is reading order.")
                       |> Option.toList
                   | _ -> [])
                @ (found
                   |> List.collect (fun el ->
                       (region.Contains
                        |> List.collect (fun need ->
                            let n = descendants el |> List.filter (fun d -> d.Tag = need.Element) |> List.length
                            if n < need.Min || (need.Max |> Option.exists (fun m -> n > m)) then
                                [ report "FORMA-P062" el (sprintf "The '%s' region holds %d <%s>; the contract asks for %s." region.Name n need.Element (range need.Min need.Max)) (sprintf "Give it %s <%s>." (range need.Min need.Max) need.Element) ]
                            else []))
                       @ (if region.FirstHeading = "" then []
                          else
                              match descendants el |> List.tryFind (fun d -> (headingLevel d.Tag).IsSome) with
                              | Some h when h.Tag = region.FirstHeading -> []
                              | Some h -> [ report "FORMA-P064" h (sprintf "A '%s' region opens with <%s>; the contract asks for <%s>." region.Name h.Tag region.FirstHeading) (sprintf "Open the region with <%s>." region.FirstHeading) ]
                              | None -> [ report "FORMA-P064" el (sprintf "A '%s' region has no heading; the contract asks for <%s>." region.Name region.FirstHeading) (sprintf "Open the region with <%s>." region.FirstHeading) ]))))
        let strangers =
            if not refuse then []
            else
                children
                |> List.filter (fun c -> (regionOf c).IsNone)
                |> List.map (fun c ->
                    report "FORMA-P063" c (sprintf "<%s> is not a region of %s in %s. Its regions there are %s." c.Tag contract.Id place (regions |> List.map (fun r -> sprintf "%s (%s)" r.Name (list r.Elements)) |> String.concat "; "))
                        "Put the content inside one of the family's regions, or do not claim this family.")
        let deeper =
            children
            |> List.collect (fun c ->
                match regionOf c with
                | Some r when not r.Regions.IsEmpty -> within c (sprintf "the '%s' region" r.Name) r.Regions r.RefuseOtherChildren
                | _ -> [])
        cardinality @ strangers @ deeper
    let headings =
        let all = inside |> List.choose (fun d -> headingLevel d.Tag |> Option.map (fun level -> d, level))
        let single =
            if contract.SingleHeading = "" then []
            else
                all
                |> List.filter (fun (d, _) -> d.Tag = contract.SingleHeading)
                |> (fun matches -> if matches.IsEmpty then [] else matches.Tail)
                |> List.map (fun (d, _) -> report "FORMA-P064" d (sprintf "%s allows one <%s>; this is another." contract.Id contract.SingleHeading) "Keep one title; make this a lower-level heading.")
        let skipped =
            if not contract.NoSkippedLevels then []
            else
                all
                |> List.pairwise
                |> List.filter (fun ((_, before), (_, after)) -> after > before + 1)
                |> List.map (fun ((_, before), (d, after)) -> report "FORMA-P064" d (sprintf "Heading level jumps from h%d to h%d." before after) (sprintf "Use h%d here, or add the missing level above it." (before + 1)))
        single @ skipped
    let ownership =
        contract.Ownership
        |> List.collect (fun rule ->
            let needsChild =
                if rule.RequiresChild = "" then []
                else
                    inside
                    |> List.filter (fun d -> d.Tag = rule.Element && not (childElements d |> List.exists (fun c -> c.Tag = rule.RequiresChild)))
                    |> List.map (fun d -> report "FORMA-P065" d (sprintf "<%s> has no <%s>." rule.Element rule.RequiresChild) (sprintf "Give every <%s> a <%s>." rule.Element rule.RequiresChild))
            let needsParent =
                if rule.RequiresParent = "" then []
                else
                    (root :: inside)
                    |> List.collect (fun parent -> if parent.Tag = rule.RequiresParent then [] else childElements parent |> List.filter (fun c -> c.Tag = rule.Element))
                    |> List.map (fun d -> report "FORMA-P065" d (sprintf "<%s> is not inside a <%s>." rule.Element rule.RequiresParent) (sprintf "Put it directly inside the <%s> it belongs to." rule.RequiresParent))
            needsChild @ needsParent)
    let nested =
        inside
        |> List.filter (fun d -> contract.RefuseInside |> List.exists (fun refused -> if refused = "[data-layout-id]" then has "data-layout-id" d else d.Tag = refused))
        |> List.map (fun d ->
            report "FORMA-P066" d (sprintf "<%s%s> may not sit inside %s." d.Tag (if has "data-layout-id" d then " data-layout-id" else "") contract.Id) "One document per claim: move it outside the claimed element.")
    rootShape @ within root "the claimed element" contract.Regions contract.RefuseOtherChildren @ headings @ ownership @ nested

/// Every claim in the document, judged. A family or version the registry does not hold fails closed.
let findings (formaVersion: string) (contracts: Contract list) (path: Element -> string) (all: Element list) : Diagnostic list =
    all
    |> List.filter (has "data-layout-id")
    |> List.collect (fun el ->
        let id = attr "data-layout-id" el |> Option.defaultValue ""
        let version = attr "data-layout-version" el
        let known = contracts |> List.filter (fun c -> c.Id = id)
        let subject = sprintf "presentation-registry/forma@%s#layouts" formaVersion
        match version, known with
        | None, _ ->
            // A claim with no version is the catalog's label on a specimen, not a contract claim: nothing is checked and nothing is promised.
            [ finding "FORMA-P067" Info el.Origin (path el) subject (sprintf "'%s' is named without data-layout-version, so no family contract is checked for it." id)
                  (if known.IsEmpty then "" else sprintf "To have it checked, add data-layout-version=\"%s\"." (known |> List.map (fun c -> c.Version) |> List.max)) ]
        | Some _, [] ->
            [ finding "FORMA-P060" Error el.Origin (path el) subject (sprintf "'%s' has no layout-family contract in Forma %s." id formaVersion) "Claim a family that has a contract, or remove the claim. A family in the catalog without a contract cannot be claimed."
              |> withAlternatives (contracts |> List.map (fun c -> c.Id) |> List.distinct) ]
        | Some v, _ ->
            match known |> List.tryFind (fun c -> c.Version = v) with
            | None ->
                [ finding "FORMA-P060" Error el.Origin (path el) subject (sprintf "'%s' has no version '%s' in Forma %s." id v formaVersion) "Claim a version this Forma release holds; migrate the page when the contract's version changes."
                  |> withAlternatives (known |> List.map (fun c -> c.Version)) ]
            | Some contract -> against contract (path el) el)
