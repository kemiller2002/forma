# Notes: notebook shop

`./forma-check` exits 0 (0 errors, 0 warnings). I previewed the six states as static renders
at 1280 px and 320 px. Not tested: the engine itself, 200% text size, keyboard use, and the
sticky basket while scrolling (it follows from Forma's CSS; I did not scroll a live page).

## Forma components used

| Part | Components |
| --- | --- |
| Page frame, skip link | `app-shell` (main only), `skip-link` |
| Products beside basket | `split-pane`; the basket `aside` is also a `landmark-region`, which is what keeps it in view on wide screens and static below 48rem |
| Search, Category, Sort by, result count | `collection-toolbar`, `search`, `select` |
| Product cards | `card-grid` (3 columns), `card`, `frame` with `--forma-frame-ratio: 1 / 1`, `badge`, `status-lozenge` for "Out of stock", `actions` |
| No results | `empty-state` |
| Configure view | `stack`, `rail` (image beside options), `frame`, `choice-group` for Size and Colour, `field` + `cluster` for Quantity, `inline-message`, `mobile-action-bar` |
| Basket | `stack`, `data-table` (`table-region`, `table`, `data-forma-align="end"` for the money column), `mobile-action-bar`, `actions` |
| Live region | `visually-hidden` paragraph with `role="status"` |

## Text added for assistive technology only

- "Skip to main content" (skip link)
- "Find notebooks" (name of the search and filter section)
- "Products" (name of the product list)
- "Product actions" and "Basket actions" (names of the two action bars)
- Hidden suffix on each "Choose options": ": " plus the product name
- Hidden suffix on each "Remove": the line's name and options, so each is distinguishable

## Visible text I added: please confirm

- "Out of stock" under an unavailable size. The brief gives no copy for an unavailable size,
  but asks that unavailable things say so in words; a disabled radio alone does not. I reused
  the brief's own product wording. Remove the `data-if="szUnavailable"` template if unwanted.

## Left out or not possible with Forma as shipped

- **Primary variant on a native button.** Forma's CSS styles `button[data-forma-variant="primary"]`,
  but the pinned registry rejects that attribute on a `<button>` (it allows it only on
  `a.forma-button`). The main actions are therefore the primary button of a
  `mobile-action-bar`: "Add to basket" while configuring, "Checkout" while browsing. To keep one
  main action per view, Checkout is written twice (`data-if="browsing"` as the bar's primary,
  `data-if="configuring"` as an ordinary button). The bar also makes those actions stick to
  the bottom of the screen on a phone, which the brief did not ask for.
- **Cards with rows aligned across the grid.** Forma cards have no shared rows or bottom-pinned
  footer, so a name that wraps pushes everything below it. To keep price and rating at the same
  height on every card I placed them above the name (image, price, rating, name). The badge,
  "Out of stock" and "Choose options" follow the name and so do not line up across cards.
- **Quantity stepper with buttons.** `numeric-stepper` is a number input and the contract has
  no quantity-change event, so Quantity is two text buttons around the number in a `cluster`.
- **Basket column headings.** The basket table has no header row, because the brief gives no
  heading copy; each price is tied to its line by a row header.

## Unsure

- The basket table is as wide as its content, not the full pane, because `landmark-region` lays
  its children out as a wrapping row.
- "Otherwise" for the basket has no key of its own, so the lines and totals are hidden with
  `data-bind-hidden="basketEmpty"` on a plain wrapper.
- The result count is not a live region; I assumed `announcement` covers changes.
- The live region is visually hidden; the "added" confirmation is shown separately in the page.
- An unavailable size is a disabled radio, so it cannot be focused or chosen. In the
  `configure-unavailable` state it is both selected and disabled.
- Product image `alt` comes from `pAlt`, which repeats the product name in the example data.
