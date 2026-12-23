/// Minimal HTML reader and writer with source positions. Adapted from the
/// RLP-002 tokenizer (experiments/RLP-002/compiler/Html.fs). It reads the
/// explicit-end-tag HTML that Forma patterns use; it is not a browser parser.
module Forma.Presentation.Html

open System

type Origin =
    { File: string
      Line: int
      Column: int
      /// Composition invocations this node came through, innermost first.
      Via: string list }

type Node =
    | Element of Element
    | Text of string
    | Comment of string
    | Doctype of string

and Element =
    { Tag: string
      Attrs: (string * string option) list
      Children: Node list
      Origin: Origin }

let voids =
    set [ "area"; "base"; "br"; "col"; "embed"; "hr"; "img"; "input"; "link"; "meta"; "source"; "track"; "wbr" ]

/// Names fold as a browser folds them: ASCII letters only. The Kelvin sign folds to `k` in Unicode, so
/// `<blocKquote>` written with one was a quotation here and an unknown element there (seventh round).
let private lower (name: string) = name |> String.map (fun c -> if c >= 'A' && c <= 'Z' then Char.ToLowerInvariant c else c)

let private rawText = set [ "script"; "style"; "textarea"; "title" ]

/// An open element of the same group closes when one of these opens.
let private impliedEnd =
    Map [ "li", set [ "li" ]
          "dt", set [ "dt"; "dd" ]
          "dd", set [ "dt"; "dd" ]
          "option", set [ "option" ]
          "tr", set [ "tr"; "td"; "th" ]
          "td", set [ "td"; "th" ]
          "th", set [ "td"; "th" ] ]

type private Token =
    | Start of name: string * attrs: (string * string option) list * selfClosing: bool * offset: int
    | End of name: string
    | Chars of string
    | Note of string
    | Decl of string

/// HTML's white space and no other: a no-break space does not separate a tag name from an attribute.
let private isSpace (c: char) = c = ' ' || c = '\t' || c = '\n' || c = '\r' || c = '\012'

let private indexFrom (s: string) (needle: string) (start: int) =
    let i = s.IndexOf(needle, start, StringComparison.OrdinalIgnoreCase)
    if i < 0 then s.Length else i

let private scan (s: string) (i: int) (stop: int) (pred: char -> bool) =
    Seq.initInfinite ((+) i) |> Seq.find (fun k -> k >= stop || pred s.[k])

let rec private attrs (s: string) (i: int) (stop: int) (acc: (string * string option) list) =
    let i = scan s i stop (isSpace >> not)
    if i >= stop then List.rev acc, false
    elif s.[i] = '/' && i + 1 = stop then List.rev acc, true
    elif s.[i] = '/' then attrs s (i + 1) stop acc
    else
        let nameEnd = scan s i stop (fun c -> isSpace c || c = '=' || c = '/')
        let nameEnd = if nameEnd = i then i + 1 else nameEnd
        let name = lower (s.Substring(i, nameEnd - i))
        let afterName = scan s nameEnd stop (isSpace >> not)
        if afterName < stop && s.[afterName] = '=' then
            let v0 = scan s (afterName + 1) stop (isSpace >> not)
            if v0 < stop && (s.[v0] = '"' || s.[v0] = '\'') then
                let close = s.IndexOf(s.[v0], v0 + 1)
                let close = if close < 0 || close > stop then stop else close
                attrs s (min stop (close + 1)) stop ((name, Some(s.Substring(v0 + 1, close - v0 - 1))) :: acc)
            else
                let e = scan s v0 stop isSpace
                attrs s e stop ((name, Some(s.Substring(v0, e - v0))) :: acc)
        else
            attrs s afterName stop ((name, None) :: acc)

/// Where a browser's tokenizer stands inside a start tag.
type private TagState = TagName | BeforeAttr | AttrName | AfterAttrName | BeforeValue | Quoted of char | Unquoted

