/// A carried SVG is written by the compiler, not copied. Two rules that judged the author's file and then
/// carried its bytes were each walked past (sixth round: a search of the text; seventh: a parsed allowlist
/// that a browser's parser read differently: attribute defaults behind a quoted `>` in the DOCTYPE, a style
/// sheet split by a child element, a leading comment that made a browser read the file as a page). So the
/// file is read once, here, and what is carried is a new document holding only what this module understood:
/// static drawing elements, listed attributes, and a small exact subset of CSS. There is no second reading
/// of the author's bytes for a browser to disagree with. Comments, metadata, processing instructions, the
/// DOCTYPE and anything from another vocabulary are left out; anything that would draw or act and is not
/// listed is refused.
module Forma.Presentation.Svg

open System
open System.IO
open System.Text
open System.Text.RegularExpressions
open System.Xml
open System.Xml.Linq

let private svgNs = XNamespace.Get "http://www.w3.org/2000/svg"
let private xlink = "http://www.w3.org/1999/xlink"

let private words (text: string) = text.Split([| ' '; '\n' |], StringSplitOptions.RemoveEmptyEntries) |> Set.ofArray

let private elements =
    words "svg g defs symbol use title desc path rect circle ellipse line polyline polygon text tspan textPath image linearGradient radialGradient stop pattern clipPath mask marker filter style switch a view"

/// Filter primitives, by their exact names. Matched by shape of name, `feIMAGE` passed, and a browser reading
/// the written file as a page made a feImage of it (ninth round).
let private primitives =
    words """feBlend feColorMatrix feComponentTransfer feComposite feConvolveMatrix feDiffuseLighting feDisplacementMap feDistantLight feDropShadow feFlood
feFuncA feFuncB feFuncG feFuncR feGaussianBlur feMerge feMergeNode feMorphology feOffset fePointLight feSpecularLighting feSpotLight feTile feTurbulence"""
let private shapes = words "path line polyline polygon"

/// Left out without complaint: they draw nothing.
let private silent = words "metadata"

let private attributes =
    words """id class style lang role aria-label aria-hidden href version baseProfile
x y x1 y1 x2 y2 cx cy r rx ry width height d points transform viewBox preserveAspectRatio dx dy rotate textLength lengthAdjust pathLength
gradientUnits gradientTransform spreadMethod fx fy fr offset patternUnits patternContentUnits patternTransform clipPathUnits maskUnits maskContentUnits
markerWidth markerHeight markerUnits refX refY orient startOffset method spacing side
filterUnits primitiveUnits in in2 result stdDeviation mode type values operator k1 k2 k3 k4 scale xChannelSelector yChannelSelector baseFrequency numOctaves seed
stitchTiles surfaceScale diffuseConstant specularConstant specularExponent kernelUnitLength order kernelMatrix divisor bias targetX targetY edgeMode preserveAlpha
radius azimuth elevation z pointsAtX pointsAtY pointsAtZ limitingConeAngle tableValues slope intercept amplitude exponent
flood-color flood-opacity lighting-color color-interpolation-filters fill fill-opacity fill-rule stroke stroke-width stroke-linecap stroke-linejoin stroke-miterlimit
stroke-dasharray stroke-dashoffset stroke-opacity opacity color display visibility overflow clip-path clip-rule mask filter marker-start marker-mid marker-end
font-family font-size font-weight font-style font-variant font-stretch text-anchor dominant-baseline alignment-baseline baseline-shift letter-spacing word-spacing
text-decoration writing-mode direction unicode-bidi shape-rendering text-rendering image-rendering color-interpolation color-rendering paint-order vector-effect
stop-color stop-opacity mix-blend-mode isolation
marker font-kerning font-feature-settings font-variant-ligatures text-decoration-line text-decoration-color text-decoration-style
systemLanguage mask-type transform-origin transform-box font-size-adjust white-space path glyph-orientation-vertical media"""

/// Attributes that decide whether something is drawn at all, by a test this compiler cannot make. Left out,
/// a hidden shape would show (eighth round); so a file that uses one is refused.
let private conditional = words "requiredExtensions requiredFeatures"

