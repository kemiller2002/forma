# Forma capability certification: initial assessment and pilot plan

Date: 2026-12-22. Praxis intake evidence for RQ-FORMA-2026-A005 / DF-FORMA-2026-0005 and the FCR-R105–R116 amendment. This is a review checkpoint, not a qualification certificate or approval to merge, release, deploy, or migrate applications.

## Candidate and reproducibility

- Forma main at inspection: 67b2b857e0516b0a584254159c6e0d953e244ca0.
- WI-0087 experimental PR #234, draft, exact detached checkout: 7afa0f2055c4cc5e6e3e3bd29d9e1fddeed65dae. Existing experiment worktree (one unpublished commit ahead) left untouched. No candidate source changed in this review.
- Independent command in detached checkout: node --test tests/design-contract.test.mjs tests/region-queries.test.mjs tests/render-check.test.mjs. Result: 15 tests, 14 passed, 0 failed, 1 skipped (built region-twin CSS absent). These are focused unit tests, not end-to-end compilation or qualification.
- npm run catalog:check exited 1, ENOENT dist/all.css. Build requires dotnet for F# token/brand compilers; no dotnet executable in this environment. No full build, browser conformance, or application test was performed here.
- Candidate CI snapshot: Praxis validation 50996931011, workflow capability 50996930760, site validation 50996930728, design system validation 50996930905 all success; Forma conformance 50996930963 in progress. Re-fetch before decisions; a passing CI run alone is not certification.
- PR #234 is large (2,374 changed files, 151,379 additions, 92 deletions at inspection); this is a targeted source and evidence review, not a comprehensive PR review.

## Preliminary capability registry (not certified)

Source: candidate experiments/breadth/MATRIX.md v0.6.0 (2026-12-21), experiments/breadth/results/round-5/REPORT.md and AFTER-FIXES.md. Preserve the source outcomes and scope. No category below receives certified status merely from a holdout pass.

| Interface class | Recorded result | Proposed disposition |
| --- | --- | --- |
| Editorial/content H1 | Passed, one Chromium holdout; missing prose breakout / narrow sticky contents | First static qualification candidate |
| Portfolio/gallery H5 | Passed, one Chromium holdout with stand-in engine | Candidate; qualify actual filtering and detail interaction separately |
| Conversational/agent H7 | Passed, one stand-in-engine holdout; not HelixNote | Candidate after real runtime interaction evidence |
| Operational workspace H8 | Passed, one stand-in-engine holdout; mobile pane behavior missing | Candidate after responsive and real interaction evidence |
| Administrative H35 | Passed with gaps, second-model replica failed | Experimental, address large-list/selection and replica stability |
| Media/document review H11 | Passed with gaps | Experimental, selected state and annotation affordances |
| Mobile/self-service H13 | Passed with gaps | Experimental, visible busy/recovery feedback |
| Marketing FCR-001 | Partly passed, static single-brand route | Candidate for bounded static composition only; cinematic route unproven |
| Identity FCR-002 | Partly passed, stand-in engine | Experimental, qualify session/startup narrowly |
| Commerce H37 | Failed | Experimental, prevent clipped prices and lost table column |
| Dashboard H34 | Failed | Experimental, bound repetition/key scope and real ready-state render |
| Forms H36 | Failed | Experimental, error-summary legibility and conditional behavior |
| Scheduling H38 | Failed | Experimental, hierarchy, status and disabled/busy semantics |
| Workflow H39 | Failed | Experimental, binding scope and constrained pane width |
| Game H40 | Failed, generic mock not Aevor | Domain extension/mixed presentation candidate; no claim of game UI support |
| Folio FCR-006 | Deferred | Independent print gate |

Four bounded passes, three passed with gaps, two partly passed, six failed, one deferred. Round 5 did not converge, so do not start another equivalent round merely to improve the count. No certification is granted. For each priority capability first specify the contract, limitations, supported version/toolchain, failure behavior, qualifying fixtures, fresh holdout and negative control, then record independent rendering, keyboard/accessibility, responsive/text scaling, and action evidence when applicable. Component qualification cannot imply composition or interface qualification.

## Specific source review findings and gate repair

