/// The strict component-first source profile (forma-strict-source/1; FCR-R125 to R128). A strict page is made
/// of approved compositions. Native HTML is allowed only inside a slot whose composition declares a content
/// grammar for it, and only the elements and attributes that grammar lists. Everything unclassified fails
/// closed. This is a structural and provenance grammar over the source, judged before expansion; it does not
/// detect visual equivalence, and it is not an HTML security sanitizer.
module Forma.Presentation.Strict

open System
open Forma.Presentation.Html
open Forma.Presentation.Diagnostics
open Forma.Presentation.Expand

let profile = "forma-strict-source/1"

/// Phrasing: words and their emphasis. A link here is a prose link; it can carry no binding, so it cannot be an action.
let private text = set [ "a"; "abbr"; "b"; "br"; "cite"; "code"; "em"; "i"; "kbd"; "q"; "s"; "small"; "strong"; "sub"; "sup"; "time" ]
/// No bare <pre>: a line that cannot wrap makes the page scroll sideways (measured, 467px at 320px wide). A
/// library offers preformatted text through a composition that bounds it, as Forma's code sample does.
let private blocks = set [ "p"; "ul"; "ol"; "li"; "dl"; "dt"; "dd"; "blockquote"; "hr" ]
let private subheadings = set [ "h3"; "h4"; "h5"; "h6" ]
let private table = set [ "table"; "caption"; "thead"; "tbody"; "tfoot"; "tr"; "th"; "td" ]
/// The rows of a table whose <table> the composition supplies, so that it can bound and label it.
let private rows = set [ "thead"; "tbody"; "tfoot"; "tr"; "th"; "td" ]

/// Slot grammars a composition may declare on <slot content="...">, and the native elements each admits.
let grammars : Map<string, Set<string>> =
    Map [ "text", text
          "prose", Set.union text blocks
          "subheadings", subheadings
          "table", table
          "rows", rows
          "components", Set.empty ]

/// Elements whose children are phrasing only, whatever the slot admits.
/// A table cell is one of them: a data table holds words, so it cannot be turned into a layout grid.
let private phrasingParents = Set.unionMany [ text; subheadings; set [ "p"; "dt"; "caption"; "pre"; "td"; "th" ] ]

let private globalAttributes = set [ "id"; "lang"; "dir"; "title" ]
let private elementAttributes =
    Map [ "a", set [ "href"; "hreflang"; "rel" ]
          "time", set [ "datetime" ]
          "q", set [ "cite" ]
          "blockquote", set [ "cite" ]
          "ol", set [ "start"; "reversed" ]
          "th", set [ "scope"; "colspan"; "rowspan" ]
          "td", set [ "colspan"; "rowspan" ] ]

/// What an invocation may carry beyond its declared parameters: an id and accessibility attributes, and
/// only the bindings its composition says it accepts. A binding turns an element into a control, so a
/// composition that is not a control accepts none. A layout claim or a Forma attribute comes only from a
/// library body.
let private invocationAttribute (c: Composition) (name: string) =
    // A forwarded name is written into the page as it stands, so it is held to plain letters, digits and hyphens.
    let plain = name |> Seq.forall (fun ch -> Char.IsAsciiLetterOrDigit ch || ch = '-')
    // Not `hidden` or `aria-hidden`: on a layout either would blank the page, and on a focusable region
    // hide something a keyboard still reaches. A composition that can be hidden declares a parameter.
    // Of ARIA, only a name or a description: both are checked to resolve. A state or a role description
    // (`aria-pressed`, `aria-roledescription="button"`, `aria-busy` on the page) announces behaviour that no
    // composition has, and a reference nothing checks points nowhere (adversarial trial, fourth round).
    name = "id" || name = "slot" || name = "aria-label" || name = "aria-labelledby" || name = "aria-describedby"
    || (plain && c.Accepts.Contains name && name.StartsWith "data-" && not (name.StartsWith "data-forma-") && not (name.StartsWith "data-layout-"))

