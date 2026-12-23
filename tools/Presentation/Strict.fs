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
/// The choices of a <select> the composition supplies, labels and bounds. A choice is a value and its words.
let private options = set [ "option" ]

/// Slot grammars a composition may declare on <slot content="...">, and the native elements each admits.
let grammars : Map<string, Set<string>> =
    Map [ "text", text
          "prose", Set.union text blocks
          "subheadings", subheadings
          "table", table
          "rows", rows
          "options", options
          "components", Set.empty ]

/// Elements whose children are phrasing only, whatever the slot admits.
/// A table cell is one of them: a data table holds words, so it cannot be turned into a layout grid.
let private phrasingParents = Set.unionMany [ text; subheadings; set [ "p"; "dt"; "caption"; "pre"; "td"; "th" ] ]
/// Elements that hold words and no element at all: a browser drops any tag written inside an <option>.
let private wordsOnly = set [ "option" ]

let private globalAttributes = set [ "id"; "lang"; "dir"; "title" ]
let private elementAttributes =
    Map [ "a", set [ "href"; "hreflang"; "rel" ]
          "time", set [ "datetime" ]
          "q", set [ "cite" ]
          "blockquote", set [ "cite" ]
          "ol", set [ "start"; "reversed" ]
          "th", set [ "scope"; "colspan"; "rowspan" ]
          "td", set [ "colspan"; "rowspan" ]
          "option", set [ "value"; "selected" ] ]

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
        // A slot is placed once: placed thirty times, in a composition used four deep, a 175-byte source
        // became two gigabytes, and no count of the source could bound it (ninth round).
        let rec placed (nodes: Node list) : string list = nodes |> List.collect (function Element e when e.Tag = "slot" -> [ attr "name" e |> Option.defaultValue "" ] | Element e -> placed e.Children | _ -> [])
        (placed c.Body |> List.countBy id |> List.filter (fun (_, n) -> n > 1)
         |> List.map (fun (slot, n) -> report "FORMA-S002" c.Origin ("composition " + c.Name) (sprintf "<%s> places %s %d times." c.Name (if slot = "" then "its default slot" else sprintf "slot '%s'" slot) n) "Place each slot once."))
        @ (c.Slots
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
                |> List.map (fun t -> report "FORMA-S002" c.Origin ("composition " + c.Name) (sprintf "The %s of <%s> names an unknown content grammar '%s'." label c.Name t) "Use a grammar this compiler defines." |> withAlternatives (grammars |> Map.toList |> List.map fst)))))

/// Pure. The first thing in a run of text that is written like a character reference and that the
/// compiler's decoder leaves as it is.
let private undecoded (inAttribute: bool) (text: string) : string option =
    // A raw NUL is dropped from text by a browser and kept, replaced, in a value.
    if not inAttribute && text.Contains '\000' then Some "a NUL character" else References.misread inAttribute text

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
    | Text t when undecoded false t |> Option.isSome ->
        let shown = undecoded false t |> Option.defaultValue ""
        [ report "FORMA-S001" parent path (sprintf "The character reference '%s' is not one this compiler decodes." shown) "If an ampersand is meant, write &amp;. Otherwise write the character itself (the page is UTF-8), or one of the HTML 4 names such as &amp;, &lt;, &nbsp; or &eacute;." ]
    | Text _ ->
        (match grammar with
         | Some g when g.Only.IsNone && (g.Tokens.Contains "text" || g.Tokens.Contains "prose") -> []
         // An element that holds words and no element (an <option>).
         | Some g when g.Only = Some Set.empty && g.Tokens.Contains "text" -> []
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
                    | None when wordsOnly.Contains e.Tag -> { g with Tokens = set [ "text" ]; Only = Some Set.empty }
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
            |> List.choose (fun (n, v) -> v |> Option.bind (undecoded true) |> Option.map (fun shown -> n, shown))
            |> List.map (fun (n, shown) -> report "FORMA-S001" e.Origin e.Tag (sprintf "The character reference '%s' in '%s' is not one this compiler decodes." shown n) "If an ampersand is meant, write &amp;. Otherwise write the character itself (the page is UTF-8), or one of the HTML 4 names."))
    single @ values @ (nodes |> List.collect (judge library None "page" top))

