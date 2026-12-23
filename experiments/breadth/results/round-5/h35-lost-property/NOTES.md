# Lost property: notes

`./forma-check` exits 0 with 0 errors and 0 warnings (run twice). The page was not rendered in a
browser, so the layout claims below come from reading Forma's stylesheet, not from looking.

## Forma components by part

| Part | Forma |
| --- | --- |
| Skip link, page frame | `forma-skip-link`, `forma-container` (`data-forma-width="max"`), `forma-stack` |
| Search, Category, due-only checkbox | `forma-collection-toolbar` holding `forma-search`, `forma-select-field`/`forma-select`, `forma-checkbox` |
| Selection and bulk actions | `forma-stack` (compact) with `forma-cluster`; `forma-checkbox` (`data-forma-mixed` bound to `someSelected`); `forma-select`; native buttons, "Mark for disposal" with `data-forma-variant="destructive"`; `disposeReason` is a `forma-inline-message` that the button points to with `aria-describedby`; `workingMessage` is a `forma-spinner` |
| Bulk result | `forma-alert` above the table, `data-state` bound to `resultTone`, "Dismiss" button |
| Loading / failed / empty | `forma-spinner`; `forma-alert` (`data-state="blocked"`) with "Try again"; `forma-empty-state` |
| Item table | `forma-table-region` + `forma-table` with `data-forma-narrow="stack-early"` (stacked records below 64rem of region width; the three sort buttons stay as a row above the records), `data-forma-density="compact"`, sort buttons in the headers with `aria-sort` bound, `data-forma-cell="keep"` on reference and dates, `forma-identifier` for the reference, `forma-status-lozenge` (`data-state` bound to `rTone`) for the state, `forma-inline-message` (warning) for `rDueText`, `aria-selected` on the row for the selected edge and tint |
| Opened row | `data-forma-row="detail"` row with `forma-table__detail` and a `forma-key-value-list`; estimated value has `data-forma-align="end"` |
| Paging | `nav.forma-pagination` with two native buttons and `forma-pagination__summary` |
| Announcement | `forma-visually-hidden` paragraph, `role="status"`, `aria-live="polite"` |

## Text added only for assistive technology

- "Skip to main content" (skip link)
- "Search and filters" (toolbar section name)
- "Selection" (section name)
- "Actions for selected items" (group name)
- "Items" (table region name and visually hidden caption)
- "Select", "Details" (visually hidden headers of the checkbox and button columns)
- "No items" (empty-state section name)
- "Pages" (pagination nav name)
- `<title>`: "Lost property"

Decorative, `aria-hidden` glyphs in the two alert icon boxes: "i" (bulk result) and "×" (load failure).

## Left out or approximated, and why

- **Separator between records.** Limen needs one root per item, so each item is its own `<tbody>`
  (row, plus the detail row while open). Forma's table removes the bottom rule of the last row of
  every `tbody`, so there is no rule between items, in the table or in the stacked records. Missing
  capability: a table whose records are row groups (one `tbody` per record) keeps its separators.
  This is the main weakness of the page for a dense 300-row list.
- **Pagination with buttons.** `forma-pagination__control` is styled for links only. Previous and
  Next have to be buttons (they send events and are disabled at the ends), so they carry no
  pagination class and get the default button look.
- **Alert icon by tone.** The result notice's tone is bound (`data-state`), which changes the start
  rule's style and colour, but the icon glyph cannot follow a bound tone; it is a fixed "i".
- **"Select all" as partly selected for assistive technology.** `data-forma-mixed` draws the mixed
  box, but nothing in the bindings can set `indeterminate` or `aria-checked="mixed"` from a boolean.
  The sentence `selectionSummary` beside it says the count.
- **Reason for a blocked "Move selected".** The contract has no reason text for it; only
  `disposeReason` exists, so only disposal says why.
- **"All unavailable while `noneSelected`".** One attribute takes one key. The store choice is bound
  to `noneSelected`; the two buttons are bound to `moveBlocked` and `disposeBlocked`, which are true
  in every state where `noneSelected` is true. If the engine can send `noneSelected` true with either
  blocked flag false, the buttons would stay enabled.

## Unsure about

- `aria-selected` on rows of a plain table: Forma's table styles it for the selected state, but
  assistive technology may ignore it outside a grid; the row's checkbox carries the state anyway.
- `data-forma-align="end"` on the `dd` for the estimated value: Forma's rule matches any element
  inside `forma-table`, and the checker accepts it, but the pattern shows it only on cells. In the
  key-value list the values then sit at the right edge of the value column, not in a figure column.
- "Where it was found" is emphasised with `<strong>`; the item is the row header. Forma has no
  quieter text role for the other cells that I could find for table cells.
- The detail row's `id` and the button's `aria-controls` are both bound to `rId`.
- An item past its keep-until date stands out through the warning inline message in its "Keep
  until" cell (a "!" mark and the words of `rDueText`), not through a whole-row treatment.
- Paging and the selection bar are shown in every state (the brief does not tie them to `ready`).
- The result and loading/working messages have no `role="status"`, to avoid announcing twice next to
  the `announcement` live region.
