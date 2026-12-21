# Holdout round 3: result

Work item WI-0087. Requirements FCR-R47 to FCR-R50 of `RQ-FORMA-2026-A005`. Protocol: `../../HOLDOUT-PROTOCOL-ROUND-3.md`, registered in commit `aa00380` before any trial ran. Run 2026-12-21.

## Result

Ten unseen interfaces. One passes with gaps. Nine fail. Visual diversity is not shown.

Owner direction received during the run (2026-12-21): the purpose of these trials is to find out whether Forma has the right components. A page that substitutes for a missing component is a finding against Forma, and the remedy is to change Forma. "Passes with gaps" is therefore not a satisfactory end state, and every substitution below is treated as Forma work.

### Part A: retest of seven failed archetypes

| Holdout | Archetype | Result | Deciding reason |
| --- | --- | --- | --- |
| H14 | Dashboard/analytics | **passes with gaps** | No silent approximation, no overflow. Core gap declared: no chart exists. Figures break mid-number (declared) |
| H15 | Administrative/data-heavy | **fails** | Rule 3: page scrolls sideways by 344 px at 320 px. Rule 5: five silent approximations |
| H16 | Forms/assessment | **fails** | Rule 5: one silent approximation (no page gutter; heading clipped). Currency prefix and step states declared missing |
| H17 | Commerce/catalog | **fails** | Rule 3: 34 px overflow at 320 px, 385 px at 200% text. Rule 5: total breaks mid-number |
| H18 | Scheduling/calendar | **fails** | Rule 5: one silent approximation (patient is not the strongest text). Day-part bands and lozenge tones declared missing |
| H19 | Workflow/diagram/editor | **fails** | Rule 5: one silent approximation (step text breaks into one to three letters at 200% text on a phone). Drawn fork declared missing |
| H20 | Game/specialised interaction | **fails** | Rule 3: 142 px overflow at 200% text, 320 px. Rule 5: two silent approximations. Five declared gaps, including big dice |

The three defects fixed before this round did not recur: no P011 refusal of the primary native button, no select showing the wrong value, no contrast failure in cards (axe: 0 violations on all ten pages).

### Part B: visual diversity (FCR-R49)

| Holdout | Direction, brand | Result | Deciding reason |
| --- | --- | --- | --- |
| H21 | Editorial, Echelon | **fails** | Rule 5: the subscribed state still shows the form (a Forma defect, see below) |
| H22 | Minimal, Example Harbor | **fails** | Rule 5: two silent approximations (entries not separated; two buttons share one name). Small image declared missing |
| H23 | Dense board, Example Orchard | **fails** | Rule 3: page scrolls sideways by up to 362 px at 320 px. Stacked records declared missing |

| Pair | Substantially different, of 7 | Needed |
| --- | --- | --- |
| H21 and H22 | 2 | 4 |
| H21 and H23 | 7 | 4 |
| H22 and H23 | 5 | 4 |

Direction match: H21 4, H22 3, H23 4.

**Diversity: not shown.** No page passes, and the editorial and minimal pages share one single-column stack and an identical 320 px layout. The reviewer's summary: "about two and a half designs". The dense board is structurally distinct from both. Detail in `compare/compare.json`.

## Measured, every state under Limen 0.9.1

| Measure | H14 | H15 | H16 | H17 | H18 | H19 | H20 | H21 | H22 | H23 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Final check errors, warnings | 0, 0 | 0, 0 | 0, 0 | 0, 0 | 0, 0 | 0, 0 | 0, 0 | 0, 0 | 0, 0 | 0, 0 |
| Gate runs by the author | 2 | 2 | 2 | 2 | 7 | 4 | 3 | 4 | 3 | 3 |
| First run exit code | 0 | 0 | 0 | 0 | 3 | 0 | 3 | 3 | 0 | 0 |
| axe violations | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Page overflow at 320 px, default text | none | 344 px | none | 34 px | none | none | none | none | none | 332 to 362 px |
| Page overflow at 320 px, 200% text | none | 975 px | none | 385 px | none | none | 142 px | none | none | 966 to 1,025 px |
| Page overflow at 1280 px, 200% text | none | 15 px | none | none | none | none | none | none | none | 6 to 65 px |
| Kernel running, no diagnostics, no console errors | yes | yes | yes | yes | yes | yes | yes | yes | yes | yes |
| Requirements met, of total | 19 of 23 | 22 of 31 | 36 of 39 | 25 of 30 | 24 of 28 | 26 of 28 | 26 of 33 | 21 of 22 | 20 of 25 | 21 of 24 |
| Declared missing | 4 | 4 | 2 | 4 | 3 | 1 | 5 | 0 | 3 | 3 |
| Approximated silently | 0 | 5 | 1 | 1 | 1 | 1 | 2 | 1 | 2 | 0 |
| Visual quality, 1 to 5 | 3 | 2 | 3 | 2 | 3 | 2 | 2 | 3 | 3 | 3 |

