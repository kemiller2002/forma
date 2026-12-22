# FCR-R85 to R116: where each stands

Working map, 2026-12-22. Not canonical. It continues `FCR-R51-R84-MAPPING.md`.

The sources are four documents on branch `requirements/fcr-lifecycle-expansion` at commit `2fedc71` (draft PR #235, not merged), under `.praxis/inbox/documents/`:

- `2026-12-21-forma-high-end-marketing-readiness-amendment.md` (R85 to R94)
- `2026-12-21-forma-folio-three-track-lifecycle-amendment.md` (R95 to R104)
- `2026-12-22-forma-capability-based-certification-amendment.md` (R105 to R116)
- `2026-12-22-forma-certification-initial-evidence-and-pilot-plan.md` (review findings on this branch and the Aevor pilot scope)

Each source says to reconcile through Praxis before canonical records are allocated, so this file allocates nothing: the identifiers are the sources' own locators. It records only what this branch (PR #234, WI-0087 and WI-0095) holds for each requirement. Nothing is claimed as met beyond what the cited files show, and nothing here certifies a capability.

## Summary

| Standing | Requirements |
| --- | --- |
| Started on this branch | R105, R106, R108, R109, R110, R111, R112, R113 |
| Not started; needs its own experiment and work item | R85 to R94, R95 to R104 |
| Not started; needs another owner or repository | R107, R115 |
| Not started; needs an owner decision on the release | R114 |
| Not started | R116 |

## Review findings on this branch (certification evidence document, section "Specific source review findings")

| Finding | Standing | Where |
| --- | --- | --- |
| 1. The rendered gate could label a viewport 200% text without proof | Fixed | `tools/render-check/render-check.mjs` measures the root font size against the page's own base and reports a mismatch as a blocking finding with the measured size; `tests/browser/render-check-scale.spec.mjs` tests an unachievable scale. 390 px added to the gate's widths. |
| 2. A clean rendered page does not prove the F# engine's transitions | Standing limit | The gate renders declared states under real Limen with a stand-in engine. Stated in `results/round-5/AFTER-FIXES.md`. Not addressed. |
| 3. 32 known failures remain in the sweep baseline | Visible, not cleared | Each is listed by component in `docs/CAPABILITY-STATUS.md` and shown by the search command. The tile row was cleared; a phone pass at normal text size was added and found four more components, so the count is still 32. |
| 4. Map the Visual Engineering taxonomy to Forma's contracts | Not started | Needs both owners (R107). |
| 5. Version 1.6.0 mismatch and tool distribution | Not started | Needs an owner decision (R114). |

## Each requirement

| Id | Requirement | Held on this branch | Standing | Next |
| --- | --- | --- | --- | --- |
| FCR-R85 | Four demanding marketing briefs | None. FCR-001 is one static route for one brand. | Not started | Needs a dedicated marketing experiment and work item through Praxis. Briefs must be independently authored. |
| FCR-R86 | Four arms, with an unrestricted HTML/CSS control | None. The breadth trials ran one arm (validated Forma HTML). | Not started | Same experiment. The harness kit can serve MKT-C; MKT-A, B and D kits do not exist. |
| FCR-R87 | Fair matched execution | The breadth protocol freezes Forma, briefs and kit per round. No matched arms yet. | Not started | Reuse the freeze and isolation rules of `HOLDOUT-PROTOCOL-ROUND-5.md`. |
| FCR-R88 | Expressive fidelity | Round 5 recorded that a display figure outside a card and overlap were not reachable (R59). | Counter-evidence held | Those two are known gaps to fix or declare unsupported before a marketing trial. |
| FCR-R89 | Responsive, accessible and functional parity at 320/390/768/1280 | The rendered gate now runs 320, 390, 768 and 1280 px, and 200% text at 320 and 1280 px, with the text size verified. No forced-colours, reduced-motion or performance budget in the gate. | Partly in place | Add the missing conditions when the marketing experiment defines them. |
| FCR-R90 | Evidence and total cost | Per-trial tool calls and wall time from round 5. No token counts. | Unavailable so far | As R51. |
| FCR-R91 | Blinded independent visual evaluation | None. Reviewers so far were agents and knew the arm. | Not started | State rater type; never report agent review as human. |
| FCR-R92 | Gap diagnosis and controlled iteration | Every round classifies gaps and freezes Forma during scoring; fixes are retested on fresh briefs. | Practised for breadth | Adopt the source's six classes as the classification. |
| FCR-R93 | Unseen marketing holdouts | None. | Not started | With R85. |
| FCR-R94 | Marketing decision and acceptance criteria | None pre-registered. | Not started | Must precede any marketing trial. |
| FCR-R95 | Three-track programme | None pre-registered. | Not started | Needs selection and pre-registration through Praxis. |
| FCR-R96 | Cinematic marketing route | None. | Not started | Depends on R85 to R94. |
| FCR-R97 | Complex interactive workspace with a real F# engine | Holdouts H8 and H35 used a stand-in engine. FCR-002 covers sign-in only. | Not started | Needs HelixNote or another consumer with a testable engine. |
| FCR-R98 | Sophisticated Folio report | None here. | Deferred to the independent Folio gate | Folio owner. |
| FCR-R99 | Maintenance by agents who did not author the page | None. | Not started | The round-5 pages and kits are frozen and could serve as starting artifacts. |
| FCR-R100 | Shared correction propagation | Real shared defects exist: the squeezed-column defect was fixed once in Forma (regions) and replayed on ten frozen pages without editing them (`results/round-5/AFTER-FIXES.md`). No comparison with local fixes in a baseline arm. | First observation | Repeat as a matched comparison. |
| FCR-R101 | Context locality and drift | The checker refuses local CSS, unknown classes and scripts on every run. No per-revision measurement. | Not started | With R99. |
| FCR-R102 | Human oversight burden | Not recorded. | Unavailable so far | Record owner decisions and corrections per round from now on. |
| FCR-R103 | Comparative evidence and ownership cost | None pre-registered. | Not started | With R95. |
| FCR-R104 | Three-track decision | None. | Not started | After R95 to R103. |
| FCR-R105 | Versioned capability status | `tools/capability/status.mjs` derives a status for each of the 191 components and each interface class from the catalog, the sweep baseline and the breadth matrix; `docs/CAPABILITY-STATUS.md` publishes it and a test keeps it current. The six states are defined. Nothing is certified or supported. No pins per status, no expiry, no evidence ids yet. | Started | Add the qualification record that can grant *certified*, with pins and expiry. |
| FCR-R106 | Three levels | The status page separates components, arrangements and interface classes. No arrangement contract exists, so level 2 is all unknown. | Started | Define the first arrangement contracts. |
| FCR-R107 | Shared taxonomy with Visual Engineering | None. PR #232 holds the questions. | Not started; needs both owners | Do not adopt the taxonomy before it is accepted. |
| FCR-R108 | Rendered certification and regression gate | Rendered gate under real Limen (states, kernel error, sideways scroll, split word, cut-off text, low-contrast text) at four widths and 200% text; checker rule FORMA-P037 for broken key scope; squeeze sweep over every component. Missing: keyboard and touch, forced colours, reduced motion, other browsers in the gate, extreme content, fail-closed on stale evidence. | Partly in place | Add the missing conditions per declared scope. |
| FCR-R109 | Honest capability discovery | The search command prints each result's status and its known failures, and on no match says to record a gap and not approximate. Not yet in Forma Studio. No test that agents choose by status. | Started | Test in the next trial whether authors read and act on it. |
| FCR-R110 | Domain extension boundary | Mechanism built: `docs/PRESENTATION-EXTENSIONS.md`, checker rules FORMA-P093 to P096, `tests/presentation-extension.test.mjs`. First extension: `aevor/pilot/extension/aevor-identity` (nine identity classes), approved by the owner on 2026-12-22 until 2027-01-05 for the pilot. No extension for game presentation (cards, dice, table) yet. | Started; one pilot approval | Review before 2027-01-05; then a game extension, which needs the layout limits the document lists. |
| FCR-R111 | Prioritisation and bounded backlog | The 32 known failures and the 13 missing components of round 5 are listed; shared layout defects were fixed before adding components. | Practised | Order the backlog by the source's priority list. |
| FCR-R112 | Scoped readiness and incremental adoption | The status page is the first matrix; it lists nothing as certified. | Started | Publish after the taxonomy is agreed. |
| FCR-R113 | Aevor Virtual pilot | Inventory (`aevor/INVENTORY.md`) and first slice (`aevor/pilot/REPORT.md`): four entry screens rebuilt in a scratch copy with the real engine; Aevor's 36 tests pass on both versions. No Aevor file changed. | First slice accepted by the owner on 2026-12-22 (appearance; checker passes with the approved extension) | Second slice run (`aevor/pilot/STARTUP.md`): start-up and fault states measure clean, with one Aevor test bound to a removed class and one checker error open. Then the table screen. No change to the Aevor repository is authorized yet. |
| FCR-R114 | Release and consumer enforcement | `package.json` still says 1.6.0; the package does not ship the Presentation or render-check tools. Regions change layout for consumers; Forma Studio and HelixNote are not re-verified. | Not started; needs an owner decision | Decide the new version; verify consumers against regions first. |
| FCR-R115 | Studio certification integration | None. | Not started; Forma Studio | After R105 has a stable format. |
| FCR-R116 | Economic boundary and lifecycle review | None. | Not started | After the measurements of R51 to R104 exist. |
