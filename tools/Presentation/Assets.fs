/// The files a build carries beside its pages: which addresses name a local image, and which of those the
/// build may copy. Split from Program.fs; the rules are those of the third and fourth adversarial rounds.
module Forma.Presentation.Assets

open System
open System.IO
open Forma.Presentation.Html
open Forma.Presentation.Diagnostics

let origin file = { File = file; Line = 1; Column = 1; Via = [] }

/// A path with the platform's own separator written as a slash, and nothing else changed. Where the
/// separator is already a slash, a backslash is an ordinary character of a file name: turned into a slash
/// too, a planted file named `sub\\a.svg` passed for the carried `sub/a.svg` (adversarial trial, sixth round).
let slashed (path: string) : string = path.Replace(Path.DirectorySeparatorChar, '/')

/// The bytes the build puts in the output for an image beside a source: the file's own.
let carriedBytes (file: string) : byte[] = Files.readBytes file

let carriedDigest (file: string) : string =
    Security.Cryptography.SHA256.HashData(carriedBytes file) |> Convert.ToHexString |> fun s -> s.ToLowerInvariant()

/// File extensions a browser or server treats as a page.
let pageExtensions = set [ ".html"; ".htm"; ".xhtml"; ".xht"; ".shtml"; ".mhtml" ]

/// What is wrong with a file as an image the build may carry, if anything. The build publishes what it
/// carries, and a web server serves it by its name: named as an image, a script, a style sheet, a server
/// configuration file or an SVG with a script in it was carried and vouched for (adversarial trial, fifth
/// round). A carried file has an image's extension and a raster image's content, or is an SVG whose exact
/// bytes the policy approves. The compiler does not read an SVG: nine rounds of trying to say which drawings
/// are safe and quick ended each time with a file a browser took differently, because that question is the
/// browser's renderer. What an approved SVG holds is the approver's to answer for.
let private notAnImage (approved: Set<string>) (name: string) (file: string) : string option =
    // Looked at before it is read: a pipe or a device named as an image has no length and never ends, and
    // the build waited on it for ever (sixth round).
    let size = FileInfo(file).Length
    if size = 0L then Some "is empty or is not a regular file"
    elif size > 33554432L then Some "is larger than 32 MB"
    else
    let bytes = File.ReadAllBytes file
    let starts (offset: int) (magic: byte list) = bytes.Length >= offset + magic.Length && (magic |> List.mapi (fun i b -> bytes.[offset + i] = b) |> List.forall id)
    let ascii (s: string) = s |> Seq.map byte |> List.ofSeq
    match (Path.GetExtension(name: string) |> string).ToLowerInvariant() with
    | ".png" when starts 0 [ 0x89uy; 0x50uy; 0x4Euy; 0x47uy ] -> None
    | ".jpg" | ".jpeg" when starts 0 [ 0xFFuy; 0xD8uy; 0xFFuy ] -> None
    | ".gif" when starts 0 (ascii "GIF8") -> None
    | ".webp" when starts 0 (ascii "RIFF") && starts 8 (ascii "WEBP") -> None
    // The box's length comes first and is small, so the file cannot open with text a browser would take
    // for a page when the server names no type (sixth round).
    | ".avif" when starts 0 [ 0uy; 0uy ] && starts 4 (ascii "ftyp") && ([ "avif"; "avis"; "mif1"; "msf1" ] |> List.exists (fun brand -> starts 8 (ascii brand))) -> None
    | ".svg" when approved.Contains(Security.Cryptography.SHA256.HashData bytes |> Convert.ToHexString |> fun s -> s.ToLowerInvariant()) -> None
    | ".svg" -> Some "is an SVG the policy does not approve (the compiler does not judge drawings; the policy lists the ones its owner has approved, by digest)"
    | ".png" | ".jpg" | ".jpeg" | ".gif" | ".webp" | ".avif" -> Some "does not hold the kind of image its name says"
    | _ -> Some "is not a PNG, JPEG, GIF, WebP, AVIF or SVG image by its name"

