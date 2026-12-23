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

let readText (path: string) : string =
    if readable path then File.ReadAllText path else failwithf "'%s' is empty or is not a regular file." path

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
