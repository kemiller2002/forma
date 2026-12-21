# NOTES: Service health

`./forma-check` exits 0 with 0 errors and 0 warnings. The page was not rendered in a
browser here; layout claims below come from reading the Forma CSS, not from viewing it.

## Forma components used

| Part | Forma |
| --- | --- |
| Page frame | `forma-skip-link`, `main`, `forma-container` (`data-forma-width="wide"`), `forma-stack` |
| Heading and period | native `h1` and `p` (`period`) |
| Time range | segmented-control pattern: `fieldset.forma-field`, `forma-field__label`, `forma-segmented`, `forma-segment` with native radios. `data-bind-checked` exposes the current range as the selected radio; each radio carries its `health:range-*` event |
| Refresh | native button in `forma-actions`, `data-bind-disabled="loading"` |
| Last refreshed | `forma-freshness` (`updated`) |
| Live region | `p.forma-visually-hidden` with `aria-live="polite"` (`announcement`) |
| Loading | `forma-spinner`, mounted by `data-if="loading"` |
| Failed | `forma-alert` (`role="alert"`) with `failureMessage` and "Try again" (`health:retry`) |
| Partial notice | `forma-inline-message` (`data-forma-status="warning"`), above the numbers, inside the `ready` block |
| Headline numbers | `ul.forma-grid` of `forma-metric-card` (label, value + unit, context), `forma-status-lozenge` for status, `forma-inline-message` for `reason` |
| Requests per day | `forma-section` + data-table pattern (`forma-table-region`, `forma-table`), one row per day with the exact number |
| Slowest endpoints | `forma-section` + data-table pattern; numeric columns use `data-forma-align="end"` (the table already sets tabular figures) |

## Left out, and why

- **The chart itself.** Forma 1.6.0 ships no chart, bar or meter component:
  `docs/COMPONENT-INVENTORY.md` lists "Visualization primitives and chart accessibility
  contract" and "Meter" as not implemented, and `./forma-find chart|bar|series|meter`
  finds nothing usable. I did not fake bars with `progress` (that means task progress).
  Only the table equivalent is present, so `share` is not bound anywhere.
- **Status and direction as visual treatments.** `forma-status-lozenge` has
  `data-state="ok|attention|unknown|blocked"`, but the contract gives the words
  "good / warning / problem", and with no script there is no way to map one to the
  other. The lozenge is therefore neutral and shows the word. Direction is likewise
  shown as its word only (no arrow or icon). Neither relies on colour.
- **Four in one row, guaranteed.** `forma-dashboard-grid` is fixed at three columns, so I
  used `forma-grid` (auto-fit, 16rem minimum). It gives four across only when the
  container is about 67rem or wider, then 2 by 2, then one column on a phone. `forma-grid`
  documents no column-count input, so I did not set its custom property.

## Unsure about

- **Events on radios.** The brief says `data-event` goes on a button, link or form;
  `docs/LIMEN-API.md` also allows inputs (fires on `change`), and the checker accepts it.
  If the engine really only listens on buttons, the range control needs a Forma toggle
  button group, which does not exist (only `forma-icon-button` styles `aria-pressed`).
- **Added words.** "Direction:" and "Status:" labels, the "Time range" legend, the two
  table captions, column headers "Day", "Path", "p95 (ms)", "Error rate (%)", the
  "Headline numbers" region name, and the loading text "Loading service health" are mine;
  the brief gave no copy for them. The loading text repeats the `announcement` wording, so
  the spinner has no `role="status"` to avoid a double announcement.
- **Unavailable metric.** Value, unit, direction and change are hidden with
  `data-bind-hidden="unavailable"` (the contract has no "available" key for a
  `data-if`); `reason` is mounted in their place. Status stays visible.
- **Long paths.** Table cells use `overflow-wrap: break-word`, which may not shrink the
  column; the page stays narrow because `forma-table-region` scrolls horizontally and is
  keyboard focusable. Not checked at 320px or 200% text in a browser.
- **Empty `updated`.** In the loading and failed states `updated` is empty, leaving an
  empty paragraph.
- The failed alert has no title, since the brief gives only the message.
