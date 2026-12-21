# Notes: plant nursery shop

## Forma components used

| Part | Forma |
| --- | --- |
| Page frame: plants beside basket, basket after plants on a phone | `forma-sidebar` (`main.forma-sidebar__content` first in source, `aside.forma-sidebar__side` second; it wraps below, never overlays) |
| Skip link | `forma-skip-link` |
| Vertical rhythm | `forma-stack` |
| Search form | `forma-search` (label, control, submit button) |
| Light filter | `forma-select-field` / `forma-select`, options bound with `data-bind-selected` |
| Plant cards | `forma-card-grid` (3 columns max) of `forma-card` with `forma-card__title` |
| Plant images | `forma-frame` with its `--forma-frame-ratio` input set to `4 / 3` (800 by 600) |
| Tag | `forma-badge` |
| Card and view actions | `forma-actions`, native buttons, `data-forma-variant="primary"` |
| Nothing found | `forma-empty-state` |
| Pot size | `forma-choice-group` / `forma-choice` radios; sold-out sizes are `disabled` and say "Sold out" |
| Quantity | `fieldset.forma-field` with `legend.forma-field__label`, a `forma-cluster` of Fewer / `output` / More |
| Added message | `forma-inline-message` (`data-forma-status="success"`) |
| Basket lines and totals | `forma-table` in a `forma-table-region`; money cells `data-forma-align="end"` (the table sets tabular figures) |
| Total | `strong` plus `forma-critical-value` |
| Remove | native button, `data-forma-variant="destructive"` |
| Names for assistive technology, live region | `forma-visually-hidden` |

Botanical names are `<i lang="la">`, the HTML idiom for a taxonomic name. Prices and "Sold out" on cards are `<strong>`.

Main action: "Go to checkout" is primary while `listing`; "Add to basket" is primary while `choosing` (checkout is then rendered as an ordinary button, through two `data-if` templates of which exactly one renders).

"Unless `basketEmpty`" has no positive key in the contract, so the basket table and the delivery note use `data-bind-hidden="basketEmpty"`.

## Text added only for assistive technology

- "Skip to main content" (skip link).
- `aria-label="Plants"` on the list of cards.
- Visually hidden column headers in the basket table: "Plant", "Price", "Remove" ("Quantity" is the brief's own and is visible).
- No new words in button names: each "Choose size" gets the plant's name (`pName`) and each "Remove" gets `bName`, `bDetail`, visually hidden, so they are distinguishable.
- The basket region and the basket table region are named by the visible "Basket" heading.

## Left out / not possible with Forma as shipped

- **Price and light needs at the same height on every card when a name runs to two lines.** `forma-card` has no shared rows (no subgrid or slots) across the cards of a `forma-card-grid`. Picture and name always start at the same place; after a two-line name (or a two-line botanical name) the price, light, tag and action of that card sit lower than its neighbours'. Cards are equal height. Missing capability: aligned content rows across cards. I did not reorder the content to fake it.
- **No price role.** Forma has no component for a price; cards use `<strong>`. The total uses `forma-critical-value` (heavier, monospaced figures) inside `strong`; Forma's table has no footer/total-row treatment, so that is the only emphasis the total gets.
- `forma-numeric-stepper` is a native number input and cannot send `plants:fewer` / `plants:more`, so Quantity is two buttons and an `output` in a field group instead.
- The decorative symbol of `forma-empty-state` and its `h3` are omitted: the brief gives a sentence, not a heading, and no symbol.
- `forma-inline-message` normally starts with a status word; the brief gives none, so only its check-mark icon states success.

## Unsure

- The `announcement` live region is visually hidden (`role="status"`, `aria-live="polite"`); the same message is visible as `addedMessage`.
- `cannotAddReason` is rendered only while `cannotAdd`, as a plain paragraph that the "Add to basket" button references with `aria-describedby`.
- Listing cards use `h2` titles (no intermediate heading exists between "Plants" and the cards); "Basket" is also `h2`.
- The basket table has four columns; in the narrow basket column or at 200% text it scrolls sideways inside its own focusable region rather than widening the page. Not visually tested in a browser: no browser was used.
- Whether `--forma-frame-ratio` counts as a documented input: it is the frame's declared ratio property and the checker accepts it.
