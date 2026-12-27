/// Static validation of canonical Forma HTML against the registry and policy.
/// Pure: a document tree in, findings out. Rendered behaviour (reflow,
/// alignment, contrast, focus, action outcomes) is outside this module and
/// needs a browser.
module Forma.Presentation.Validate

open System
open System.IO
open Forma.Presentation.Html
open Forma.Presentation.Diagnostics
open Forma.Presentation.Registry
open Forma.Presentation.Policy

type Context =
    { Registry: Registry
      Policy: Policy
      Today: string
      /// Directory that relative asset references resolve against; None skips digest checks.
      AssetRoot: string option }

/// What an element inherits from its ancestors.
type private Scope =
    { Path: string
      Roots: Set<string>
      /// Root classes of presentation extensions that an ancestor carries.
      ExtensionRoots: Set<string>
      InForm: bool
      InLabel: bool
      Conditional: bool
      /// Field names of the enclosing data-each list.
      Fields: Set<string>
      /// True inside a data-each template: Limen resolves keys there against the item only.
      InItem: bool }

type private Document =
    { Ids: Map<string, int>
      LabelTargets: Set<string> }

let private urlAttributes = set [ "href"; "src"; "action"; "formaction"; "poster"; "cite"; "data" ]
let private safeSchemes = set [ "http"; "https"; "mailto"; "tel" ]
let private forbiddenBindings = set [ "style"; "srcdoc"; "srcset"; "imagesrcset"; "ping"; "is"; "http-equiv"; "attributename" ]
let private referenceAttributes = [ "for"; "aria-labelledby"; "aria-describedby"; "aria-controls"; "popovertarget"; "commandfor"; "list" ]

/// The scheme a browser would act on. A browser decodes character references before it reads the URL, and
/// drops tabs, newlines and other controls; judging the raw text let "java&#x73;cript:" and
/// "javascript&colon;" through (adversarial trial of 2026-12-22). A reference this decoder does not know,
/// standing before the path, could decode to anything, so it is reported as a scheme of its own, which no
/// policy allows.
let scheme (url: string) =
    // The compiler's own decoder, the one the writer uses: the runtime's took `&#+58;` for a colon, so the
    // rule saw a scheme where the page and every browser had none (seventh round).
    let decoded = Html.decoded url
    let trimmed = decoded.Trim().ToLowerInvariant() |> String.filter (fun c -> c > ' ' && c <> '\u00a0' && not (Char.IsControl c))
    // Not cut at '#': a numeric reference contains one.
    let head = match trimmed.IndexOfAny [| '/'; '?' |] with | -1 -> trimmed | i -> trimmed.Substring(0, i)
    // Only before the colon, where a scheme could hide in it: after one, or with none, an ampersand is part
    // of an address (`mailto:r&d@…`, `R&D.html` were refused; sixth round).
    let undecoded = System.Text.RegularExpressions.Regex.IsMatch(head, "^[^:]*&#?[a-z0-9]+;?[^:]*:")
                    // A finished reference this decoder left alone could be the colon itself (`&colon;`).
                    || System.Text.RegularExpressions.Regex.IsMatch(head, "&#?[a-z0-9]+;")
    // `http:` or `https:` without `//` and a host is no absolute address: a browser on a page of that scheme
    // reads the rest as relative (`http:#nowhere` is a fragment, `http:../x.svg` a file elsewhere), and
    // otherwise cannot read it at all (sixth round). The same for a host no parser accepts.
    let malformed =
        (trimmed.StartsWith "http:" || trimmed.StartsWith "https:")
        && (not (System.Text.RegularExpressions.Regex.IsMatch(trimmed, "^https?://[^/?#\\\\@:]")) || not (Uri.IsWellFormedUriString(trimmed, UriKind.Absolute)) && not (Uri.TryCreate(trimmed, UriKind.Absolute) |> fst))
    // "//host/x" names another host with the page's own scheme, and a browser reads a backslash there as a
    // slash, so "/\\host/x" does too. Neither has a colon, and both were taken for local paths: an image
    // so addressed was fetched from another origin as the page opened (adversarial trial, fourth round).
    let slash (c: char) = c = '/' || c = '\\'
    let networkPath = trimmed.Length >= 2 && slash trimmed.[0] && slash trimmed.[1]
    match trimmed.IndexOf ':' with
    | _ when networkPath -> Some "network-path"
    | _ when undecoded -> Some "character-reference"
    | _ when malformed -> Some "malformed-address"
    | -1 -> None
    | i when trimmed.Substring(0, i) |> Seq.forall (fun c -> Char.IsLetterOrDigit c || c = '+' || c = '-' || c = '.') -> Some(trimmed.Substring(0, i))
    | _ -> None

let private segment (el: Element) =
    match classes el with
    | c :: _ -> el.Tag + "." + c
    | [] -> match attr "id" el with | Some id when id <> "" -> el.Tag + "#" + id | _ -> el.Tag

