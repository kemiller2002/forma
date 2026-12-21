# FCR-001 decision log

Changes made after pre-registration (commit 819578b). None relaxes a gate.

| ID | Change | Why | Effect on hypotheses |
|----|--------|-----|----------------------|
| D1 | Added the negative case "structurally incomplete component" (hero without its content element). | Found while writing the matrix: Forma publishes no content model, so the validator cannot know a hero needs `__content`. | It is the only case where C refuses and B does not. Because it was added after pre-registration, H3 rests on post-hoc evidence and is reported as such. |
| D2 | Element classes (`block__element`) no longer satisfy their own "inside a component" check. | Validator bug found by the negative matrix. | Tightens H1. Registry now lists 5 detached classes. |
| D3 | Attribute values are legal when listed for the element's own component or for a class-less (global) selector. | Two earlier rules were wrong in opposite directions (`data-forma-columns="9"` passed; `data-forma-tone="surface"` on a section was refused). | Tightens H1 without false positives on the 193 canonical patterns. |
| D4 | Composition `section` renamed `band`; C010 forbids native element names. | A composition named like an HTML element shadowed it. | None. |
| D5 | Hash routes (`#/path`) are not fragment references; ids repeated inside Limen `data-if` branches warn instead of fail. | Both were false positives found by auditing HelixNote and Aevor Virtual. | Reduces false positives; regression test added. |
| D6 | F2 fixture corrected: `forma-focus-stage` on `<main>` and `forma-cluster` on `<ul>` replaced with `forma-container` and a grouped `div`. | Browser review showed an off-centre page and list bullets. The validator had only warned (P012). | Evidence that P012 warnings predict visual defects, and that static checks do not replace rendered review. |
| D7 | F2 states are captured from a static projection made by the test harness, not by the Limen runtime. | No Limen guest exists for the fixture; building one was out of proportion for this slice. | F2 verifies Forma presentation of each state and static binding validity only. Limen runtime behaviour is unverified. |
| D8 | F2 agent trials (one per arm) were not run. | Budget went to the audits and browser checks. | H4 and H5 rest on F1 only (two runs per arm). |
| D9 | Report correction C1: of four "lost design intent" items, only the full-bleed band was a Forma gap. | Each was checked against Forma source before adding anything, after the owner asked for the capabilities to be added. | H7 is stronger than first reported. The accent-button variant and a stronger backdrop were not added: both would override recorded design decisions. |
| D10 | Registry regenerated for `data-forma-bleed` (59 attributes, sha256 `ee51b8d7…`); policies repinned; `band` composition 1.1.0 gains `bleed` and `aside`; `harness/rebuild.sh` added. | WI-0081. | The trial pages were scored against the earlier registry (`e0f382d9…`). |
| D11 | The real route is built and evidenced in this repository (`fixtures/route`), pinned to `forma-studio@8cf78de`; Forma Studio is not modified. | Studio pins Forma 1.0.1 and cannot consume an unreleased tool or attribute; replacing the live page would also publish unapproved visual changes. | FCR-R19 is evaluated on a generated route, not on a deployed one. |
| D12 | `verify` rebuilds with the libraries the manifest names and checks their digests. | Found during the route rerun. | Tightens tamper detection; test added. |
