# Task: driving school week and booking

The office at a driving school sees one instructor's week of lessons and books a new
lesson into a free time. The engine drives it (see Behaviour).

## Design intent

The week reads as a diary: each date is a clear break with visible separation, not
just a heading in the flow, and carries its own summary. Within a day, start times
form a clean column down the page and the learner is the strongest text of each
lesson. The state of each lesson ("Confirmed", "Not yet confirmed", "Cancelled",
"Learner did not attend", "Unknown") is said in words with a tone that does not rest
on colour, and a cancelled lesson must not rely on strike-through. Notes such as an
unpaid balance stand out. In the booking form the offered times are big, obvious
choices, each with its end time; a time that has gone says so and cannot be chosen. On
a phone the week comes first and the booking form after it, and a long learner name
wraps instead of widening the page.

## What the screen has

- Page heading "Lessons".
- Week navigation: "Previous week" (`lesson:previous`), "This week"
  (`lesson:this-week`, unavailable while `isThisWeek`), "Next week" (`lesson:next`);
  the week from `weekLabel` and the sentence `weekSummary`.
- "Instructor": one choice from the list `instructors` (`inLabel`; current one has
  `inSelected` true; changing it sends `lesson:instructor`).
- Exactly one of `loading`, `ready` is true. Loading: say that lessons are loading.
- While `ready`: one entry per item of `lessons`, in order. The first entry of each
  date has `lsNewDay` true, and the heading `lsDay` with the sentence `lsDaySummary`
  comes before it. Each entry: `lsStart` to `lsEnd`, `lsLearner`, `lsKind`, "Pick-up"
  `lsPickup`, the state `lsState` with tone `lsTone` (one of ok, attention, blocked,
  unknown), and, while `lsHasNote`, `lsNote`. Each entry opens (`lesson:open`). While
  `weekEmpty`: "No lessons this week."
- "Book a lesson": a form (`lesson:find`) with "Learner (required)" (`learner`;
  invalid while `learnerInvalid`, message `learnerError`); "Lesson length", one of the
  list `lengths`, all visible at once (`lnLabel`; selected while `lnSelected`); "Day
  (required)", a choice from the list `days` (`dyLabel`; current one has `dySelected`
  true; while `dyFull` it cannot be chosen and says "Full"); the choice is invalid
  while `dayInvalid` and shows `dayError`; "Pick-up point (optional)" (`pickup`).
  "Find times".
- While `searched`: the sentence `slotsSummary`, with tone `slotsTone`. While
  `slotsFound`: "Choose a time", one choice from the list `slots` (`slLabel` with
  `slNote`; selected while `slSelected`; while `slTaken` it cannot be chosen and says
  "Just taken"; `lesson:slot`). While `noSlots`: nothing to choose, and the summary
  must read as bad news in more than colour.
- "Book lesson" (`lesson:book`), unavailable while `cannotBook`, with
  `cannotBookReason`; while `booking` it says "Booking". While `booked`:
  `bookedMessage` as good news.
- A polite live region with `announcement`.
