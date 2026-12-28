# FCR-R51 to R84: where each stands

Working map, 2026-12-21. Not canonical. The source is `.praxis/inbox/documents/2026-12-21-forma-lifecycle-productivity-and-quality-amendment.md` at commit `4e6c9fb` on branch `requirements/fcr-lifecycle-expansion` (draft PR #235, not merged). The source says to ingest and reconcile through Praxis before any canonical record is allocated or changed, so this file allocates nothing: the identifiers are the source's own locators.

Scope of this map: what the breadth experiment (WI-0087, WI-0095) already holds for each requirement and what the next round can add. It does not cover work in Forma Studio or Folio, and it claims nothing as met beyond what the cited results show.

## Summary

| Standing | Requirements |
| --- | --- |
| Met for the rounds run so far | R81 |
| Partly observed or partly shown | R52, R56, R63, R64, R69, R83, R84 |
| Data held but not analysed, or no baseline | R53, R70 |
| Unavailable so far, to be recorded from round 5 | R51, R55 |
| Added to round 5 | R58, R59, R68, R80 |
| Not possible yet or automation only | R60, R71 |
| Not met; blocked on another owner | R57 |
| Not started | R54, R61, R62, R65, R66, R67, R82 |
| Not started; Forma Studio | R72 to R75 |
| Deferred to the independent Folio gate | R76 to R79 |

The source's critical priorities are lifecycle cost (R51, R66, R82), agent context and comprehension (R52 to R55) and creative diversity (R56 to R60). The experiment holds real evidence for R52 and R56 only. It holds no token or cost figures at all.

## Each requirement

| Id | Requirement | Evidence held | Standing | Next |
| --- | --- | --- | --- | --- |
| FCR-R51 | Lifecycle token consumption | None. No round recorded token counts for brief writers, authors or reviewers; `usage.json` in each result is a count of page elements, not tokens. | Unavailable for rounds 1 to 4 | Round 5 records the token and tool-call counts the agent runner reports for each author, and says unavailable where it reports none. Correction and maintenance tokens need R54 and R66 trials. |
| FCR-R52 | Unfamiliar-agent capability | Every holdout author in rounds 1 to 4 (33 trials) started with no Forma context and only the pinned kit: checker, search, patterns, docs, brief, assets. First-run gate pass: 10 of 10 in round 4, 7 of 10 in round 3. Discovery failures are listed per round (round 3: authors substituted for components that existed under a name they did not guess; fixed by search on wording). | Partly observed, arm B only | Round 5 scores discovery failures as their own column: a declared-missing item that Forma had. |
| FCR-R53 | Diagnostic effectiveness | `checks.log` in every result records each gate run with its error and warning counts. Not yet analysed per rule: which rule fired, whether the next run cleared it, and regressions. | Data held, not analysed | Round 5 report adds per-rule repair: attempts to clear, residual, new errors introduced. New rule FORMA-P026 gets a positive and a negative case (done in `tests/presentation.test.mjs`). |
| FCR-R54 | Local modification | None. | Not started | Needs a trial of its own: change one thing on an existing holdout page, compare source and rendered diffs. Proposed as round 6. |
| FCR-R55 | Context demand | None measured. Kits are equal across authors by construction. | Unavailable for rounds 1 to 4 | Round 5 records tool calls and tokens per author where the runner reports them. Files read is not observable from outside the agent; a self-report is labelled as such. |
| FCR-R56 | Visual diversity | Round 3 H21 to H23: not shown (2, 7, 5 of 7 dimensions). Round 4 H31 to H33: partly shown (4, 7, 4 of 7; one page failed on one overflowing render). Colour and typeface are excluded from the rubric. | Partly shown | Round 5 repeats with a fresh brief after the round-4 fixes. |
| FCR-R57 | Research-backed assessment | Reviewers score against the brief and a five-point visual scale. No pinned Visual Engineering rubric version is recorded with a review. | Not met | Needs the Visual Engineering rubric pinned by version in the reviewer prompt. Blocked on its owner naming the version; PR #232 queues related questions. |
| FCR-R58 | Cross-application uniformity | Not measured. The round-4 comparative review covers three treatments of one brief, not unrelated applications. | Not started | Round 5 adds one comparative review across the seven unrelated Part A pages: repeated primitives against repeated whole-page composition. |
| FCR-R59 | Expressive composition | Editorial direction pages (H21, H31) score 4 of 5 for direction match. No brief has demanded asymmetry, overlap or unconventional order. | Not tested | Round 5 Part B editorial brief asks for it explicitly. |
| FCR-R60 | Blind independent review | Reviewers are not told how a page was made, but every page so far is arm B, so there is nothing to blind. Reviewers are the same model family as authors. | Not possible yet | Needs pages from arms A and C on the same brief (FCR-001 is the only matched A/B/C set). Stated as a limit of round 5. |
| FCR-R61 | Upgrade effort | None. One observation: adding examples to two patterns in WI-0095 broke two existing Forma tests, fixed in the same change. | Not started | Needs two pinned Forma versions and a consumer. Proposed with R64. |
| FCR-R62 | Consumer impact identification | The presentation registry is pinned by digest in each policy file, so a changed contract changes the digest. No tool lists affected consumers. | Not started | Outside the breadth experiment; belongs with the checker (WI-0089/WI-0090 neighbourhood). |
| FCR-R63 | Compatibility diagnostics | None for deprecation. The checker fails closed on an unregistered class or attribute value (FORMA-P010, P011). | Partly: fail-closed only | Not planned in the breadth experiment. |
| FCR-R64 | Shared correction propagation | The ten round-4 pages, unchanged, re-rendered on the fixed Forma: split words at default text size 194 to 1, overflowing renders 1 to 0; at 200% text on a phone 130 to 135 (one page worse). `results/round-4/propagation/REPORT.md` | Shown inside the experiment, Chromium, ten pages | Not shown on a deployed consumer. |
| FCR-R65 | Pre-change impact analysis | None. | Not started | Not planned in the breadth experiment. |
| FCR-R66 | Longitudinal maintenance | None. Four rounds are four first builds. | Not started | Needs R54-style rounds on kept pages. |
| FCR-R67 | Runtime performance | None in this experiment. | Not started | Not planned in the breadth experiment. |
| FCR-R68 | Large-scale content | Briefs include one long name per page. No large collection has been tested. | Not started | One round-5 state file carries a 500-row list for the administrative brief. |
| FCR-R69 | Degraded conditions | Every brief has loading, failed and empty states and they are scored. Slow network and interrupted start-up are covered for HelixNote sign-in only (FCR-002). | Partly observed | Not planned in the breadth experiment. |
| FCR-R70 | Output overhead | `usage.json` records bytes and element counts per page. No native-HTML baseline to compare against. | Data held, no baseline | Needs arm A pages. |
| FCR-R71 | Device and assistive use | Automation only: axe, 320 px, 200% text, forced colours in Forma's own tests. No real device, no human assistive test. | Automation only | Stated as a limit. Cannot be met from this environment. |
| FCR-R72 | Lossless Studio round trip | None. | Not started; Forma Studio | Not planned in the breadth experiment. |
| FCR-R73 | Preview/export parity | None. | Not started; Forma Studio | Not planned in the breadth experiment. |
| FCR-R74 | Unsupported capability reporting | None for Studio. The checker refuses unknown constructs. | Not started; Forma Studio | Not planned in the breadth experiment. |
| FCR-R75 | Localized composition editing | None. | Not started; Forma Studio | Not planned in the breadth experiment. |
| FCR-R76 | Shared semantic content | None. | Deferred: FCR-006, Folio gate | Not planned in the breadth experiment. |
| FCR-R77 | Cross-target intent | None. | Deferred: FCR-006, Folio gate | Not planned in the breadth experiment. |
| FCR-R78 | Independent pagination validation | None. | Deferred: FCR-006, Folio gate | Not planned in the breadth experiment. |
| FCR-R79 | Target-specific presentation | None. | Deferred: FCR-006, Folio gate | Not planned in the breadth experiment. |
| FCR-R80 | Model and execution replication | n is 1 per trial; one model family wrote briefs, pages and reviews in every round. | Not met | Round 5 runs three Part A briefs a second time with a different model as author, and one brief twice with the same model, and reports the spread. |
| FCR-R81 | Independent unseen holdouts | Met by protocol since round 1: fresh briefs each round, brief writers isolated from Forma since round 4, protocol committed before trials, Forma frozen during a round, new holdouts after each enhancement. | Met for rounds 1 to 4 | Continue. |
| FCR-R82 | Total system cost | Not measured. Commit history and the Praxis telemetry hold some of it. | Not started | Not planned in the breadth experiment. |
| FCR-R83 | Falsification and decision | DF-FORMA-2026-0005 records the decision for FCR-001 (mandatory validation; optional thin expansion). Holdout rounds have pass rules registered in advance but no registered stop condition. | Partly met | Round 5 protocol registers stop and simplify conditions for the validation approach itself. |
| FCR-R84 | Comparative revalidation | Rounds 3 and 4 are revalidation after Forma changes, with earlier results kept. No trigger is written down. | Practised, not defined | Round 5 protocol states the trigger: any change to Forma's catalog, the checker or the kit. |

## Not covered by this map

- The source's Praxis concurrency note (two Forma branches independently assigned WI-0079 to WI-0086) is a Praxis matter and is untouched here.
- Nothing here restarts a paused merge or widens rollout.

## Round 5 update (2026-12-21)

Round 5 ran under `HOLDOUT-PROTOCOL-ROUND-5.md`; results in `experiments/breadth/results/round-5/REPORT.md`. What it adds to the table above:

| Id | Now | Evidence from round 5 |
| --- | --- | --- |
| FCR-R51 | First figures recorded; no comparison | 32 agents, 4,397,192 tokens in all. A page costs a median of about 131,000 tokens to write and 133,000 to review. Totals only; no arm A or C figure; correction and maintenance cost still unmeasured. |
| FCR-R52 | Observed again | 14 authors with no Forma context; first-run gate pass 12 of 14. 13 cases where Forma has nothing, 6 where the author found the component and could not use it, 0 identified where it existed and was not found. |
| FCR-R53 | Analysed for one round | Per-rule table in the report. One wrong diagnostic (FORMA-P004 refusing a documented property). The gate passed three pages that do not work under the engine: a false negative the diagnostics cannot show. |
| FCR-R55 | Partly recorded | Tool calls and wall time per agent. Files read not observable. |
| FCR-R56 | Not shown this round | Pairs 3, 7, 4 of 7; direction match 4, 3, 5; two of three pages fail as holdouts. |
| FCR-R58 | First observation, no baseline | Seven unrelated pages: "a few shared skeletons"; three share one list-and-rail frame. |
| FCR-R59 | Partly reachable | Off-centre unequal columns and a wide empty margin achieved; display figure outside a card and overlap not reachable. |
| FCR-R64 | Counter-evidence | Five of ten round-4 fixes did not hold on fresh pages. |
| FCR-R68 | First observation | 300 rows: projection 70 to 78 ms, first layout 156 to 285 ms, no overflow; 124,000 to 171,000 px tall on a phone with nothing kept in reach. |
| FCR-R80 | First replication | Two of three second-model replicas differ from the main trial by one step; the same-model repeat agrees. |
| FCR-R81 | Met for round 5 | Fresh isolated briefs, protocol pushed before trials, Forma frozen at a green commit. |
| FCR-R83 | Exercised | Stop and convergence rules registered in advance; outcome "not converging"; no round 6 of the same kind started. |
| FCR-R84 | Registered | Revalidation triggers are in the round-5 protocol. |

Unchanged: R54, R57, R60 to R63, R65 to R67, R69 to R79, R82.

## Corrected on 2026-12-28

An audit (`experiments/READINESS-AUDIT-2026-12-28.md`) found three rows above too simple:

- **FCR-R81** is partly met. No fresh holdout followed the later enhancements until `experiments/FCR-004`.
- **FCR-R60**: `RLP-001` holds a blind review, of other arms. Conventional CSS scored highest there.
- **FCR-R70** has one baseline: the Studio route in FCR-001.
