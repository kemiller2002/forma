# Notes: cheese counter

`./forma-check` exits 0 (0 errors, 1 warning: `forma-price` on a `<span>` inside a cut choice; the
catalog text says "a p or span", and a `<p>` is not valid inside a `<label>`).

## Forma components used

- Page: `forma-skip-link`, `forma-container`, `forma-split` (cheeses first, basket `aside` beside
  them when wide and after them when narrow; nothing overlays), `forma-stack`, `forma-cluster`.
- Search: `forma-search` (label, input, submit button). Milk: `forma-select` in a
  `forma-select-field`, options from `milks` with `data-bind-selected`.
- Cheese cards: `forma-card-grid` with `data-forma-columns="3"` and `data-forma-rows="6"` (every card
  has six direct children: picture, name, maker, milk + tag, price, stock + action, so rows line
  up when a name wraps), `forma-card`, `forma-frame` (documented input `--forma-frame-ratio: 4 / 3`),
  `forma-price`, `forma-badge` for the tag, `forma-status-lozenge` (plain) with `data-state` bound to
  `cStockTone` (glyph + words, not colour alone).
- Nothing found: `forma-empty-state`.
- Choosing: `forma-frame` (medium), `forma-choice-group` / `forma-choice` radio cards for the cut
  (label, weight, `forma-price`, note, "Sold out"; disabled while `cuSoldOut`),
  `forma-button-stepper`, `forma-price` large for `linePrice`, `forma-actions` with the primary
  button, `forma-inline-message` (success) for `addedMessage`.
- Basket: `forma-table` in a `forma-table-region`, `data-forma-narrow="stack"`, money cells
  `data-forma-align="end"` and `data-forma-cell="keep"`, `data-forma-row="total"` for Total;
  `forma-status-lozenge` (sentence) with `data-state` bound to `minimumTone` for `minimumNote`;
  `forma-progress` bar with `data-forma-done` bound to `minimumMet`.
- Live region: `forma-visually-hidden` paragraph, `role="status"`, `aria-live="polite"`.

## Text added only for assistive technology or structure

- Skip link "Skip to main content".
- `aria-label="Cheeses"` on the listing section and on the card list.
- Table caption "Basket lines and totals" (visually hidden).
- Table column headers "Cheese", "Each", "Price" and a visually hidden "Remove" header ("Quantity"
  is from the brief). In the stacked layout these show as cell labels, so "Cheese", "Each" and
  "Price" are visible text the brief did not give.
- Stepper buttons show "−" and "+" (as the Forma pattern does; its buttons are 2.75rem wide) and are
  named "Fewer" and "More" with `aria-label`.

## Left out / not done as asked

- "Unless `basketEmpty`": the contract has no negated key, so nothing is switched on
  `basketEmpty`. With an empty basket the `lines` list is empty, so the table shows only its header
  and the three totals rows (all £0.00 in the example state). `basketEmpty` itself is unused.
- No symbol in the empty state (`forma-empty-state__symbol`): the brief gives none.

## Unsure

- Main action: "Go to checkout" is rendered twice in templates, primary while `listing`, default
  while `choosing` (where "Add to basket" is primary), so each view has one primary button.
  In the listing, the per-card "Choose a cut" and "Search" are default buttons.
- `data-bind-data-state` and `data-bind-data-forma-done` bind data attributes; the checker accepts
  them, and Forma's CSS treats `data-forma-done="false"` as not done. If the engine removes or writes
  the attribute differently, the reached cue would need checking.
- Reached cue: the progress has no header label (the sentence sits above it in the lozenge, so the
  bar is named by it). "Reached" beyond colour therefore comes from the lozenge glyph for tone
  `ok` and the sentence itself, not from the progress component's own tick.
- A very large total: cells are `nowrap` and the table region scrolls inside itself; not verified in
  a browser. Nothing was rendered or tested visually (320px, 200% text, keyboard) - only the checker ran.
- Disabled buttons use native `disabled` (as the brief's binding example); their reason sentences
  sit next to them and are linked with `aria-describedby`, but a disabled button is not focusable.
- Sold-out cut: "Sold out" is plain text in the choice card; Forma has no dedicated sold-out choice state.
- `cannotAddReason`, `quantityNote` and `checkoutReason` paragraphs stay in the page when their text is empty.