/// The end of a start tag, as a browser finds it. A quote opens a value only straight after `=`; anywhere
/// else it is an ordinary character, and the first `>` outside a quoted value ends the tag. Treating every
/// quote as opening a value let `<x aria-a=1" aria-x><button>q" >` hide a button inside an attribute name
/// (adversarial trial of 2026-12-22, second round).
let private tagEnd (s: string) (i: int) =
    let rec go k state =
        if k >= s.Length then s.Length
        else
            match state, s.[k] with
            | Quoted q, c when c = q -> go (k + 1) BeforeAttr
            | Quoted _, _ -> go (k + 1) state
            | _, '>' -> k
            | (TagName | AttrName | Unquoted), c when isSpace c -> go (k + 1) (if state = AttrName then AfterAttrName else BeforeAttr)
            | (TagName | AttrName | AfterAttrName | BeforeAttr), '/' -> go (k + 1) BeforeAttr
            | (AttrName | AfterAttrName), '=' -> go (k + 1) BeforeValue
            | (BeforeAttr | AfterAttrName | BeforeValue), c when isSpace c -> go (k + 1) state
            | BeforeValue, ('"' | '\'' as q) -> go (k + 1) (Quoted q)
            | BeforeValue, _ -> go (k + 1) Unquoted
            | (BeforeAttr | AfterAttrName), _ -> go (k + 1) AttrName
            | _ -> go (k + 1) state
    go (i + 1) TagName

let private tokenize (s: string) : Token list =
    let rec go (i: int) (acc: Token list) =
        if i >= s.Length then List.rev acc
        elif s.[i] <> '<' then
            let j = s.IndexOf('<', i)
            let j = if j < 0 then s.Length else j
            go j (Chars(s.Substring(i, j - i)) :: acc)
        elif String.CompareOrdinal(s, i, "<!--", 0, 4) = 0 then
            // A comment ends where a browser ends it: at "-->" or "--!>", and "<!-->" and "<!--->" are
            // empty comments. Ending it anywhere later would hide live markup from every rule
            // (adversarial trial of 2026-12-22).
            let body = i + 4
            let startsWith (text: string) = String.CompareOrdinal(s, body, text, 0, text.Length) = 0
            if startsWith ">" then go (body + 1) (Note "" :: acc)
            elif startsWith "->" then go (body + 2) (Note "" :: acc)
            else
                let plain = indexFrom s "-->" body
                let bang = indexFrom s "--!>" body
                let close, length = if bang < plain then bang, 4 else plain, 3
                go (min s.Length (close + length)) (Note(s.Substring(body, close - body)) :: acc)
        elif i + 1 < s.Length && (s.[i + 1] = '!' || s.[i + 1] = '?') then
            let e = indexFrom s ">" i
            go (min s.Length (e + 1)) (Decl(s.Substring(i, min s.Length (e + 1) - i)) :: acc)
        elif i + 1 < s.Length && s.[i + 1] = '/' then
            let e = indexFrom s ">" i
            // An end tag's name stops at white space or a slash, as a browser's does; the rest is ignored.
            let nameEnd = scan s (i + 2) e (fun c -> isSpace c || c = '/')
            go (min s.Length (e + 1)) (End(lower (s.Substring(i + 2, nameEnd - i - 2))) :: acc)
        elif i + 1 < s.Length && Char.IsAsciiLetter s.[i + 1] then
            let gt = tagEnd s i
            let nameEnd = scan s (i + 1) gt (fun c -> isSpace c || c = '/')
            let name = lower (s.Substring(i + 1, nameEnd - i - 1))
            let parsed, selfClosing = attrs s nameEnd gt []
            let e = min s.Length (gt + 1)
            let tag = Start(name, parsed, selfClosing, i)
            if rawText.Contains name && not selfClosing then
                let close = indexFrom s ("</" + name) e
                go close (Chars(s.Substring(e, close - e)) :: tag :: acc)
            else
                go e (tag :: acc)
        else
            go (i + 1) (Chars "<" :: acc)
    go 0 []

let private lineStarts (s: string) =
    s |> Seq.indexed |> Seq.filter (fun (_, c) -> c = '\n') |> Seq.map (fun (i, _) -> i + 1) |> Seq.append [ 0 ] |> Array.ofSeq

let private position (starts: int array) (offset: int) =
    let index = Array.BinarySearch(starts, offset)
    let line = if index >= 0 then index else ~~~index - 1
    line + 1, offset - starts.[line] + 1

/// An element still open while its children are read.
type private Frame = { Open: Element; Kids: Node list }

let private close (frames: Frame list) : Frame list =
    match frames with
    | top :: parent :: rest ->
        { parent with Kids = Element { top.Open with Children = List.rev top.Kids } :: parent.Kids } :: rest
    | _ -> frames

let rec private closeUntil (tag: string) (frames: Frame list) : Frame list =
    match frames with
    | top :: _ :: _ when top.Open.Tag = tag -> close frames
    | _ :: _ :: _ -> closeUntil tag (close frames)
    | _ -> frames

