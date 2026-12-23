# NOTES: clinic day list and booking

`./forma-check` exits 0 with 0 errors and 0 warnings.

## Forma components used

| Part | Component |
| --- | --- |
| Page frame | `forma-app-shell` (`__main` for the day, `__rail` for "Find a slot"), `forma-skip-link`, `data-forma-type="application"` on `body` |
| Vertical rhythm | `forma-stack` |
| Day navigation | `nav` + `forma-actions` with native buttons; "Today" is `disabled` while `isToday` |
| Clinician, Appointment type | `forma-select-field` / `forma-select` (options from the list, `data-bind-selected`) |
| Loading | `forma-spinner` (`role="status"`) |
| Day timetable | `forma-table` in `forma-table-region`; time column first, patient as the row header |
| Start time | `forma-critical-value` (heavier, tabular) |
| Appointment state | `forma-status-lozenge`, text only |
| Appointment note | `forma-inline-message` `data-forma-status="warning"` |
| Find a slot | `forma-form`, `forma-field` (patient), `forma-date-range` fieldset "Between", `forma-validation-message` |
| Slot summary, no slots | `forma-inline-message` `data-forma-status="danger"` (× mark, not colour alone) |
| Choose a slot | `forma-choice-group` / `forma-choice` radios; taken slots are `disabled` and say "Just taken" |
| Book appointment | native button, `data-forma-variant="primary"`, `disabled` while `cannotBook` |

## Text added only for assistive technology or naming

- "Skip to main content" (skip link)
- "Day" (`aria-label` of the day navigation landmark)
- "Loading appointments" is my wording of the brief's "say that appointments are loading" (visible).
- The word "to" between start and end time is taken from the brief ("`apStart` to `apEnd`").

The appointments region and the day section are named by the `dayLabel` heading;
the rail and the form are named by "Find a slot". No other text was added.

## Left out, or not possible with Forma as shipped

- **Part-of-day bands.** Forma has no grouped-timetable / banded-list pattern.
  "Morning" and "Afternoon" are full-width rows (an `h3`) in the table with a rule
  beneath; there is no stronger band or gap. To get a heading before an item from a
  flat `data-each` list, each appointment is its own `<tbody>` (optional heading row
  + the appointment row). Side effect: Forma removes the rule under the last row of
  a `tbody`, so there are no rules between appointments, only spacing.
- **Column headers.** The table has no `thead`: visible headers would be added copy,
  and `forma-visually-hidden` is not canonical on `thead` (visually hidden text inside
  `th` leaves an empty header band). Cells are self-describing; the patient is the
  row header.
- **State tone.** The lozenge's `data-state` (ok / attention / blocked) cannot be set:
  the contract has only the text `apState`, no key for tone. All states look alike
  and differ in words only. Cancelled uses no strike-through.
- **Lead word on notes and on the no-slots message.** `forma-inline-message`
  documents a lead word ("Warning:"); the brief gives no such copy, so it is
  omitted and the icon mark carries the status.
- **Group exposed as invalid.** `aria-invalid` is not valid on a `fieldset`/group.
  It is bound (`windowInvalid`) on both date inputs instead, and the fieldset and
  both inputs are described by the `windowError` message.
- **Empty day.** There is no "not empty" key, so while `dayEmpty` the (empty) table
  region still renders as a thin empty box under "No appointments on this day."
- **Date-range presets and arrow.** The pattern's preset buttons are omitted (no such
  content); its decorative `aria-hidden` arrow is kept.

## Unsure

- `style="--forma-app-shell-rail-size: 26rem"` on the shell widens the rail so the two
  date inputs are not clipped at desktop width. The checker accepts it and the CSS
  defines it as the shell's input, but I did not find it written up in `docs/`.
- `patient`, `earliest`, `latest` are bound with `data-bind-value`; the brief names no
  change events for them, so none are sent. The type select sends none either
  (only `clinic:find` on submit).
- `slotsSummary` is shown only under `slotsFound` or `noSlots` (both inside
  `searched`); a searched state with neither true would show no summary.
- The `announcement` live region is a visible, normally empty paragraph under the
  page heading.
- I previewed the six states with a throwaway binding simulator at 320 and 1280 px
  (no horizontal page overflow); 200% text and a real Limen engine were not tested.
- The table trick (`<template data-each>` rendering `<tbody>` inside `<table>`) was
  not tested against the real engine.