/// An address as a browser takes it: references decoded, then the white space around it dropped. Judged as
/// typed, `&#35;` was not `#` and ` #nowhere` was not a reference (adversarial trial, fourth round).
/// A browser also drops every control character and space at either end, and every tab and line break inside
/// (fifth round: `&#1;#nowhere` was a reference to nothing).
let private address (value: string) : string =
    (decoded value) |> String.filter (fun c -> c <> '\t' && c <> '\n' && c <> '\r') |> fun s -> s.Trim([| for c in '\000' .. ' ' -> c |])

/// The same for a reference to a place in the page, with the end left as typed: not every browser drops a
/// space or control after a fragment, so `#x ` reached `x` in two browsers and nothing in the third.
let private fragmentAddress (value: string) : string =
    (decoded value) |> String.filter (fun c -> c <> '\t' && c <> '\n' && c <> '\r') |> fun s -> s.TrimStart([| for c in '\000' .. ' ' -> c |])

let private hasText (el: Element) = visible (textOf (Element el)) <> ""

let private named (el: Element) =
    hasText el
    || [ "aria-label"; "aria-labelledby"; "title"; "data-text"; "data-bind-aria-label" ] |> List.exists (fun n -> attr n el |> Option.exists (fun v -> visible v <> ""))
    || descendants el |> List.exists (fun d -> (d.Tag = "img" && attr "alt" d |> Option.exists (fun v -> visible v <> "")) || has "data-text" d)

let private extensions (ctx: Context) : Extension.Extension list = ctx.Policy.Extensions |> List.choose snd

let private classFindings (ctx: Context) (scope: Scope) (el: Element) (roots: Set<string>) : Diagnostic list =
    let registry = ctx.Registry
    classes el
    |> List.collect (fun name ->
        if name.StartsWith "forma-" then
            match Map.tryFind name registry.Classes with
            | None ->
                [ finding "FORMA-P001" Error el.Origin scope.Path (contract registry "classes")
                      (sprintf "Class '%s' is not a Forma %s class." name registry.Forma)
                      "Use a registered class, or record the missing capability as a Forma gap. Do not invent Forma classes."
                  |> withAlternatives (nearest registry name) ]
            | Some info when info.Kind <> "root" && not info.Detached && not (roots.Contains info.Root) ->
                [ finding "FORMA-P003" Error el.Origin scope.Path (contract registry info.Root)
                      (sprintf "'%s' is used outside its component '%s'." name info.Root)
                      (sprintf "Place it on or inside an element with class '%s'." info.Root)
                  |> withExamples (info.Patterns |> List.map ((+) "patterns/")) ]
            | Some info when not info.Tags.IsEmpty && not (info.Tags.Contains el.Tag) ->
                [ finding "FORMA-P012" Warning el.Origin scope.Path (contract registry name)
                      (sprintf "'%s' is on <%s>; canonical patterns use it on %s." name el.Tag (info.Tags |> Seq.map (sprintf "<%s>") |> String.concat ", "))
                      "Check that the native semantics still match the pattern."
                  |> withExamples (info.Patterns |> List.map ((+) "patterns/")) ]
            | Some _ -> []
        else
            match extensions ctx |> List.tryFind (fun x -> x.Classes.ContainsKey name) with
            | Some extension ->
                // Whether the extension is in force is reported once for the page (extensionFindings); here, only misuse.
                let declared = extension.Classes.[name]
                let contract = sprintf "presentation-extension/%s@%s" extension.Name extension.Version
                (if not declared.Elements.IsEmpty && not (declared.Elements.Contains el.Tag) then
                    [ finding "FORMA-P096" Error el.Origin scope.Path contract
                          (sprintf "Extension class '%s' is on <%s>; the extension declares it for %s." name el.Tag (declared.Elements |> Seq.map (sprintf "<%s>") |> String.concat ", "))
                          "Use the element the extension declares, or have the extension reviewed again." ]
                 else [])
                @ (if declared.Kind = "part" && not (scope.ExtensionRoots.Contains declared.Of) && not (classes el |> List.contains declared.Of) then
                    [ finding "FORMA-P096" Error el.Origin scope.Path contract
                          (sprintf "Extension class '%s' is used outside its component '%s'." name declared.Of)
                          (sprintf "Place it on or inside an element with class '%s'." declared.Of) ]
                   else [])
            | None ->
            match ctx.Policy.Exceptions |> List.tryFind (fun e -> e.Class = name && e.Rule = "FORMA-P002") with
            | Some e when e.ApprovedBy.Trim() = "" || e.ApprovedBy = e.Owner ->
                [ finding "FORMA-P091" Error el.Origin scope.Path "presentation-policy/1#exceptions"
                      (sprintf "The exception for class '%s' has no approver other than its owner." name)
                      "An exception needs rule, rationale, owner, expiry and an approver who is not the author." ]
            | Some e when e.Expires <> "" && String.CompareOrdinal(e.Expires, ctx.Today) < 0 ->
                [ finding "FORMA-P092" Error el.Origin scope.Path "presentation-policy/1#exceptions"
                      (sprintf "The exception for class '%s' expired on %s." name e.Expires)
                      "Remove the class or have the exception reviewed again." ]
            | Some e ->
                [ finding "FORMA-P090" Info el.Origin scope.Path "presentation-policy/1#exceptions"
                      (sprintf "Class '%s' is allowed by an exception owned by %s until %s." name e.Owner e.Expires) "" ]
            | None ->
                [ finding "FORMA-P002" Error el.Origin scope.Path (contract registry "classes")
                      (sprintf "Class '%s' is not a Forma class." name)
                      "Use a Forma component or composition. If Forma cannot express this, record the gap; an application class needs a reviewed policy exception." ])

