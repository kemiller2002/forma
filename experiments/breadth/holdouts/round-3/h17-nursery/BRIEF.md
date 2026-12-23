# Task: plant nursery shop

One screen of a small plant shop: find a plant, choose a size and quantity, and see
the basket. The engine drives it (see Behaviour).

## Design intent

Plants are easy to compare: on every card the picture, name, price and light needs
are in the same place, so a row of cards lines up even when a name runs to two
lines. Prices are easy to pick out. The basket is beside the plants on a wide screen
and after them on a phone, and never covers anything. In the basket the money lines
up in a column and the total is clearly the strongest line. Anything sold out says
so in words. Each view has one visibly main action.

## What the screen has

- Page heading "Plants".
- Exactly one of `listing`, `choosing` is true. The basket shows in both.
- While `listing`: a search form (`plants:search`) with "Search plants" (`query`) and
  "Search"; "Light", one choice from the list `lights` (`liLabel`; the current one
  has `liSelected` true; changing it sends `plants:light`); the sentence
  `resultSummary`. One card per item of `plants`: image (`pImage`, `pAlt`, 800 by
  600), `pName`, `pLatin` (a botanical name: mark it as such), `pPrice`, `pLight`,
  a tag with `pTag` only while `pTagged`. While `pInStock`: "Choose size"
  (`plants:open`). While `pSoldOut`: the words "Sold out" in its place. While
  `nothingFound`: "No plants match." and "Show all plants" (`plants:clear`).
- While `choosing`: heading `cName`, `cLatin`, the image (`cImage`, `cAlt`), the
  paragraphs `cAbout` and `cCare`; "Pot size", one choice from the list `sizes`
  (`zLabel` with its price `zPrice`; selected while `zSelected`; while `zSoldOut` it
  cannot be chosen and says "Sold out"; `plants:size`); "Quantity" with "Fewer"
  (`plants:fewer`, unavailable while `atMinimum`), the number `quantity`, and "More"
  (`plants:more`); the price for this choice `linePrice`; "Add to basket"
  (`plants:add`), unavailable while `cannotAdd`, with `cannotAddReason`; while
  `justAdded`, `addedMessage`; "Back to plants" (`plants:back`).
- "Basket": the sentence `basketSummary`. Unless `basketEmpty`: one line per item of
  `lines`: `bName`, `bDetail`, "Quantity" `bQuantity`, `bPrice`, and "Remove"
  (`plants:remove`) named so each is distinguishable; then "Subtotal" `subtotal`,
  "Delivery" `delivery`, "Total" `total`, and the sentence `deliveryNote`. "Go to
  checkout" (`plants:checkout`), unavailable while `basketEmpty`.
- A polite live region with `announcement`.
