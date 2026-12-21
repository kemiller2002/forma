# Task: station lost property

A clerk in a railway station's lost property office works through the items handed in: find,
sort, open, move in bulk. The engine drives it (see Behaviour).

## Design intent

A dense working table that stays readable: the item and where it was found are what the eye
picks out, dates line up, and the estimated value in an opened row lines up on the right. The
state of each item is said in words, with a tone that never rests on colour alone; an item past
its keep-until date stands out. Nothing moves when a row is selected or opened, and an opened
row belongs to its row. Bulk actions sit with the selection count and say why when they cannot
be used. A bulk action's result appears above the table, not over it. No sideways scrolling on a
phone; there each item may become a stacked record, as long as sorting is still reachable. Long
item names wrap. A list of 300 items stays usable.

## What the screen has

- Page heading "Lost property" and the sentence `summary`.
- A search form (`lost:search`): field "Search by item or reference" (`query`) and "Search". A
  "Category" choice from the list `categories` (`caLabel`; the current one has `caSelected`
  true; changing it sends `lost:category`). A checkbox "Only items past their keep-until date"
  (`dueOnly`; `lost:due`).
- Selection: a checkbox "Select all on this page" (`allSelected`; shown as partly selected while
  `someSelected`; `lost:select-all`) and the sentence `selectionSummary`. "Move to", a choice
  from the list `stores` (`soLabel`; current one has `soSelected` true; `lost:store`), with
  "Move selected" (`lost:move`), unavailable while `moveBlocked`. "Mark for disposal"
  (`lost:dispose`), unavailable while `disposeBlocked`, with `disposeReason`. All are
  unavailable while `noneSelected`. While `working`: the sentence `workingMessage`.
- While `hasResult`: a notice with `resultMessage`, whose tone is `resultTone` (one of ok,
  attention, blocked, unknown), and "Dismiss" (`lost:dismiss`).
- Exactly one of `loading`, `failed`, `empty`, `ready` is true. Loading: "Loading items".
  Failed: `failureMessage` and "Try again" (`lost:retry`). Empty: "No items match." and "Clear
  search and filters" (`lost:clear`).
- While `ready`: one row per item of `rows`: a checkbox to select it (`rSelected`;
  `lost:select`; named by `rSelectLabel`), "Reference" `rRef`, "Item" `rItem`, "Category"
  `rCategory`, "Found" `rWhere`, "Found on" `rFoundOn`, "Keep until" `rKeepUntil` (while `rDue`
  it also shows `rDueText`), "State" `rState` (tone `rTone`, one of ok, attention, blocked,
  unknown), and a "Details" button (`lost:open`; named by `rDetailsLabel`), exposed as expanded
  while `rOpen`, when the row also shows "Description" `rDescription`, "Handed in by"
  `rHandedBy`, "Stored in" `rStore`, "Estimated value" `rValue`, "Owner contact" `rContact`.
- Columns "Item", "Found on" and "Keep until" sort (`lost:sort-item`, `lost:sort-found`,
  `lost:sort-keep`); the current order comes from `sortItem`, `sortFound`, `sortKeep` (each
  "ascending", "descending" or "none") and is exposed.
- Paging: "Previous" (`lost:previous`, unavailable while `atFirstPage`), "Next" (`lost:next`,
  unavailable while `atLastPage`) and the sentence `pageSummary`.
- A polite live region with `announcement`.
