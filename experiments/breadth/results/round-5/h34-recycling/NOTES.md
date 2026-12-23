# NOTES

`./forma-check` exits 0 (0 errors, 0 warnings). It was run once. The page was not opened in a
browser; nothing below was verified visually.

## Forma components used

| Part | Component |
| --- | --- |
| Page frame, skip link, main landmark | `forma-app-shell` (`__main` only), `forma-skip-link` |
| Vertical rhythm | `forma-stack` |
| Period choice | `forma-select-field` / `forma-select` (native select; `data-bind-selected` per option) |
| Refresh button, Try again, Show last month | native `button` (Forma button) |
| Period + refresh row | `forma-cluster` |
| Loading | `forma-spinner` |
| Failed | `forma-alert` with `data-state="blocked"`, `role="alert"` |
| Empty | `forma-empty-state` |
| Stale notice | `forma-alert`, `data-state` bound to `staleTone` |
| Headline figures | `ul.forma-grid` of `forma-metric-card` (label, value, context) |
| Verdicts (KPI, chart point, material) | `forma-status-lozenge`, `data-state` bound to the tone key |
| Rate over time | `forma-table` (stack on narrow) with `forma-meter-group`: a `forma-meter` per point plus a `data-forma-role="target"` meter |
| Materials | `forma-table` (stack on narrow), `data-forma-align="end"`, `data-forma-cell="keep"` / `"bar"`, `forma-meter`, `data-forma-row="total"` |
| Live region | `forma-visually-hidden` paragraph, `role="status"`, `aria-live="polite"` |

## Left out, and why

- **A real time-series chart (line or column chart with a target line).** Forma 1.6.0 ships no
  chart component; `docs/COMPONENT-INVENTORY.md` lists "Visualization primitives and chart
  accessibility contract" as not implemented. In its place the section is a table whose
  "Rate against target" column draws each point as a horizontal meter bar with the target
  marker over it. The same table is the exact-figure equivalent (rate, weight, status per
  point). This is a stand-in, not the chart the brief describes: time runs down the rows
  rather than across, and there is no single target line.
- **Icons in the alerts and the empty-state symbol.** The patterns show decorative glyphs; the
  brief gives none, so they were omitted.
- **A title on the failed and stale alerts.** The brief gives only the message.
- **Colour on chart bars by point tone.** The meter has no tone input; the tone is carried
  by the status lozenge in the same row.

## Text added that the brief does not give

Assistive-technology / naming text:
- "Skip to main content" (skip link)
- `<title>` "Recycling"
- "Figures shown" (label of the group holding Period and the refresh button)
- "Headline figures" (label of the headline section)
- "Recycling rate" and "Target" (accessible names of the two meters in each chart row)
- "Share of all waste" (accessible name of each material's meter; same as the column heading)

Visible text, needed because a table must have column headers (please review):
- Rate table column headers: "Period", "Recycling rate", "Rate against target", "Weight",
  "Status".

## Unsure about

- **Unit placement.** `kUnit` sits inside the metric card's value, at display size, as the
  component's CSS intends (wraps between number and unit, never inside the number). For a
  long unit such as "of 1,284,650 bin collections" this is large text over several lines.
  Forma has no smaller "unit" part for the metric card (only `forma-price__unit`, which is
  for money).
- **Four in a row.** `forma-grid` drops columns below a 16rem track, so four cards share one
  row only when the main region is about 67rem or wider; I left `--forma-grid-min` at its
  default.
- **Direction word.** `kDirection` is shown in bold before `kChange` ("up 1.4 points higher
  ..."), and `mDirection` after `mChange` ("88.0 tonnes more up"; "no change no change" for an
  unchanged row). The brief gives no joining words, so none were added; it reads awkwardly.
- **`targetShare` inside the `points` loop.** The target meter in each row binds the
  top-level key `targetShare` from inside a `data-each` item. The checker accepts it; I could
  not confirm the engine resolves outer keys inside an item.
- **`targetLabel` as the rate table's caption**, and the materials table has no caption (its
  region is named by the "What was collected" heading) to avoid repeating text.
- **Share column** is one header spanning two cells (figure, bar); when stacked on a phone
  both cells carry the label "Share of all waste".
- **A point with no data** (`ptShare` "0") draws an empty bar; "No data" is said by the lozenge.
- **Announcement is visually hidden**, since it repeats what is visible on screen.
- **Period select value.** Options get `value` from `peId`; the brief only says choosing
  sends `rec:period`.
- The "All waste" row leaves Change and Status empty (one empty spanning cell).