/// What is wrong with an address as the strict profile's own grammar, if anything. The compatibility rule
/// reads an address the way a browser would, stripping and repairing as it goes, and six rounds each found a
/// spelling the two read differently. Here nothing is repaired: an address is a fragment, a relative path, a
/// plain http(s) address, or mail or telephone, written with no space, control or invisible character
/// anywhere, and anything else is refused (seventh round).
let private addressFault (image: bool) (raw: string) : string option =
    let value = decoded raw
    let odd =
        value.EnumerateRunes() |> Seq.exists (fun r ->
            match Text.Rune.GetUnicodeCategory r with
            | Globalization.UnicodeCategory.OtherLetter | Globalization.UnicodeCategory.LowercaseLetter | Globalization.UnicodeCategory.UppercaseLetter
            | Globalization.UnicodeCategory.DecimalDigitNumber -> false
            | _ -> r.Value > 0x7E || r.Value < 0x21 || r.Value = int '\\' || r.Value = int '"' || r.Value = int '<' || r.Value = int '>' || r.Value = int '`' || r.Value = int '^' || r.Value = int '{' || r.Value = int '}' || r.Value = int '|')
    // A host is ASCII: letters, digits and hyphens, the last label a name. Of 98,028 hosts accepted as
    // "letters", browsers read 2,726 as another host (a Hangul filler vanished and left 192.168.1.1; fullwidth
    // `xn--` became the encoded form) and could not parse 1,263 (eighth round).
    let hostOf = Text.RegularExpressions.Regex.Match(value, "^https?://([A-Za-z0-9.-]+)(:[0-9]{1,5})?([/?#].*)?$", Text.RegularExpressions.RegexOptions.IgnoreCase)
    let sound (label: string) =
        Text.RegularExpressions.Regex.IsMatch(label, "^[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?$")
        // No encoded form either: whether `xn--…` names a host is decided by rules (mapping, direction) this
        // compiler does not hold, and `xn--a` passed a round trip here and parses in no browser.
        && not (label.StartsWith("xn--", StringComparison.OrdinalIgnoreCase))
    let web =
        hostOf.Success
        && (let labels = hostOf.Groups.[1].Value.Split '.' in labels |> Array.forall sound && Char.IsAsciiLetter (Array.last labels).[0] && hostOf.Groups.[1].Value.Length <= 253)
    let mail = Text.RegularExpressions.Regex.IsMatch(value, "^mailto:[^@?#/:]+@[^@?#/:]+(\\?.*)?$", Text.RegularExpressions.RegexOptions.IgnoreCase)
    let phone = Text.RegularExpressions.Regex.IsMatch(value, "^tel:\\+?[0-9][0-9().-]*$", Text.RegularExpressions.RegexOptions.IgnoreCase)
    let first = match value.IndexOfAny [| '/'; '?'; '#' |] with | -1 -> value | i -> value.Substring(0, i)
    let relative = not (first.Contains ':') && not (value.StartsWith "/")
    if odd then Some "holds a space, a control, or a character that is not part of an address (percent-encode it)"
    elif value.StartsWith "/" then Some "begins with '/', a path from the site's root, which the build cannot vouch for; write a relative path"
    elif value.Contains ":~:" then Some "holds ':~:', which a browser reads as a directive, not as part of the address"
    elif image && value.StartsWith("http:", StringComparison.OrdinalIgnoreCase) then Some "is an http address, which a page served over https does not load in every browser; write https"
    // An image is a file: `src="#x"` named none, so nothing was carried and every browser showed a broken
    // image (ninth round).
    elif image && (value = "" || value.StartsWith "#" || value.StartsWith "?") then Some "names no file, so there is no image to carry or show"
    elif relative || web then None
    elif image then Some "is not a file beside the page or a plain https address, so no browser can show it as an image"
    elif mail || phone then None
    else Some "is not a fragment, a relative path, a plain http(s) address with a named host (ASCII letters, digits and hyphens; no IP address, user name or underscore), or a mail or telephone address. A file name that holds a colon is written ./name"

/// Pure. Every address and id on the page as written, against the grammar above.
let addressFindings (file: string) (expanded: Node list) : Diagnostic list =
    expanded
    |> List.collect (function Element e -> e :: descendants e | _ -> [])
    |> List.collect (fun e ->
        (e.Attrs |> List.choose (fun (n, v) ->
            match n, v with
            | ("href" | "src" | "cite"), Some v -> addressFault (n = "src") v |> Option.map (fun why -> n, v, why)
            // Where a form sends what was typed: a page of the site or a plain https address, never mail,
            // a telephone number, http or the page itself by fragment.
            | ("action" | "formaction"), Some v -> (if (decoded v).Contains ':' && not ((decoded v).StartsWith("https://", StringComparison.OrdinalIgnoreCase)) then Some "is where a form sends what was typed, which must be a page of this site or a plain https address" else addressFault true v |> Option.map (fun why -> why.Replace("no image to carry or show", "nowhere to send the form").Replace("so no browser can show it as an image", "so a form cannot be sent there"))) |> Option.map (fun why -> n, v, why)
            | _ -> None)
         |> List.map (fun (n, v, why) -> finding "FORMA-P008" Error e.Origin e.Tag profile (sprintf "The address in %s=\"%s\" %s." n v why) (if n = "action" || n = "formaction" then "Name a page of this site by a relative path, or write https://host/path." elif n = "src" then "Name an image file beside the page source, or write https://host/path." else "Write the address plainly: https://host/path, a relative path, #id, mailto: or tel:.")))
        @ (match attr "id" e with
           | Some id when id.Contains ":~:" -> [ finding "FORMA-P022" Error e.Origin e.Tag profile (sprintf "id '%s' holds ':~:', where a browser cuts a fragment." id) "Use a plain id." ]
           // An id is something a link can name: one the address grammar refuses could be written and never reached.
           | Some id when (addressFault false ("#" + id)).IsSome -> [ finding "FORMA-P022" Error e.Origin e.Tag profile (sprintf "id '%s' holds a character no link on a strict page may hold, so nothing could point at it." id) "Use letters, digits and plain punctuation." ]
           | _ -> [])
        // HTML keeps the first of an attribute written twice; a parameter kept the last.
        @ (e.Attrs |> List.countBy fst |> List.filter (fun (_, n) -> n > 1) |> List.map (fun (n, _) -> finding "FORMA-S003" Error e.Origin e.Tag profile (sprintf "'%s' is written twice on <%s>." n e.Tag) "Write each attribute once.")))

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
