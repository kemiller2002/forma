open System
open System.Diagnostics
open System.IO
open System.Text.Json
open System.Collections.Generic

// Experimental trusted build adapter, not a second component catalog or runtime.
// Run from a pinned Forma checkout. The caller must pin the toolchain and assets.
let fail code path message = failwith $"{code} {path}: {message}"

let rec unique path (value: JsonElement) =
    match value.ValueKind with
    | JsonValueKind.Object ->
        let names = HashSet<string>(StringComparer.Ordinal)
        for p in value.EnumerateObject() do
            let child = path + "." + p.Name
            if not (names.Add p.Name) then fail "FCR_DUPLICATE_MEMBER" child "remove duplicate JSON member"
            unique child p.Value
    | JsonValueKind.Array ->
        for i, item in value.EnumerateArray() |> Seq.indexed do unique $"{path}[{i}]" item
    | _ -> ()

let run executable args =
    let info = ProcessStartInfo(executable, UseShellExecute = false, RedirectStandardOutput = true, RedirectStandardError = true)
    for arg in args do info.ArgumentList.Add arg
    use proc = Process.Start info
    let output = proc.StandardOutput.ReadToEndAsync()
    let error = proc.StandardError.ReadToEndAsync()
    if not (proc.WaitForExit(60000)) then
        proc.Kill(true)
        fail "FCR_TOOL_TIMEOUT" executable "trusted exporter timed out"
    let stdout, stderr = output.GetAwaiter().GetResult(), error.GetAwaiter().GetResult()
    if proc.ExitCode <> 0 || not (String.IsNullOrWhiteSpace stderr) then
        fail "FCR_TOOL_REJECTED" executable (stdout + stderr)
    stdout

let read path =
    let doc = JsonDocument.Parse(File.ReadAllBytes path)
    unique "$" doc.RootElement
    doc

let exact path expected (value: string) =
    if expected <> value then fail "FCR_PIN_MISMATCH" path $"expected {expected}, got {value}; migrate explicitly"

let compileForm source =
    use package = read "package.json"
    use doc = read source
    let pin = package.RootElement.GetProperty("version").GetString()
    let root = doc.RootElement
    exact "$.compatibility.forma" pin (root.GetProperty("compatibility").GetProperty("forma").GetString())
    if root.GetProperty("mode").GetString() <> "standard" then
        fail "FCR_STANDARD_ONLY" "$.mode" "experimental strict build accepts standard mode only"
    run "node" [ "tools/design-contract/cli.mjs"; "render"; source ]

let compileStudio cli pin page source =
    use doc = read source
    exact "$.formaVersion" pin (doc.RootElement.GetProperty("formaVersion").GetString())
    let findings = run "dotnet" [ cli; "validate"; source ]
    if not (String.IsNullOrWhiteSpace findings) then
        fail "FCR_STUDIO_FINDINGS" source findings
    let temp = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString("N") + ".html")
    try
        run "dotnet" [ cli; "html"; source; page; temp; "--brand"; "echelon" ] |> ignore
        let result = File.ReadAllText temp
        // Existing exporter writes an authoritative dependency declaration in fragments.
        // Refuse stale pins rather than substituting a version or stripping the manifest.
        let firstLine = result.Split('\n')[0]
        for sheet in [ "tokens.css"; "foundations.css"; "components.css" ] do
            let required = $"@echelon-foundry/design-system@{pin}/{sheet}"
            if not (firstLine.Contains(required, StringComparison.Ordinal)) then
                fail "FCR_EXPORT_DEPENDENCY" source $"expected {required} in exporter declaration; found {firstLine}"
        result
    finally
        if File.Exists temp then File.Delete temp

let writeNew path (html: string) =
    // Fresh output only; never overwrite a previous or user-owned artifact.
    let full = Path.GetFullPath path
    let temp = full + "." + Guid.NewGuid().ToString("N") + ".tmp"
    try
        File.WriteAllText(temp, html, Text.UTF8Encoding(false))
        File.Move(temp, full, false)
    finally
        if File.Exists temp then File.Delete temp

[<EntryPoint>]
let main argv =
    try
        match Array.toList argv with
        | [ "form"; source; output ] -> compileForm source |> writeNew output; 0
        | [ "studio"; cli; pin; page; source; output ] -> compileStudio cli pin page source |> writeNew output; 0
        | _ ->
            eprintfn "usage: PresentationCompiler form SOURCE NEW_OUTPUT | studio TRUSTED_CLI_DLL EXACT_PIN PAGE SOURCE NEW_OUTPUT"
            2
    with ex ->
        eprintfn "%s" ex.Message
        1
