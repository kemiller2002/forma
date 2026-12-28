# FCR-R01 to R132: what the code and tests show

An audit by an agent that did not build the strict profile in this session. It certifies nothing and changes no requirement. The five "outside" entries are a reading of `DF-FORMA-2026-0007` that the owner has not confirmed.

Since the audit: the page-frame hole (item 9 below) is closed, whole strict forms are measured at 200% text, in forced colors and with less motion (`tests/browser/strict-form-modes.spec.mjs`; part of item 3), and form holdouts are registered in `experiments/FCR-004` (part of item 1). The table is as it was on the day.

## Result

Of 132 requirements, **14 are met, 74 partly met, 39 open and 5 outside the reduced scope**. No layout family is qualified, and no consumer uses the strict profile.

- **Met:** R01, R02, R09, R19, R23, R24, R40, R45, R46, R47, R120, R125, R126, R127. Several are met only for the slice named in the table.
- **Open:** R11, R20, R36, R39, R50, R54, R57, R61, R62, R65, R66, R67, R72, R73, R75, R82, R85, R86, R87, R88, R89, R90, R91, R93, R94, R95, R96, R97, R99, R101, R102, R103, R104, R107, R115, R116, R121, R129, R132.

## How it was judged

Forma at commit `78ee8d2` (2.2.0, unreleased), on 2026-12-28.

- **Met** needs a file or test that was opened or run for this audit. "T:" in the table marks tests that were run. A document that says a thing is done is not enough. Results of earlier trials are taken from their recorded result files and were not repeated.
- **Partly** means some of the requirement's own text is satisfied and some is not. The table names what is missing.
- **Open** means nothing usable was found.
- Requirements that call for a comparison, a human or a real device are not met by automated tests, however many.

Run for this audit:

| What | Result |
| --- | --- |
| Ten test files of the presentation suite: checker, known findings, capability status, extensions, layout families, strict profile, strict form (two), design contract, render-check | 120 passed, 0 failed, 0 skipped |
| `strict-form.spec.mjs` and `strict-form-limen.spec.mjs` in Chromium, Firefox and WebKit | 141 passed, 0 failed, 0 skipped |
| A page with content directly in `main`, then the same page with a Forma class on `main` | The first is refused (FORMA-P026); **the second passes**, so the page-frame hole is still open |

Not run: the strict pipeline and round 7 and 8 test files, the editorial browser tests, the full release check. Nothing here is a claim about them.

## Scope under the Simplify decision

DF-FORMA-2026-0007 says: "Limit its responsibilities to validating supported Forma source, enforcing governed compositions and layout contracts, and generating canonical HTML. Continue expanding capabilities through approved libraries rather than increasing compiler complexity. Proceed with bounded consumer qualification pilots under the remaining readiness gates."

- **It takes little out.** It limits the compiler. It does not cancel a requirement placed on evidence, on Studio or on a consumer, and it says the remaining gates still apply.
- **Outside: R76 to R79 and R98.** Print and shared web/print content are not "generating canonical HTML", and FCR-R12 already gives Folio its own gate. The decision does not name Folio, so this is a reading for the owner to confirm. They are outside this work, not met.
- **Halves that are outside:** the source rewriter in R27 and the browser compiler in R30.
- **Still a question for the owner:** whether rules P027 to P029, P038, P039 and P050 to P055, and `Shape.fs`, stay in the compiler. DF-0007 leaves this open.

## Statements in the records that need correcting

| Where | It says | What was found |
| --- | --- | --- |
| A005 status section | R15 and R44 addressed | Markup and classes written at run time are not tested and cannot be seen by the tool |
| A005 status section | R38 addressed | About 1,350 lines were measured; the tool is now 3,797 |
| A005 status section | R42 and R43 addressed | Some screenshots were not kept; token count and round trip were never compared |
| A005 status section | No holdout has been run | Five rounds are recorded. This one understates the work |
| R51 to R84 mapping | R81 met | No fresh holdout followed the later enhancements; brief writers were isolated only from round 4 |
| R51 to R84 mapping | R60 not possible, R70 has no baseline | RLP-001 has a blind review; FCR-001 has a baseline for one page |
| `docs/LAYOUT-CONTRACTS.md` | One family; no second brand, Firefox or WebKit | Two families, and the form runs in three engines with two brands |

