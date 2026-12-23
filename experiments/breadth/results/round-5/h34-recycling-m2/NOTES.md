# Notes

## Components
- Page frame: `forma-container` (wide), `forma-stack`.
- Period choice: `forma-select` (`forma-select-field`). Refresh: native button in `forma-actions`, with `aria-busy` while refreshing.
- Loading: `forma-spinner`. Failed and stale notices: `forma-alert`. Empty: `forma-empty-state`.
- Announcement: `forma-visually-hidden`, `aria-live="polite"`.
- Headline figures: `forma-grid` of `forma-metric-card`; verdicts are `forma-status-lozenge`.
- Rate over time: `forma-table` (stacks on narrow screens) with a `forma-meter` bar per point. The same table is the exact-figures equivalent.
- Materials: `forma-table` with a total row, `forma-meter` bars and `forma-status-lozenge`.

## Left out or only partly met
- A target line on every bar. `targetShare` is a top-level key, and bindings inside `data-each` only see item fields, so a per-row `forma-meter` target cannot be bound. I did not hard-code 55. The target is drawn once, as a marker in the first row of the chart, labelled with `targetLabel`. It lines up with the bars only in the wide table layout; when stacked it is a separate record.
- A time-series chart with columns or a line over time. Forma 1.6.0 has no chart component, so the rate is shown as horizontal bars in time order.

## Text I added
- Landmark/list name: "Headline figures" (`aria-label`).
- Rate table column headers (visible): "Period", "Recycling rate", "Rate chart", "Weight", "Status".
- Stacked-record label for the target row (visible on narrow screens): "Target".

## Unsure about
- Not viewed in a browser. Layout at 320px, 200% text, the one-row headline figures, the target marker's alignment and stacked tables are unverified.
- The bars are `aria-hidden` because each repeats an adjacent figure. This also avoids announcing "0%" for the unweighed week.
- The unweighed week (9 Nov) shows an empty bar, which looks like zero; its row says "No data" and "Not weighed", and the rate is blank.
- Four headline figures may wrap three and one at mid widths.
- The direction word is on its own line, so "no change" appears twice where the change text is also "no change".
- The stale notice icon is a fixed "!" whatever `staleTone` is; the failed notice tone is fixed at "blocked".
