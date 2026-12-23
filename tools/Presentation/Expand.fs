/// Arm C: expands restricted `.forma` source into canonical HTML. The only
/// mechanism is the named composition: a parameterized fragment of canonical
/// HTML with slots. There are no expressions, loops or per-component code, and
/// every expansion is validated by Validate like hand-written HTML.
module Forma.Presentation.Expand

open System
open System.Text.RegularExpressions
open Forma.Presentation.Html
open Forma.Presentation.Diagnostics

type Composition =
    { Name: string
      Version: string
      /// Parameter name and whether it is required.
      Params: (string * bool) list
      Slots: Set<string>
      /// Slot name -> the content grammar it declares (<slot content="...">); judged by the strict profile.
      SlotContent: Map<string, string>
      /// Slot name -> the compositions it admits (<slot allow="...">); absent means any composition.
      SlotAllow: Map<string, Set<string>>
      /// Binding attributes an invocation may carry (<composition accepts="data-event ...">).
      Accepts: Set<string>
      Body: Node list
      Origin: Origin }

type Library = Map<string, Composition>

let private contract = "forma-source/1"

/// Native elements a page source may use directly (FCR-R05).
let private native =
    set [ "a"; "abbr"; "address"; "article"; "aside"; "b"; "blockquote"; "br"; "button"; "caption"; "cite"; "code"; "dd"; "details"; "div"; "dl"; "dt"; "em"
          "fieldset"; "figcaption"; "figure"; "footer"; "form"; "h1"; "h2"; "h3"; "h4"; "h5"; "h6"; "header"; "hr"; "i"; "img"; "input"; "kbd"; "label"; "legend"
          "li"; "main"; "nav"; "ol"; "optgroup"; "option"; "output"; "p"; "pre"; "progress"; "q"; "s"; "section"; "select"; "small"; "span"; "strong"; "sub"
          "summary"; "sup"; "table"; "tbody"; "td"; "template"; "textarea"; "tfoot"; "th"; "thead"; "time"; "tr"; "ul" ]

let private placeholder = Regex(@"\{([a-z][a-z0-9-]*)\}", RegexOptions.Compiled)

let private forwardable (name: string) =
    (name.StartsWith "data-" && not (name.StartsWith "data-forma-")) || name.StartsWith "aria-" || name = "hidden" || name = "id"

let rec private slotNames (nodes: Node list) : string list =
    nodes
    |> List.collect (function
        | Element e when e.Tag = "slot" -> [ attr "name" e |> Option.defaultValue "" ]
        | Element e -> slotNames e.Children
        | _ -> [])

let rec private slotAttribute (name: string) (nodes: Node list) : (string * string) list =
    nodes
    |> List.collect (function
        | Element e when e.Tag = "slot" -> [ attr "name" e |> Option.defaultValue "", attr name e |> Option.defaultValue "" ]
        | Element e -> slotAttribute name e.Children
        | _ -> [])
let private words (text: string) = text.Split(' ', StringSplitOptions.RemoveEmptyEntries) |> Set.ofArray