let private attributeFindings (ctx: Context) (scope: Scope) (el: Element) (roots: Set<string>) : Diagnostic list =
    let registry = ctx.Registry
    let ownRoots = classes el |> List.map rootOf |> List.distinct
    el.Attrs
    |> List.collect (fun (name, value) ->
        let value = defaultArg value ""
        if name = "style" then
            let properties, other = styleProperties value
            let unregistered = properties |> List.filter (fun p -> Map.tryFind p registry.Properties |> Option.forall (fun readers -> not (readers.Contains "*") && Set.isEmpty (Set.intersect readers roots)))
            if not other && unregistered.IsEmpty then [] else
            [ finding "FORMA-P004" Error el.Origin scope.Path "presentation-policy/1#styles" (if other then "Inline style may only set a component's input custom properties, not CSS properties." else sprintf "Inline style sets %s, which no component in scope reads." (String.concat ", " unregistered))
                  "Express the intent with a Forma component, attribute or token. Appearance lives in pinned stylesheets." ]
        elif name.StartsWith "on" && name.Length > 2 && name |> Seq.forall Char.IsLetter then
            [ finding "FORMA-P007" Error el.Origin scope.Path "presentation-policy/1#scripts" (sprintf "Inline event handler '%s' is not allowed." name)
                  "Declare the action with Limen: data-event on the element, handled by the application engine." ]
        elif urlAttributes.Contains name && (scheme value |> Option.exists (safeSchemes.Contains >> not)) && not (el.Tag = "img" && name = "src" && value.StartsWith "data:image/")
             // An empty data URL is the placeholder an image carries until Limen binds its real source.
             && not (el.Tag = "img" && name = "src" && value = "data:," && el.Attrs |> List.exists (fun (n, _) -> n = "data-bind-src")) then
            [ finding "FORMA-P008" Error el.Origin scope.Path "presentation-policy/1#urls" (sprintf "URL scheme in %s=\"%s\" is not allowed." name value)
                  "Use http, https, mailto, tel, a relative URL or a fragment." ]
        elif isFormaAttribute name then
            match Map.tryFind name registry.Attributes with
            | None ->
                [ finding "FORMA-P010" Error el.Origin scope.Path (contract registry "attributes") (sprintf "Attribute '%s' is not a Forma %s attribute." name registry.Forma)
                      "Use a registered attribute."
                  |> withAlternatives (registry.Attributes |> Map.toList |> List.map fst |> List.filter (fun a -> a.Contains(name.Substring 11) || name.Contains(a.Substring 11)) |> List.truncate 6) ]
            | Some info ->
                // "<tag>" holds uses the stylesheet defines on a native element type with no Forma class.
                let applicable = ownRoots @ [ sprintf "<%s>" el.Tag; "*" ] |> List.choose (fun r -> Map.tryFind r info.Values)
                // Legal values are the component's own plus the element-independent ones. The
                // attribute is open (any value) only when no applicable definition enumerates values.
                let legal = applicable |> List.fold Set.union Set.empty
                if applicable.IsEmpty then
                    [ finding "FORMA-P011" Error el.Origin scope.Path (contract registry name)
                          (sprintf "'%s' is not defined for %s." name (if ownRoots.IsEmpty then "an element with no Forma class" else String.concat ", " ownRoots))
                          "Put the attribute on a component that defines it."
                      |> withAlternatives (info.Values |> Map.toList |> List.map fst |> List.filter ((<>) "*") |> List.truncate 8) ]
                elif legal.IsEmpty || legal.Contains value then []
                else
                    [ finding "FORMA-P011" Error el.Origin scope.Path (contract registry name)
                          (sprintf "'%s' is not a legal value of %s here." value name) "Use one of the listed values."
                      |> withAlternatives (Set.toList legal) ]
        elif name.StartsWith "data-bind-" then
            let target = name.Substring 10
            if forbiddenBindings.Contains target || target.StartsWith "on" then
                [ finding "FORMA-P033" Error el.Origin scope.Path "limen/binding-policy" (sprintf "Limen refuses to bind '%s'." target)
                      "Bind a data-* attribute or a boolean state and style it in Forma CSS." ]
            elif target = "class" then
                [ finding "FORMA-P036" Warning el.Origin scope.Path "limen/binding-policy"
                      "data-bind-class projects class names at run time; this check cannot see their values."
                      "Prefer a registered data-forma-* attribute. Otherwise the engine must only project registered classes, verified by an engine test." ]
            else []
        else [])