/// `Only`: inside a structural element (a table, a row, a list), the only elements that may come next.
/// `InLink`: inside a link, where a browser will not nest another.
type private Grammar = { Tokens: Set<string>; Slot: string; Allow: Set<string> option; Only: Set<string> option; InLink: bool }

/// What a structural element holds, and nothing else: no words, no compositions. A browser moves anything
/// else out of a table to before it, and unwraps a cell or item that has no proper parent, so the tree it
/// builds would not be the tree that was judged (adversarial trial of 2026-12-22, second round).
let private structure : Map<string, Set<string>> =
    // A row stands in a row group. A browser puts a <tbody> round a row written straight into a table, and
    // the page then holds an element no rule judged (found by the differential corpus).
    Map [ "table", set [ "caption"; "thead"; "tbody"; "tfoot" ]
          "thead", set [ "tr" ]; "tbody", set [ "tr" ]; "tfoot", set [ "tr" ]
          "tr", set [ "th"; "td" ]
          "ul", set [ "li" ]; "ol", set [ "li" ]
          "dl", set [ "dt"; "dd" ] ]

/// Elements that exist only inside their structural parent. A slot that takes rows stands inside a table the
/// composition supplies, so rows and row groups may open it.
let private inner (g: Grammar) =
    Set.union (set [ "caption"; "th"; "td"; "li"; "dt"; "dd"; "tr" ]) (if g.Tokens.Contains "rows" then Set.empty else set [ "thead"; "tbody"; "tfoot" ])

/// HTML's own white space. Trim() also drops a no-break space, which a browser keeps as content.
let private blank (text: string) = text |> Seq.forall (fun c -> c = ' ' || c = '\t' || c = '\n' || c = '\r' || c = '\012')

/// Chromium flattens a tree at 512 levels, so deeper source is rebuilt differently from how it was judged.
/// No page needs a fraction of that.
let private deepest = 32

let private admits (g: Grammar) =
    match g.Only with
    | Some only -> only
    | None -> Set.difference (g.Tokens |> Set.toList |> List.choose (fun t -> Map.tryFind t grammars) |> Set.unionMany) (inner g)
/// An admitted element that holds words holds words and their emphasis, whatever else its slot takes.
let private phrasingOnly (g: Grammar) = { g with Tokens = set [ "text" ]; Only = None }
let private tokensOf (declared: string) = declared.Split(' ', StringSplitOptions.RemoveEmptyEntries) |> Set.ofArray
let private describe (g: Grammar) = if g.Tokens.IsEmpty then "nothing" else g.Tokens |> Set.toList |> String.concat ", "

let private report id (origin: Origin) path message fix = finding id Error origin path profile message fix

/// Pure. A strict library declares a known grammar on every slot.
let libraryFindings (library: Library) : Diagnostic list =
    library
    |> Map.toList
    |> List.collect (fun (_, c) ->
        c.Slots
        |> Set.toList
        |> List.collect (fun slot ->
            let label = if slot = "" then "default slot" else sprintf "slot '%s'" slot
            match Map.tryFind slot c.SlotContent |> Option.map tokensOf |> Option.filter (Set.isEmpty >> not) with
            | None ->
                [ report "FORMA-S002" c.Origin ("composition " + c.Name) (sprintf "The %s of <%s> declares no content grammar, so nothing can be judged against it." label c.Name)
                      (sprintf "Declare it: <slot content=\"…\"> with one or more of %s." (grammars |> Map.toList |> List.map fst |> String.concat ", ")) ]
            | Some tokens ->
                tokens
                |> Set.toList
                |> List.filter (grammars.ContainsKey >> not)
                |> List.map (fun t -> report "FORMA-S002" c.Origin ("composition " + c.Name) (sprintf "The %s of <%s> names an unknown content grammar '%s'." label c.Name t) "Use a grammar this compiler defines." |> withAlternatives (grammars |> Map.toList |> List.map fst))))

