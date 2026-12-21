# Task: members administration screen

One screen of an administration console: the members of a workspace. Dense and
functional. The engine drives it (see Behaviour).

## Design intent

An operator scans, filters, selects and acts. Rows are compact. Numbers and dates
line up. The current sort is visible on its column. Actions that need a selection
look unavailable until there is one. Nothing jumps when the state changes. On a
phone the same data must stay readable without scrolling the whole page sideways.

## What the screen has

- Page heading "Members" and a count sentence from `summary`.
- A search field labelled "Search members" (sends `members:search` as the person
  types or submits) and a status filter labelled "Status" with the options All,
  Active, Invited, Suspended (sends `members:filter`). Their current values come
  from `query` and `status`.
- Bulk actions "Suspend selected" (`members:suspend`) and "Remove selected"
  (`members:remove`, destructive), unavailable while `noSelection` is true. A
  sentence from `selectionSummary` says how many are selected.
- The collection, one row per item of `members`: a checkbox to select the member
  (`members:toggle`, checked from `selected`, labelled with the member's name), name,
  email, role, status (shown as a status, not only by colour), last active, and a
  "Details" control (`members:detail`) that shows or hides that member's detail.
  A select-all checkbox (`members:toggle-all`, checked from `allSelected`).
- Column headers for Name, Role, Status and Last active sort the collection
  (`members:sort-name`, `members:sort-role`, `members:sort-status`,
  `members:sort-active`). The current sort direction is in `sortName`, `sortRole`,
  `sortStatus`, `sortActive` ("ascending", "descending" or "none").
- When a member's `expanded` is true: their detail, showing `joined`, `teams` and
  `note`, with the actions "Reset password" (`members:reset`) and "Edit role"
  (`members:edit-role`).
- Paging: the sentence from `pageSummary`, and "Previous" (`members:previous`,
  unavailable while `firstPage`) and "Next" (`members:next`, unavailable while
  `lastPage`).
- States, exactly one at a time: `loading` (say that members are loading);
  `failed` (the message from `failureMessage` and a "Try again" action,
  `members:retry`); `empty` (no members match; offer "Clear search",
  `members:clear`); `ready` (the collection).
- A polite live region with `announcement`.
