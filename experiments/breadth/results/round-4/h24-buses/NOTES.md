# NOTES

`./forma-check` exits 0 (0 errors, 0 warnings). Run twice: once on the first draft, once after removing duplicate landmark names.

## Forma components used

- Page frame: `forma-app-shell` (`__alerts`, `__main`) with `forma-skip-link`; `forma-stack` for vertical rhythm.
- Heading, network, period, controls: `forma-record-header` (`__main`, `__title`, `__actions`).
- "Period": `forma-select` in a `forma-select-field` label; options from `periods` with `data-bind-selected`.
- "Refresh figures": native button, `data-bind-disabled="refreshing"`; "Refreshing" and the loading sentence: `forma-spinner` (`role="status"`).
- Failed: `forma-alert` (`role="alert"`) with `failureMessage` and "Try again". Stale: `forma-alert` (`role="status"`) above the figures.
- Headline figures: `forma-grid` (list, `--forma-grid-min: 13rem`, its documented input) of `forma-metric-card`; in a grid the card sizes the value so a long figure stays on one line. Verdict: `forma-status-lozenge` with `data-state` bound to the tone (ok / attention / blocked / unknown), which adds a glyph and words, not colour alone. Direction is the word `kDirection`.
- "On time by hour": `forma-table` in a `forma-table-region` with a `forma-meter` bar column (Forma's documented "bar chart whose exact figures are the other cells of the same row"), `data-forma-narrow="stack"` for phones.
- "Routes": `forma-table` (`data-forma-align="end"` on numeric columns, stacked on narrow), `forma-meter` in the "On time" cell (`data-forma-cell="bar"`), `forma-status-lozenge`.
- "Disruptions": `forma-feed-item` per entry with `forma-status-lozenge`.
- Live region: `forma-app-shell__alerts` (`aria-live="polite"`) holding `announcement`.

## Left out

- **The target drawn on the chart at `targetShare`.** Forma 1.6.0 ships no chart or visualization primitive (the inventory lists "Visualization primitives and chart accessibility contract" as not yet built), and `forma-meter` has no documented input for a reference/target marker. The target is therefore only stated in words (`targetLabel`) and through each hour's verdict; `targetShare` is not bound anywhere.
- A separate graphical chart alongside an "equivalent" table: for the same reason, the chart and its exact-figure equivalent are one thing, the meter-bar table. This is the nearest shipped capability, not a true time-series chart.

## Text added only for assistive technology / naming

- "Skip to main content" (skip link)
- "Announcements" (name of the live region landmark)
- "Headline figures" (name of the figures list)
- "On time" (accessible name of each meter)
- Hour table column headers, which the brief does not give: "Hour", "On time", "On time, as a bar", "Journeys", "Status" (also repeated as `data-label` for the stacked phone layout; these are visible, not AT-only)
- `<title>`: "Punctuality"

## Unsure about

- Loading wording: the brief says only "say that figures are loading"; I wrote "Figures are loading".
- `kDirection` is shown as a bare word ("down", "up", "no change") on its own line above `kChange`; no label was given for it.
- When `kUnit`, `kChange`, `updated` or `announcement` is empty, an empty element remains in the page.
- The alerts carry no title (the brief gives none), and tone on `forma-alert` is not set because the component documents no tone attribute.
- The "On time" route cell holds both the figure and the bar; `data-forma-cell="bar"` gives that column 40% of the table width.
- Whether four cards fit one row depends on main-column width (needs about 56rem); not verified in a browser. No browser rendering, 320px or 200% text check was done; only `./forma-check`.
- Echelon brand classes (`echelon-*`) exist in the theme CSS but are not in the Forma catalog, so I did not use them.