/// Pure. The first thing in a run of text that is written like a character reference and that the
/// compiler's decoder leaves as it is.
let private undecoded (text: string) : string option =
    let c1 (s: string) = s |> Seq.exists (fun c -> c >= '\u0080' && c <= '\u009F')
    // A name a browser decodes with no semicolon after it: the HTML 4 Latin-1 names and the four of markup.
    let legacy (name: string) =
        [ "amp"; "lt"; "gt"; "quot"; "AMP"; "LT"; "GT"; "QUOT"; "COPY"; "REG" ] |> List.contains name
        || (let d = decoded ("&" + name + ";") in d.Length = 1 && d.[0] <= '\u00FF')
    System.Text.RegularExpressions.Regex.Matches(text, "&(#[^;&<\\s]{0,12};?|[A-Za-z][A-Za-z0-9]*;?)")
    |> Seq.map (fun m -> m.Value)
    |> Seq.tryFind (fun reference ->
        if reference.StartsWith "&#" then
            // Only the forms every parser reads alike: digits or x and hex digits, then a semicolon. The
            // decoder here also takes a sign or a space; a browser takes neither, and takes none unfinished.
            // What neither reads as a reference (`&#;`) is plain text to both, and is written as such.
            let wellFormed = System.Text.RegularExpressions.Regex.IsMatch(reference, "^&#([0-9]+|[xX][0-9A-Fa-f]+);$")
            let begun = System.Text.RegularExpressions.Regex.IsMatch(reference, "^&#([0-9]|[xX][0-9A-Fa-f])")
            if wellFormed then decoded reference = reference || c1 (decoded reference)
            else begun || decoded reference <> reference
        elif reference.EndsWith ";" then
            // `&lang;` and `&rang;` are one pair of brackets here and another in a browser.
            decoded reference = reference || reference = "&lang;" || reference = "&rang;"
        else
            let name = reference.Substring 1
            [ 2 .. name.Length ] |> List.exists (fun n -> legacy (name.Substring(0, n))))