## What to close first

Ranked by what each unblocks. "Owner" marks what only the owner can do.

| # | Requirement | What closes it | Who |
| --- | --- | --- | --- |
| 1 | R121 family qualification, with R48 and R81 | Build the record below, freeze a commit, run three fresh form holdouts, add an independent visual review | Agent; **owner** approves the result |
| 2 | R13 and R129 gate | Pass `--registry-sha256` and `--policy-sha256` from CI settings the page's author cannot edit, in Studio first; then make that check required | Agent wires it; **owner** sets the values and branch protection |
| 3 | R16, R26, R119 rendered gaps | Measure whole form pages at 200% text, in forced colours and with reduced motion; measure FS-R4 (primary action without colour) | Agent |
| 4 | R132 pilot | Compile one real editorial route with the strict profile and compare it with the original | Agent for the build; **owner** opens the static site's repository, or names another |
| 5 | R130 adversarial check of the form library | One more independent round on a frozen build, since the last fixes were not attacked | Agent |
| 6 | R128 library approval | Add approver, scope and expiry beside each library pin, as extensions already have. Data plus one check | Agent; **owner** approves each library |
| 7 | R11, R72 to R75, R115, R124 Studio | Replace Studio's own catalog with the shipped registry first. Import and round trip only after that | Agent; **owner** decides whether Studio should edit Forma source at all |
| 8 | R61, R39 upgrade effort | Record time, manual edits and reruns while Studio and HelixNote move to 2.2.0. The chance passes when they have moved | Agent |
| 9 | Page-frame hole (R26) | Make FORMA-P026 judge a `main` that carries a Forma class but no frame | Agent |
| 10 | R50 breadth, R85 to R94 marketing, R95 to R104 lifecycle | Large trials. Decide whether they are still wanted under Simplify before spending on them | **Owner** |
| 11 | R71 devices, R91 human review | A person with a screen reader and a phone; human reviewers | **Owner** arranges |
| 12 | R107 taxonomy | Agree the nine models with Visual Engineering | **Owner** of both |

The Aevor identity extension also expires on 2027-01-05 and needs the **owner** to renew or drop it.

## Design: the smallest qualification record (FCR-R121)

Not implemented. One JSON file per family version, one pure function that judges it, and the brief format the holdout rounds already use. No new command, service or compiler rule.

### Where things go

| Thing | Place | Already exists? |
| --- | --- | --- |
| Record | `contracts/layouts/<FAMILY>/<version>.qualification.json`, schema `forma.family-qualification/1` | New file. The registry builder keeps only `forma.layout-family/1` files, so it does not enter the registry or change its digest |
| Holdout briefs | `experiments/breadth/holdouts/families/<FAMILY>-<version>/<id>/BRIEF.md` and `assets/` | Format exists; the folder is new |
| Holdout results | `experiments/breadth/results/families/<FAMILY>-<version>/<id>/` with the source, output, `forma.build.json` and `REVIEW.md` | Same shape as the rounds, plus the build manifest |
| Pins | The build manifest, `forma.build-manifest/1` | Yes. The record names the manifest and does not retype its digests |
| Accepted findings | A `forma.known-findings/1` file, used with `check --known` | Yes |
| Requalification triggers | `requalifyWhen` in the family contract | Yes |
| Published status | `docs/CAPABILITY-STATUS.md`, level 2, from `tools/capability/status.mjs` | The page exists; the family rows are new |

The contract's own `qualification: null` stays null. Changing it would change the contract's digest, and so the thing being qualified.

### The record

| Field | Holds |
| --- | --- |
| `family`, `version`, `profile` | What is qualified, and under which profile |
| `commit` | The full commit the evidence was gathered at |
| `contractSha256`, `manifests` | The contract's digest, and each build manifest with its digest. Registry, library, policy and compiler pins are read from the manifests |
| `variants`, `limits` | What the claim covers and what it does not |
| `positive`, `invalid` | Specimens that must pass; test files that hold the refusals |
| `rendered` | One entry for each run: spec, browsers, widths, passed, failed, skipped, commit |
| `runtime` | Real actions: spec, kernel, and whether the engine was the real one or a stand-in |
| `holdouts` | See below |
| `reviews` | Kind (`visual`, `accessibility`), rater (`human` or `agent`), whether the rater was independent and blinded, result, file |
| `known` | A known-findings file, or null |
| `notDone` | What R121 asks for and nobody did, in words. An empty list is a claim |
| `approval` | `null`, or who approved, when and until when. Only the owner fills this |