let private limenFindings (ctx: Context) (scope: Scope) (el: Element) : Diagnostic list =
    let limen = "limen/view-contract"
    let placement =
        [ "data-if"; "data-each" ]
        |> List.filter (fun n -> has n el && el.Tag <> "template")
        |> List.map (fun n -> finding "FORMA-P030" Error el.Origin scope.Path "limen/templates" (sprintf "%s is only valid on <template>." n) (sprintf "Wrap the element in <template %s=\"…\">." n))
    let keyed =
        if has "data-each" el && not (has "data-key" el) then
            [ finding "FORMA-P031" Error el.Origin scope.Path "limen/templates" "data-each needs data-key." "Add data-key naming the field that identifies each row." ]
        else []
    let singleRoot =
        if el.Tag = "template" && (has "data-if" el || has "data-each" el)
           && ((childElements el).Length <> 1 || el.Children |> List.exists (function Text t -> t.Trim() <> "" | _ -> false)) then
            [ finding "FORMA-P032" Error el.Origin scope.Path "limen/templates" "A Limen template must contain exactly one root element." "Wrap the content in one element." ]
        else []
    let references =
        match ctx.Policy.View with
        | None -> []
        | Some view ->
            let unknown (kind: string) (name: string) (known: Set<string>) =
                finding "FORMA-P034" Error el.Origin scope.Path limen (sprintf "%s '%s' is not in the view contract." kind name) "Use a declared name, or add it to the application's view contract with the engine change that provides it."
                |> withAlternatives (known |> Set.toList |> List.filter (fun (k: string) -> k.Contains(name: string) || name.Contains k) |> List.truncate 6)
            // Inside a list item Limen reads the item's fields only: a page-level key there throws (text, attribute) or is silently false (data-if).
            let keys = if scope.InItem then scope.Fields else view.Scalars
            let outOfScope (name: string) =
                finding "FORMA-P037" Error el.Origin scope.Path limen (sprintf "Projection key '%s' is a page-level key used inside a list item, where only the item's fields exist. Under Limen a text or attribute binding to it stops the page and a data-if on it is never true." name) "Move the element outside the data-each template, or have the engine provide the value as a field of each item."
                |> withAlternatives (scope.Fields |> Set.toList |> List.filter (fun (k: string) -> k.Contains(name: string) || name.Contains k) |> List.truncate 6)
            let key (value: string) = if scope.InItem && view.Scalars.Contains value then [ outOfScope value ] else [ unknown "Projection key" value keys ]
            el.Attrs
            |> List.collect (fun (name, value) ->
                let value = defaultArg value ""
                match name with
                | "data-event" | "data-rich-event" when not (view.Events.Contains value) -> [ unknown "Event" value view.Events ]
                | "data-each" when not (view.Lists.ContainsKey value) -> [ unknown "List" value (view.Lists |> Map.toList |> List.map fst |> Set.ofList) ]
                | "data-key" ->
                    match attr "data-each" el |> Option.bind (fun list -> Map.tryFind list view.Lists) with
                    | Some fields when not (fields.Contains value) -> [ unknown "Field" value fields ]
                    | _ -> []
                | "data-text" | "data-if" when not (keys.Contains value) -> key value
                | n when n.StartsWith "data-bind-" && not (keys.Contains value) -> key value
                | _ -> [])
    placement @ keyed @ singleRoot @ references