First-run pass rate: 7 of 10 (round 2: 1 of 9). The three first-run failures were a missing input (P045), unregistered classes (P003) and one P011.

## Forma defects confirmed in a browser

These are existing Forma rules that behave wrongly. Each was reproduced on a minimal fixture outside the trial.

| Defect | Evidence | Pages affected |
| --- | --- | --- |
| The `hidden` attribute does not hide `.forma-form`, `.forma-index`, `.forma-stack` or `.forma-grid`: the component's `display` rule wins | Computed `display` of a hidden element: `grid`, `grid`, `flex`, `grid` | H21, H22 |
| Visually hidden text inside a scrolling table widens the page | Page `scrollWidth` 1,178 px at a 320 px viewport; 320 px once the region is `position: relative` | H15, H17, H20, H23: every page overflow in this round |
| A `ul` or `ol` used as `.forma-grid` with `role="list"` keeps bullets and 40 px of padding | `list-style-type: disc`, `padding-inline-start: 40px` | H14, H20 |
| `.forma-container` has no inline gutter outside the marketing site shell | Heading at 0 px from the viewport edge at 320 px | H16, H17 |
| `.forma-metric-card__value` and `.forma-critical-value` break figures mid-number | `overflow-wrap: anywhere`; "1,204,88 / 0 kWh" | H14, H17, H18 |

All five are fixed under WI-0094 (`tests/browser/round-3-defects.spec.mjs`, six tests that fail on 1.6.0). Seven of the round-3 pages (H14, H15, H16, H17, H20, H21, H23) were then rendered again against the fixed stylesheet with no other change: no page overflows in any state or viewport, the H21 form is hidden in the subscribed state, and the H14 totals show no bullets and no broken figures. This is a check of the fixes, not a new trial: the pages were written against the old stylesheet and are no longer unseen.

Reported by a reviewer and not yet reproduced: buttons and the select unreadable in forced colours with the Example Orchard dark theme (H23); the `data-forma-type` value for marketing scale is refused by the checker (H21).

## Missing components

Every substitution the reviewers listed, grouped by the capability that would remove it. "Earlier" names the round that first found the same gap.

| Capability | Wanted by | Earlier |
| --- | --- | --- |
| Chart or meter sized from data, with a table equivalent | H14 | Round 1 H4 |
| Table that becomes stacked records on a phone | H15, H23, H17 basket, H20 score sheet | Round 1 H2 |
| Row detail that opens without moving the table | H15 | no |
| Input prefix or suffix (currency, unit) | H16 | Round 2 |
| Step progress with visible done, current and to-do states | H16 | Round 1 H3 |
| Card rows aligned across a row of cards | H17 | Round 2 H6 |
| Price and total-row treatment | H17 | Round 2 H6 |
| Quantity stepper that the registry accepts for buttons plus output | H17 | Round 2 H6 |
| Timetable with day-part bands and a time column | H18 | Round 2 H9 |
| Status lozenge tones driven by a state word | H18 | Round 1 |
| Path with a drawn fork from data | H19 | Round 2 H10 |
| Step kind markers | H19 | no |
| Large toggle tile (die, card) and a set-aside state | H20 | Round 2 H12 |
| Sheet rows of equal height with a finished state | H20 | no |
| Media size input on the frame (small, thumbnail) | H22, H23 | Round 2 |
| Entry list with separators and no boxes | H22 | no |
| Tabular or monospaced figures utility | H23, H17 | no |
| Text that keeps whole words at 200% in narrow columns | H19, H21, H23, H16 | Round 2 H10 |

## Protocol deviations

- The H19 reviewer wrote two crop images to the scratchpad root, outside its package. Nothing else was read or written outside.
- The reviewer prompt gained two items against round 2: a `substitutions` list, and an instruction to describe the cause of any overflow. Both were added before any reviewer ran and after the authors had finished.
- `limen-render.mjs` gained an `overflowCause` fact after scoring, used only to diagnose the overflow. The scored `limen.json` files predate it.

## Limits

- n is 1 per trial. Chromium only. Same model for briefs, authors and reviewers. Stand-in engine with a fixed projection.
- Part A cannot separate the effect of the three fixes from the effect of a different brief.
- Brand and direction are confounded for colour and typeface in Part B; the rubric excludes those two.
- The reviewers judged screenshots and source; none operated the page.