There is **no status field**. Status is worked out, so nobody can type "certified":

| Status | When |
| --- | --- |
| certified | Every part is present and passed, `notDone` is empty, all digests match the files, and `approval` is in date |
| supported | Never set by this function |
| experimental | Anything less, with the reasons listed |

If a digest no longer matches, the family falls back to experimental and the page says which file changed. That is the requalification trigger, checked by the existing test that the status page is current.

**`--known` has limits here.** It works on finished HTML under the compatibility profile. It cannot excuse a strict-source finding, a pin or an approval. For a family it must also not excuse the family's own rules, so the judge refuses a list that names FORMA-P060 to P067. A strict holdout has no known list: it compiles clean or fails. A rendered defect is not a checker finding; it is a limit or a failure.

**What the record cannot do.** An approver is a name in a file, as with exceptions today. It is worth only as much as the review on the change that adds it. Someone who can change the contract, the record and the status tool together can defeat it.

### A holdout

Each entry says what was asked, when it was fixed, and what happened:

- `id`, `brief`, `briefSha256`: the task. It is written by someone who has not seen the library, and says nothing about components.
- `registeredAt`: the commit that added the brief. It must come before the commit that adds the result, and `git merge-base --is-ancestor` can check that.
- `frozenAt`: the Forma commit the author used. Nothing under `src/`, `compositions/`, `contracts/` or `tools/` changes until every result is in.
- `author`: `agent` or `human`, and whether they had prior Forma context.
- `result`: `null` until it is run, then `pass`, `pass-with-gaps`, `fail` or `void`, as in the rounds.
- `requirementsMet`, `requirementsTotal`, `manifest`, `review`: the evidence.

A brief is used once. After a fix, a new brief is needed; the old one becomes a practice case. **Three fresh briefs, with no `fail` or `void`,** is the proposed bar for a small family. That number is a proposal, not a measured threshold.

### Example: the sectioned form today

The digests, counts and commit below are real. The browser runs were made for this audit. `null` means not done.

```json
{
  "schema": "forma.family-qualification/1",
  "family": "LAY-FORM-SECTIONED",
  "version": "1",
  "profile": "forma-strict-source/1",
  "commit": "78ee8d20e736f1798221939b9cd63c822e34ea57",
  "contractSha256": "06e880c5dc8d7f68fd796bcc7c0b9caa9892568fbfbb3dbde15c8f55d8bffc0e",
  "manifests": [
    { "path": "experiments/strict/form/out/forma.build.json",
      "sha256": "72e8fab9a2c69a14fe05d9004e1804fdea4573b46b02c51fee4493857cc451c7" }
  ],
  "variants": [],
  "limits": ["See the contract's own limits.", "The primary action's distinction without colour (FS-R4) is not measured."],
  "positive": ["index", "saved", "request", "visit"],
  "invalid": ["tests/strict-form.test.mjs", "tests/strict-form-answers.test.mjs"],
  "rendered": [
    { "spec": "tests/browser/strict-form.spec.mjs", "browsers": ["chromium", "firefox", "webkit"],
      "widths": [320, 390, 768, 1280, 1440], "passed": 108, "failed": 0, "skipped": 0,
      "commit": "78ee8d20e736f1798221939b9cd63c822e34ea57" }
  ],
  "runtime": [
    { "spec": "tests/browser/strict-form-limen.spec.mjs", "browsers": ["chromium", "firefox", "webkit"],
      "kernel": "limen", "engine": "stand-in", "passed": 33, "failed": 0, "skipped": 0,
      "commit": "78ee8d20e736f1798221939b9cd63c822e34ea57" }
  ],
  "holdouts": [
    { "id": "form-1", "brief": null, "briefSha256": null, "registeredAt": null, "frozenAt": null,
      "author": null, "result": null, "requirementsMet": null, "requirementsTotal": null,
      "manifest": null, "review": null }
  ],
  "reviews": [],
  "known": null,
  "notDone": [
    "No fresh holdout.",
    "No independent visual review.",
    "No human or screen-reader accessibility review.",
    "No run against a real F# engine.",
    "Whole pages not measured at 200% text, in forced colours or with reduced motion.",
    "The second attack round's fixes were not attacked again."
  ],
  "approval": null
}
```

