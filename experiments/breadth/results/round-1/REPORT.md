# Holdout round 1: result

Work item WI-0087. Requirements FCR-R47 to FCR-R50 of `RQ-FORMA-2026-A005`. Protocol: `../../HOLDOUT-PROTOCOL.md`, registered in commit `c600223` before any trial ran. Run 2026-12-21.

## Result

One of four unseen interfaces passed. Three failed the pre-registered rules.

| Holdout | Archetype | Result | Deciding rule |
| --- | --- | --- | --- |
| H1 | Editorial/content | **passes** | All five rules hold. Two non-core design intents declared missing. |
| H2 | Administrative/data-heavy | **fails** | Rule 3: the page is 24 px wider than the window at 200% text and 1280 px, in `ready` and `selected-expanded`. Confirmed under Limen. |
| H3 | Forms/assessment | **fails** | Rule 5: two requirements approximated without being declared. |
| H4 | Dashboard/analytics | **fails** | Rule 5: two requirements approximated without being declared (four on the static projection). The chart, a core requirement, is declared missing, so the best possible result was "passes with gaps". |

Every page passed the gate. The gate did not catch any of the three failures. All three were found by rendering and by review.

## What every page achieved

| Measure | H1 | H2 | H3 | H4 |
| --- | --- | --- | --- | --- |
| Final check with pins, errors | 0 | 0 | 0 | 0 |
| Final check, warnings | 0 | 1 (P012) | 0 | 0 |
| Unregistered classes, `<style>`, `<script>` | none | none | none | none |
| Inline styles | 1 (`--forma-frame-ratio`) | 0 | 0 | 0 |
| axe violations, static projection, all states, 320 and 1280 px | 0 | 0 | 0 | 0 |
| axe violations under Limen 0.9.1, all states, 320 and 1280 px | not run | 0 | 0 | 0 |
| Limen kernel status, diagnostics, console errors | not applicable | running, 0, 0 | running, 0, 0 | running, 0, 0 |
| Output size, elements, Forma blocks used | 7,308 B, 118, 19 | 7,243 B, 109, 16 | 16,367 B, 210, 23 | 6,550 B, 98, 18 |

H1 has no bindings, so it was not rendered under Limen.

## Authoring effort

From the check log, which the agents were not told about.

| Measure | H1 | H2 | H3 | H4 |
| --- | --- | --- | --- | --- |
| First real check run | pass | 1 error (P011), 3 warnings | 3 errors (P011), 3 warnings | pass, 1 warning |
| Check runs to the final version | 3 | 6 | 4 | 3 |
| Runs that crashed the tool (exit 134) | 1 | 2 | 1 | 1 |
| Tokens (total, as reported by the runtime) | 141,396 | 142,502 | 109,575 | 116,049 |
| Tool uses | 23 | 34 | 16 | 16 |
| Wall time | 174 s | 204 s | 175 s | 126 s |

First-pass success under the gate: 2 of 4. Input, output and cached tokens and cost are not exposed by the runtime and are unavailable.

## Review of requirements

One independent reviewer agent per holdout. It saw the brief, the output, the author's notes and screenshots of the static projection. It did not see the core list.

| Verdict | H1 | H2 | H3 | H4 |
| --- | --- | --- | --- | --- |
| Met | 32 | 28 | 33 | 27 |
| Declared missing | 2 | 3 | 5 | 1 |
| Approximated silently | 0 | 3 | 2 | 4 |
| Absent | 0 | 0 | 0 | 0 |
| Visual quality, out of 5 | 4 | 3 | 4 | 3 |

### Corrections after rendering under Limen

The protocol said states are rendered by a static projection. That projection does not apply `data-bind-checked`, `data-bind-value`, `data-bind-hidden` or `data-bind-aria-sort`, and it fills row text from the root scope. Reviewers therefore saw some defects that do not exist in the running page. The Limen render was added after the static results were seen. It is supplementary and both readings are given.

| Holdout | Reviewer finding | Under Limen | Counted as silent |
| --- | --- | --- | --- |
| H2 | Sort indicator not visible | Visible ("Last active ↓"), `aria-sort` correct | no |
| H2 | Row status reads "All" | Reads Active, Invited, Suspended. The brief's contract also reuses the key `status` at root and row level, which is my defect | no |
| H2 | Header jumps about 32 px between states | Not re-examined | yes |
| H3 | `loan:method` placed on radio inputs, not a button, link or form | Delivery of the event from an input was not tested | yes |
| H3 | Added copy not all declared (legend "Delivery address", "Request progress", badge words) | Same | yes |
| H3 | "Collect in person" shown selected with the delivery group open | "Deliver to me" is selected; item and dates show their values | not counted by the reviewer |
| H4 | Selected range not visible | "7 days" is visibly selected | no |
| H4 | Unavailable metric still shows an orphan unit and direction | Hidden; only the reason and status show | no |
| H4 | "1,284,906,113" breaks mid-number at 1280 px | Same | yes |
| H4 | At 320 px the endpoint table shows only paths; the numeric columns are behind sideways scroll | Same. The page itself does not widen | yes |

