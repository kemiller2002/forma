/// Reading inputs. Every file the tool is pointed at goes through here, so that a pipe, a device or an empty
/// file named as a source, a policy, a registry, a library or a manifest is refused instead of waited on for
/// ever (adversarial trial, seventh round: round six had guarded images only).
module Forma.Presentation.Files

open System.IO

/// Whether a path names something with content the tool can read to its end. A pipe and a device have no
/// length; neither does an empty file, which is no input either.
let readable (path: string) : bool =
    let info = FileInfo path
    not info.Exists || info.Length > 0L

/// Text inputs are UTF-8 and nothing else. Read leniently, a Latin-1 source lost its accents without a word,
/// and a UTF-32 one was read as text no browser would see in those bytes (eighth round).
let readText (path: string) : string =
    if not (readable path) then failwithf "'%s' is empty or is not a regular file." path
    elif (FileInfo path).Exists && (FileInfo path).Length > 33554432L then failwithf "'%s' is larger than 32 MB." path
    else
        let bytes = File.ReadAllBytes path
        let marked (mark: byte list) = bytes.Length >= mark.Length && (mark |> List.mapi (fun i b -> bytes.[i] = b) |> List.forall id)
        if marked [ 0xFFuy; 0xFEuy ] || marked [ 0xFEuy; 0xFFuy ] || marked [ 0uy; 0uy; 0xFEuy; 0xFFuy ] then failwithf "'%s' is not UTF-8." path
        else
            let text = (try Some((System.Text.UTF8Encoding(false, true)).GetString bytes) with _ -> None)
            match text with
            // One mark is the encoding's; a second is a character of the text, as it is to a browser.
            | Some text -> if text.StartsWith "\uFEFF" then text.Substring 1 else text
            | None -> failwithf "'%s' is not UTF-8." path

let readBytes (path: string) : byte[] =
    if readable path then File.ReadAllBytes path else [||]

/// Whether a path is a link, or lies under one, below `root`.
let isLink (path: string) : bool =
    (File.Exists path || Directory.Exists path) && (File.GetAttributes path).HasFlag FileAttributes.ReparsePoint

/// Every entry under a directory, without following links into other places.
let rec entries (root: string) : string list =
    Directory.GetFileSystemEntries root
    |> Array.sort
    |> List.ofArray
    |> List.collect (fun entry -> if Directory.Exists entry && not (isLink entry) then entry :: entries entry else [ entry ])

/// Whether an entry is something a build can have put there: a file under a name that can be read back. A
/// directory whose name is not UTF-8 is listed and cannot be opened, so nothing below it was ever looked at
/// (eighth round).
let plain (entry: string) : bool = File.Exists entry && not (entry.Contains '\uFFFD')