let private rootElement = { Tag = "#root"; Attrs = []; Children = []; Origin = { File = ""; Line = 0; Column = 0; Via = [] } }

/// Parses a document or fragment into its top-level nodes.
let parse (file: string) (source: string) : Node list =
    let starts = lineStarts source
    let add node frames =
        match frames with
        | top :: rest -> { top with Kids = node :: top.Kids } :: rest
        | [] -> frames
    let step (frames: Frame list) (token: Token) =
        match token with
        | Chars text -> add (Text text) frames
        | Note text -> add (Comment text) frames
        | Decl text -> add (Doctype text) frames
        | Start(name, attrs, selfClosing, offset) ->
            let line, column = position starts offset
            let element = { Tag = name; Attrs = attrs; Children = []; Origin = { File = file; Line = line; Column = column; Via = [] } }
            let frames =
                match frames, Map.tryFind name impliedEnd with
                | top :: _ :: _, Some group when group.Contains top.Open.Tag -> close frames
                | _ -> frames
            if selfClosing || voids.Contains name then add (Element element) frames
            else { Open = element; Kids = [] } :: frames
        | End name ->
            if frames |> List.take (max 0 (frames.Length - 1)) |> List.exists (fun f -> f.Open.Tag = name)
            then closeUntil name frames
            else frames
    let frames = tokenize source |> List.fold step [ { Open = rootElement; Kids = [] } ]
    let rec unwind frames = match frames with | [ root ] -> List.rev root.Kids | _ -> unwind (close frames)
    unwind frames

