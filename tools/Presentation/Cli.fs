/// Command-line plumbing shared by every command: arguments, output, exit codes and the trusted context.
module Forma.Presentation.Cli

open System
open System.Diagnostics
open System.IO
open System.Text.Json
open System.Text.Json.Nodes
open Forma.Presentation.Html
open Forma.Presentation.Diagnostics
open Forma.Presentation.Registry
open Forma.Presentation.Policy
open Forma.Presentation.Validate
open Forma.Presentation.Expand
open Forma.Presentation.Assets

let version = "0.1.0"

let usage =
    """forma-presentation 0.1.0: validate canonical Forma HTML, or compile restricted .forma source to it

  registry  --hooks FILE --patterns DIR... [--layouts DIR...] --out FILE         build the presentation registry
  check     PATH... --registry FILE --policy FILE           validate HTML files or deploy directories
  compile   SOURCE... --lib FILE... --registry FILE --policy FILE --out DIR
  verify    --manifest FILE [--lib FILE...] --registry FILE --policy FILE
  pin       POLICY --registry FILE [--asset-root DIR]       record the digests of the files the policy names, after an upgrade
  probe     SOURCE... --registry FILE --policy FILE       print each source that compiles, with its page and tree
  describe  CLASS | COMPOSITION [--registry FILE]          one component's classes, attributes and patterns, or one shipped
                                                           composition's parameters and slots
  find      TERM... [--registry FILE] [--guide FILE]        components and strict compositions whose text holds every TERM
                                                           (both commands use the package's own registry and guide by default)

  --profile strict         require the strict component-first profile (forma-strict-source/1): the policy must
                           claim it and pin its libraries; check, which validates authored HTML, cannot satisfy it
  --json                   machine-readable output (forma.diagnostics/1)
  --known FILE             findings not fixed yet, each with a reason (forma.known-findings/1); the list must match
                           exactly, so a new finding and an entry whose finding has gone both fail (check only)
  --audit                  report findings but exit 0 (check only)
  --registry-sha256 HEX    pin supplied by the protected build
  --policy-sha256 HEX      pin supplied by the protected build
  --asset-root DIR         resolve policy assets here and verify their digests

Exit codes: 0 clean, 2 invalid arguments, 3 findings."""

type Args = { Positional: string list; Options: Map<string, string list> }

let flags = set [ "--json"; "--audit" ]

let rec parseArgs (args: string list) (acc: Args) : Args =
    match args with
    | [] -> { acc with Positional = List.rev acc.Positional }
    | flag :: rest when flags.Contains flag -> parseArgs rest { acc with Options = acc.Options.Add(flag, "" :: (Map.tryFind flag acc.Options |> Option.defaultValue [])) }
    | [ name ] when name.StartsWith "--" -> parseArgs [] { acc with Options = acc.Options.Add(name, Map.tryFind name acc.Options |> Option.defaultValue []) }
    | name :: value :: rest when name.StartsWith "--" ->
        let existing = Map.tryFind name acc.Options |> Option.defaultValue []
        parseArgs rest { acc with Options = acc.Options.Add(name, existing @ [ value ]) }
    | value :: rest -> parseArgs rest { acc with Positional = value :: acc.Positional }

let private valued = set [ "--registry"; "--policy"; "--out"; "--manifest"; "--lib"; "--profile"; "--registry-sha256"; "--policy-sha256"; "--asset-root"; "--known"; "--hooks"; "--patterns"; "--layouts"; "--guide" ]
let private repeatable = set [ "--lib"; "--patterns"; "--layouts" ]

/// What is wrong with the options as given, if anything. An option the tool does not know was dropped
/// without a word, the first of a repeated one was taken, and `--profile Strict` or `--profile=strict`
/// read as no profile at all, so a pipeline could believe it had asked for strict (seventh round).
let private trusting = set [ "--registry"; "--policy"; "--registry-sha256"; "--policy-sha256"; "--asset-root"; "--lib"; "--profile"; "--json" ]
/// What each command reads. An option that belongs to another command was accepted and ignored, as an
/// unknown one had been (eighth round).
let private reads =
    Map.ofList [ "check", trusting + set [ "--audit"; "--known" ]; "pin", set [ "--registry"; "--asset-root" ]; "compile", trusting.Add "--out"; "verify", trusting.Add "--manifest"; "probe", trusting
                 "registry", set [ "--hooks"; "--patterns"; "--layouts"; "--out"; "--json" ]
                 "describe", set [ "--registry"; "--json" ]; "find", set [ "--registry"; "--guide"; "--json" ] ]

