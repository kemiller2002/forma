# Notes: supplier invoices

## Forma components used

| Part | Forma |
| --- | --- |
| Page frame, skip link, live region | `forma-app-shell` (`__alerts` is the polite live region bound to `announcement`, `__main`), `forma-skip-link`, `data-forma-type="dense"` |
| Vertical rhythm | `forma-stack` |
| Search and Status | `forma-collection-toolbar` holding `forma-search` (form sends `inv:search`) and `forma-select-field` / `forma-select` (options from `states`, `data-bind-selected`) |
| Selection and bulk actions | `forma-cluster` group with `forma-checkbox`, the `selectionSummary` sentence and two native buttons |
| Loading | `forma-spinner` |
| Failed | `forma-alert` with "Try again" |
| Empty | `forma-empty-state` with "Clear search" |
| Invoice rows | `forma-table` inside `forma-table-region`, `data-forma-density="compact"`, `data-forma-align="end"` on Amount, `forma-checkbox` per row, `forma-visually-hidden` |
| Opened row | `forma-key-value-list` in the row's last cell |
| Paging | `forma-pagination` with `forma-pagination__summary` |

## Decisions

- `forma-table`, not `forma-data-grid`, although Forma's guidance points sortable/selectable tables at data-grid. Data-grid hides its header (and so the sort buttons) below 30rem; this is a recorded known issue, and the brief requires sorting to stay reachable on a phone. `forma-table` keeps the header; on a phone the table scrolls sideways inside its own focusable region and the page does not. So invoices do not become stacked records on a phone.
- Sort order is exposed with `aria-sort` on each sortable column header, bound to `sortSupplier` / `sortDue` / `sortAmount`; Forma draws the arrow from it.
- Selected rows carry `aria-selected` (bound to `rSelected`), which Forma styles with a tint and a start edge reserved as a transparent border, so selecting moves nothing.
- Approve/Reject are natively disabled while `noneSelected` and are described (`aria-describedby`) by the selection sentence, which is how they "say" why ("No invoices selected").
- "Details" exposes `aria-expanded` from `rOpen`.
- Supplier is the row header (Forma sets it semibold); Amount is in `<strong>`; table uses tabular numerals; dates are plain start-aligned text.
- Paging and the selection group are shown in every state, as the brief lists them outside the ready state.

## Text added only for assistive technology (not visible)

- "Skip to main content" (skip link, visible on focus)
- "Notifications" (live region name)
- "Find invoices" (search/filter section name)
- "Selection" (group name)
- "Invoices" (table caption / region name)
- "Select" (checkbox column header) and "Select " before the supplier and invoice number in each row checkbox name
- "Details" (last column header) and ": " + invoice number appended to each "Details" button name
- "Pagination" (nav name)
- `<title>` "Supplier invoices"

## Visible text added (please review)

- Column headers "Invoice", "Date" and "Status". The brief gives no heading for `rNumber`, `rDate`, `rState`, but two unlabelled date columns side by side would be ambiguous. Hide or reword if unwanted.
- The "!" glyph in the failure alert (Forma's alert icon, `aria-hidden`).
- Loading copy is "Invoices are loading" (brief gave the meaning, not the words).

## Left out / not achievable with Forma as shipped

- **"Nothing moves when a row is opened."** Not met. Forma has no engine-driven overlay or reserved-space expansion for a table row; the open row shows its three facts in its last cell, so that row grows and later rows shift down, and column widths may shift. Missing capability: an expandable-row / row-detail pattern for `forma-table` that does not reflow.
- **Stacked records on a phone with reachable sorting.** Missing capability: data-grid's narrow layout drops the sort controls. Used an in-region scrolling table instead.
- **Pagination buttons.** `forma-pagination__control` is defined for links only; Previous/Next need a disabled state and events, so they are plain native buttons inside `nav.forma-pagination` without that class.
- No decimal-point alignment as such: amounts are end-aligned with tabular numerals, which lines up decimals only because every amount has two decimal places.

## Unsure

- Not viewed in a browser (none used in this directory); layout at 320px and 200% text is reasoned from the CSS, not observed.
- `forma-empty-state` uses `h2` (pattern shows `h3`) to keep heading order after the `h1`; the checker accepted it.
- `aria-selected` on rows of a plain (non-grid) table is what Forma's table styles, but some ARIA validators flag it; the row checkbox carries the real state.
- Compact density gives 24px in-row targets on fine pointers (44px on coarse), per Forma's density contract.
- The failure alert uses `role="alert"`; Forma's pattern shows `role="status"`.
