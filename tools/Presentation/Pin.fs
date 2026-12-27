/// `pin`: records in a policy the digests of the files it names, after a deliberate upgrade. It changes no other
/// part of the policy, adds no file to it, and never touches an extension: one that changed needs a new review.
module Forma.Presentation.Pin

open System.IO
open System.Text.Encodings.Web
open System.Text.Json
open System.Text.Json.Nodes
open Forma.Presentation.Registry

let private options = JsonSerializerOptions(WriteIndented = true, Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping)

/// Writes the policy and returns what changed, as (name, digest before, digest after).
let write (registry: Registry) (assetRoot: string option) (policyPath: string) : (string * string * string) list =
    let policy = Json.parse (Files.readText policyPath)
    let beside = Path.GetDirectoryName(Path.GetFullPath policyPath) |> Option.ofObj |> Option.defaultValue "."
    let entries (list: string) (root: string) =
        Json.items policy.[list]
        |> List.map (fun entry ->
            let href = Json.str entry.["href"]
            let file = Path.Combine(root, href)
            if not (File.Exists file) then failwithf "'%s', which the policy names, is not in %s." href root
            entry, href, Json.str entry.["sha256"], sha256File file)
    let assets = Option.defaultValue beside assetRoot
    // Every file is read before anything is written, so a missing one leaves the policy as it was.
    let files = entries "stylesheets" assets @ entries "scripts" assets @ entries "libraries" beside
    let registryBefore = match policy.["registry"] with | null -> "" | r -> Json.str r.["sha256"]
    let pinned = JsonObject()
    pinned.["forma"] <- JsonValue.Create registry.Forma
    pinned.["sha256"] <- JsonValue.Create registry.Digest
    policy.["registry"] <- pinned
    files |> List.iter (fun (entry, _, _, digest) -> entry.["sha256"] <- JsonValue.Create digest)
    let changes = ("registry", registryBefore, registry.Digest) :: (files |> List.map (fun (_, href, before, after) -> href, before, after)) |> List.filter (fun (_, before, after) -> before <> after)
    File.WriteAllText(policyPath, policy.ToJsonString options + "\n")
    changes