/// Pure. Places where this reader and a browser would build different trees from the same source, because
/// the markup is not well formed and each recovers in its own way: `</br>` is a line break to a browser and
/// nothing here, `<em/>x</em>` is emphasis there and an empty element here, and an end tag that closes
/// something else left open carries the formatting on there and ends it here (adversarial trial, sixth
/// round). The strict profile refuses them, so that the page says what the source says. Every element is
/// closed by its own end tag, the optional ones of HTML included: leaving `</p>` or `</li>` out was repaired
/// one way here and another there, and refused with a message about nesting nobody wrote (seventh round).
let recovered (file: string) (source: string) : (string * Origin) list =
    let starts = lineStarts source
    let at offset = let line, column = position starts offset in { File = file; Line = line; Column = column; Via = [] }
    let step (stack: (string * int) list, found: (string * Origin) list, last: int) (token: Token) =
        match token with
        | Start(name, _, selfClosing, offset) ->
            // The reader ends an open item when the next one opens, as a browser does; the surplus `</li>` then
            // closed the list around it here and was ignored there (eighth round). Each has its own end tag.
            let found =
                match stack, Map.tryFind name impliedEnd with
                | (top, _) :: _, Some group when group.Contains top -> (sprintf "<%s> opens while <%s> is still open." name top, at offset) :: found
                | _ -> found
            if voids.Contains name then stack, found, offset
            elif selfClosing then stack, (sprintf "<%s/> is written as if it closed itself, and a browser reads it as left open." name, at offset) :: found, offset
            else (name, offset) :: stack, found, offset
        | End name ->
            match stack |> List.tryFindIndex (fun (open', _) -> open' = name) with
            | None -> stack, (sprintf "</%s> ends nothing that is open; a browser makes an element of some such end tags and ignores others." name, at last) :: found, last
            | Some index ->
                let crossed = stack |> List.take index |> List.map (fun (open', offset) -> sprintf "<%s> is still open where </%s> ends." open' name, at offset)
                List.skip (index + 1) stack, crossed @ found, last
        | _ -> stack, found, last
    let stack, found, _ = tokenize source |> List.fold step ([], [], 0)
    let unclosed = stack |> List.map (fun (open', offset) -> sprintf "<%s> is never closed." open', at offset)
    // An end tag is its name and nothing else. With an attribute on it a browser reads on to the tag's real
    // end, through a quoted `>`, and this reader stopped at the first; and a name is ASCII (seventh round).
    let tags =
        System.Text.RegularExpressions.Regex.Matches(source, "</(?![A-Za-z][A-Za-z0-9-]*[ \\t\\n\\r\\f]*>)|</?[A-Za-z][A-Za-z0-9-]*[^\\x00-\\x7F]")
        |> Seq.map (fun m -> "'</' here is not followed by a plain name and '>' (write &lt;/ if the characters are meant), or a tag name holds a character outside ASCII.", at m.Index) |> List.ofSeq
    List.rev found @ unclosed @ tags

/// Pure. How deep the source's elements nest, counted from its tags alone, in one pass.
let nesting (source: string) : int =
    tokenize source
    |> List.fold (fun (depth, deepest) token ->
        match token with
        | Start(name, _, selfClosing, _) when not selfClosing && not (voids.Contains name) -> depth + 1, max deepest (depth + 1)
        | End _ -> max 0 (depth - 1), deepest
        | _ -> depth, deepest) (0, 0)
    |> snd

let attr (name: string) (el: Element) : string option =
    el.Attrs |> List.tryFind (fun (n, _) -> n = name) |> Option.map (snd >> Option.defaultValue "")

let has (name: string) (el: Element) = el.Attrs |> List.exists (fun (n, _) -> n = name)

let classes (el: Element) : string list =
    attr "class" el
    |> Option.map (fun v -> v.Split([| ' '; '\t'; '\n'; '\r' |], StringSplitOptions.RemoveEmptyEntries) |> List.ofArray)
    |> Option.defaultValue []

let childElements (el: Element) = el.Children |> List.choose (function Element e -> Some e | _ -> None)

let rec descendants (el: Element) : Element list = childElements el |> List.collect (fun c -> c :: descendants c)

let rec textOf (node: Node) : string =
    match node with
    | Text t -> t
    | Element e -> e.Children |> List.map textOf |> String.concat ""
    | _ -> ""

let escapeText (s: string) = s.Replace("<", "&lt;").Replace(">", "&gt;")
let escapeAttr (s: string) = s.Replace("\"", "&quot;").Replace("<", "&lt;")

/// A declaration a browser reads back as the same single token: a closed <!doctype …> and nothing else.
/// Any other is dropped when written. An unclosed one ran on into the writer's next end tag and swallowed it
/// (adversarial trial of 2026-12-22, third round).
let private writable (d: string) =
    d.StartsWith("<!doctype", StringComparison.OrdinalIgnoreCase) && d.EndsWith ">" && d.IndexOf '>' = d.Length - 1 && d.IndexOf('<', 1) < 0

/// Serializes nodes. In text, `<` is written as `&lt;`: the reader keeps a `<` that opens no tag as text,
/// and written bare it joined with whatever followed it once a comment or stray end tag between them was
/// dropped, making live markup no rule had seen (third round). Script and style hold raw text and are
/// written as read.
/// What the tool takes a run of text or an attribute value to say. Every rule that reads a value (a link's
/// scheme, an id) and the canonical form use this one decoder.
/// A carriage return becomes a line feed and a NUL the replacement character, as a browser reading the written
/// page would have them: neither can be written so that it reads back as itself.
let decoded (s: string) : string =
    // Line ends first, as a browser normalises them before it reads anything; then references.
    References.decode (s.Replace("\r\n", "\n").Replace('\r', '\n').Replace('\000', '\uFFFD'))

/// What a reader is left with once a browser has decoded a value: no white space, and none of the characters
/// that take up no room (controls, format characters, joiners, fillers, variation selectors). A link or a
/// title made only of those has no words, however it was typed (adversarial trial, fourth round).
let visible (s: string) : string =
    // By code point, not by UTF-16 unit: judged by unit, every character beyond the basic plane (an emoji, a
    // rare ideograph) was a pair of surrogates and so "unseen" (adversarial trial, fifth round).
    let unseen (r: System.Text.Rune) =
        match System.Text.Rune.GetUnicodeCategory r with
        | System.Globalization.UnicodeCategory.Control | System.Globalization.UnicodeCategory.Format
        | System.Globalization.UnicodeCategory.SpaceSeparator | System.Globalization.UnicodeCategory.LineSeparator
        | System.Globalization.UnicodeCategory.ParagraphSeparator | System.Globalization.UnicodeCategory.NonSpacingMark
        | System.Globalization.UnicodeCategory.EnclosingMark
        | System.Globalization.UnicodeCategory.Surrogate | System.Globalization.UnicodeCategory.PrivateUse -> true
        // Not "unassigned": that is what this runtime's tables call every character newer than they are
        // (all of Unicode 17 was refused; sixth round). The noncharacters are named instead.
        // And the unassigned code points every font leaves blank by rule (seventh round).
        | System.Globalization.UnicodeCategory.OtherNotAssigned -> (r.Value &&& 0xFFFE) = 0xFFFE || (r.Value >= 0xFDD0 && r.Value <= 0xFDEF) || r.Value = 0x2065 || (r.Value >= 0xFFF0 && r.Value <= 0xFFF8) || (r.Value >= 0xE0000 && r.Value <= 0xE0FFF)
        | _ -> [ 0x3164; 0x115F; 0x1160; 0xFFA0; 0x180E; 0x2800; 0xFFFC; 0xFFFD ] |> List.contains r.Value
    // Format characters and one space that are drawn: Arabic number signs, the Ogham space mark and others.
    let drawn (r: System.Text.Rune) =
        let v = r.Value
        (v >= 0x0600 && v <= 0x0605) || v = 0x06DD || v = 0x070F || v = 0x0890 || v = 0x0891 || v = 0x08E2 || v = 0x1680 || v = 0x110BD || v = 0x110CD || (v >= 0x13430 && v <= 0x1343F)
    let unseen (r: System.Text.Rune) = not (drawn r) && unseen r
    (decoded s).EnumerateRunes() |> Seq.filter (unseen >> not) |> Seq.map string |> String.concat ""

/// Text and values are written decoded and then encoded in the one way every parser agrees on: `&amp;`,
/// `&lt;`, `&gt;`, `&quot;` and nothing else. Written as read, a reference this decoder does not know (`&AMP;`, `&amp`
/// with no semicolon, `&NewLine;`, `&#xD800;`) was one thing to the tool and another to every browser
/// (adversarial trial, fourth round: 185 kinds, in attribute values and words).
let private encodedText (s: string) = (decoded s).Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;")
let private encodedValue (s: string) = (decoded s).Replace("&", "&amp;").Replace("\"", "&quot;")

let rec private writeIn (raw: bool) (nodes: Node list) : string =
    let one node =
        match node with
        | Text t -> if raw then t else encodedText t
        // A comment is written only if a browser would read back the same comment; otherwise it is dropped.
        | Comment c when c.Contains "--" || c.StartsWith ">" || c.StartsWith "->" || c.EndsWith "-" || c.Contains "<!" -> ""
        | Comment c -> "<!--" + c + "-->"
        | Doctype d -> if writable d then d else ""
        | Element e ->
            let attrs =
                e.Attrs
                // A browser keeps the first of two attributes with one name; so does the page as written.
                |> List.distinctBy fst
                |> List.map (fun (n, v) -> match v with | Some v -> sprintf " %s=\"%s\"" n (encodedValue v) | None -> " " + n)
                |> String.concat ""
            if voids.Contains e.Tag then sprintf "<%s%s>" e.Tag attrs
            else sprintf "<%s%s>%s</%s>" e.Tag attrs (writeIn (e.Tag = "script" || e.Tag = "style") e.Children) e.Tag
    nodes |> List.map one |> String.concat ""

let write (nodes: Node list) : string = writeIn false nodes

/// Pure. A tree as one string, in a form a browser's tree can be put into as well (tests/browser/
/// strict-differential.spec.mjs does so): elements with their attributes in order, each name once, values and
/// text with character references decoded; runs of HTML white space as one space; neighbouring text joined;
/// comments, declarations and blank text left out. Two trees with the same canonical form have the same
/// elements, attributes and words in the same places.
let canonical (nodes: Node list) : string =
    let decode = decoded
    let collapse (s: string) = System.Text.RegularExpressions.Regex.Replace(s, "[ \t\n\r\f]+", " ").Trim(' ')
    let quote (s: string) = "\"" + s.Replace("\\", "\\\\").Replace("\"", "\\\"") + "\""
    let rec go (raw: bool) (nodes: Node list) : string =
        // Join neighbouring text first: a comment or declaration between two runs writes nothing.
        let pieces =
            nodes
            |> List.filter (function Comment _ | Doctype _ -> false | _ -> true)
            |> List.fold (fun acc node ->
                match acc, node with
                | Choice1Of2(text: string) :: rest, Text t -> Choice1Of2(text + t) :: rest
                | _, Text t -> Choice1Of2 t :: acc
                | _, Element e -> Choice2Of2 e :: acc
                | _ -> acc) []
            |> List.rev
        pieces
        |> List.map (function
            | Choice1Of2 text ->
                let words = collapse (if raw then text else decode text)
                if words = "" then "" else quote words
            | Choice2Of2 e ->
                let attrs = e.Attrs |> List.distinctBy fst |> List.map (fun (n, v) -> sprintf " %s=%s" n (quote (decode (defaultArg v "")))) |> String.concat ""
                sprintf "<%s%s>%s</>" e.Tag attrs (go (e.Tag = "script" || e.Tag = "style") e.Children))
        |> String.concat ""
    go false nodes
