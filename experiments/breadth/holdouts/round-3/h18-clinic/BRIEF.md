# Task: clinic day list and booking

A receptionist sees one day of appointments and finds a slot for a new one within a
range of dates. The engine drives it (see Behaviour).

## Design intent

The day reads as a timetable: start times form a clean column down the page, each
appointment's patient is its strongest text, and "Morning" and "Afternoon" are clear
breaks with visible separation, not just a heading in the flow. The state of each
appointment ("Booked", "Arrived", "Did not attend", "Cancelled") is said in words,
and a cancelled one must not rely on strike-through. Notes such as a clash stand
out. In the booking form, "Earliest date" and "Latest date" are one group. Offered
slots are big, obvious choices.

## What the screen has

- Page heading "Appointments".
- Day navigation: "Previous day" (`clinic:previous`), "Today" (`clinic:today`,
  unavailable while `isToday`), "Next day" (`clinic:next`); the day from `dayLabel`
  and the sentence `daySummary`.
- "Clinician": one choice from the list `clinicians` (`clLabel`; current one has
  `clSelected` true; changing it sends `clinic:clinician`).
- Exactly one of `loading`, `ready` is true. Loading: say that appointments are
  loading.
- While `ready`: one entry per item of `appointments`, in order. The first entry of
  each part of the day has `apNewGroup` true, and the heading `apGroup` comes before
  it. Each entry: `apStart` to `apEnd`, `apPatient`, `apKind`, `apRoom`, `apState`,
  and, while `apHasNote`, `apNote`. Each entry opens (`clinic:open`). While
  `dayEmpty`: "No appointments on this day."
- "Find a slot": a form (`clinic:find`) with "Patient (required)" (`patient`);
  "Appointment type (required)", a choice from the list `kinds` (`kdId`, `kdLabel`,
  current one has `kdSelected` true); a group "Between" with "Earliest date
  (required)" (`earliest`) and "Latest date (required)" (`latest`); while
  `windowInvalid` the group is exposed as invalid and shows `windowError`. "Find
  slots".
- While `searched`: the sentence `slotsSummary`. While `slotsFound`: "Choose a
  slot", one choice from the list `slots` (`slLabel`; selected while `slSelected`;
  while `slTaken` it cannot be chosen and says "Just taken"; `clinic:slot`). While
  `noSlots`: nothing to choose, and the summary must read as bad news in more than
  colour. "Book appointment" (`clinic:book`) is unavailable while `cannotBook`.
- A polite live region with `announcement`.