1. In tools/render-check/render-check.mjs, findingsFor waits for 200% computed root font size after Page.setFontSizes, but catches and discards the timeout. A scaling measurement may therefore be labeled 200% without proof. Before certification, report unverified measurement as failed/blocked instead of success; record actual computed size and test a deliberate scale mismatch. The kernel startup timeout is followed by a kernel-status check, unlike the scaling timeout. Include 390px alongside the existing 320/768/1280 widths as applicable.
2. The render checker uses actual Limen with a stand-in projection/kernel module for each state file. A clean rendered fixture does not establish actual F# state transitions, action effects, authorization, or visual quality. Qualification needs the genuine engine, reachable states, action outcomes and independent human/visual assessment, as applicable.
3. Candidate tests/conformance/squeeze-baseline.json retains 32 known failing entries. Round-5 AFTER-FIXES reports 81 to 32 failing scenarios out of 191 at its earlier revision. This is encouraging regression evidence, not a fresh measurement or a clean certification baseline. Known failures must remain visible as exclusions; add region/content and scale cases where suitable. Container-query changes require rechecking previously qualified consumers.
4. Visual Engineering PR #53 (RQ-VE-2026-E604) and Forma draft PR #232 offer proposed layout taxonomy (22 layouts, 15 prevention classes) and reconciliation questions. Map each proposed pattern to existing catalog/structural-contract coverage or a declared gap; do not adopt taxonomy or assume it is approved. Distinguish descriptive pattern, enforceable structural contract and rendered qualification; validate the initial kanban proposal in that framework.
5. Prior main release run 50821084563 rejected an immutable 1.6.0 publication with ten changed files. Candidate package.json still says 1.6.0, and its package distribution does not include the Presentation/render-check tools. Resolve version, toolchain distribution and exact immutable consumer/Studio pins before any release or production consumption. Do not publish or change deployment in this work.

## Aevor Virtual: first mixed-mode pilot scope

Actual consumer source inspected at main 4807a287f923ba420feaac218ff229814f601b99:
- src/kernel/index.html (blob 335645263f039bd08eab9f3c7f361d2d994f47ee).
- src/kernel/aevor.css (blob 581565b39e903b1039e3d2bafa1b7e227e0ea29c).
- docs/acceptance/FIRST-PLAYABLE.md (blob bd82718083df3fd650a0eb27b16828104bd3c572).
- docs/architecture/capability-inventory.md (blob 32250ae3ba0cbebaca70fd370d15d62a3917019d): records Forma 1.0.1, Limen 0.9.1, Folio 0.4.1.

The HTML has 158 distinct literal data-event attribute values and the CSS has 76 distinct aevor-prefixed selector names by lexical inspection. Neither count measures conformance, complexity coverage, or actual action execution.

| Surface | Candidate approach | Test obligation |
| --- | --- | --- |
| Room creation and joining (M1-M2) | Compile bounded form, form-row, text-field, select, buttons and error recovery where expressible; use existing behavior contracts | Actual create/join success, invalid/expired code, identity/role, keyboard, 320px reflow, no lost action |
| Startup and connection state | Candidate startup, empty-state, operation-status, app-shell and status-lozenge | Visible loading, connection/reconnection, error, focus and announcements; engine authority preserved |
| History, preferences, rules and GM administrative controls | Subsequent scoped form/list/editorial/operational capabilities | Independent qualification and exact protected state/actions before further pilot |
| Hand, dice, card actions, tactical encounter, reactions, specialized tabletop | Keep domain presentation; evaluate governed extension only when needed, no forced generic mapping | Preserve gameplay affordance, private state, touch usability and authoritative behavior |
| Print outputs | Folio only, separate acceptance | Independent print qualification |

For the pilot establish an unchanged consumer baseline and an isolated matched compiled/mixed implementation using the same actual Limen/F# engine and content; preserve states, behavior, accessibility, brand, authorization and performance. Include M1-M2 and applicable recovery checks; do not claim later M3-M8 until separately tested. The documented first-playable target includes p95 under two seconds with GM plus six players polling, privacy and role constraints, and 320px reflow. Retain the same acceptance constraints wherever relevant. Compare actual authoring and maintenance cost, not only generated line count. No consumer code was modified and no Aevor pilot executed in this checkpoint.

## Ordered next work

1. Keep one implementation line; reconcile competing attempts and active candidate review before changing source. Fix evidence integrity issues, run full candidate CI and independent review at a pinned SHA. Keep known exclusions visible.
2. Reconcile amendment and Visual Engineering taxonomy through Praxis. Qualify a bounded editorial composition first, then common interaction/compositions and carefully chosen marketing pattern; use fresh holdouts, cross-browser/size testing and negative controls rather than breadth rounds.
3. Resolve immutable release and compiler/tool distribution, and Studio export pin/capability discovery. Do not release as part of this checkpoint.
4. Subject to WI-0079/WI-0086 and downstream approval/dependency gates, run isolated Aevor room/create/join pilot and a limited HelixNote conversational/identity pilot using genuine runtime and matched baselines. Test upgrade/rollback and longitudinal changes. Folio remains independent.
5. Escalate unsupported patterns explicitly; evidence, not a target percentage of designs, decides what is promoted. No broad migration or deployment until documented authorizations and gates are satisfied.