let private words' = words "id class lang role aria-label aria-hidden"
let private functions = words "rgb rgba hsl hsla url translate translatex translatey rotate scale scalex scaley matrix skewx skewy"
/// Matches found in time proportional to the text: backtracking, a run of 80,000 letters in one attribute
/// took twenty seconds (eighth round).
let private scan (pattern: string) (text: string) = Regex.Matches(text, pattern, RegexOptions.NonBacktracking)
let private plainId = Regex "^[A-Za-z0-9_.:-]+$"
let private localUrl = Regex("url\\(\\s*['\"]?#([A-Za-z0-9_.:-]+)['\"]?\\s*\\)")

/// What is wrong with a value as this module's CSS subset, if anything: plain characters, listed functions,
/// and `url()` only to an id in the same file. No escape, no at-rule, nothing that names another file.
let private valueFault (value: string) : string option =
    if not (Regex.IsMatch(value, "^[\\p{L}\\p{M}\\p{Nd} \\t\\r\\n#.,%()'\"!+/_:;-]*$")) then Some "a character outside plain CSS values"
    else
        scan "([A-Za-z-]+)\\s*\\(" (value) |> Seq.map (fun m -> m.Groups.[1].Value.ToLowerInvariant()) |> Seq.tryFind (fun name -> not (functions.Contains name))
        |> Option.map (sprintf "the function '%s', which is not one a carried image may use")
        |> Option.orElse (if Regex.Matches(value, "url\\s*\\(", RegexOptions.IgnoreCase).Count <> (localUrl.Matches value).Count then Some "a reference to another file" else None)

let private declarationsFault (text: string) : string option =
    text.Split ';' |> Array.map (fun d -> d.Trim()) |> Array.filter (fun d -> d <> "")
    |> Array.tryPick (fun d -> if Regex.IsMatch(d, "^[A-Za-z-]+\\s*:[^:]*$") then valueFault d else Some "a style declaration this compiler does not read")

let private sheetFault (text: string) : string option =
    // No comments: taken out before the sheet was judged, `'/*'` in one string and `'*/'` in another hid
    // everything between them from this rule and from no browser (eighth round). The character class of a
    // rule's body has no `*`, so a comment anywhere is refused with the rest.
    let bare = text
    // No reference from a style sheet: which elements a rule reaches is the browser's to decide (quotes,
    // pseudo-classes, letter case when the file is read as a page), and what a reference costs could not be
    // counted here as it is there. Nine files passed that count in the ninth round. So a sheet may name a
    // gradient, which draws nothing of its own, and nothing else (`fromSheet`, below).
    if text.Length > 262144 then Some "a style sheet longer than 262,144 characters"
    else
        let rule = "\\s*[A-Za-z0-9 \\t\\r\\n.#,>*:_+~-]+\\{([^{}]*)\\}"
        if not (Regex.IsMatch(bare, "^(" + rule + ")*\\s*$", RegexOptions.NonBacktracking)) then Some "a style sheet beyond plain rules (an at-rule, an escape or an unfinished comment)"
        else scan rule bare |> Seq.tryPick (fun m -> declarationsFault m.Groups.[1].Value)

let private fail (reason: string) : Result<'a, string> = Error("is an SVG that holds " + reason)

