/// The shape of the written page, judged as a browser's tree builder would rebuild it. A page can be fully
/// tagged and well nested and still be re-nested on reading: a link inside a link, a list inside a paragraph,
/// a row group inside a row group. The slot grammars judge what an author writes into a slot; they do not
/// know where a library put the slot. With a second library, eight such pages were accepted and read
/// differently by every browser (adversarial trial, ninth round). So the whole expanded page is checked here,
/// whoever wrote each part.
module Forma.Presentation.Shape

open Forma.Presentation.Html
open Forma.Presentation.Diagnostics

let private words (text: string) = text.Split([| ' '; '\n' |], System.StringSplitOptions.RemoveEmptyEntries) |> Set.ofArray

/// Start tags that end an open paragraph.
let private endsParagraph =
    words """address article aside blockquote center details dialog dir div dl fieldset figcaption figure footer form
h1 h2 h3 h4 h5 h6 header hgroup hr li dd dt main menu nav ol p pre search section summary table ul"""
/// Elements a paragraph, list item or heading does not reach across.
let private boundary = words "applet caption html table td th marquee object template button"
let private headings = words "h1 h2 h3 h4 h5 h6"
/// Elements that may not hold themselves at any depth without being rebuilt.
let private once = words "a button form nobr"
let private tableChildren =
    Map.ofList [ "table", words "caption colgroup thead tbody tfoot"; "thead", words "tr"; "tbody", words "tr"; "tfoot", words "tr"; "tr", words "td th"; "colgroup", words "col" ]
/// Elements whose reading follows other rules altogether; a strict page shows drawings as carried images.
let private foreign = words "svg math"
/// Elements whose first line feed a browser drops.
let private dropsLineFeed = words "pre textarea listing"
/// Chromium rebuilds a tree at 512 levels; no page needs a fraction of that, and nothing else bounded what
/// compositions add to the depth an author wrote.
let private deepest = 256

let private blank (text: string) = text |> Seq.forall (fun c -> c = ' ' || c = '\t' || c = '\n' || c = '\r' || c = '\012')

/// What a browser would rebuild about one element, given the elements open around it, nearest first.
let private fault (open': string list) (e: Element) : string option =
    let inScope (names: Set<string>) = open' |> List.takeWhile (boundary.Contains >> not) |> List.exists names.Contains
    let parent = List.tryHead open'
    if foreign.Contains e.Tag then Some(sprintf "<%s> is drawn by other rules than the page's, and the page could not be judged as it would be read" e.Tag)
    elif once.Contains e.Tag && List.contains e.Tag open' then Some(sprintf "<%s> is inside another <%s>, which a browser splits in two" e.Tag e.Tag)
    elif endsParagraph.Contains e.Tag && inScope (set [ "p" ]) then Some(sprintf "<%s> is inside a paragraph, which a browser ends before it" e.Tag)
    elif headings.Contains e.Tag && parent |> Option.exists headings.Contains then Some(sprintf "<%s> is inside a heading, which a browser ends before it" e.Tag)
    elif e.Tag = "li" && (open' |> List.takeWhile (fun t -> t <> "ul" && t <> "ol" && not (boundary.Contains t)) |> List.contains "li") then Some "<li> is inside a list item with no list between, which a browser ends before it"
    elif (e.Tag = "dd" || e.Tag = "dt") && (open' |> List.takeWhile (fun t -> t <> "dl" && not (boundary.Contains t)) |> List.exists (fun t -> t = "dd" || t = "dt")) then Some(sprintf "<%s> is inside a term or description with no list between, which a browser ends before it" e.Tag)
    else
        match parent |> Option.bind (fun p -> Map.tryFind p tableChildren |> Option.map (fun allowed -> p, allowed)) with
        | Some(p, allowed) when not (allowed.Contains e.Tag) -> Some(sprintf "<%s> is directly inside <%s>, where a browser moves it or adds an element around it" e.Tag p)
        | _ ->
            match e.Children with
            | Text t :: _ when dropsLineFeed.Contains e.Tag && (t.StartsWith "\n" || t.StartsWith "\r") -> Some(sprintf "<%s> begins with a line break, which a browser drops" e.Tag)
            | _ -> None

/// Pure. Every element of the expanded page that a browser would rebuild, with why.
let findings (profile: string) (expanded: Node list) : Diagnostic list =
    let rec walk (open': string list) (nodes: Node list) : Diagnostic list =
        nodes
        |> List.collect (function
            | Element e ->
                let here =
                    (fault open' e |> Option.toList)
                    @ (if open'.Length = deepest then [ sprintf "the page nests more than %d elements deep once its compositions are expanded" deepest ] else [])
                    @ (if tableChildren.ContainsKey e.Tag && e.Tag <> "colgroup" && e.Children |> List.exists (function Text t -> not (blank t) | _ -> false) then [ sprintf "<%s> holds text directly, which a browser moves out of the table" e.Tag ] else [])
                (here |> List.map (fun why -> finding "FORMA-S001" Error e.Origin e.Tag profile (sprintf "A browser would rebuild this page: %s." why) "Change the page, or the composition that placed this here, so that the page is read as it is written."))
                @ (if open'.Length >= deepest || foreign.Contains e.Tag then [] else walk (e.Tag :: open') e.Children)
            | _ -> [])
    walk [] expanded
