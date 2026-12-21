# NOTES: Members administration screen

`./forma-check` exits 0 (0 errors, 1 warning, explained below). Forma 1.6.0, Echelon theme.
No `<style>`, no script, no inline style, no invented classes.

## Forma components used

| Part | Forma component |
| --- | --- |
| Page frame, `main` landmark | `app-shell` (`forma-app-shell`, `forma-app-shell__main` only; no header/nav/rail/footer because the brief gives no content for them) |
| Type scale | `data-forma-type="dense"` on `<body>` (dense administrative role) |
| Vertical rhythm | `stack` |
| Heading + count sentence | plain `h1` and `p` (`summary`) in a `header` |
| Search + status filter | `collection-toolbar` with `search` (`forma-search`, `forma-search__label`) and a labelled native `select` in `forma-collection-toolbar__controls`, as in the toolbar pattern |
| Bulk actions | `cluster` (group "Bulk actions") holding a `checkbox` (select all), the `selectionSummary` sentence and `forma-actions` with two buttons; "Remove selected" uses `data-forma-variant="destructive"` |
| Collection | `data-grid` (sort buttons in `th`, `aria-sort` bound to `sortName`/`sortRole`/`sortStatus`/`sortActive`, `data-label` on every cell for the phone layout) |
| Row selection | `checkbox`, label text is the member's name (visually hidden with `visually-hidden`) |
| Status | `status-lozenge` carrying the status word (text plus the lozenge marker, never colour alone) |
| Member detail | a second row in the member's `tbody`, containing `stack`, `key-value-list` (Teams, Note) and `forma-actions` |
| Paging | `pagination` (`nav.forma-pagination`, `forma-pagination__summary`) with native buttons |
| Loading | `spinner` |
| Failed | `alert` (`role="alert"`, message from `failureMessage`, "Try again") |
| Empty | `empty-state` ("No members match", "Clear search") |
| Live region | `visually-hidden` `p` with `role="status" aria-live="polite"` bound to `announcement` |

## Structure decisions

- Each member is one `<tbody>` (the single root of the `data-each` template) so the member row and
  its optional detail row (`<template data-if="expanded">`) stay together.
- Toolbar, bulk actions and paging sit outside the four state templates, so only the collection
  area changes between loading / failed / empty / ready and nothing above it moves.
- "Select all" is in the bulk-action row, not in the grid header, because `data-grid` hides its
  `thead` below 30rem; there it would vanish on phones.
- The "Details" button exposes `aria-expanded` from `expanded` and has the member's name as
  visually hidden text so each one has a distinct accessible name.
- Search sends `members:search` on form submit and on each `input` event (`data-on="input"`,
  from `docs/LIMEN-API.md`).
- `joined` already reads "Joined 4 February 2025", so it is a sentence, not a key/value pair.

## Left out, and the missing Forma capability

1. **Sorting on phones (below 480px).** `data-grid` hides `thead` in its narrow card layout, which
   removes the sort buttons and the visible sort state (listed in Forma's own known issues).
   Forma has no narrow-width sort affordance for a data grid that maps to per-column toggle
   events, so sorting is unavailable below 30rem. Not approximated.
2. **Compact row density.** `data-forma-density="compact"` was the intended way to get compact
   rows, but with `data-grid` it sets a fixed `block-size` on every cell, and in the grid's phone
   card layout wrapped values (long names, emails, the detail panel) then overflow and overlap
   neighbouring cells (seen in a 320px render). Left off; rows use the grid's default padding.
   Missing: a density setting that is a minimum, not a fixed, row height in the narrow layout.
3. **Aligned numbers and dates.** `data-grid` has no column alignment or tabular-numeral hook
   (`data-forma-align` exists only for `forma-table`; tabular numerals only on `dense-ledger`).
   "Last active" is start-aligned in default numerals.
4. **Status tone.** The lozenge's `data-state` takes ok/attention/unknown/blocked; the contract
   has only the status word, with no key that maps to those values, so all lozenges are neutral.
5. **Pagination control styling.** `forma-pagination__control` is defined for links only; Previous
   and Next must be buttons (events, disabled state), so they are plain Forma buttons in the nav.
6. No skip link, app header or navigation: the brief supplies no content for them.

## Unsure about

- The one checker warning: `forma-button` on a `<button>`. The checker rejects
  `data-forma-variant="destructive"` on an element with no Forma class, while the patterns use
  `forma-button` only on `a`/`label`. Forma's CSS targets `:where(button, .forma-button)[data-forma-variant]`,
  so the class changes nothing visually; it is there only to satisfy the gate.
- Between about 480px and 900px the grid keeps its table layout (min width 42rem, scrolling inside
  its own focusable region, not the page). Forma sets `overflow-wrap: anywhere` on cells and
  lozenges, so words break mid-word there ("Act/ive", "Adminis/trator"). Readable but not tidy; it is
  Forma's shipped behaviour and I could not change it without CSS.
- The live region is visually hidden. If the announcement should also be visible, it would go in
  `forma-app-shell__alerts`.
- The alert has no title (`forma-alert__title`): the brief gives only the failure message.
- `data-bind-value` on the status `<select>` assumes `status` holds the option text (All, Active,
  Invited, Suspended), as in the example states.
- Checked by hand-expanding the templates with the example states and rendering in headless Chrome
  at 320, 600 and 1280px. Not run against the real engine; 200% text and keyboard order were
  reasoned from the markup (native controls only, DOM order = visual order), not measured.