let private assetFindings (ctx: Context) (scope: Scope) (el: Element) : Diagnostic list =
    let digest (asset: Asset) (reference: string) =
        match ctx.AssetRoot with
        | Some root when asset.Sha256 <> "" ->
            let path = Path.Combine(root, reference)
            if not (File.Exists path) then
                [ finding "FORMA-P041" Error el.Origin scope.Path "presentation-policy/1#assets" (sprintf "Pinned asset '%s' is missing." reference) "Install the pinned asset." ]
            elif sha256File path <> asset.Sha256 then
                [ finding "FORMA-P041" Error el.Origin scope.Path "presentation-policy/1#assets" (sprintf "Asset '%s' does not match its pinned digest." reference) "Reinstall the pinned release; do not edit installed assets." ]
            else []
        | _ -> []
    match el.Tag with
    | "style" ->
        [ finding "FORMA-P005" Error el.Origin scope.Path "presentation-policy/1#styles" "Style elements are not allowed." "Appearance lives in the pinned stylesheets named by the policy." ]
    | "script" ->
        match attr "src" el |> Option.bind (fun src -> ctx.Policy.Scripts |> List.tryFind (fun s -> s.Href = src)) with
        | Some asset -> digest asset asset.Href
        | None ->
            [ finding "FORMA-P006" Error el.Origin scope.Path "presentation-policy/1#scripts" "This script is not named by the policy." "Only the pinned Limen kernel and scripts listed in the policy may load. Behaviour belongs to the application engine." ]
    | "link" when attr "rel" el |> Option.exists (fun rel -> rel.ToLowerInvariant().Split(' ') |> Array.contains "stylesheet") ->
        let href = attr "href" el |> Option.defaultValue ""
        let fromExtension = extensions ctx |> List.tryFind (fun x -> x.StylesheetHref = href) |> Option.map (fun x -> { Href = x.StylesheetHref; Sha256 = x.StylesheetSha256 })
        match ctx.Policy.Stylesheets |> List.tryFind (fun s -> s.Href = href) |> Option.orElse fromExtension with
        | Some asset -> digest asset href
        | None ->
            [ finding "FORMA-P009" Error el.Origin scope.Path "presentation-policy/1#stylesheets" (sprintf "Stylesheet '%s' is not named by the policy." href) "Pages load only the pinned Forma and brand stylesheets."
              |> withAlternatives (ctx.Policy.Stylesheets |> List.map (fun s -> s.Href)) ]
    | _ -> []

