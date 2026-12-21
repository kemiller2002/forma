# Notes: Repair requests

`./forma-check` exits 0 (0 errors, 0 warnings). Not viewed in a browser: layout claims below come from reading Forma's CSS, not from rendering.

## Forma components used

| Part | Component |
| --- | --- |
| Page frame, skip link, main | `app-shell` (`forma-app-shell`, `forma-app-shell__main`), `skip-link`, `data-forma-type="application"` on body |
| Vertical rhythm | `stack` |
| Search, Status, Only overdue | `collection-toolbar` holding `search` (form, label, control), `select` (`forma-select-field`), `checkbox` |
| Selection and bulk actions | `cluster` as a named group; `checkbox`, `select`, native buttons (`button`), `spinner` for "Working" |
| Bulk result notice, failure | `alert` |
| Loading | `spinner` |
| Empty | `empty-state` |
| Requests | `data-table` (`forma-table-region`, `forma-table` with `data-forma-narrow="stack"`, sort buttons in headers with `aria-sort`, `aria-selected` rows, `data-forma-row="detail"` + `forma-table__detail`), `data-forma-density="compact"` |
| Priority, State, overdue text | `status-lozenge` (`data-state` bound to the tone: glyph + edge + words) |
| Opened row fields | `key-value-list`; Estimated cost uses `data-forma-align="end"` |
| Paging | `pagination` (nav + summary) with native buttons |
| Announcement, hidden naming text | `visually-hidden` |

`forma-table` was chosen over `data-grid` because `data-grid` hides its header (and so the sort buttons) on phones; `forma-table` stacked mode keeps header cells that hold a button.

## Text added only to name things for assistive technology

- "Skip to main content" (skip link)
- "Search and filters" (toolbar section label)
- "Selection and bulk actions" (group label)
- "Repair requests" (table caption, visually hidden; names the scroll region)
- "Select" (hidden header of the checkbox column) and "Select <reference>" (each row checkbox)
- "Details" (hidden header of the last column) and ", <reference>" appended to each Details button
- "Pagination" (nav label)
- `<title>` "Repair requests"

Wording I chose where the brief gave an instruction rather than copy: "Loading requests".

## Left out, and why

- **Partly selected ("Select all" while `someSelected`)**: not shown. Forma's checkbox has no mixed/indeterminate presentation, and Limen sets `indeterminate` only as an attribute (it is not one of its boolean properties), which does nothing. `someSelected` is unused; `selectionSummary` is the only cue.
- **Visible tone on the bulk result notice**: `data-tone` is bound to `resultTone` as the alert pattern documents, but Forma 1.6.0 does not style `data-tone` on `forma-alert` (listed in its known issues), so the four tones look the same. I did not substitute a glyph or lozenge (there is no word for the tone in the contract). The alert's static "!" icon is omitted there because it would be wrong for "ok".
- **Pagination as links**: `forma-pagination__control` is defined for `a` only, which cannot be made unavailable; Previous/Next are plain native buttons inside the pagination nav.

## Unsure

- **One `tbody` per request.** Limen's `data-each` needs a single root, and a request is a row plus its detail row, so each item is a `tbody` with the detail row under `data-if="rOpen"`. Forma removes the bottom rule of a `tbody`'s last row; row separators therefore depend on the engine leaving the `<template>` element in place after the row. If it does not, closed rows lose their separator. Not verified.
- **"Unavailable while `noneSelected`"**: a control takes one `data-bind-disabled`. The team select binds `noneSelected`; the two buttons bind `assignBlocked` / `completeBlocked`, which are true in every example state where `noneSelected` is true. If the engine can ever send `noneSelected` true with a button unblocked, that button would stay enabled.
- Address and Fault are both row headers (`th scope="row"`) to give them the table's heavier weight; a screen reader announces both for each cell.
- Selected rows use `aria-selected` on `tr` (Forma's documented hook) in a plain table, where ARIA gives it no role meaning; the checked checkbox carries the state.
- The result notice has no `role="status"`, to avoid a double announcement alongside the `announcement` live region.
- `completeReason` is shown as text beside "Mark as complete" and linked with `aria-describedby`; a natively disabled button is not focusable, so keyboard users read the reason as adjacent text.
- The announcement live region is visually hidden.
- Status lozenges do not wrap (`white-space: nowrap`); a very long state or overdue text could be tight at 320px.
- Compact density gives 24px in-row targets on fine pointers (44px on coarse).
- The estimated cost is right-aligned within its value column of the detail; nothing else in the detail is right-aligned.