/// Reads the compositions of one library file.
let loadLibrary (file: string) (source: string) : Composition list * Diagnostic list =
    let tops = parse file source |> List.choose (function Element e -> Some e | _ -> None)
    let stray =
        tops
        |> List.filter (fun e -> e.Tag <> "composition")
        |> List.map (fun e -> finding "FORMA-C007" Error e.Origin e.Tag contract (sprintf "A library file may only contain <composition> elements, not <%s>." e.Tag) "Move page content to a page source.")
    let compositions =
        tops
        |> List.filter (fun e -> e.Tag = "composition")
        |> List.map (fun e ->
            { Name = attr "name" e |> Option.defaultValue ""
              Version = attr "version" e |> Option.defaultValue "0.0.0"
              Params =
                (attr "params" e |> Option.defaultValue "").Split(' ', StringSplitOptions.RemoveEmptyEntries)
                |> List.ofArray
                |> List.map (fun p -> p.TrimEnd '?', not (p.EndsWith "?"))
              Slots = slotNames e.Children |> Set.ofList
              SlotContent = slotAttribute "content" e.Children |> List.filter (snd >> (<>) "") |> Map.ofList
              SlotAllow = slotAttribute "allow" e.Children |> List.filter (snd >> (<>) "") |> List.map (fun (slot, names) -> slot, words names) |> Map.ofList
              Accepts = attr "accepts" e |> Option.defaultValue "" |> words
              Body = e.Children
              Origin = e.Origin })
    let shadowing =
        compositions
        |> List.filter (fun c -> native.Contains c.Name || c.Name = "fragment" || c.Name = "slot" || c.Name = "composition")
        |> List.map (fun c -> finding "FORMA-C010" Error c.Origin ("composition " + c.Name) contract (sprintf "Composition name '%s' is a native or reserved element name." c.Name) "Choose a name that is not an HTML element.")
    let undeclared =
        compositions
        |> List.collect (fun c ->
            let known = c.Params |> List.map fst |> Set.ofList
            let rec names (nodes: Node list) =
                nodes
                |> List.collect (function
                    | Text t -> placeholder.Matches t |> Seq.map (fun m -> m.Groups.[1].Value) |> List.ofSeq
                    | Element e -> (e.Attrs |> List.collect (fun (_, v) -> placeholder.Matches(defaultArg v "") |> Seq.map (fun m -> m.Groups.[1].Value) |> List.ofSeq)) @ names e.Children
                    | _ -> [])
            names c.Body
            |> List.distinct
            |> List.filter (known.Contains >> not)
            |> List.map (fun n -> finding "FORMA-C008" Error c.Origin ("composition " + c.Name) contract (sprintf "Composition '%s' uses {%s} but does not declare it." c.Name n) "Add it to params."))
    compositions |> List.filter (fun c -> not (native.Contains c.Name)), stray @ shadowing @ undeclared

type private Call =
    { Values: Map<string, string>
      Slots: Map<string, Node list>
      Via: string }

// Each value is settled before it is placed: placed raw, `&` in one parameter and `lt;` in the next joined
// into a reference neither had written (ninth round).
let private substitute (escape: string -> string) (call: Call) (text: string) =
    placeholder.Replace(text, fun m -> Map.tryFind m.Groups.[1].Value call.Values |> Option.map (fun value -> escape ((decoded value).Replace("&", "&amp;"))) |> Option.defaultValue "")

let private present (call: Call) (name: string) =
    Map.containsKey name call.Values || (Map.tryFind name call.Slots |> Option.exists (List.isEmpty >> not))

/// Instantiates a composition body for one call. Invocations inside the body are left for `expand`.
let rec private instantiate (call: Call) (nodes: Node list) : Node list =
    nodes
    |> List.collect (function
        | Text t -> [ Text(substitute escapeText call t) ]
        | Element e when attr "when" e |> Option.exists (present call >> not) -> []
        | Element e when e.Tag = "slot" -> Map.tryFind (attr "name" e |> Option.defaultValue "") call.Slots |> Option.defaultValue []
        | Element e ->
            let attrs =
                e.Attrs
                |> List.filter (fun (n, _) -> n <> "when")
                |> List.choose (fun (n, v) ->
                    match v with
                    | Some value ->
                        let whole = placeholder.Match value
                        let given (declaration: string) =
                            placeholder.Matches declaration |> Seq.forall (fun m -> Map.containsKey m.Groups.[1].Value call.Values)
                        if whole.Success && whole.Value = value && not (Map.containsKey whole.Groups.[1].Value call.Values) then None
                        elif n = "style" then
                            // A declaration that depends on an omitted optional parameter is left out, so an
                            // unset input falls back to the component's default instead of an empty value.
                            match value.Split(';') |> Array.filter (fun d -> d.Trim() <> "" && given d) with
                            | [||] -> None
                            | kept -> Some(n, Some(substitute escapeAttr call (String.concat ";" kept)))
                        else Some(n, Some(substitute escapeAttr call value))
                    | None -> Some(n, None))
            [ Element { e with Attrs = attrs; Children = instantiate call e.Children; Origin = { e.Origin with Via = call.Via :: e.Origin.Via } } ]
        | other -> [ other ])

