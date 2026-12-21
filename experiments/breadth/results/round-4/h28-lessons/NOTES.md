# NOTES

`./forma-check`: exits 0, 0 errors, 0 warnings (run twice; the first run passed with 7 warnings about inert `<forma-*>` wrapper tags, which I then removed).

## Forma components used

| Part | Component |
| --- | --- |
| Page frame, skip link, main landmark | `app-shell` (`forma-app-shell`, `__alerts`, `__main`), `skip-link` |
| Polite live region (`announcement`) | `forma-app-shell__alerts` section with `aria-live="polite"` (visible text) |
| Week beside booking; week first, form after on a phone | `switcher` (`__primary` = week, `__secondary` = booking; source order is kept when it stacks) |
| Vertical rhythm inside both regions | `stack` |
| Week navigation buttons | native buttons in `cluster` (`role="group"`); "This week" is `disabled` while `isThisWeek` |
| Instructor | `select` (`forma-select-field`, `forma-select`) |
| Loading, and "Booking" | `spinner` with `role="status"` |
| Week as a diary | `agenda`: each date is a `forma-agenda__band` heading (ruled, tinted bar) followed by its summary sentence; each lesson is a `forma-agenda__entry` with `forma-agenda__time` (fixed tabular time column) and `forma-agenda__title` (learner, heaviest text) |
| Lesson state | `status-lozenge`, `data-forma-variant="sentence"`, `data-state` bound to `lsTone` (glyph + border + words; nothing is struck through) |
| Lesson note | `inline-message` (glyph marks it out from the other lines) |
| Booking form | `form`, `text-field` (`forma-field`), `segmented-control` for lesson length (all visible), `select` for day, `validation-message` for `learnerError` / `dayError`, `forma-actions` + button |
| Slots summary | `status-lozenge` sentence variant with `data-state` bound to `slotsTone` (blocked shows a × glyph and border, so bad news is not colour alone) |
| Choose a time | `choice-group` / `forma-choice` radio cards: bold time, end-time note below, `disabled` and "Just taken" while `slTaken` |
| Book lesson | native button, `data-forma-variant="primary"`, `disabled` while `cannotBook`, `aria-busy` while `booking`; reason in a paragraph linked by `aria-describedby` |
| Booked message | `inline-message` with `data-forma-status="success"` |

## Text added only for assistive technology / naming

- "Skip to main content" (skip link)
- "Announcements" (label of the live region)
- "Week and booking" (label of the switcher section)
- "Week" (label of the week navigation button group)
- `<title>` "Lessons"

Punctuation only: "Pick-up:" has a colon; "Full" is shown as " (Full)" after the day's name.
The loading sentence is "Loading lessons" (the brief gave no exact wording).

## Left out / not done as asked

- **"While `booking` it says 'Booking'" on the button itself.** Limen has no negated `data-if` and the contract has no label key, so the button's label cannot be swapped. The button keeps "Book lesson", gets `aria-busy`, and a spinner status line "Booking" appears beside it.
- **No lead word on notes and on the booked message.** `inline-message` documents a bold lead word ("Warning:"); the brief gives no such copy, so none was added. Notes therefore all get the neutral info glyph: the contract has no tone for a note, so an unpaid balance is not distinguished from an ordinary note.
- **Space above each new day.** Agenda's own gap rule (`list + band`) does not apply here (see below), so a date is separated by the band's rule and tinted bar only.
- Each lesson opens through a button whose label is the learner's name (no copy was given for a separate "Open" control, and no href key exists for a link).

## Unsure about

- **Agenda with a flat list.** The view cannot nest lists, so each `lessons` item renders a plain wrapper `div` holding (while `lsNewDay`) the band heading and summary, then a one-item `ol.forma-agenda__list`. Assistive technology will hear many one-item lists rather than one list per day. The checker accepts it; I could not see it rendered.
- **"Full" inside a `<select>` option.** The option holds a `span` for `dyLabel` plus a `data-if` template adding " (Full)". This relies on the engine cloning template content into the option and the browser showing the option's text content; if that fails the day is still disabled but would not say "Full". The `days` list also carries its own "Choose a day" placeholder item, which is why a select was used rather than radio cards.
- The button inside `forma-agenda__title` takes button styling, so the learner's name may not look exactly like the pattern's title text; long names should wrap but I could not test rendering at 320px or 200% text.
- A long `slotsSummary` sentence inside a sentence lozenge wraps within a pill shape; untested visually.
- `aria-describedby` on the learner and day controls points at error elements that exist only while invalid.
- Nothing was rendered in a browser: responsive, zoom and keyboard behaviour are inferred from Forma's CSS and docs, not observed.