/// `routed`: the page may have a script that routes `#/` and `#!` addresses; a strict page has none.
let private semanticFindings (routed: bool) (doc: Document) (scope: Scope) (el: Element) : Diagnostic list =
    let a11y = "forma/accessibility-obligations"
    let image =
        if el.Tag = "img" && not (has "alt" el) && not (has "data-bind-alt" el) then
            [ finding "FORMA-P020" Error el.Origin scope.Path a11y "Image has no alt attribute." "Give a text alternative, or alt=\"\" for decoration." ]
        else []
    // Limen 0.9.1 sets a select's value before it renders list-driven options, so the value does not apply.
    let listSelect =
        let listOptions = childElements el |> List.exists (fun c -> c.Tag = "template" && has "data-each" c)
        let optionSelected = descendants el |> List.exists (fun d -> d.Tag = "option" && has "data-bind-selected" d)
        if el.Tag = "select" && has "data-bind-value" el && listOptions && not optionSelected then
            [ finding "FORMA-P025" Warning el.Origin scope.Path "limen/bindings#select" "data-bind-value on a select whose options come from data-each does not show the current value under Limen 0.9.1." "Bind data-bind-selected on each option to a boolean field of the list item." ]
        else []
    let name =
        match el.Tag with
        | "a" | "button" | "summary" when not (named el) ->
            [ finding "FORMA-P021" Error el.Origin scope.Path a11y (sprintf "<%s> has no accessible name." el.Tag) "Add visible text or aria-label." ]
        | "input" | "select" | "textarea" ->
            let kind = attr "type" el |> Option.defaultValue "text"
            let labelled =
                scope.InLabel
                || (attr "id" el |> Option.exists doc.LabelTargets.Contains)
                || [ "aria-label"; "aria-labelledby"; "data-bind-aria-label" ] |> List.exists (fun n -> attr n el |> Option.exists (fun v -> v.Trim() <> ""))
            // Nobody reaches a control that is hidden from assistive technology and out of the tab order (a script's
            // data channel), so it has no name to give. Both must be fixed in the source, not bound.
            let unreachable =
                attr "aria-hidden" el = Some "true"
                && (attr "tabindex" el |> Option.exists (fun t -> t.Trim().StartsWith "-"))
                && not (has "data-bind-aria-hidden" el || has "data-bind-tabindex" el)
            if labelled || unreachable || List.contains kind [ "hidden"; "submit"; "reset"; "button" ] then []
            else [ finding "FORMA-P021" Error el.Origin scope.Path a11y (sprintf "<%s> has no label." el.Tag) "Associate a <label for> with the control's id, as the Forma field pattern does." |> withExamples [ "patterns/field.html" ] ]
        | _ -> []
    // An id is compared and referenced as written, and a browser decodes it first and splits references on
    // any white space: "t&#49;" is "t1" there, and an id with a tab in it is two references that find nothing.
    let unplain =
        match attr "id" el with
        // Nor a character a link to it would have to encode: `%`, a quote, an angle bracket or a backtick.
        // A browser encodes the fragment and then looks, so such an id was unreachable, or another id was
        // reached in its place. Nor one a reader cannot see (sixth round).
        | Some id when id = "" || visible id = "" || id |> Seq.exists (fun ch -> ch = '&' || ch = '%' || ch = '"' || ch = '<' || ch = '>' || ch = '`' || Char.IsWhiteSpace ch || Char.IsControl ch) ->
            [ finding "FORMA-P022" Error el.Origin scope.Path a11y (sprintf "id '%s' is empty, or holds white space, a character reference or a character a link would have to encode." id) "Use a plain id: letters, digits, hyphens and underscores." ]
        | _ -> []
    let duplicate =
        match attr "id" el with
        | Some id when Map.tryFind id doc.Ids |> Option.exists (fun n -> n > 1) ->
            if scope.Conditional then
                [ finding "FORMA-P022" Warning el.Origin scope.Path a11y (sprintf "id '%s' is repeated inside a Limen conditional; uniqueness depends on the branches never rendering together, which is not checked." id) "Prefer unique ids, or keep the repeated id in mutually exclusive data-if branches." ]
            else
                [ finding "FORMA-P022" Error el.Origin scope.Path a11y (sprintf "id '%s' is used more than once." id) "Make ids unique so label and aria references resolve." ]
        | _ -> []
    let dangling =
        let targets =
            (referenceAttributes |> List.collect (fun n -> attr n el |> Option.map (fun v -> (decoded v).Split([| ' '; '\t'; '\n'; '\r'; '\012' |], StringSplitOptions.RemoveEmptyEntries) |> List.ofArray |> List.map (fun id -> n, id)) |> Option.defaultValue []))
            @ (match attr "href" el |> Option.map fragmentAddress with | Some h when h.StartsWith "#" && h.Length > 1 && (not routed || (not (h.StartsWith "#/") && not (h.StartsWith "#!"))) -> [ "href", h.Substring 1 ] | _ -> [])
        targets
        |> List.filter (fun (_, id) -> not (doc.Ids.ContainsKey id))
        |> List.map (fun (n, id) -> finding "FORMA-P023" Error el.Origin scope.Path a11y (sprintf "%s refers to '%s', which does not exist in this document." n id) "Point at an existing id.")
    let dead =
        let bound = [ "data-event"; "data-rich-event"; "popovertarget"; "commandfor"; "disabled"; "data-bind-href"; "data-dialog" ] |> List.exists (fun n -> has n el)
        // An empty href reloads the current page. That is the declared outcome of the start-up
        // screen's recovery action (patterns/startup.html) and a dead link everywhere else.
        let reloads = attr "href" el = Some "" && scope.Path.Contains "forma-startup__problem"
        // The same recovery action for an application whose address carries state after '#': an empty href
        // would drop it, so the host's start-up script reloads on a button that declares the action.
        let hostReloads = attr "data-forma-action" el = Some "reload" && scope.Path.Contains "forma-startup__problem"
        match el.Tag with
        | "a" when not bound && not reloads && (attr "href" el |> Option.forall (fun h -> address h = "" || address h = "#")) ->
            [ finding "FORMA-P024" Error el.Origin scope.Path "forma/action-outcomes" "Link has no destination." "Give it an href, or use a button bound with data-event." ]
        // A character-grid key names its action for the host (patterns/character-grid.html); the registry
        // holds the legal values, so an unknown one is already refused (FORMA-P011).
        | "button" when List.contains "forma-character-grid__key" (classes el) && has "data-forma-action" el -> []
        | "button" when not bound && not hostReloads ->
            let kind = attr "type" el |> Option.defaultValue "submit"
            if scope.InForm && (kind = "submit" || kind = "reset") then []
            else [ finding "FORMA-P024" Error el.Origin scope.Path "forma/action-outcomes" "Button has no effect: it is not a form submit or reset and has no declared action." "Bind it with data-event, use a native form action, or remove it. Every enabled action needs an observable outcome." ]
        | _ -> []
    // A main outside every Forma shell supplies no gutter; its content needs a container to keep
    // off the viewport edge (round-4 holdout H29).
    let gutter =
        let framed (child: Element) =
            child.Tag = "template" || has "data-forma-fill" child
            || (classes child |> List.exists (fun c -> List.contains c [ "forma-container"; "forma-site"; "forma-app-shell"; "forma-section"; "forma-startup" ]))
        let unframed = childElements el |> List.filter (framed >> not)
        if el.Tag = "main" && not (scope.Path.Contains "forma-") && not (List.isEmpty unframed) then
            [ finding "FORMA-P026" Error unframed.Head.Origin scope.Path "forma/page-frame" "Content sits directly in <main> with no page frame, so it touches the edge of the screen." "Wrap the content of <main> in an element with class forma-container (data-forma-width sets its width), or use the site or application shell."
              |> withExamples [ "patterns/container.html" ] ]
        else []
    image @ listSelect @ name @ unplain @ duplicate @ dangling @ dead @ gutter

