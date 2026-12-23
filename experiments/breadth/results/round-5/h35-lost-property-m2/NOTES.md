# Notes

`./forma-check`: 0 errors, 0 warnings. The page was not rendered in a browser, so layout,
320px reflow, 200% text and screen-reader behaviour are unverified.

## Components

- Page: skip-link, container, stack.
- Search, category, due-only: collection-toolbar, search, select-field, select, checkbox.
- Selection and bulk actions: checkbox, select-field, select, cluster, native buttons, spinner.
- Result notice: alert with inline-message (tone symbol and border style).
- Loading: spinner. Failed and empty: empty-state.
- Items: table-region and table (`stack-early` records, row detail), status-lozenge,
  key-value-list (inside table__detail), checkbox.
- Paging: pagination (nav and summary only). Live region: visually-hidden.

## Text added for assistive technology

- Skip link "Skip to items"
- Region names "Search and filters", "Selection and bulk actions", "Pages"
- Table caption "Items handed in"
- Hidden column headers "Select" and "Details"

## Left out or limited

- Partly selected "select all": `data-forma-mixed` only draws it. Limen's bindings set
  `indeterminate` as an attribute, not a property, so assistive technology is not told
  "mixed". The selection sentence, linked by `aria-describedby`, carries it in words.
- Selected rows are shown only by their checkbox. Forma's row highlight needs
  `aria-selected` or `aria-current`, which would be wrong here.
- Pagination: `forma-pagination__control` is for links only, so Previous and Next are
  unclassed buttons.
- Result tone "unknown" has no symbol in inline-message; only the dashed border and the
  message words distinguish it.
- Details buttons have no `aria-controls`, as the detail row exists only while open.

## Unsure

- Each item is its own `tbody`, because `data-each` allows one root and a detail row needs a
  second `tr`. Forma's pattern uses one `tbody`; row separators should be checked visually,
  as its CSS removes the border on the last row of a `tbody`.
- The empty `forma-alert__icon` is there to keep the alert's three-column layout.
- "Only items past..." and the category choice sit in the collection toolbar's controls area.
- Bulk controls stay visible in loading, failed and empty states, as the brief sets no condition.
- With long lists, the bulk actions are not sticky; paging is what keeps 300 items usable.
