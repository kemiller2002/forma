# Task: room bookings

A week of room bookings as an agenda, and a form to book a room over a date range.
The engine drives it (see Behaviour).

## Design intent

A busy week must be scannable: days are clear breaks, start and end times line up
down the page, and the title is the strongest text in each entry. Status
("Confirmed", "Tentative", "Cancelled") and conflicts are stated in words, never by
colour or strike-through alone. Today's week is easy to return to. The booking form
keeps "From" and "Until" together as one range, and the times together as another.

## What the screen has

- Page heading "Room bookings".
- Week navigation: "Previous week" (`cal:previous`), "This week" (`cal:today`),
  "Next week" (`cal:next`); the week from `weekLabel`; the sentence `weekSummary`.
- Exactly one of `loading`, `ready` is true. While `loading`: say that bookings are
  loading.
- While `ready`: the agenda, from the list `entries`, in order. Entries are grouped
  by day: the first entry of each day has `enNewDay` true, and a day heading with
  `enDayLabel` comes before it. Each entry: `enStart` and `enEnd` as a time range,
  `enTitle`, `enRoom`, `enOrganiser`, `enStatus`, and, while `enConflict`, the text
  `enConflictText`. Each entry opens its booking (`cal:open`). While `weekEmpty`
  there are no entries: say "No bookings this week."
- "Book a room": a form (`cal:book`) with "Title (required)" (`bookTitle`); "Room
  (required)", a choice from the list `rooms` (`rmId`, `rmLabel`; current value
  `bookRoom`); "Dates", a group with "From (required)" (`bookFrom`) and "Until
  (required)" (`bookUntil`), both dates; "Time each day", a group with "Start
  (required)" (`bookStart`) and "End (required)" (`bookEnd`), both times. While
  `rangeInvalid`, the dates group is exposed as invalid and shows `rangeError`.
  "Check availability" (`cal:check`). While `checked`, the result from
  `availabilityMessage`; `available` says whether it is good news, and the two cases
  must differ in more than colour. "Book room" submits the form and is unavailable
  while `cannotBook`.
- A polite live region with `announcement`.