/// One attribute as it will be written, nothing if it is left out, or why the file is refused.
let private attribute (owner: string) (a: XAttribute) : Result<XAttribute option, string> =
    let name = a.Name.LocalName
    let ns = a.Name.NamespaceName
    if a.IsNamespaceDeclaration then Ok None
    elif ns = "" && name.StartsWith("on", StringComparison.OrdinalIgnoreCase) then fail (sprintf "the attribute '%s', which a browser may read as an event handler" name)
    elif (ns = "" || ns = xlink) && name = "href" then
        let embedded = owner = "image" && Regex.IsMatch(a.Value, "^data:image/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=\\s]*$")
        if embedded || (a.Value.StartsWith "#" && plainId.IsMatch(a.Value.Substring 1)) then Ok(Some(XAttribute(XName.Get "href", a.Value)))
        else fail "a reference to another file, or to an id that is not plain"
    elif ns = "" && a.Value.Length > 4096 && name <> "d" && name <> "points" && name <> "href" then fail (sprintf "a value of more than 4,096 characters in '%s'" name)
    elif ns = "" && owner = "style" && name = "title" then fail "a titled style sheet, which a browser may leave off"
    // A marker is drawn at each vertex of the shape that names it. Named on a group, every shape inside
    // inherited it and it was counted once.
    elif ns = "" && not (shapes.Contains owner) && (((name.StartsWith "marker-" || name = "marker") && a.Value.Trim() <> "none") || (name = "style" && Regex.IsMatch(a.Value, "marker[a-z-]*\\s*:\\s*(?!none\\s*(;|$))", RegexOptions.IgnoreCase))) then fail (sprintf "a marker named on <%s>; name it on the path or line that carries it" owner)
    elif ns = "" && name = "order" && not (Regex.IsMatch(a.Value, "^[1-9]( [1-9])?$")) then fail "a convolution whose order is not one or two digits"
    elif ns = "" && conditional.Contains name then fail (sprintf "'%s', a condition this compiler cannot judge" name)
    elif a.Name = XNamespace.Xml + "space" && (a.Value = "preserve" || a.Value = "default") then Ok(Some(XAttribute(XNamespace.Xml + "space", a.Value)))
    elif ns = "" && name = "numOctaves" && (match Int32.TryParse a.Value with | true, n -> n > 8 | _ -> true) then fail "more than eight octaves of turbulence"
    elif ns <> "" || not (attributes.Contains name) then Ok None
    elif name = "id" && not (plainId.IsMatch a.Value) then fail (sprintf "the id '%s', which is not plain" a.Value)
    elif words'.Contains name then Ok(Some(XAttribute(XName.Get name, a.Value)))
    else
        match (if name = "style" then declarationsFault a.Value else valueFault a.Value) with
        | Some why -> fail (sprintf "%s in '%s'" why name)
        | None -> Ok(Some(XAttribute(XName.Get name, a.Value)))