Worked out from this record: **experimental**, with six reasons.

### What building it takes

1. A pure `familyStatus(record, digests, today)` in `tools/capability/status.mjs`, and a family table on the status page.
2. Cases in `tests/capability-status.test.mjs`: a complete record is certified; each missing part, changed digest, expired approval and P060-range known list is not; a brief registered after its result is refused.
3. The record above, and one for the editorial narrative.
4. Three form briefs from a writer isolated from Forma, committed before the trial.

## The table

| Id | Requirement | Status | Evidence, or what is missing |
| --- | --- | --- | --- |
| FCR-R01 | Source format and grammar | Met | DF-0005 and DF-0006 decide it; grammar, slots and escaping in docs/STRICT-PROFILE.md; T: strict-profile, presentation. A source file names no format version of its own; the policy names the profile. |
| FCR-R02 | F# at build time, no runtime | Met | tools/Presentation is 3,797 lines of F# behind a small Node launcher. T: zero-runtime, 9 of 9. |
| FCR-R03 | One generated registry | Partly | Registry is generated from CSS, patterns and contracts, and the shipped copy equals the pinned one (compared). It holds no content model, slots or defaults for a component: describe forma-card lists tags and attribute values only. |
| FCR-R04 | Documents and fragments, atomic output | Partly | T: determinism, failed compile leaves output untouched, tampering. No test found for compiling a reusable fragment. |
| FCR-R05 | Semantic HTML allowed, unsafe refused | Partly | T: 13 refusals. An image or link may name any https host, so external assets are not controlled (docs/STRICT-PROFILE.md says so). |
| FCR-R06 | Brand-neutral pins | Partly | Policy pins brand stylesheets; two strict pages use a second brand. No check of density or motion against a brand was found. |
| FCR-R07 | Layout primitives composed | Partly | models.json defines nine models; two contracts use page, stack and grid. Split, dock, canvas, overlay and repeater have no structural rule. |
| FCR-R08 | Compositions and exceptions | Partly | T: self-approved and expired exceptions refused. The approver is a string in a file; a library has no approver, expiry or revocation. |
| FCR-R09 | Limen attributes and bindings | Met | T: contracted view passes, unknown names, malformed templates and style bindings refused; a page with no contract is reported (P035). |
| FCR-R10 | Application authority, no dead actions | Partly | T: unbound action and empty href refused. An observable outcome is tested for the form only, with a JavaScript stand-in engine. |
| FCR-R11 | Shared with Studio | Open | Studio's exporter keeps its own F# catalog (HtmlExport.fs, Components.fs). Only Studio's marketing page uses the compiler. |
| FCR-R12 | Folio stays separate | Partly | The separation holds: nothing here changes Folio. The evaluation after a web slice has no result recorded here. |
| FCR-R13 | Trusted gate and threat model | Partly | Pins from outside are supported and tested. No workflow supplies them: no registry or policy digest argument in Forma's or Studio's CI. |
| FCR-R14 | Praxis, Conditor, release integration | Partly | Presentation tests run in design-system-pilot-validation.yml, not in release:check. No Conditor pin of the tool. |
| FCR-R15 | Tool tests | Partly | T: 120 of 120 run for this audit. DOM changes made at run time are not exercised, though the text asks for DOM bypass attempts. Listed as addressed in A005. |
| FCR-R16 | Browser tests | Partly | T: strict-form and strict-form-limen, 141 of 141 in three engines, run for this audit. Whole form pages are not measured at 200% text, in forced colours or under reduced motion. |
| FCR-R17 | Measured evidence | Partly | FCR-001 records bytes, nodes and total tokens for six runs. Token splits and cost unavailable; no such record for later work. |
| FCR-R18 | Component gaps | Partly | Gaps closed from holdouts. Multiselect, filter builders, virtual list and charts are still in catalog/planned.json. |
| FCR-R19 | Pilot exit | Met | One marketing route: compiled (T: real route), now the page on Studio's main, no stylesheet of its own. Net benefit rests on two runs per arm. Readiness decision is Simplify, not Proceed. |
| FCR-R20 | Ecosystem rollout | Open | Not started, and rightly: it waits for R50. |
| FCR-R21 | Composition vocabulary | Partly | Full bleed, asymmetric columns and fill exist. Overlap and a display figure outside a card were not reachable in round 5. |
| FCR-R22 | Machine-readable contracts | Partly | As R03. Two family contracts carry regions, cardinality and limits; components carry no version, children or states. |
| FCR-R23 | Consumer compositions | Met | T: application library passes; raw classes, cycles and bad calls refused; the manifest keeps library digests. |
| FCR-R24 | Diagnostics | Met | T: id, place, path, contract, fix and alternatives. JSON output carries forma.diagnostics/1; exit codes seen. No automatic fix, which the text makes optional. |
| FCR-R25 | Agent discovery | Partly | T: find and describe work and state status. Context and time cost never benchmarked. |
| FCR-R26 | Rendered verification | Partly | render-check reads four widths and 200% text and blocks on a wrong text size. It runs Chromium only and leaves out keyboard, touch, forced colours and motion. |
| FCR-R27 | Migration analyzer | Partly | Audit half exists (check --audit, known-findings list). The rewriter goes past the three responsibilities in DF-0007 point 2. |
| FCR-R28 | Creative-quality gate | Partly | Round 5: diversity not shown; two of three treatments failed as holdouts. |
| FCR-R29 | Editorial and data visualization | Partly | Editorial library exists. No chart (declared missing in rounds 4 and 5). |
| FCR-R30 | Studio and WASM compiler | Partly | Studio compiles one page with the packaged tool. Import and round trip absent. The WASM half waits for proven demand by its own text. |
| FCR-R31 | Declared visual intent | Partly | Two contracts mark invariants static or rendered. Browser assertions are written by hand, not derived; FS-R4 says "not yet enforced". |
| FCR-R32 | Content resilience | Partly | Squeeze sweep exists with 30 components on its known-failure list. |
| FCR-R33 | Context-aware composition | Partly | Skins and density are tested per component. No rule or test for nested contexts was found. |
| FCR-R34 | Content/presentation separation | Partly | T: parameter text cannot inject markup. No structured content or Markdown source. |
| FCR-R35 | Evolution and version skew | Partly | T: stale registry, changed library and unknown family version refused. No deprecation, migration window or source migration. |
| FCR-R36 | Performance budgets | Open | dist/build-metrics.json lists sizes; no threshold and no browser timing gate. |
| FCR-R37 | Application states | Partly | FCR-002 rendered five sign-in states with a stand-in engine. No rule requires a screen to declare its states. |
| FCR-R38 | Complexity budget | Partly | FCR-001 recorded about 1,350 F# lines; the tool is now 3,797 with no new comparison. Listed as addressed in A005. |
| FCR-R39 | Cross-consumer regression | Open | No pinned consumer fixtures compared between releases. |
| FCR-R40 | Three-arm comparison | Met | FCR-001: six runs, two per arm, one marketing fixture; pre-registered. Small. |
| FCR-R41 | Agent effectiveness | Partly | Same six runs. No interactive fixture (FCR-001 D8), no replication across models. A005 does scope its claim to F1. |
| FCR-R42 | Visual reference library | Partly | Baseline captures exist for the Studio route and HelixNote sign-in. Round-5 screenshots are partly not kept. Listed as addressed in A005. |
| FCR-R43 | Format comparison | Partly | Decided and recorded. Compared by bytes; the text asks for token count and round trip, and neither was measured. Listed as addressed in A005. |
| FCR-R44 | Circumvention matrix | Partly | T: the original negative cases and the strict-profile ones are refused. Presentation written by F# or Limen at run time is invisible to the tool (FCR-001 report, consumer audit). Listed as addressed in A005. |
| FCR-R45 | Go, simplify or stop | Met | DF-0005, then DF-0007 (Simplify, accepted by the owner). |
| FCR-R46 | Execution order | Met | Baseline, comparison, slice, tests, decision: all in FCR-001, before FCR-002. |
| FCR-R47 | Archetype matrix | Met | matrix.json: 16 rows with status, scope and evidence. 4 passed. The matrix is met; breadth is not. A005 still says "none is addressed". |
| FCR-R48 | Unseen holdouts | Partly | Five rounds run. None since the strict profile, the form library or 2.x fixes. A005 still says none has been run. |
| FCR-R49 | Visual diversity | Partly | Rounds 3 to 5 ran it; the result is "not shown". |
| FCR-R50 | Breadth decision | Open | Gate not passed: 4 of 16 archetypes, each n=1. |
| FCR-R51 | Lifecycle tokens | Partly | Totals per agent in round 5. No maintenance or correction cost. |
| FCR-R52 | Unfamiliar agent | Partly | Rounds 1 to 5, one arm only. |
| FCR-R53 | Diagnostic effectiveness | Partly | One round analysed by rule. |
| FCR-R54 | Local modification | Open | No trial. |
| FCR-R55 | Context demand | Partly | Tool calls and time in round 5; files read not observable. |
| FCR-R56 | Visual diversity from one brief | Partly | As R49. |
| FCR-R57 | Research-backed assessment | Open | No reviewer prompt names a pinned Visual Engineering rubric. |
| FCR-R58 | Cross-application uniformity | Partly | One observation (uniformity.json); no baseline. |
| FCR-R59 | Expressive composition | Partly | Partly reachable in round 5; overlap not. |
| FCR-R60 | Blind review | Partly | RLP-001 ran a blind review (2 reviewers, 576 ratings) on other arms, and conventional CSS scored highest. None on this requirement's arms. The mapping omits RLP-001. |
| FCR-R61 | Upgrade effort | Open | Finding counts exist for the Studio editor (100 to 2). No effort, time or token record. |
| FCR-R62 | Consumer impact | Open | No tool or list. |
| FCR-R63 | Compatibility diagnostics | Partly | Fails closed on unknown names; nothing for deprecation. |
| FCR-R64 | Shared correction propagation | Partly | Ten unchanged pages, split words 194 to 1, Chromium. Five of ten fixes did not hold on fresh pages. No deployed consumer. |
| FCR-R65 | Pre-change impact | Open | None. |
| FCR-R66 | Longitudinal maintenance | Open | None. |
| FCR-R67 | Runtime performance | Open | RLP-002 timed layout for another system. Nothing for this one. |
| FCR-R68 | Large content | Partly | 300 rows timed once; unusable length on a phone. |
| FCR-R69 | Degraded conditions | Partly | Start-up and failed start tested for sign-in and in the Aevor scratch copy. No slow network or retry against a service. |
| FCR-R70 | Output overhead | Partly | Studio route: 143 to 182 nodes, 17,477 to 6,725 source bytes. One page. The mapping says no baseline exists; this is one. |
| FCR-R71 | Devices and assistive technology | Partly | Automation only. No real device, no screen reader. |
| FCR-R72 | Lossless round trip with Studio | Open | Studio's own project file round-trips (its ModelTests). Nothing reads or writes a Forma composition. |
| FCR-R73 | Preview/export parity | Open | No test compares the two found. |
| FCR-R74 | Unsupported reporting | Partly | HtmlExport.fs notes a component or icon it cannot export. No stable ids; import path absent. |
| FCR-R75 | Localized composition editing | Open | Studio cannot edit a Forma composition. |
| FCR-R76 | Shared semantic content | Outside | See note on scope. |
| FCR-R77 | Cross-target intent | Outside | See note on scope. |
| FCR-R78 | Independent pagination validation | Outside | See note on scope. |
| FCR-R79 | Target-specific presentation | Outside | See note on scope. |
| FCR-R80 | Model replication | Partly | Three second-model trials and one repeat, round 5. |
| FCR-R81 | Independent holdouts | Partly | The mapping says "met". Brief writers were isolated only from round 4, and no fresh holdout followed the later enhancements, which the text requires. |
| FCR-R82 | Total system cost | Open | Not measured. |
| FCR-R83 | Falsification conditions | Partly | Round 5 had stop rules and used them. None is registered for the strict profile. |
| FCR-R84 | Comparative revalidation | Partly | Triggers written for round 5; not run since, though they have fired. |
| FCR-R85 | Four marketing briefs | Open | None. |
| FCR-R86 | Four arms | Open | None. |
| FCR-R87 | Matched execution | Open | None. |
| FCR-R88 | Expressive fidelity | Open | Counter-evidence only (R59). |
| FCR-R89 | Marketing parity | Open | No marketing trial to measure. |
| FCR-R90 | Marketing evidence and cost | Open | None. |
| FCR-R91 | Blinded marketing review | Open | None. |
| FCR-R92 | Gap diagnosis | Partly | Done for the breadth rounds, not for marketing. |
| FCR-R93 | Unseen marketing holdouts | Open | None. |
| FCR-R94 | Marketing decision criteria | Open | None registered. |
| FCR-R95 | Three-track programme | Open | None registered. |
| FCR-R96 | Cinematic route | Open | None. |
| FCR-R97 | Workspace with a real engine | Open | The Aevor scratch copy ran a real F# engine on entry screens, not a workspace. |
| FCR-R98 | Folio report challenge | Outside | See note on scope. |
| FCR-R99 | Independent maintenance | Open | None. |
| FCR-R100 | Propagation, matched | Partly | One replay on ten pages; no matched local-fix arm. |
| FCR-R101 | Context locality and drift | Open | No per-revision measure. |
| FCR-R102 | Human oversight burden | Open | Not recorded. |
| FCR-R103 | Ownership cost | Open | Not registered. |
| FCR-R104 | Three-track decision | Open | Waits for R95 to R103. |
| FCR-R105 | Capability status | Partly | T: generated, current, certifies nothing. No pins, evidence ids or expiry per entry. |
| FCR-R106 | Three certification levels | Partly | Levels shown; no family is listed at level 2. |
| FCR-R107 | Shared taxonomy | Open | models.json is Forma's own proposal. |
| FCR-R108 | Rendered certification gate | Partly | As R26. The text-size timeout no longer hides a failure: the size is measured after it (T: render-check). |
| FCR-R109 | Honest discovery | Partly | T: find states status and never says certified. Not in Studio; agents' use of it untested. |
| FCR-R110 | Domain extension boundary | Partly | T: 5 extension cases. One pilot approval, ending 2027-01-05. No game presentation. |
| FCR-R111 | Bounded backlog | Partly | Gaps are listed; no order by the text's priority list. |
| FCR-R112 | Scoped readiness and adoption | Partly | Status page exists and offers nothing as ready. |
| FCR-R113 | Aevor pilot | Partly | Entry, start-up and fault states in a scratch copy. Table screen not done; no Aevor change authorized. |
| FCR-R114 | Release and enforcement | Partly | 2.1.1 is published with the checker. CI pins from outside and consumer enforcement missing. |
| FCR-R115 | Studio certification view | Open | None. |
| FCR-R116 | Economic boundary | Open | Waits for cost data. |
| FCR-R117 | Family contracts | Partly | 2 of 33 families. T: unknown family and version refused. |
| FCR-R118 | Nine layout models | Partly | Definitions only; not reconciled with Visual Engineering. |
| FCR-R119 | Responsive invariants | Partly | Two families at 4 or 5 widths. No translated-content or 200% rule for the whole form page. See R16. |
| FCR-R120 | Compiler enforcement for families | Met | For the two contracts that exist. T: layout-family, strict-form. |
| FCR-R121 | Family qualification | Open | qualification is null in both contracts. Design below. |
| FCR-R122 | Variation in one family | Partly | Two brands per family; one structure each. |
| FCR-R123 | Prioritise families | Partly | 33 families mapped to models by one author; no task inventory. |
| FCR-R124 | Studio and consumer families | Partly | Contracts ship in the package. Studio cannot choose one. |
| FCR-R125 | Strict profile | Met | T: strict-profile. Compatibility cannot stand in (S007). |
| FCR-R126 | Slot grammar | Met | T: replicas, prose controls, tables and unclassified slots refused. |
| FCR-R127 | Structure and origin checks | Met | T: claims cannot be added by hand; edited, stale or foreign output fails. The manifest is unsigned. |
| FCR-R128 | Governed libraries | Partly | Pinned by digest. No approver, review, expiry or revocation. |
| FCR-R129 | End-to-end gate | Open | No consumer uses the strict profile. |
| FCR-R130 | Adversarial verification | Partly | Nine rounds; none clean. The last form fixes were not attacked again. |
| FCR-R131 | Ergonomics | Partly | find and describe exist; effect never measured. |
| FCR-R132 | Pilot on the static site and Aevor | Open | Not started; the site's repository is outside this session. |