let private mapFirstElement (f: Element -> Element) (nodes: Node list) : Node list =
    nodes
    |> List.mapFold (fun changed node -> match node, changed with | Element e, false -> Element(f e), true | _ -> node, changed) false
    |> fst

/// Expands every composition in a page source. `trusted` nodes come from a
/// library body, where classes are allowed; page nodes may not carry them.
let rec expand (library: Library) (stack: string list) (trusted: bool) (nodes: Node list) : Node list * Diagnostic list =
    let results = nodes |> List.map (expandNode library stack trusted)
    results |> List.collect fst, results |> List.collect snd

and private expandNode (library: Library) (stack: string list) (trusted: bool) (node: Node) : Node list * Diagnostic list =
    match node with
    | Element e ->
        let path = e.Tag
        let authored =
            if trusted then []
            else
                e.Attrs
                |> List.filter (fun (n, _) -> n = "class" || n.StartsWith "data-forma-")
                |> List.map (fun (n, _) ->
                    finding "FORMA-C001" Error e.Origin path contract (sprintf "Page source may not set '%s'." n)
                        "Classes and Forma attributes come from compositions. Use a composition parameter, or define a composition for this arrangement.")
        match Map.tryFind e.Tag library with
        | Some c when stack.Length >= 16 ->
            [], [ finding "FORMA-C006" Error e.Origin path contract (sprintf "Composition '%s' is used more than sixteen compositions deep." c.Name) "Flatten the compositions." ]
        | Some c when List.contains c.Name stack ->
            [], [ finding "FORMA-C006" Error e.Origin path contract (sprintf "Composition '%s' includes itself: %s." c.Name (String.concat " > " (List.rev (c.Name :: stack)))) "Remove the cycle." ]
        | Some c ->
            let declared = c.Params |> List.map fst |> Set.ofList
            let given = e.Attrs |> List.filter (fun (n, _) -> declared.Contains n) |> List.map (fun (n, v) -> n, defaultArg v "") |> Map.ofList
            let extra = e.Attrs |> List.filter (fun (n, _) -> not (declared.Contains n) && n <> "class" && not (n.StartsWith "data-forma-"))
            let unknown =
                extra
                |> List.filter (fst >> forwardable >> not)
                |> List.map (fun (n, _) ->
                    finding "FORMA-C003" Error e.Origin path (sprintf "%s#%s@%s" contract c.Name c.Version) (sprintf "'%s' is not a parameter of <%s>." n c.Name) "Use a declared parameter."
                    |> withAlternatives (c.Params |> List.map fst))
            let missing =
                c.Params
                |> List.filter (fun (n, required) -> required && not (given.ContainsKey n))
                |> List.map (fun (n, _) -> finding "FORMA-C004" Error e.Origin path (sprintf "%s#%s@%s" contract c.Name c.Version) (sprintf "<%s> needs '%s'." c.Name n) (sprintf "Add %s=\"…\"." n))
            let slotOf (child: Node) = match child with | Element k -> attr "slot" k | _ -> None
            let named =
                e.Children
                // slot="" names the default slot, so such a child stays with the unnamed content. Treated
                // as a named slot it replaced every unnamed sibling, which then vanished without a finding.
                |> List.choose (fun child -> match child, slotOf child with | Element k, Some name when name <> "" -> Some(name, k) | _ -> None)
            let badSlots =
                named
                |> List.filter (fun (name, _) -> not (c.Slots.Contains name))
                |> List.map (fun (name, k) ->
                    finding "FORMA-C005" Error k.Origin path (sprintf "%s#%s@%s" contract c.Name c.Version) (sprintf "<%s> has no slot '%s'." c.Name name) "Use a declared slot."
                    |> withAlternatives (c.Slots |> Set.toList |> List.filter ((<>) "")))
            let rest =
                e.Children
                |> List.filter (fun child -> (slotOf child).IsNone || slotOf child = Some "")
                |> List.map (function Element k when (attr "slot" k) = Some "" -> Element { k with Attrs = k.Attrs |> List.filter (fun (n, _) -> n <> "slot") } | other -> other)
            let hasDefaultContent = rest |> List.exists (function Text t -> t.Trim() <> "" | Element _ -> true | _ -> false)
            let noDefault =
                if hasDefaultContent && not (c.Slots.Contains "") then
                    [ finding "FORMA-C005" Error e.Origin path (sprintf "%s#%s@%s" contract c.Name c.Version) (sprintf "<%s> takes no child content." c.Name) "Remove the content or use a named slot." |> withAlternatives (c.Slots |> Set.toList) ]
                else []
            let slotContent (k: Element) = if k.Tag = "fragment" then k.Children else [ Element { k with Attrs = k.Attrs |> List.filter (fun (n, _) -> n <> "slot") } ]
            let expandedSlots =
                (("", rest) :: (named |> List.groupBy fst |> List.map (fun (name, ks) -> name, ks |> List.collect (snd >> slotContent))))
                |> List.map (fun (name, content) -> name, expand library stack trusted content)
            let call =
                { Values = given
                  Slots = expandedSlots |> List.map (fun (name, (content, _)) -> name, content) |> Map.ofList
                  Via = sprintf "%s@%s at %s:%d:%d" c.Name c.Version e.Origin.File e.Origin.Line e.Origin.Column }
            let body, inner = expand library (c.Name :: stack) true (instantiate call c.Body)
            let forwarded = body |> mapFirstElement (fun root -> { root with Attrs = root.Attrs @ (extra |> List.filter (fst >> forwardable)) })
            // An attribute the composition's first element already carries is the library's: written twice a
            // browser keeps the first, so the author's was dropped without a word. A name or description on the
            // layout would land on <html>, where it means nothing (adversarial trial, fifth round).
            let displaced =
                let root = body |> List.tryPick (function Element r -> Some r | _ -> None)
                extra
                |> List.filter (fun (n, _) -> forwardable n && (n = "id" || n.StartsWith "aria-"))
                |> List.choose (fun (n, _) ->
                    match root with
                    // A label where the composition names itself by reference is written but never read.
                    | _ when n = "aria-label" && extra |> List.exists (fst >> (=) "aria-labelledby") -> Some(sprintf "<%s> is given both a label and a reference to one, and only the reference would be read." e.Tag)
                    | Some r when n = "aria-label" && r.Attrs |> List.exists (fst >> (=) "aria-labelledby") -> Some(sprintf "<%s> already takes its name from its caption, so '%s' would never be read." e.Tag n)
                    | Some r when r.Attrs |> List.exists (fst >> (=) n) -> Some(sprintf "<%s> already sets '%s' itself, so it cannot be given here." e.Tag n)
                    | Some r when r.Tag = "html" && n.StartsWith "aria-" -> Some(sprintf "'%s' on <%s> would name the whole document, which takes its name from its title." n e.Tag)
                    | _ -> None)
                |> List.map (fun message -> finding "FORMA-C003" Error e.Origin path contract message "Leave it out, or use a parameter the composition declares.")
            forwarded, displaced @ authored @ unknown @ missing @ badSlots @ noDefault @ (expandedSlots |> List.collect (snd >> snd)) @ inner
        | None when trusted || native.Contains e.Tag ->
            let children, inner = expand library stack trusted e.Children
            [ Element { e with Children = children } ], authored @ inner
        | None ->
            [],
            authored
            @ [ finding "FORMA-C002" Error e.Origin path contract (sprintf "<%s> is neither a permitted native element nor a known composition." e.Tag)
                    "Use a composition from the loaded libraries or a native semantic element. If nothing fits, record the gap."
                |> withAlternatives (library |> Map.toList |> List.map fst |> List.filter (fun n -> n.Contains e.Tag || e.Tag.Contains n) |> List.truncate 6) ]
    | other -> [ other ], []
