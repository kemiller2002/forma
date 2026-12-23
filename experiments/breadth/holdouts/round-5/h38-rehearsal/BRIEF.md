# Task: rehearsal rooms day and booking

The front desk at a music centre sees one day of rehearsal room bookings and books a room into a
free time. The engine drives it (see Behaviour).

## Design intent

The day reads as a diary in three parts, morning, afternoon and evening: each part is a clear
break with visible separation and carries its own summary; a part with nothing booked says so.
Within a part, start times form a clean column down the page and the band is the strongest text
of each booking. The state of each booking is said in words with a tone that does not rest on
colour, and a cancelled booking must not rely on strike-through. A warning looks and reads
differently from an ordinary note, in more than colour, both on a booking and in the notices for
the day. In the booking form the offered times are big, obvious choices, each with its end time;
a time that has gone says so and cannot be chosen. On a phone the day comes first and the
booking form after it, and a long band name wraps instead of widening the page.

## What the screen has

- Page heading "Rehearsal rooms".
- Day navigation: "Previous day" (`room:previous`), "Today" (`room:today`, unavailable while
  `isToday`), "Next day" (`room:next`); the day from `dayLabel` and the sentence `daySummary`.
- "Show": one choice from the list `rooms` (`rmLabel`; current one has `rmSelected` true;
  changing it sends `room:room`).
- "Notices for the day": one per item of `notices`: the word `ntWord` and the text `ntText`,
  with tone `ntTone` (every tone key here is one of ok, attention, blocked, unknown); while
  `ntWarning` it is a warning. While `noNotices`: "No notices today."
- Exactly one of `loading`, `ready` is true. Loading: "Loading bookings".
- While `ready`: three parts, in order, each a heading and a summary sentence with its own
  bookings inside it: `morningLabel`, `morningSummary` and the list `morningEntries` (or, while
  `morningEmpty`, "Nothing booked."); `afternoonLabel`, `afternoonSummary`, `afternoonEntries`,
  `afternoonEmpty`; `eveningLabel`, `eveningSummary`, `eveningEntries`, `eveningEmpty`. Each
  booking, in all three lists alike: `enStart` to `enEnd`, `enBand`, `enRoom`, `enKind`, the
  state `enState` with tone `enTone`, and, while `enHasNote`, the word `enNoteWord` and the text
  `enNote` with tone `enNoteTone`, a warning while `enWarning`. Each booking opens (`room:open`;
  named by `enOpenLabel`).
- "Book a room": a form (`room:find`) with "Band or name (required)" (`booker`; invalid while
  `bookerInvalid`, message `bookerError`); "Room (required)", a choice from the list `bookRooms`
  (`brLabel`; current one has `brSelected` true; while `brClosed` it cannot be chosen and says
  "Closed"); the choice is invalid while `roomInvalid` and shows `roomError`; "Length", one of
  the list `lengths`, all visible at once (`lnLabel`; selected while `lnSelected`); "Equipment
  needed (optional)" (`kit`). "Find times".
- While `searched`: the sentence `slotsSummary`, with tone `slotsTone`. While `slotsFound`:
  "Choose a time", one choice from the list `slots` (`slLabel` with `slNote`; selected while
  `slSelected`; while `slTaken` it cannot be chosen and says "Just taken"; `room:slot`). While
  `noSlots`: nothing to choose, and the summary must read as bad news in more than colour.
- A button labelled from `bookLabel` (`room:book`), unavailable while `cannotBook`, with
  `cannotBookReason`; it is also unavailable while `booking`. While `booked`: `bookedMessage`,
  with tone `bookedTone`, as good news.
- A polite live region with `announcement`.