let rec private walk (ctx: Context) (doc: Document) (scope: Scope) (el: Element) : Diagnostic list =
    // Only a block or modifier class opens a component; an element class does not place itself.
    let roots = classes el |> List.filter (fun c -> c.StartsWith "forma-" && not (c.Contains "__")) |> List.map rootOf |> Set.ofList |> Set.union scope.Roots
    let here = { scope with Path = (if scope.Path = "" then segment el else scope.Path + " > " + segment el) }
    let own =
        classFindings ctx here el roots @ attributeFindings ctx here el roots @ limenFindings ctx here el @ assetFindings ctx here el @ semanticFindings (ctx.Policy.Profile <> "forma-strict-source/1") doc here el
    let fields, inItem =
        match attr "data-each" el, ctx.Policy.View with
        | Some list, Some view -> (Map.tryFind list view.Lists |> Option.defaultValue Set.empty), true
        | _ -> here.Fields, here.InItem
    let extensionRoots = classes el |> List.filter (fun c -> extensions ctx |> List.exists (fun x -> x.Classes |> Map.tryFind c |> Option.exists (fun d -> d.Kind = "root"))) |> Set.ofList
    let inner = { here with Roots = roots; ExtensionRoots = Set.union here.ExtensionRoots extensionRoots; InForm = here.InForm || el.Tag = "form"; InLabel = here.InLabel || el.Tag = "label"; Conditional = here.Conditional || (el.Tag = "template" && has "data-if" el); Fields = fields; InItem = inItem }
    own @ (childElements el |> List.collect (walk ctx doc inner))

/// Once for the page: whether each extension the policy names is in force (FCR-R110). An extension that is
/// not approved, has expired, was reviewed against another Forma version, or whose stylesheet reaches outside
/// its own classes fails the page, whether or not the page uses it.
let private extensionFindings (ctx: Context) (tops: Element list) : Diagnostic list =
    match tops with
    | [] -> []
    | first :: _ ->
        ctx.Policy.Extensions
        |> List.collect (fun (pinned, loaded) ->
            match loaded with
            | None ->
                [ finding "FORMA-P094" Error first.Origin "" "presentation-policy/1#extensions"
                      (sprintf "Extension '%s' is missing or does not match the digest the policy pins." pinned.Href)
                      "Install the approved extension manifest; a changed manifest needs a new review and a new pin." ]
            | Some extension ->
                let contract = sprintf "presentation-extension/%s@%s" extension.Name extension.Version
                let reasons = Extension.problems ctx.Registry.Forma ctx.Today extension
                let violations = extension.Stylesheet |> Option.map (Extension.stylesheetViolations extension.Prefix (extension.Classes |> Map.toList |> List.map fst |> Set.ofList)) |> Option.defaultValue []
                (if reasons.IsEmpty then
                    [ finding "FORMA-P093" Info first.Origin "" contract
                          (sprintf "Extension %s %s, owned by %s and approved by %s until %s, allows %d classes." extension.Name extension.Version extension.Owner extension.ApprovedBy extension.Expires extension.Classes.Count) "" ]
                 else
                    [ finding "FORMA-P094" Error first.Origin "" contract
                          (sprintf "Extension %s %s is not in force: %s." extension.Name extension.Version (String.concat "; " reasons))
                          "An extension needs an owner, an approver who is not the owner, an expiry date, the Forma version it was reviewed against, and a stylesheet matching its approved digest." ])
                @ (violations |> List.truncate 20 |> List.map (fun violation ->
                    finding "FORMA-P095" Error first.Origin "" contract (sprintf "Extension %s stylesheet: %s" extension.Name violation)
                        "An extension stylesheet styles only the classes the extension declares. Read Forma's tokens; do not restyle Forma, bare elements or the page.")))

