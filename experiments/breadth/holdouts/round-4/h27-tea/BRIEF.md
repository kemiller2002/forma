# Task: loose-leaf tea shop

One screen of a small tea merchant's shop: find a tea, choose a pack size and
quantity, and see the basket. The engine drives it (see Behaviour).

## Design intent

Teas are easy to compare: on every card the picture, name, origin, price and stock
line are in the same place, so a row of cards lines up even when a name runs to two
lines. Prices are easy to pick out. Stock is said in words; its tone never rests on
colour alone. In the pack choice, each size shows its price and its price per 100 g,
so the sizes can be compared. The basket is beside the teas on a wide screen and after
them on a phone, and never covers anything. In the basket the money lines up in a
column on the right, a discount reads as money off, and the total is clearly the
strongest line; a very large total does not break or push the page wider. Progress
towards free delivery is a bar with its sentence. Each view has one visibly main
action.

## What the screen has

- Page heading "Teas".
- Exactly one of `listing`, `choosing` is true. The basket shows in both.
- While `listing`: a search form (`tea:search`) with "Search teas" (`query`) and
  "Search"; "Type", one choice from the list `types` (`tyLabel`; the current one has
  `tySelected` true; changing it sends `tea:type`); the sentence `resultSummary`. One
  card per item of `teas`: image (`tImage`, `tAlt`, 800 by 600), `tName`, `tOrigin`,
  `tType`, `tPrice`, a tag with `tTag` only while `tTagged`, and the stock line
  `tStock` with tone `tStockTone` (one of ok, attention, blocked, unknown). While
  `tCanChoose`: "Choose pack" (`tea:open`), named so each is distinguishable. While
  `tSoldOut`: no action. While `nothingFound`: "No teas match." and "Show all teas"
  (`tea:clear`).
- While `choosing`: heading `cName`, `cOrigin`, the image (`cImage`, `cAlt`), the
  paragraph `cAbout`, and "How to brew" `cBrew`; "Pack size", one choice from the list
  `packs` (`pkLabel` with its price `pkPrice` and `pkRate`; selected while
  `pkSelected`; while `pkSoldOut` it cannot be chosen and says "Sold out";
  `tea:pack`); "Quantity" with "Fewer" (`tea:fewer`, unavailable while `atMinimum`),
  the number `quantity`, "More" (`tea:more`, unavailable while `atMaximum`) and the
  sentence `quantityNote`; the price for this choice `linePrice`; "Add to basket"
  (`tea:add`), unavailable while `cannotAdd`, with `cannotAddReason`; while
  `justAdded`, `addedMessage`; "Back to teas" (`tea:back`).
- "Basket": the sentence `basketSummary`. Unless `basketEmpty`: one line per item of
  `lines`: `bName`, `bDetail`, "Quantity" `bQuantity`, `bEach`, `bPrice`, and "Remove"
  (`tea:remove`) named so each is distinguishable. A form (`tea:code`) with "Discount
  code" (`code`) and "Apply"; the field is invalid while `codeInvalid` and shows
  `codeError`. Then "Subtotal" `subtotal`; while `hasDiscount`, `discountLabel` with
  `discount`; "Delivery" `delivery`; "Total" `total`. The sentence `deliveryNote` with
  a bar filled to `deliveryShare` (a number from 0 to 100); while `deliveryFree` the
  bar is full and reads as achieved. "Go to checkout" (`tea:checkout`), unavailable
  while `basketEmpty`.
- A polite live region with `announcement`.
