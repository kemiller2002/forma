# Notes: loose-leaf tea shop

`./forma-check` exits 0 (0 errors, 1 warning: `forma-price` on a `<span>` inside a pack choice label, where a `<p>` is not valid HTML; the catalog describes the price as "a p or span").

## Forma components used

| Part | Component |
| --- | --- |
| Page frame, teas beside basket | `forma-app-shell` with `__main` and `__rail` (the rail moves under the main region below 64rem and never overlays it). `--forma-app-shell-rail-size: 24rem` is the one documented custom property set inline, so the basket table has room. No header, nav or footer: the brief gives no content for them. |
| Skip link | `forma-skip-link` |
| Vertical rhythm | `forma-stack` |
| Search | `forma-search` (label, control; submit button "Search" in the control's second column) |
| Type | `forma-select-field` / `forma-select`, options from `types` with `data-bind-selected` |
| Tea cards | `forma-card-grid` with `data-forma-columns="3"` and `data-forma-rows="6"` (aligned rows); each `forma-card` has exactly six direct children: image, name, origin, type + tag, price, stock + action |
| Card and detail image | `forma-frame` with `--forma-frame-ratio: 4 / 3` (documented input) |
| Type + tag | `forma-cluster`; tag is a `forma-badge` |
| Card price, pack price, line price for the choice, basket total | `forma-price` (`__amount`, `__unit` for the per-100 g rate, `data-forma-size="large"` for the price of the choice) |
| Stock line | `forma-status-lozenge`, sentence variant, `data-state` bound to `tStockTone` (words + shape glyph + border, not colour alone) |
| Nothing found | `forma-empty-state` |
| Pack size | `forma-choice-group` / `forma-choice` (native radios; sold-out packs are `disabled` and say "Sold out") |
| Quantity | `forma-button-stepper` inside `forma-cluster` |
| Actions | native buttons in `forma-actions`; `data-forma-variant="primary"` on the one main action |
| Added message | `forma-inline-message`, success |
| Basket lines and totals | two `forma-table`s in `forma-table-region`s; money cells use `data-forma-align="end"`; `data-forma-row="total"` on the Total row |
| Discount code | `forma-form`, `forma-field`, `forma-validation-message` |
| Free-delivery progress | `forma-progress` (the sentence is the bar's label) |
| Live region | `forma-visually-hidden` paragraph with `role="status"` |

## Text added only for assistive technology

- "Skip to main content" (skip link)
- `aria-label="Teas"` on the list of cards
- Visually hidden ", {tea name}" after each "Choose pack"; ", {name}, {detail}" after each "Remove"
- Visually hidden table captions "Basket items" and "Basket totals" (they name the two scrollable table regions)
- Visually hidden column headers "Item" and "Price" (the "Quantity" header is visible, from the brief)
- `<title>Teas</title>`

## Left out, and why

- **"Reads as achieved" on the delivery bar.** `forma-progress` has no completed/achieved state. While `deliveryFree`, the bar is full (the engine sends `deliveryShare` 100) and the sentence says "You have free delivery.", but there is no distinct achieved treatment. Missing capability: a complete state for the progress bar.
- **Visible words "Fewer" and "More".** The button stepper's buttons are fixed 2.75rem squares for a glyph; the words are the buttons' accessible names (`aria-label`) and the visible faces are − and +, as in the canonical pattern.
- **Clear button and status line of `forma-search`.** The brief has no clear action in the search form; `resultSummary` is a plain paragraph after the Type choice (brief order), not `forma-search__status`, and has no `role="status"` so it is not announced twice alongside `announcement`.
- **Empty-state symbol and paragraph.** No copy given; only the heading and the button are used.
- **Lead word in the added message.** `forma-inline-message__label` wants a lead word such as "Success:"; the brief gives none, so the message is the engine's sentence alone with the success glyph.

## Unsure

- **Totals when the basket is empty.** In the empty states `subtotal`, `delivery` and `total` are empty strings. I hide both the lines table and the totals table with `data-bind-hidden="basketEmpty"` rather than show labels with no amounts. The brief only says the lines are conditional. The discount form, delivery bar and (disabled) checkout button stay.
- **One main action per view.** I read this as: "Go to checkout" is primary while `listing`, "Add to basket" is primary while `choosing` (checkout is then rendered as a plain button, via two `data-if` templates). With an empty basket while listing, the primary button is disabled.
- **"Remove" is a plain button**, not `data-forma-variant="destructive"`, to keep emphasis on the one main action. Forma's guidance suggests destructive for removals; easy to switch.
- **Stock tone binding.** `data-bind-data-state="tStockTone"` relies on Limen's generic `setAttribute` path; the checker accepts it.
- **`aria-invalid`** is bound with `data-bind-aria-invalid="codeInvalid"`; I assume the engine writes "true"/"false".
- **Announcement is visually hidden.** The visible equivalents are `addedMessage`, `codeError` and "No teas match."
- **`cannotAddReason`** is a plain paragraph under the actions (always present, empty unless blocked) and describes the Add button via `aria-describedby`.
- **`linePrice`** has no visible caption ("the price for this choice" was not given as copy); it sits directly under the quantity.
- **Basket line layout.** Name, detail, each-price and Remove share the first cell; quantity is its own column; the line price is the right-hand column. In a narrow rail or at 200% text the table region scrolls inside itself rather than widening the page.
- Not verified in a browser: I had no rendering tool here, so 320px, 200% text and subgrid alignment rest on Forma's documented behaviour and the checker.
