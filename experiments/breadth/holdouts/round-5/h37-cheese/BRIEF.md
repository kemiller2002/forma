# Task: cheese counter

One screen of a small cheesemonger's online counter: find a cheese, choose a cut and how many,
and see the basket. The engine drives it (see Behaviour).

## Design intent

Cheeses are easy to compare: on every card the picture, name, maker, price and stock line are in
the same place, so a row of cards lines up even when a name runs to two lines. Prices are easy
to pick out. Stock is said in words; its tone never rests on colour alone. In the cut choice,
each cut shows its weight, its price and what it is good for, so the cuts can be compared, and
the chosen one is obvious. The basket is beside the cheeses on a wide screen and after them on a
phone, and never covers anything. In the basket the money lines up in a column on the right and
the total is clearly the strongest line; a very large total does not break or push the page
wider. Progress towards the smallest order the van will carry is a bar with its sentence, and
reads as reached, in more than colour, once it is. Each view has one visibly main action.

## What the screen has

- Page heading "Cheese counter".
- Exactly one of `listing`, `choosing` is true. The basket shows in both.
- While `listing`: a search form (`cheese:search`) with "Search cheeses" (`query`) and "Search";
  "Milk", one choice from the list `milks` (`mkLabel`; the current one has `mkSelected` true;
  changing it sends `cheese:milk`); the sentence `resultSummary`. One card per item of
  `cheeses`: image (`cImage`, `cAlt`, 800 by 600), `cName`, `cMaker`, `cMilk`, `cPrice`, a tag
  with `cTag` only while `cTagged`, and the stock line `cStock` with tone `cStockTone` (one of
  ok, attention, blocked, unknown). While `cCanChoose`: "Choose a cut" (`cheese:open`), named by
  `cChooseLabel`. While `cSoldOut`: no action. While `nothingFound`: "No cheeses match." and
  "Show all cheeses" (`cheese:clear`).
- While `choosing`: heading `dName`, `dMaker`, the image (`dImage`, `dAlt`), the paragraph
  `dAbout`, and "Keeping it" `dKeep`; "Cut", one choice from the list `cuts` (`cuLabel` with its
  weight `cuWeight`, price `cuPrice` and the note `cuNote`; selected while `cuSelected`; while
  `cuSoldOut` it cannot be chosen and says "Sold out"; `cheese:cut`); "How many" with "Fewer"
  (`cheese:fewer`, unavailable while `atMinimum`), the number `quantity`, "More" (`cheese:more`,
  unavailable while `atMaximum`) and the sentence `quantityNote`; the price for this choice
  `linePrice`; "Add to basket" (`cheese:add`), unavailable while `cannotAdd`, with
  `cannotAddReason`; while `justAdded`, `addedMessage`; "Back to cheeses" (`cheese:back`).
- "Basket": the sentence `basketSummary`. Unless `basketEmpty`: one line per item of `lines`:
  `bName`, `bDetail`, "Quantity" `bQuantity`, `bEach`, `bPrice`, and "Remove" (`cheese:remove`)
  named by `bRemoveLabel`. Then "Subtotal" `subtotal`; "Chilled delivery" `delivery`; "Total"
  `total`. The sentence `minimumNote`, whose tone is `minimumTone`, with a bar filled to
  `minimumShare` (a number from 0 to 100); while `minimumMet` the bar is full and reads as
  reached. "Go to checkout" (`cheese:checkout`), unavailable while `checkoutBlocked`, with
  `checkoutReason`.
- A polite live region with `announcement`.
