/// The output directory: what a build may replace, and how it puts its files there. A build never removes
/// what it cannot show a build wrote (adversarial trials, eighth and ninth rounds: a strict compile deleted
/// whatever `--out` named, then whatever stood beside a file called forma.build.json; a compatibility
/// compile deleted every page and any directory whose name it wanted).
module Forma.Presentation.Output

open System.IO
open System.Text.Json.Nodes

let private relative (root: string) (path: string) = Path.GetRelativePath(root, path).Replace('\\', '/')

/// The pages and images a manifest says its build wrote, if it is a manifest at all.
let private written (manifest: string) : Set<string> option =
    if not (Files.plain manifest) || Files.isLink manifest then None
    else
        try
            match JsonNode.Parse(Files.readText manifest) with
            | :? JsonObject as json ->
                let paths (key: string) =
                    match json.[key] with
                    | :? JsonArray as items -> items |> Seq.choose (function | :? JsonObject as o -> (match o.["path"] with | null -> None | p -> Some(p.GetValue<string>())) | _ -> None) |> List.ofSeq
                    | _ -> []
                Some(Set.ofList (paths "outputs" @ paths "assets"))
            | _ -> None
        with _ -> None

/// Why a strict build may not replace this directory, if it may not: it is replaced whole, so every entry in
/// it must be one its own manifest lists.
let refusal (outDir: string) : string option =
    if not (Directory.Exists outDir) then None
    elif Files.isLink outDir then Some "is a link to a directory elsewhere"
    else
        match Files.entries outDir, written (Path.Combine(outDir, "forma.build.json")) with
        | [], _ -> None
        | _, None -> Some "holds files and no build manifest"
        | all, Some names ->
            let known = names.Add "forma.build.json"
            let listed (entry: string) =
                let name = relative outDir entry
                if Directory.Exists entry && not (Files.isLink entry) then known |> Set.exists (fun k -> k.StartsWith(name + "/")) else known.Contains name
            all |> List.tryFind (listed >> not) |> Option.map (fun entry -> sprintf "holds '%s', which its build manifest does not list" (relative outDir entry))

let rec private place (from: string) (into: string) : unit =
    Directory.CreateDirectory into |> ignore
    Directory.GetFiles from |> Array.iter (fun file -> File.Move(file, Path.Combine(into, Path.GetFileName(file: string) |> string), true))
    Directory.GetDirectories from |> Array.iter (fun directory -> place directory (Path.Combine(into, Path.GetFileName(directory: string) |> string)))

/// Strict: the finished build takes the directory's place.
let replace (staging: string) (outDir: string) : unit =
    if Directory.Exists outDir then Directory.Delete(outDir, true)
    Directory.Move(staging, outDir)

/// Compatibility: the build's files are put into the directory. Pages the previous build wrote and this one
/// does not are removed; nothing else is.
let merge (staging: string) (outDir: string) : unit =
    written (Path.Combine(outDir, "forma.build.json")) |> Option.defaultValue Set.empty
    |> Set.filter (fun name -> name.EndsWith ".html" && not (name.Contains "..") && not (File.Exists(Path.Combine(staging, name))))
    |> Set.iter (fun name -> let stale = Path.Combine(outDir, name) in if File.Exists stale then File.Delete stale)
    place staging outDir
    Directory.Delete(staging, true)