/// Pure. Judges one page source against the library's slot grammars. `None` is the page itself, where only
/// compositions may stand.
let rec private judge (library: Library) (grammar: Grammar option) (path: string) (parent: Origin) (node: Node) : Diagnostic list =
    let where = match grammar with | None -> "at the top of a strict page" | Some g -> sprintf "in %s, which admits %s" g.Slot (describe g)
    match node with
    | Comment _ -> []
    | Doctype _ -> [ report "FORMA-S001" parent path "A declaration (<!…> or <?…>) is not content, and a strict page carries none." "Remove it. The compiler writes the document type." ]
    | Text t when blank t -> []
    // A reference the compiler does not decode would be written as the characters typed, not the character
    // meant. Say so, so that the author writes the character itself.
    | Text t when undecoded t |> Option.isSome ->
        let shown = undecoded t |> Option.defaultValue ""
        [ report "FORMA-S001" parent path (sprintf "The character reference '%s' is not one this compiler decodes." shown) "If an ampersand is meant, write &amp;. Otherwise write the character itself (the page is UTF-8), or one of the HTML 4 names such as &amp;, &lt;, &nbsp; or &eacute;." ]
    | Text _ ->
        (match grammar with
         | Some g when g.Only.IsNone && (g.Tokens.Contains "text" || g.Tokens.Contains "prose") -> []
         | _ ->
             [ report "FORMA-S001" parent path (sprintf "Loose text is not allowed %s." where) "Put the words in a composition parameter or in a slot that takes prose." ])
    | Element e when (path.Split " > ").Length > deepest ->
        [ report "FORMA-S001" e.Origin path (sprintf "<%s> is nested more than %d levels deep." e.Tag deepest) "Flatten the content. A browser rebuilds a very deep tree differently from how it was written." ]
    | Element e ->
        match Map.tryFind e.Tag library with
        | Some c ->
            let allowedHere =
                match grammar with
                | None -> []
                | Some { Only = Some _; Slot = slot } -> [ report "FORMA-S001" e.Origin path (sprintf "<%s> is a composition, and %s holds only its own structure." e.Tag slot) "Put the composition beside the table or list, or inside a cell or item that takes it." ]
                | Some { Tokens = tokens; Allow = Some allowed; Slot = slot } when tokens.Contains "components" && not (allowed.Contains e.Tag) ->
                    [ report "FORMA-S001" e.Origin path (sprintf "<%s> is not a composition %s takes." e.Tag slot) "Use one of the compositions the slot lists." |> withAlternatives (Set.toList allowed) ]
                | Some g when g.Tokens.Contains "components" -> []
                | Some g -> [ report "FORMA-S001" e.Origin path (sprintf "<%s> is a composition, and %s takes none (it admits %s)." e.Tag g.Slot (describe g)) "Move it to a slot that takes components." ]
            let declared = c.Params |> List.map fst |> Set.ofList
            let attributes =
                e.Attrs
                |> List.filter (fun (n, _) -> not (declared.Contains n) && not (invocationAttribute c n))
                |> List.map (fun (n, _) ->
                    report "FORMA-S003" e.Origin path (sprintf "'%s' may not be set on <%s> in a strict page." n e.Tag)
                        "A layout claim, a class or a Forma attribute comes only from the approved library. Use a declared parameter."
                    |> withAlternatives (c.Params |> List.map fst))
            // A parameter the composition requires says something: its bare name, or a value of nothing a
            // reader can see, gave a page with no title and images with no address.
            let hollow =
                e.Attrs
                |> List.filter (fun (n, v) -> (declared.Contains n || invocationAttribute c n) && n <> "slot" && (c.Params |> List.exists (fun (p, required) -> p = n && not required) |> not) && visible (defaultArg v "") = "")
                |> List.map (fun (n, _) -> report "FORMA-S003" e.Origin path (sprintf "'%s' on <%s> has no value a reader can see." n e.Tag) "Give it words, or leave an optional parameter out.")
            let slotGrammar (name: string) = { Only = None; InLink = false; Allow = Map.tryFind name c.SlotAllow; Tokens = Map.tryFind name c.SlotContent |> Option.map tokensOf |> Option.defaultValue Set.empty; Slot = (if name = "" then sprintf "the content of <%s>" c.Name else sprintf "slot '%s' of <%s>" name c.Name) }
            let children =
                e.Children
                |> List.collect (fun child ->
                    match child with
                    | Element k when (attr "slot" k).IsSome ->
                        let g = slotGrammar (attr "slot" k |> Option.defaultValue "")
                        // A <fragment> only carries content to the slot; its children are what is judged.
                        if k.Tag = "fragment" then k.Children |> List.collect (judge library (Some g) (path + " > " + e.Tag) k.Origin) else judge library (Some g) (path + " > " + e.Tag) e.Origin (Element { k with Attrs = k.Attrs |> List.filter (fun (n, _) -> n <> "slot") })
                    | other -> judge library (Some(slotGrammar "")) (path + " > " + e.Tag) e.Origin other)
            allowedHere @ attributes @ hollow @ children
        | None ->
            match grammar with
            | Some g when e.Tag = "a" && g.InLink ->
                [ report "FORMA-S001" e.Origin path "A link may not stand inside a link." "End the first link before the second begins." ]
            | Some g when (admits g).Contains e.Tag ->
                let allowed = Set.union globalAttributes (Map.tryFind e.Tag elementAttributes |> Option.defaultValue Set.empty)
                let attributes =
                    e.Attrs
                    |> List.filter (fun (n, _) -> not (allowed.Contains n))
                    |> List.map (fun (n, _) ->
                        report "FORMA-S003" e.Origin path (sprintf "'%s' is not an attribute <%s> may carry in prose." n e.Tag)
                            "Prose carries words, not behaviour or styling. An action, a binding, a class or a role comes from a composition."
                        |> withAlternatives (Set.toList allowed))
                let inner =
                    match Map.tryFind e.Tag structure with
                    | Some kids -> { g with Only = Some kids }
                    | None when phrasingParents.Contains e.Tag -> phrasingOnly g
                    | None -> { g with Only = None }
                let inner = { inner with InLink = g.InLink || e.Tag = "a" }
                attributes @ (e.Children |> List.collect (judge library (Some { inner with Slot = sprintf "<%s> in %s" e.Tag g.Slot }) (path + " > " + e.Tag) e.Origin))
            | _ ->
                [ report "FORMA-S001" e.Origin path (sprintf "<%s> is not allowed %s." e.Tag where)
                      "Governed structure (layout, navigation, controls, forms, tables, cards, generic containers) comes from an approved composition. If none fits, that is a gap to record, not a reason to build it from native elements."
                  |> withAlternatives (library |> Map.toList |> List.map fst |> List.truncate 12) ]