let misuse (command: string) (args: Args) : string option =
    args.Options |> Map.toList
    |> List.tryPick (fun (name, values) ->
        if not (valued.Contains name || flags.Contains name) then Some(sprintf "Unknown option '%s'." name)
        elif Map.tryFind command reads |> Option.exists (fun known -> not (known.Contains name)) then Some(sprintf "'%s' does not take '%s'." command name)
        elif values.IsEmpty || (valued.Contains name && values |> List.exists (fun v -> v.StartsWith "--" || v = "")) then Some(sprintf "'%s' needs a value." name)
        elif values.Length > 1 && not (repeatable.Contains name) then Some(sprintf "'%s' was given %d times." name values.Length)
        elif name = "--profile" && values <> [ "strict" ] then Some(sprintf "The only profile that can be required is 'strict', not '%s'." (String.concat " " values))
        else None)

let one (args: Args) name = Map.tryFind name args.Options |> Option.bind List.tryHead
let many (args: Args) name = Map.tryFind name args.Options |> Option.defaultValue []
let has (args: Args) name = args.Options.ContainsKey name

let jsonOptions = JsonSerializerOptions(WriteIndented = true)
let writeJson (node: JsonNode) = node.ToJsonString jsonOptions

/// `claim` says what a clean result establishes, so that a pass of the compatibility checker is never read
/// as strict qualification (FCR-R125).
let emitAs (claim: string) (args: Args) (diagnostics: Diagnostic list) : int =
    if has args "--json" then
        let json = report ("forma-presentation " + version) diagnostics
        json.["profile"] <- JsonValue.Create claim
        printfn "%s" (writeJson json)
    else
        eprintfn "Profile: %s" claim
        diagnostics |> List.iter (text >> eprintfn "%s")
        let count severity = diagnostics |> List.filter (fun d -> d.Severity = severity) |> List.length
        eprintfn "%d error(s), %d warning(s)" (count Error) (count Warning)
    if hasErrors diagnostics && not (has args "--audit") then 3 else 0

let compatibility = "compatibility (authored HTML validated; not strict qualification)"
let emit (args: Args) (diagnostics: Diagnostic list) : int = emitAs compatibility args diagnostics


/// Loads the registry and policy and checks the pins a protected build supplies.
let trust (args: Args) : (Context * Diagnostic list) option =
    match one args "--registry", one args "--policy" with
    | Some registryPath, Some policyPath ->
        let registry = Registry.load registryPath
        let policy = Policy.load policyPath
        let pin name actual subject path =
            match one args name with
            | Some expected when expected <> actual ->
                [ finding "FORMA-P040" Error (origin path) "" "presentation-policy/1#pins" (sprintf "%s digest %s does not match the pin %s supplied by the build." subject actual expected)
                      "The registry and policy are changed only through a reviewed release; restore the pinned file." ]
            | _ -> []
        let declared =
            if policy.RegistrySha256 <> "" && policy.RegistrySha256 <> registry.Digest then
                [ finding "FORMA-P040" Error (origin policyPath) "" "presentation-policy/1#pins" (sprintf "The policy pins registry %s but the registry supplied is %s." policy.RegistrySha256 registry.Digest)
                      "Upgrade the policy pin together with the Forma release, in a reviewed change." ]
            else []
        let ctx = { Registry = registry; Policy = policy; Today = DateTime.UtcNow.ToString "yyyy-MM-dd"; AssetRoot = one args "--asset-root"; PageFolder = None }
        Some(ctx, declared @ pin "--registry-sha256" registry.Digest "Registry" registryPath @ pin "--policy-sha256" policy.Digest "Policy" policyPath)
    | _ -> None

/// Files a web server serves as a page, whatever the case of the extension. A scan for one spelling of one
/// extension leaves every other spelling unexamined (adversarial trial of 2026-12-22).
