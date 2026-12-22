/// What an SVG file may hold for the build to carry it as an image. The fifth round's rule searched the
/// file's text for a list of active things, and a sixth-round trial walked past it ten ways: a namespace
/// prefix, attribute defaults in a DTD, another encoding, a root that is not SVG, attributes and CSS
/// spellings the list did not name. This reads the file as a browser's XML parser does and admits only what
/// is listed here; anything else is refused, harmless or not.
module Forma.Presentation.Svg

open System
open System.IO
open System.Text
open System.Text.RegularExpressions
open System.Xml
open System.Xml.Linq

let private svgNs = "http://www.w3.org/2000/svg"
let private refusedNs = set [ "http://www.w3.org/1999/xhtml"; "http://www.w3.org/1998/Math/MathML"; "http://www.w3.org/2001/xml-events" ]

/// Static drawing only: no script, no foreign content, no animation.
let private elements =
    set [ "svg"; "g"; "defs"; "symbol"; "use"; "title"; "desc"; "metadata"; "path"; "rect"; "circle"; "ellipse"; "line"; "polyline"; "polygon"
          "text"; "tspan"; "textPath"; "image"; "linearGradient"; "radialGradient"; "stop"; "pattern"; "clipPath"; "mask"; "marker"; "filter"
          "style"; "switch"; "a"; "view" ]

let private admitted (name: string) = elements.Contains name || (name.StartsWith "fe" && name.Length > 2 && Char.IsUpper name.[2])

/// A value or style sheet that could fetch something. Read after the XML parser has decoded it, so only
/// CSS's own escape is left to spell a name another way, and that is refused outright.
let private fetching (css: string) : string option =
    if css.Contains '\\' then Some "a backslash in a value or style, which can spell a name another way"
    elif Regex.IsMatch(css, "@import|image-set\\s*\\(|(^|[^a-z-])(image|src|cross-fade|element)\\s*\\(", RegexOptions.IgnoreCase) then Some "a style that names another file"
    elif Regex.IsMatch(css, "url\\s*\\((?!\\s*[\"']?\\s*#)", RegexOptions.IgnoreCase) then Some "a reference to another file"
    else None

let private local (value: string) =
    let v = value.Trim()
    v = "" || v.StartsWith "#" || Regex.IsMatch(v, "^data:image/(png|jpeg|jpg|gif|webp);base64,[A-Za-z0-9+/=\\s]*$")

let private attributeFault (a: XAttribute) : string option =
    let name = a.Name.LocalName
    if a.IsNamespaceDeclaration then None
    elif name.StartsWith("on", StringComparison.OrdinalIgnoreCase) && a.Name.NamespaceName = "" then Some(sprintf "the attribute '%s', which a browser may read as an event handler" name)
    elif (name = "href" || name = "src") && not (local a.Value) then Some "a reference to another file"
    elif name = "base" then Some "a base address"
    else fetching a.Value

let private elementFault (e: XElement) : string option =
    let ns = e.Name.NamespaceName
    if ns = svgNs && not (admitted e.Name.LocalName) then Some(sprintf "<%s>, which is not static drawing" e.Name.LocalName)
    elif ns = "" || refusedNs.Contains ns then Some(sprintf "<%s> from outside SVG" e.Name.LocalName)
    elif ns = svgNs && e.Name.LocalName = "style" then fetching e.Value
    else None
    |> Option.orElse (e.Attributes() |> Seq.tryPick attributeFault)

/// How many shapes a browser would draw once every <use> is followed. A file of a few hundred bytes can ask
/// for a thousand million, and the page that shows it never finishes loading.
let private idOf (e: XElement) = e.Attribute(XName.Get "id") |> Option.ofObj |> Option.map (fun a -> a.Value)

let private expansion (root: XElement) : bool =
    let byId = root.DescendantsAndSelf() |> Seq.choose (fun e -> idOf e |> Option.map (fun id -> id, e)) |> Seq.distinctBy fst |> Map.ofSeq
    let target (e: XElement) =
        e.Attributes() |> Seq.tryFind (fun a -> a.Name.LocalName = "href") |> Option.bind (fun a -> Map.tryFind (a.Value.Trim().TrimStart '#') byId)
    let limit = 100000L
    let rec weigh (seen: Set<string>) (e: XElement) : int64 =
        e.DescendantsAndSelf()
        |> Seq.fold (fun total d ->
            if total > limit then total
            elif d.Name.LocalName <> "use" then total + 1L
            else
                match target d |> Option.bind (fun t -> idOf t |> Option.map (fun id -> id, t)) with
                | Some(id, _) when seen.Contains id -> limit + 1L
                | Some(id, t) -> total + 1L + weigh (seen.Add id) t
                | None -> total + 1L) 0L
    weigh Set.empty root > limit

/// Pure but for nothing: what is wrong with these bytes as a static SVG image, if anything.
let fault (bytes: byte[]) : string option =
    let strict = UTF8Encoding(false, true)
    match (try Some(strict.GetString bytes) with _ -> None) with
    | None -> Some "is not an SVG image in UTF-8"
    | Some raw ->
        let text = raw.TrimStart '\uFEFF'
        let declared = Regex.Match(text, "^<\\?xml[^>]*?encoding\\s*=\\s*[\"']([^\"']*)", RegexOptions.IgnoreCase)
        if text.Contains '\000' || (declared.Success && not (declared.Groups.[1].Value.Equals("utf-8", StringComparison.OrdinalIgnoreCase))) then Some "is not an SVG image in UTF-8"
        elif Regex.IsMatch(text, "<!DOCTYPE[^>]*[\\[%]", RegexOptions.IgnoreCase) then Some "is an SVG that declares entities or attribute defaults"
        else
            let settings = XmlReaderSettings(DtdProcessing = DtdProcessing.Ignore, XmlResolver = null)
            let depth () =
                use reader = XmlReader.Create(new StringReader(text), settings)
                Seq.initInfinite (fun _ -> if reader.Read() then Some reader.Depth else None) |> Seq.takeWhile Option.isSome |> Seq.choose id |> Seq.fold max 0
            match (try Ok(depth (), XDocument.Load(XmlReader.Create(new StringReader(text), settings))) with _ -> Error()) with
            | Error() -> Some "is not a well-formed SVG image"
            | Ok(deep, _) when deep > 64 -> Some "is an SVG nested more than 64 levels deep"
            | Ok(_, doc) ->
                match Option.ofObj doc.Root with
                | Some root when root.Name = XName.Get("svg", svgNs) ->
                    if doc.DescendantNodes() |> Seq.exists (fun n -> n :? XProcessingInstruction) then Some "is an SVG that holds a processing instruction"
                    else
                        doc.Descendants() |> Seq.tryPick elementFault |> Option.map (sprintf "is an SVG that holds %s")
                        |> Option.orElse (if expansion root then Some "is an SVG whose <use> elements multiply into more than 100,000 shapes" else None)
                | _ -> Some "is not an SVG image: its outermost element is not <svg> in the SVG namespace"