/// Pure. The image files a page shows from beside itself: relative addresses with no scheme, as written.
let rec private localImages (nodes: Node list) : string list =
    nodes
    |> List.collect (function
        | Element e ->
            let own =
                if e.Tag <> "img" then []
                else
                    e.Attrs
                    |> List.choose (function | "src", Some(value: string) -> Some value | _ -> None)
                    // Every address without a scheme or a leading slash is a file beside the page. None is
                    // left out for looking odd: an address the build skips is an image nothing vouches for.
                    // An address from the site's root is not left out either: the build cannot carry it. Nor
                    // is one with a colon that is no scheme ("./x:/../../a.svg", "a.svg?v:1"): what counts is
                    // the scheme the rules read, and where they read none the file is the build's to carry.
                    |> List.filter (fun value -> (Validate.scheme value).IsNone && not (value.StartsWith "#") && value <> "")
            own @ localImages e.Children
        | _ -> [])

/// The images a compiled page needs, each with the file it comes from, and a finding for each that the build
/// cannot carry. A page that shows an image the build did not bring is a broken page (found by rendering one).
let pageAssets (approved: Set<string>) (source: string) (html: string) : (string * string) list * Diagnostic list =
    let folder = Path.GetDirectoryName(Path.GetFullPath source) |> Option.ofObj |> Option.defaultValue "."
    let judged =
        localImages (parse source html)
        |> List.distinct
        |> List.map (fun name ->
            let file = Path.GetFullPath(Path.Combine(folder, name))
            // A link, or a directory that is one, would have the build publish a file from somewhere else.
            let linked =
                name.Split('/')
                |> Array.scan (fun (soFar: string) part -> Path.Combine(soFar, part)) folder
                |> Array.skip 1
                |> Array.exists (fun step -> (File.Exists step || Directory.Exists step) && (File.GetAttributes step).HasFlag FileAttributes.ReparsePoint)
            let plain = name |> Seq.forall (fun ch -> Char.IsAsciiLetterOrDigit ch || ch = '.' || ch = '-' || ch = '_' || ch = '/')
            let taken = pageExtensions.Contains((Path.GetExtension(name: string) |> string).ToLowerInvariant()) || name.EndsWith ".json" || name.EndsWith ".forma"
            // "./a.svg" and "sub//a.svg" name a file in more than one way: two pages' images of one name were
            // not seen to clash, and the build's own file was then unaccounted for at verify (seventh round).
            // A directory named like a page or the manifest would sit in the output as one.
            let parts = name.Split('/')
            let roundabout = parts |> Array.exists (fun part -> part = "" || part = ".")
            let posing = parts |> Array.take (parts.Length - 1) |> Array.exists (fun part -> part <> ".." && part.Contains '.')
            if not plain || roundabout || posing then
                Choice2Of2(finding "FORMA-P047" Error (origin source) "" "forma.build-manifest/1" (sprintf "The image address '%s' is not a plain file name, so the build cannot say which file it shows." name) "Name the image with letters, digits, dots, hyphens and underscores, with no query, fragment or character reference.")
            elif taken then
                Choice2Of2(finding "FORMA-P047" Error (origin source) "" "forma.build-manifest/1" (sprintf "'%s' is a page, a manifest or a source, not an image the build can carry." name) "Show an image file.")
            elif linked then
                Choice2Of2(finding "FORMA-P047" Error (origin source) "" "forma.build-manifest/1" (sprintf "The image '%s' is a link to a file elsewhere, so the build will not carry it." name) "Put the image file itself beside the page source.")
            elif name.Split('/') |> Array.contains ".." || not (file.StartsWith(folder + string Path.DirectorySeparatorChar)) then
                Choice2Of2(finding "FORMA-P047" Error (origin source) "" "forma.build-manifest/1" (sprintf "The image '%s' lies outside the page's own directory, so the build cannot carry it." name) "Keep the image beside the page source, or give a full https address.")
            elif not (File.Exists file) then
                Choice2Of2(finding "FORMA-P047" Error (origin source) "" "forma.build-manifest/1" (sprintf "The page shows the image '%s', and there is no such file beside its source." name) "Add the file beside the page source, or correct the address.")
            else
                match notAnImage approved name file with
                | Some why -> Choice2Of2(finding "FORMA-P047" Error (origin source) "" "forma.build-manifest/1" (sprintf "'%s' %s, so the build will not carry it." name why) "Show a PNG, JPEG, GIF, WebP or AVIF image, or have the policy's owner approve the SVG under \"images\" by its SHA-256.")
                | None -> Choice1Of2(name, file))
    judged |> List.choose (function Choice1Of2 asset -> Some asset | _ -> None), judged |> List.choose (function Choice2Of2 d -> Some d | _ -> None)
