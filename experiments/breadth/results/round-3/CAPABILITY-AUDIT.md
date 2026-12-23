# Capability audit after holdout round 3

Work item WI-0095. Run 2026-12-21, after the round-3 report. A read-only search by one agent of `catalog/components/`, `patterns/` and the CSS sources for each capability that authors in rounds 1 to 3 reported as missing. Not yet spot-checked line by line; file and line references are as the agent reported them against commit `e25decf`.

Verdicts: **exists** (Forma ships it; the author did not find it), **partly** (something close exists), **missing**.

| # | Capability | Verdict | What exists | What is missing, or why it was missed |
| --- | --- | --- | --- | --- |
| 1 | Bar sized from a data value; chart | partly | `progress.forma-progress__bar` takes native `value` and `max` | No `meter` styling, no chart or series. `progress-bar.mjs` points measurements to `measure`, which only sets line length |
| 2 | Table that becomes stacked records when narrow | exists | `.forma-data-grid td[data-label]` below 30rem | On data-grid, not on `forma-table`. Authors used `forma-table` |
| 3 | Row detail that keeps the table still | missing | none | No detail-row rule for any table |
| 4 | Input prefix or suffix | missing | none | |
| 5 | Step states by attribute | exists | `.forma-wizard__steps [data-state="complete" or "current"]` | `steps` is a marketing list with no state; the stateful one is under `wizard` |
| 6 | Card rows aligned across cards | missing | cards match in height only | No subgrid on `forma-card-grid` |
| 7 | Total row | missing | `.forma-allocation__total` only, not a table row | No `tfoot` or total rule |
| 8 | Timetable with a time column and bands | missing | `timeline` has a marker and boxed entries | No time column, band or band heading |
| 9 | Lozenge tones | exists | `.forma-status-lozenge[data-state="ok", "attention", "unknown", "blocked"]` | Needs a tone word in the projection; the round-3 contracts supplied only display words |
| 10 | Drawn fork without coordinates | missing | `diagram` needs x, y, width and path data | `path-summary` is a straight list |
| 11 | Large pressed tile | partly | `.forma-icon-button[aria-pressed]` at 44 px; choice cards for radio and checkbox | No large `aria-pressed` tile, no set-aside state |
| 12 | Frame size | missing | `--forma-frame-ratio` only | No small or thumbnail size |
| 13 | Entries separated by rules only | exists | `.forma-index` (catalog: entry-index) | Name and catalog wording ("research areas, products") |
| 14 | Tabular figures on any text | exists | `.forma-critical-value`, `.forma-identifier` | Filed under "identifier"; no tabular utility without the mono face |
| 15 | One pane at a time when narrow | missing | master-detail stacks both panes | |
| 16 | Sticky bottom composer or action bar | partly | `.forma-mobile-action-bar` below 48rem | Composer is never sticky |
| 17 | Stepper from two buttons and an output | missing | numeric-stepper needs `input type="number"` | |
| 18 | Wizard shell | exists | `wizard.mjs`, `patterns/wizard.html` | The H16 author chose readiness-checklist instead |
| 19 | Visible current or selected state | partly | tables, tabs, pagination and navigation | Not on entry-index, feed-item, task-list, frame or choice thumbnails |
| 20 | Root type, density and theme values | exists | `data-forma-type`: application, dense, accessible. Marketing scale is the default with no attribute | No `marketing` value to name the default |

Exists: 7. Partly: 4. Missing: 9.

## Reading

Two different problems produce the same substitution.

1. **Missing or partial capability (13).** Forma has to gain it.
2. **Present but not found (7).** The author had `forma-find`, `forma-describe` and the component inventory and still did not use the component. The remedy is in naming, catalog wording and what `find` returns for the words a brief uses ("stacked", "steps", "tone", "tabular"), and where sensible in extending the capability to the component authors reach for first (stacked records on `forma-table`).

Two round-3 contracts also withheld data a component needs: a tone word for the lozenge (H18) and step state words for the wizard (H16 supplied them; H18 did not supply tones). Where the projection lacks the input, no component can meet the intent, and the contract is at fault. Future briefs must carry the inputs.
