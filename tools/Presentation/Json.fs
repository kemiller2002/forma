/// Small helpers over System.Text.Json.Nodes so the rest of the tool stays null-free.
module Forma.Presentation.Json

open System.Text.Json.Nodes

let str (node: JsonNode | null) : string = match node with | null -> "" | n -> n.GetValue<string>()
let items (node: JsonNode | null) : JsonNode list = match node with | null -> [] | n -> n.AsArray() |> Seq.choose (fun x -> match x with | null -> None | v -> Some v) |> Seq.toList
let fields (node: JsonNode | null) : (string * JsonNode) list =
    match node with
    | null -> []
    | n -> n.AsObject() |> Seq.choose (fun kv -> match kv.Value with | null -> None | v -> Some(kv.Key, v)) |> Seq.toList
let child (name: string) (node: JsonNode) : JsonNode | null = node.[name]
let text (value: string) : JsonNode | null = JsonValue.Create value
let array (nodes: JsonNode list) : JsonNode = JsonArray(nodes |> List.map (fun n -> n: JsonNode | null) |> Array.ofList)
let strings (values: string seq) : JsonNode = JsonArray(values |> Seq.map text |> Array.ofSeq)
let parse (source: string) : JsonNode = match JsonNode.Parse source with | null -> failwith "empty JSON document" | n -> n
