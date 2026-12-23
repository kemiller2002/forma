# Notes

`./forma-check` exits 0 (0 errors, 0 warnings). Root: `data-forma-type="dense"`; no theme attribute set.

## Components used

- Page frame: `forma-app-shell` + `forma-app-shell__main`, `forma-skip-link`; sections separated by `forma-stack` with `data-density="compact"`.
- Heading and intro: plain `h1` / `p` (dense type role).
- Featured animal ("Longest stay"): `forma-surface` (with its documented `--forma-surface-space` input set to 0.75rem) holding a `forma-responsive-grid` (compact) of three cells: `forma-cluster` with a `forma-frame` thumbnail (`data-forma-size="thumbnail"`, `--forma-frame-ratio: 3 / 2`), the label and name headings, a `forma-status-lozenge` and the figure sentence; `forma-stack` with the summary and a primary button in `forma-actions`; `forma-key-value-list` for the four facts.
- Kind of animal + list summary: `forma-collection-toolbar` (`__controls`, `__view` label with a native `select`, `__count`). Options use `data-bind-selected`.
- Animal list: `forma-table-region` + `forma-table` with `data-forma-narrow="stack-early"` (table at 1280 px, stacked labelled records below 64rem), `data-forma-density="compact"` on the region, `forma-status-lozenge` with `data-bind-data-state` from `anTone`/`fTone`, `data-forma-cell="keep"` on status and action cells.
- No animals: `forma-empty-state`; the table region is hidden with `data-bind-hidden="noAnimals"`.
- Alert form: `forma-surface`, `forma-form`, `forma-form-row` (grid), `forma-field`, `forma-validation-message`, `forma-actions`. The form is hidden with `data-bind-hidden="alertSent"`; the sent message is a `data-if` paragraph.
- Live region: `p role="status"` at the end of main.

## Text added only for assistive technology / naming

- Skip link: "Skip to main content"
- Document title: "Animal rehoming centre"
- `aria-label="Longest stay details"` (inner grid section), `aria-label="List controls"` (toolbar), `aria-label="No animals"` (empty state)
- Table column headers "Name" and "Action" (the brief names the other columns' labels)
- Row action names: visually hidden ": " + the animal's name after "Book a visit" / "Join the waiting list"

## Left out

- `forma-empty-state__symbol` and the pattern's heading: the brief gives only one sentence and a button.
- Table caption: the `h2` labels the table through `aria-labelledby` instead, to avoid repeating the text.

## Unsure

- Checked by rendering the states in headless Chrome with a throwaway binding shim (deleted), not with the real engine. At 1280x800 the first screen shows title, toolbar, summary, featured banner (about 180 px) and five full rows.
- At 768 px the records are one per row with label/value in two columns (not two records per row). The featured panel there is about 340 px tall because the facts wrap under the thumbnail; Forma has no more compact horizontal facts group that I could find (`forma-facts` was taller).
- The "112 days waiting for a home" figure is a bold number in a body-size sentence; Forma's `forma-metric-card` value was too large for the intent.
- A row with neither action still renders an empty action cell (blank space in the stacked record) so that columns stay aligned in the table.
- `novalidate` on the form so the engine's `alertInvalid`/`alertError` is the one validation message; assumed the engine validates.
- The live region is visible text at the bottom of the page; no Forma way was used to hide it, since hiding it visually was not asked.
- Status lozenge in the stacked record is wrapped in a plain `span` so it keeps its compact size instead of stretching.
- `alertKind` is a text input: the contract gives it as text with no option list of its own.
