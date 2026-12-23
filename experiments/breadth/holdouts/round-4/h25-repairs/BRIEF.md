# Task: housing repair requests

A repairs coordinator works through housing repair requests: find, sort, open, assign
in bulk. The engine drives it (see Behaviour).

## Design intent

A dense working table that stays readable: the address and the fault are what the eye
picks out, dates line up, and the estimated cost in an opened row lines up on the
right. Priority and state are said in words, with a tone that never rests on colour
alone; an overdue request stands out. Nothing moves when a row is selected or opened,
and an opened row belongs to its row. Bulk actions sit with the selection count and
say why when they cannot be used. A bulk action's result appears above the table, not
over it. No sideways scrolling on a phone; there each request may become a stacked
record, as long as sorting is still reachable. Long addresses wrap.

## What the screen has

- Page heading "Repair requests" and the sentence `summary`.
- A search form (`rep:search`): field "Search by address or reference" (`query`) and
  "Search". A "Status" choice from the list `statuses` (`stLabel`; the current one has
  `stSelected` true; changing it sends `rep:status`). A checkbox "Only overdue"
  (`overdueOnly`; `rep:overdue`).
- Selection: a checkbox "Select all on this page" (`allSelected`; shown as partly
  selected while `someSelected`; `rep:select-all`) and the sentence
  `selectionSummary`. "Assign to", a choice from the list `teams` (`tmLabel`; current
  one has `tmSelected` true; `rep:team`), with "Assign selected" (`rep:assign`),
  unavailable while `assignBlocked`. "Mark as complete" (`rep:complete`), unavailable
  while `completeBlocked`, with `completeReason`. All are unavailable while
  `noneSelected`. While `working`: say "Working".
- While `hasResult`: a notice with `resultMessage`, whose tone is `resultTone` (one of
  ok, attention, blocked, unknown), and "Dismiss" (`rep:dismiss`).
- Exactly one of `loading`, `failed`, `empty`, `ready` is true. Loading: say that
  requests are loading. Failed: `failureMessage` and "Try again" (`rep:retry`). Empty:
  "No requests match." and "Clear search and filters" (`rep:clear`).
- While `ready`: one row per item of `rows`: a checkbox to select it (`rSelected`;
  `rep:select`; named so each is distinguishable), "Reference" `rRef`, "Address"
  `rAddress`, "Fault" `rFault`, "Reported" `rReported`, "Target date" `rTarget` (while
  `rOverdue` it also shows `rOverdueText`), "Priority" `rPriority` (tone
  `rPriorityTone`), "State" `rState` (tone `rTone`), and "Details" (`rep:open`),
  exposed as expanded while `rOpen`, when the row also shows "Tenant" `rTenant`,
  "Assigned to" `rTeam`, "Access" `rAccess`, "Estimated cost" `rCost`, "Note" `rNote`.
- Columns "Address", "Reported" and "Priority" sort (`rep:sort-address`,
  `rep:sort-reported`, `rep:sort-priority`); the current order comes from
  `sortAddress`, `sortReported`, `sortPriority` (each "ascending", "descending" or
  "none") and is exposed.
- Paging: "Previous" (`rep:previous`, unavailable while `atFirstPage`), "Next"
  (`rep:next`, unavailable while `atLastPage`) and the sentence `pageSummary`.
- A polite live region with `announcement`.