let validate (ctx: Context) (nodes: Node list) : Diagnostic list =
    let tops = nodes |> List.choose (function Element e -> Some e | _ -> None)
    let all = tops |> List.collect (fun e -> e :: descendants e)
    let doc =
        { Ids = all |> List.choose (attr "id") |> List.countBy id |> Map.ofList
          LabelTargets = all |> List.filter (fun e -> e.Tag = "label") |> List.choose (attr "for") |> Set.ofList }
    let scope = { Path = ""; Roots = Set.empty; ExtensionRoots = Set.empty; InForm = false; InLabel = false; Conditional = false; Fields = Set.empty; InItem = false }
    let unverified =
        match ctx.Policy.View, all |> List.tryFind (fun e -> e.Attrs |> List.exists (fun (n, _) -> n = "data-event" || n = "data-text" || n = "data-if" || n = "data-each" || n.StartsWith "data-bind-")) with
        | None, Some first ->
            // Under the strict profile behaviour comes only through the application's interface, and a
            // binding nothing has checked is not that.
            [ finding "FORMA-P035" (if ctx.Policy.Profile = "forma-strict-source/1" then Error else Warning) first.Origin (segment first) "limen/view-contract"
                  "Limen bindings are present but the policy names no view contract, so binding names are not verified."
                  "Add a <page>.view.json (Limen docs/28) and name it in the policy." ]
        | _ -> []
    // A label names its control with everything in it. A description written inside the label, and also
    // named as the description, is read as part of the name and then again as the description: "Region" was
    // announced as its label, its description and its value together (found by rendering the sectioned form).
    let described =
        all
        |> List.filter (fun e -> e.Tag = "label")
        |> List.collect (fun label ->
            let inside = descendants label
            let ids = inside |> List.choose (attr "id") |> Set.ofList
            inside
            |> List.filter (fun c ->
                List.contains c.Tag [ "input"; "select"; "textarea" ]
                && not ([ "aria-label"; "aria-labelledby" ] |> List.exists (fun n -> attr n c |> Option.exists (fun v -> v.Trim() <> "")))
                && ((attr "aria-describedby" c |> Option.defaultValue "").Split([| ' '; '\t'; '\n' |], System.StringSplitOptions.RemoveEmptyEntries) |> Array.exists ids.Contains
                    // A description that nothing refers to is still words inside the label.
                    || inside |> List.exists (fun d -> classes d |> List.exists (fun cl -> cl.StartsWith "forma-" && cl.EndsWith "__description"))))
            |> List.map (fun c ->
                finding "FORMA-P027" Error c.Origin (segment c) "forma/accessibility-obligations" (sprintf "<%s> is named by a label that also holds its description, so the description is read as part of its name and then again." c.Tag)
                    "Give the label's words an id and name the control with aria-labelledby, as Forma's select, checkbox and switch patterns do."))
    // A browser changes a written value that is not in its field type's own format, and says nothing: a
    // date not written yyyy-mm-dd and a number with a comma are emptied, and a space or line break at the
    // edge of an address is dropped (measured in Chromium, Firefox and WebKit). A password written into
    // the page is a secret anyone can read in its source.
    let values =
        let changed (kind: string) (value: string) : string option =
            let matches (pattern: string) = System.Text.RegularExpressions.Regex.IsMatch(value, pattern)
            match kind with
            | "password" -> Some "is a password written into the page, where anyone who opens its source reads it"
            | "date" when not (matches "^[0-9]{4}-[0-9]{2}-[0-9]{2}$" && fst (System.DateTime.TryParseExact(value, "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.None))) ->
                Some "is not a date written yyyy-mm-dd, so a browser shows the field empty"
            | "number" when not (matches "^-?([0-9]+|[0-9]*\\.[0-9]+)([eE][-+]?[0-9]+)?$") -> Some "is not a number as a browser reads one (digits, an optional point, no comma, sign or space), so a browser shows the field empty"
            | "text" | "search" | "tel" | "url" | "email" when value.Contains '\n' || value.Contains '\r' -> Some "holds a line break, which a browser removes from a one-line field"
            | "url" | "email" when value <> value.Trim() -> Some "begins or ends with a space, which a browser removes"
            | _ -> None
        all
        |> List.filter (fun e -> e.Tag = "input")
        |> List.collect (fun e ->
            match attr "value" e with
            | Some value when value <> "" ->
                changed ((attr "type" e |> Option.defaultValue "text").ToLowerInvariant()) (decoded value)
                |> Option.map (fun why -> finding "FORMA-P028" Error e.Origin (segment e) "forma/accessibility-obligations" (sprintf "The value \"%s\" %s." (if attr "type" e = Some "password" then "…" else value) why) "Write the value in the form its field type takes, or leave it out.")
                |> Option.toList
            | _ -> [])
    // Limen does not send a form's fields with its submit event: each control fires its own event, on change
    // and again when the form is submitted (kernel 0.9.1, "submit flush"). A named control with no event of
    // its own inside a form that has one is typed into and never reaches the engine.
    let unheard =
        all
        |> List.filter (fun e -> e.Tag = "form" && has "data-event" e)
        |> List.collect (fun form ->
            descendants form
            |> List.filter (fun c -> List.contains c.Tag [ "input"; "select"; "textarea" ] && has "name" c && not (has "data-event" c) && not (List.contains (attr "type" c |> Option.defaultValue "") [ "submit"; "reset"; "button"; "image" ]))
            |> List.map (fun c ->
                finding "FORMA-P038" (if ctx.Policy.Profile = "forma-strict-source/1" then Error else Warning) c.Origin (segment c) "limen/bindings#form"
                    (sprintf "<%s name=\"%s\"> is in a form that sends '%s' but has no event of its own, so under Limen what is typed into it never reaches the engine." c.Tag (attr "name" c |> Option.defaultValue "") (attr "data-event" form |> Option.defaultValue ""))
                    "Give the control a data-event the view contract declares; Limen fires it on change and again on submit."))
    let layouts = Layout.findings ctx.Registry.Forma (ctx.Registry.Layouts |> List.map Layout.parse) segment all
    unverified @ extensionFindings ctx tops @ layouts @ described @ values @ unheard @ (tops |> List.collect (walk ctx doc scope))
