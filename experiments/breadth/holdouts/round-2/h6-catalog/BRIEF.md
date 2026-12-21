# Task: notebook shop

One screen of a small shop: find a product, configure it, and see the basket. The
engine drives it (see Behaviour).

## Design intent

Products are easy to compare: image, name, price and rating in the same place on
every card, prices aligned. The basket is always in view on a wide screen and comes
after the products on a phone. In the basket, money lines up in a column and the
total is the strongest line. Unavailable things say so in words. The main action on
each view is visibly the main action.

## What the screen has

- Page heading "Notebooks".
- Exactly one of `browsing`, `configuring` is true. The basket shows in both.
- While `browsing`:
  - A search form (`shop:search`) with a field labelled "Search notebooks" (`query`)
    and a "Search" button; a "Category" choice from the list `categories`
    (`catId`, `catLabel`; current value `category`; changing it sends
    `shop:category`); a "Sort by" choice with "Most popular" (value "popular"),
    "Price, low to high" ("price-asc") and "Newest" ("newest") (current value
    `sortOrder`; `shop:sort`). The sentence from `resultCount`.
  - One card per item of `products`: image (`pImage`, `pAlt`, 800 by 800),
    `pName`, `pPrice`, `pRating`, a badge with `pBadge` only while `pHasBadge`, and
    "Choose options" (`shop:open`). While `pOut` is true the card says "Out of stock"
    and "Choose options" is unavailable.
  - While `noResults`: "No notebooks match your search." and "Clear search"
    (`shop:clear`).
- While `configuring`: heading from `cName`; image (`cImage`, `cAlt`); `cPrice`;
  `cDescription`; "Size", one choice from the list `sizes` (`szLabel`, selected
  while `szSelected`, unavailable while `szUnavailable`; `shop:size`); "Colour", one
  choice from the list `colours` (`coLabel`, `coSelected`; `shop:colour`); "Quantity"
  with "Decrease quantity" (`shop:less`, unavailable while `quantityAtMinimum`), the
  number `quantity`, and "Increase quantity" (`shop:more`); "Add to basket"
  (`shop:add`), unavailable while `cannotAdd`, with the reason from `cannotAddReason`;
  while `added`, the confirmation from `addedMessage`; "Back to results"
  (`shop:back`).
- "Basket": the sentence `basketCount`. While `basketEmpty`: "Your basket is empty."
  Otherwise one line per item of `lines`: `lnName`, `lnOptions`, `lnQuantity`,
  `lnPrice` and "Remove" (`shop:remove`), named so that each Remove is distinguishable;
  then "Subtotal" `subtotal`, "Delivery" `shipping`, "Total" `total`. "Checkout"
  (`shop:checkout`) is unavailable while `basketEmpty`.
- A polite live region with `announcement`.