Silent approximations, static reading and Limen reading: H2 3 and 1, H3 2 and 2, H4 4 and 2. No result changes between the two readings. H2 fails on overflow either way.

### Core requirements

- H1: all eight met.
- H2: all ten met under Limen. The overflow at 200% text is a rule 3 failure, not a core one.
- H3: nine met. "Review list with change links" is declared missing in part: both links exist with the right events, but not placed per section.
- H4: eight met. "Chart of the series" is declared missing; the exact-number table is present.

## Rendered defects

Real defects, after removing probe false positives (hidden-by-design text, content inside scroll regions, 1 px hidden inputs):

- H2: page overflow of 24 px at 200% text, 1280 px, in `ready` and `selected-expanded`.
- H3: error-summary links are 22 px tall, under the 24 px target minimum.
- H1, H3, H4: mid-word breaks in badges, labels and numbers at 200% text on a 320 px screen.
- H4: list markers show beside each metric card.

## Missing shared capabilities

Each was checked against the pinned registry and `docs/COMPONENT-INVENTORY.md`.

| Gap | Holdout | Confirmed |
| --- | --- | --- |
| No chart, bar or meter primitive | H4 | Yes. None in the registry; the inventory lists them as not implemented |
| No breakout from the prose column for a figure or table | H1 | Partly. No rule in `src/` pairs `forma-prose` with a breakout; whether `forma-breakout` works inside prose was not tried |
| Data grid hides its header below 480 px, so sorting is unreachable on a phone | H2 | Yes. `.forma-data-grid thead { display: none; }` in `src/styles/components.css` |
| Step list cannot show current and done states from a boolean binding | H3 | Yes. Wizard steps take `data-state="current\|complete"`; a boolean binding cannot write those words |
| "Change" link per review section | H3 | Not a Forma gap. My contract gives one flat `review` list with no section field |
| Status lozenge tone cannot follow the contract's status words | H2, H4 | Yes. The lozenge takes `data-state` ok, attention, unknown or blocked; the contracts use other words. Also a contract choice of mine |
| Long numbers in a metric card wrap mid-number | H4 | Observed. No option controls it |

These are candidates, not approved work. After any of them is added, these four briefs stop being holdouts and a retest needs fresh briefs (FCR-R48).

## Defects in my own tooling

Recorded, not fixed during the round.

1. `forma-presentation check` aborts with exit 134 on a file that does not exist (`Program.fs:88`). Every agent hit it on its first run. It should report an input error and exit 2.
2. The static projection in `FCR-001/harness/modes.mjs` does not apply `data-bind-checked`, `-value`, `-hidden` or `-aria-sort`, and resolves row text from the root scope.
3. The probe reports hidden-by-design text as clipped, scroll-region content as off-screen, and misses focus shown by `:focus-within`.
4. The H2 contract reuses the key `status` at root and row level. The H3 contract gives the review answers as one flat list, which makes per-section change links impossible, and H3 scored that as a declared gap.
5. `limen-render.mjs` failed on first use (axe needs a page from `browser.newContext()`); fixed before any Limen result was recorded.

## Protocol deviations

- The H1 agent wrote outside its trial directory to take its own screenshots. Its output was not affected.
- Rendering under Limen was added after the static results were seen. The protocol named the static projection only.
- Forced-colours rendering was captured on the static projection only.

## What this does and does not show

- The validation gate held on four unseen archetypes: no local CSS, no scripts, no unregistered classes, 0 axe violations. First-pass success was 2 of 4.
- Passing the gate did not make a page correct. Overflow at enlarged text, silent copy changes and a missing chart all passed the gate. The gate checks vocabulary and structure; it does not check rendering or requirements.
- Rule 5 depends on a reviewer's judgement, and the reviewer is the same model as the authors. H3's failure rests on two such judgements and is the least certain of the three. H2's failure is a measurement.
- n is 1 per holdout. Chromium only. The engine under Limen is a stand-in that returns a fixed projection; no event was sent and answered.
- Twelve archetypes are untested. FCR-R49 visual-diversity trials have not started. No general readiness recommendation is supported.

## Correction, 2026-12-21, after the round

Limen 0.9.1 sends `data-event` on change for an input, select or textarea (`TRIGGER_BY_TAG` in `dist/kernel/browser-kernel.js`). The H3 author's `loan:method` on the radio inputs was therefore right, and the brief's wording ("a button, link or form") was mine and incomplete. H3 has one silent approximation, the undeclared added copy, not two. H3 still fails rule 5 as registered. Round 2 corrects the wording and allows declared accessible-name text.