let private all (results: Result<'a, string> list) : Result<'a list, string> =
    List.foldBack (fun item acc -> match item, acc with | Ok v, Ok vs -> Ok(v :: vs) | Error e, _ -> Error e | _, Error e -> Error e) results (Ok [])

/// One element as it will be written, nothing if it is left out, or why the file is refused.
let rec private element (e: XElement) : Result<XElement option, string> =
    let name = e.Name.LocalName
    if e.Name.Namespace <> svgNs || silent.Contains name then Ok None
    elif not (elements.Contains name || primitives.Contains name) then fail (sprintf "<%s>, which is not static drawing" name)
    else
        let attrs = e.Attributes() |> List.ofSeq |> List.map (attribute name) |> all |> Result.map (List.choose id)
        let twice = e.Attributes() |> Seq.filter (fun a -> a.Name.LocalName = "href" && not a.IsNamespaceDeclaration) |> Seq.length > 1
        let kids =
            e.Nodes() |> List.ofSeq
            |> List.map (fun node ->
                match node with
                | :? XElement as child when name = "style" -> fail "an element inside a style sheet"
                | :? XElement as child -> element child |> Result.map (Option.map (fun c -> c :> obj))
                | :? XText as text when name = "style" -> (match sheetFault text.Value with | Some why -> fail why | None -> Ok(Some(XText text.Value :> obj)))
                | :? XText as text -> Ok(Some(XText text.Value :> obj))
                | _ -> Ok None)
            |> all |> Result.map (List.choose id)
        if twice then fail "two addresses on one element"
        else
            match attrs, kids with
            | Ok attrs, Ok kids -> Ok(Some(XElement(svgNs + name, Array.append (attrs |> List.map (fun a -> a :> obj) |> Array.ofList) (Array.ofList kids))))
            | Error why, _ | _, Error why -> Error why

/// What a browser would have to draw once every reference is followed: <use>, and markers, patterns, masks,
/// clips and filters, which multiply the same way. Ids are plain, so they resolve here as they do there, and
/// every reference is an attribute of the element that uses it. This bounds the multipliers it knows; it is
/// not a proof that a drawing is quick.
let private heavy (root: XElement) : bool =
    let byId = root.DescendantsAndSelf() |> Seq.choose (fun e -> e.Attribute(XName.Get "id") |> Option.ofObj |> Option.map (fun a -> a.Value, e)) |> Seq.distinctBy fst |> Map.ofSeq
    let idsIn (value: string) = localUrl.Matches value |> Seq.map (fun m -> m.Groups.[1].Value) |> List.ofSeq
    let limit = 100000L
    /// Each reference with how many times it is drawn. A marker in the middle is drawn at every vertex, and a
    /// vertex takes at least one character to write. A paint named on a group is every shape's inside it.
    let references (e: XElement) : (string * int64) list =
        let written = lazy (e.Attributes() |> Seq.filter (fun a -> a.Name.LocalName = "d" || a.Name.LocalName = "points") |> Seq.sumBy (fun a -> int64 a.Value.Length) |> max 1L)
        let inside = lazy (int64 (e.Descendants() |> Seq.length) + 1L)
        let times (name: string) =
            if name = "marker-mid" || name = "marker" then written.Value
            elif name = "fill" || name = "stroke" then inside.Value
            else 1L
        e.Attributes() |> List.ofSeq
        |> List.collect (fun a ->
            if a.Name.LocalName = "href" && a.Value.StartsWith "#" then [ a.Value.Substring 1, 1L ]
            elif a.Name.LocalName = "style" then scan "([A-Za-z-]+)\\s*:([^;]*)" (a.Value) |> Seq.collect (fun m -> idsIn m.Groups.[2].Value |> List.map (fun id -> id, times (m.Groups.[1].Value.ToLowerInvariant()))) |> List.ofSeq
            else idsIn a.Value |> List.map (fun id -> id, times a.Name.LocalName))
    let filterOf (e: XElement) = references e |> List.choose (fun (id, _) -> Map.tryFind id byId |> Option.filter (fun t -> t.Name.LocalName = "filter"))
    /// A filter costs its region once for each primitive, and a convolution once more for each cell.
    let filterCost (f: XElement) =
        let cells (p: XElement) = p.Attribute(XName.Get "order") |> Option.ofObj |> Option.map (fun a -> a.Value.Split ' ' |> Array.map int64 |> fun n -> if n.Length = 1 then n.[0] * n.[0] else n.[0] * n.[1]) |> Option.defaultValue 1L
        if Seq.length (f.Descendants()) > 32 then limit + 1L else f.Elements() |> Seq.sumBy (fun p -> 100L * cells p)
    let rec weigh (seen: Set<string>) (e: XElement) : int64 =
        e.DescendantsAndSelf()
        |> Seq.fold (fun total d ->
            if total > limit then total
            else
                references d
                |> List.fold (fun sum (id, times) ->
                    match Map.tryFind id byId with
                    | _ when sum > limit -> sum
                    // A chain of 13,000 references overflowed the stack; no drawing needs sixty-four.
                    | Some _ when seen.Contains id || seen.Count > 64 -> limit + 1L
                    | Some t when t.Name.LocalName = "filter" -> sum + filterCost t
                    | Some t -> sum + min (limit + 1L) (times * weigh (seen.Add id) t)
                    | None -> sum) (total + 1L)) 0L
    // A marker is drawn at every vertex of a path and a pattern at every tile, so one inside another
    // multiplies by more than the references counted above: thirty vertices, seven levels (seventh round).
    let repeating (e: XElement) = e.Name.LocalName = "marker" || e.Name.LocalName = "pattern"
    let nested =
        root.Descendants() |> Seq.filter repeating
        |> Seq.exists (fun outer -> outer.DescendantsAndSelf() |> Seq.exists (fun d -> references d |> List.exists (fun (id, _) -> Map.tryFind id byId |> Option.exists repeating)))
    // A filter on a group inside a filtered group is worked out once for each level: sixty levels of a
    // sixteen-step filter stalled every browser and weighed less than the limit.
    let stacked =
        root.Descendants() |> Seq.filter (fun e -> not (filterOf e).IsEmpty)
        |> Seq.exists (fun e -> e.Ancestors() |> Seq.exists (fun a -> not (filterOf a).IsEmpty))
    nested || stacked || weigh Set.empty root > limit

/// A reference a style sheet makes to anything but a gradient, if there is one.
let private fromSheet (root: XElement) : bool =
    let gradients = root.Descendants() |> Seq.filter (fun e -> e.Name.LocalName = "linearGradient" || e.Name.LocalName = "radialGradient") |> Seq.choose (fun e -> e.Attribute(XName.Get "id") |> Option.ofObj |> Option.map (fun a -> a.Value)) |> Set.ofSeq
    let others = root.Descendants() |> Seq.filter (fun e -> e.Name.LocalName <> "linearGradient" && e.Name.LocalName <> "radialGradient") |> Seq.choose (fun e -> e.Attribute(XName.Get "id") |> Option.ofObj |> Option.map (fun a -> a.Value)) |> Set.ofSeq
    root.Descendants(svgNs + "style") |> Seq.exists (fun s -> localUrl.Matches s.Value |> Seq.exists (fun m -> let id = m.Groups.[1].Value in others.Contains id || not (gradients.Contains id)))

/// The image the build carries in place of these bytes, or why it carries none.
let rewrite (bytes: byte[]) : Result<byte[], string> =
    let settings = XmlReaderSettings(DtdProcessing = DtdProcessing.Ignore, XmlResolver = null)
    let depth () =
        use reader = XmlReader.Create(new MemoryStream(bytes), settings)
        Seq.initInfinite (fun _ -> if reader.Read() then Some reader.Depth else None) |> Seq.takeWhile Option.isSome |> Seq.choose id |> Seq.scan max 0 |> Seq.tryFind (fun deep -> deep > 64) |> Option.defaultValue 0
    // Before the drawing: a document type with declarations of its own gives attributes values the file does
    // not write (dropped, a green square came out black), and a style sheet instruction styles it from
    // outside. Neither is carried, so a file that has one is refused.
    let prolog () =
        use reader = XmlReader.Create(new MemoryStream(bytes), XmlReaderSettings(DtdProcessing = DtdProcessing.Parse, XmlResolver = null, MaxCharactersFromEntities = 1024L))
        Seq.initInfinite (fun _ -> if reader.Read() then Some(reader.NodeType, reader.Name, reader.Value) else None)
        |> Seq.takeWhile (fun node -> match node with | Some(XmlNodeType.Element, _, _) | None -> false | _ -> true)
        |> Seq.choose id
        |> Seq.exists (fun (kind, name, value) -> (kind = XmlNodeType.DocumentType && value.Trim() <> "") || (kind = XmlNodeType.ProcessingInstruction && name = "xml-stylesheet"))
    if (try prolog () with _ -> true) then Error "is an SVG with declarations or a style sheet instruction before the drawing, which the build does not carry" else
    match (try Ok(depth ()) with _ -> Error()) |> Result.bind (fun deep -> if deep > 64 then Ok None else (try Ok(Some(XDocument.Load(XmlReader.Create(new MemoryStream(bytes), settings), LoadOptions.PreserveWhitespace))) with _ -> Error())) with
    | Error() -> Error "is not a well-formed SVG image"
    | Ok None -> Error "is an SVG nested more than 64 levels deep"
    | Ok(Some doc) ->
        match Option.ofObj doc.Root with
        | Some root when root.Name = svgNs + "svg" ->
            element root
            |> Result.bind (fun written ->
                match written with
                | Some image when fromSheet image -> Error "is an SVG that holds a reference made from a style sheet to something other than a gradient; write it on the element that uses it"
                | Some image when heavy image -> Error "is an SVG whose shapes and references come to more than 100,000 shapes, or that nests markers, patterns or filtered groups"
                | Some image -> Ok(UTF8Encoding(false).GetBytes(image.ToString SaveOptions.DisableFormatting + "\n"))
                | None -> Error "is not an SVG image")
        | _ -> Error "is not an SVG image: its outermost element is not <svg> in the SVG namespace"