/// Pure. Every departure of a page source from the strict profile.
let sourceFindings (file: string) (library: Library) (nodes: Node list) : Diagnostic list =
    let top = { File = file; Line = 1; Column = 1; Via = [] }
    // One page, one document: a second top-level composition would be written outside the layout it claims,
    // where no family contract looks (adversarial trial of 2026-12-22).
    let roots = nodes |> List.choose (function Element e -> Some e | _ -> None)
    let single =
        roots
        |> List.skip (min 1 roots.Length)
        |> List.map (fun e -> report "FORMA-S004" e.Origin "page" (sprintf "<%s> stands beside the page's layout composition, not inside it." e.Tag) "A strict page is one layout composition. Put everything else inside it.")
    // The same holds in an attribute value and a parameter as in text: the fourth round's rule covered text
    // alone, and `heading="done &check;"` was written as the letters typed (fifth round).
    let values =
        nodes
        |> List.collect (function Element e -> e :: descendants e | _ -> [])
        |> List.collect (fun e ->
            e.Attrs
            |> List.choose (fun (n, v) -> v |> Option.bind undecoded |> Option.map (fun shown -> n, shown))
            |> List.map (fun (n, shown) -> report "FORMA-S001" e.Origin e.Tag (sprintf "The character reference '%s' in '%s' is not one this compiler decodes." shown n) "If an ampersand is meant, write &amp;. Otherwise write the character itself (the page is UTF-8), or one of the HTML 4 names."))
    single @ values @ (nodes |> List.collect (judge library None "page" top))

/// Pure. A strict page claims exactly one versioned layout family, and the claim came from a library body.
let claimFindings (file: string) (expanded: Node list) : Diagnostic list =
    let all = expanded |> List.collect (function Element e -> e :: descendants e | _ -> [])
    let claims = all |> List.filter (has "data-layout-id")
    let top = { File = file; Line = 1; Column = 1; Via = [] }
    match claims with
    | [] -> [ report "FORMA-S005" top "page" "A strict page must claim a versioned layout family, and this one claims none." "Build the page from a layout composition of an approved library." ]
    | [ claim ] ->
        // Everything on the page is inside the document that holds the claim.
        (expanded
         |> List.choose (function Element e -> Some e | _ -> None)
         |> List.filter (fun e -> not (obj.ReferenceEquals(e, claim)) && not (descendants e |> List.exists (fun d -> obj.ReferenceEquals(d, claim))))
         |> List.map (fun e -> report "FORMA-S004" e.Origin "page" (sprintf "<%s> is written outside the document that carries the layout claim." e.Tag) "A strict page is one layout composition. Put everything else inside it."))
        @ (if has "data-layout-version" claim then [] else [ report "FORMA-S005" claim.Origin "page" "The layout claim has no version." "The layout composition must set data-layout-version." ])
        @ (if claim.Origin.Via.IsEmpty then [ report "FORMA-S005" claim.Origin "page" "The layout claim was written in the page, not produced by an approved composition." "A claim cannot be added by hand; use the layout composition." ] else [])
    | _ :: second :: _ -> [ report "FORMA-S005" second.Origin "page" (sprintf "A strict page claims one layout family; this one has %d claims." claims.Length) "Keep one layout composition per page." ]
