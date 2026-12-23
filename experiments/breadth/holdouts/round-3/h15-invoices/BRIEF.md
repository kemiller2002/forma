# Task: supplier invoices

An accounts clerk works through supplier invoices: find, sort, open, approve in bulk.
The engine drives it (see Behaviour).

## Design intent

A dense working table that stays readable: supplier names and amounts are what the
eye picks out, amounts line up on the decimal point side, dates line up. Status is
said in words. Nothing on the page moves when a row is selected or opened. Bulk
actions sit with the selection count and say when they cannot be used. It must stay
usable at 200% text size and on a phone without the page scrolling sideways; on a
phone each invoice may become a stacked record, as long as sorting is still
reachable.

## What the screen has

- Page heading "Supplier invoices" and the sentence `summary`.
- A search form (`inv:search`): field "Search invoices" (`query`) and "Search". A
  "Status" choice from the list `states` (`stLabel`; the current one has
  `stSelected` true; changing it sends `inv:status`).
- Selection: a checkbox "Select all on this page" (`allSelected`; `inv:select-all`),
  the sentence `selectionSummary`, "Approve selected" (`inv:approve`) and "Reject
  selected" (`inv:reject`), both unavailable while `noneSelected`.
- Exactly one of `loading`, `failed`, `empty`, `ready` is true. Loading: say that
  invoices are loading. Failed: `failureMessage` and "Try again" (`inv:retry`).
  Empty: "No invoices match." and "Clear search" (`inv:clear`).
- While `ready`: one row per item of `rows`: a checkbox to select it (`rSelected`;
  `inv:select`; named so each is distinguishable), `rSupplier`, `rNumber`, `rDate`,
  `rDue`, `rAmount`, `rState`, and "Details" (`inv:open`). While `rOpen` the row
  also shows "Purchase order" `rPurchaseOrder`, "Approver" `rApprover` and "Note"
  `rNote`. Columns "Supplier", "Due" and "Amount" can be sorted (`inv:sort-supplier`,
  `inv:sort-due`, `inv:sort-amount`); the current order comes from `sortSupplier`,
  `sortDue`, `sortAmount` (each "ascending", "descending" or "none") and is exposed.
- Paging: "Previous" (`inv:previous`, unavailable while `atFirstPage`), "Next"
  (`inv:next`, unavailable while `atLastPage`) and the sentence `pageSummary`.
- A polite live region with `announcement`.
