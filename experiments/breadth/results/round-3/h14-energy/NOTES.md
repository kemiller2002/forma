# NOTES: Energy use

## Forma components used

| Part | Forma |
| --- | --- |
| Page frame, skip link | `forma-app-shell` (`__main` only), `forma-skip-link` |
| Vertical rhythm | `forma-stack` |
| Period + Refresh + `updated` row | `forma-cluster` (group); `forma-select-field` / `forma-select` / `forma-field__label`; native `button` |
| Loading | `forma-spinner` (`role="status"`) |
| Failed | `forma-alert` (`role="alert"`) with "Try again" button |
| Partial notice | `forma-alert` (`role="status"`), above the totals |
| Totals | `forma-grid` (`ul`) of `forma-metric-card` (`__label`, `__value`, `__context`) |
| Daily electricity, Meters | `forma-table-region` + `forma-table`, `data-forma-align="end"` on number columns |
| Live region | `forma-visually-hidden` paragraph, `aria-live="polite"` |

## Left out (Forma 1.6.0 does not ship it)

1. **The daily chart.** Forma has no chart, bar or meter component
   (`docs/COMPONENT-INVENTORY.md` lists "Meter" and "Visualization primitives and
   chart accessibility contract" as not implemented). I did not fake one with
   `progress`, whose semantics are task completion. Only the equivalent is
   delivered: a table with every day's exact kWh, plus `dShare` as a number column
   so the pattern is still comparable. There is no at-a-glance graphic.
2. **"A long number never breaks across lines."** No Forma class or attribute
   gives no-wrap to a value; `forma-metric-card` sets `overflow-wrap: anywhere`, so
   a long total (e.g. "1,204,880") can break inside a narrow card. Not guaranteed.
3. **Exactly four totals in one row at a chosen width.** `forma-dashboard-grid`
   is fixed at three columns. I used `forma-grid` (auto-fit, 16rem minimum), which
   puts four in a row only when the content area is about 67rem or wider; between
   that and narrower widths it shows 3, 2 or 1 per row. `--forma-grid-min` is not a
   documented input, so I did not set it.
4. **Visual treatment of direction / target words.** `kDirection` and `kStatus`
   are plain words. `forma-status-lozenge` needs a `data-state` the contract has no
   key for, so no icon or colour accompanies them (meaning is in words only).

## Text added only for assistive technology or structure

- "Skip to main content" (skip link)
- `aria-label="Readings controls"` (group holding Period and Refresh)
- `aria-label="Totals"` (the list of totals)
- `<title>` "Energy use" (repeats the heading)
- Loading sentence: "Readings are loading." (brief asks to say so, gives no wording)
- Table column headers, derived from the brief's descriptions: "Day", "Use (kWh)",
  "Share of highest day (%)"; "Meter", "Use (kWh)", "Share of total (%)", "State"

## Unsure

- Tables are named by their section heading (`aria-labelledby`) rather than a
  `<caption>`, to avoid repeating the heading text. Checker accepts it.
- Showing `dShare` as a table column: the brief ties it to the chart; I kept it
  rather than drop a data field. Remove the column if it should be chart-only.
- `kDirection` ("down", "up") reads tersely on its own line next to `kChange`; no
  label was given, so none was added.
- Totals cards have no accessible name of their own (item ids cannot be wired to
  `aria-labelledby` through the contract); the label is the first text in each card.
- `data-tone="attention"` on the alerts is copied from `patterns/alert.html`.
- Not rendered in a browser here: 320px, 200% text and state checks were reasoned
  from the CSS, not observed. Long meter names wrap inside the cell and the table
  region scrolls rather than widening the page.
