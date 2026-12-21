# Notes: tool library catalogue

`./forma-check` exits 0: 0 errors, 1 warning (see "Unsure").
Root: `data-forma-type="dense"`; `data-forma-density="compact"` on the shell.

## Forma components per part

- Page frame: `app-shell` (header, main), `skip-link`. `libraryTitle` (h1) and `intro` share the header row.
- Layout rhythm: `stack` with `data-density="compact"`.
- Tool of the month: `surface` (with its documented `--forma-surface-space`) holding a `grid`
  (`--forma-grid-min`, compact) of three columns: `cluster` of thumbnail `frame`
  (`data-forma-size="thumbnail"`, `--forma-frame-ratio: 3 / 2`) and name, then summary;
  `key-value-list` for Make, Loan, Deposit, Kept at; `cluster` of `status-lozenge` and the
  primary button (`data-forma-variant="primary"`).
- Category and `listSummary`: `collection-toolbar` (controls + count), native `select`
  with `data-bind-selected` per option.
- Tools to borrow: `data-table` (`forma-table-region` / `forma-table`) with
  `data-forma-narrow="stack"` and `data-label` on every cell; `status-lozenge` with the tone
  bound to `data-state` (glyph + word, not colour alone); native buttons.
- No tools: `empty-state`; the table region is hidden with `data-bind-hidden="noTools"`.
- Request form: `form`, `form-row`, `text-field` (`forma-field`), `validation-message`,
  `forma-actions`. The form is hidden with `data-bind-hidden="requested"`; `requestedMessage`
  is a plain paragraph.
- Live region: `visually-hidden` paragraph, `role="status"`, `aria-live="polite"`.

## Text added for assistive technology or structure (not in the brief)

- `<title>`: "Tool library catalogue"
- Skip link: "Skip to main content"
- Toolbar section label: "Tool list controls"
- Table column headers "Name" and "Action" (the brief names these columns but gives no
  wording); visually hidden table caption "Tools to borrow" (repeats the heading).
- Each "Reserve" / "Join the queue" button ends with the tool name in visually hidden text.

## Left out / could not do with Forma as shipped

- Nothing from the content list is left out.
- Status labels in the table can break mid-word ("Availabl/e") at 1280 px: the lozenge
  wraps anywhere and Forma ships no way to set a column width or keep a lozenge on one
  line. Not worked around.
- No way to hide the "Action" label in a stacked phone record when a tool has neither
  action; the label shows with an empty value.
- Request-form submit button sits under the two fields, not beside them (form-row holds
  fields only).

## Unsure

- Checker warning: `forma-grid` on a `div` (the pattern uses `ul`); the banner's parts are
  not a list, so I kept the `div`.
- The announcement is visually hidden (the same change is visible on the page); the
  `empty-state` component keeps its large padding, which is looser than the rest.
- The category label uses `forma-collection-toolbar__view`; `listSummary` keeps the
  pattern's `role="status"`, so it may be announced as well as `announcement`.
- "No tools in this category." is an h3, as the empty-state pattern has it.
- `data-bind-data-state` and `data-bind-aria-invalid` are assumed to follow the generic
  `data-bind-<attribute>` rule; the image has no static `src` (bound only).
- Checked by rendering the example states in headless Chrome at 1280x800, 640 and 320 px
  with a throwaway script (removed); 200% text and keyboard use were not tested in a browser.
