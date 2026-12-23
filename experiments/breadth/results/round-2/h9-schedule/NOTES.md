# Room bookings: notes

`./forma-check` exits 0 with no errors or warnings. The page was not opened in a
browser: layout at 320px, at 200% text and by keyboard is reasoned from the
Forma CSS, not observed.

## Forma components used

| Part | Component |
| --- | --- |
| Page frame, skip link | `app-shell` (main region only), `skip-link` |
| Vertical rhythm | `stack` |
| Week navigation | native `nav` with `button` (`forma-actions`) for the three week buttons; `weekLabel` in `strong`, `weekSummary` as a paragraph |
| Agenda beside the form | `split-pane` (agenda primary, form secondary; one column on a phone) |
| Loading | `spinner` |
| Agenda entry | `feed-item`: time range in `__source`, title as `h3`, status in `__meta`, room and organiser in `__summary` |
| Status | `status-lozenge`, neutral, text from `enStatus` |
| Conflict | `inline-message` with `data-forma-status="warning"` |
| Form | `form`, `text-field` (Title), `select` (Room), `date-range` (Dates), `range-entry` (Time each day), `button` |
| Range error | `validation-message` inside the dates fieldset |
| Availability result | `inline-message`, `success` (tick mark) or `danger` (cross mark) |
| Live region | plain `p role="status" aria-live="polite"`, visible, under the week navigation |

Headings: `h1` Room bookings, `h2` per day and `h2` Book a room, `h3` per entry.

## Text I added (not in the brief)

- "Skip to main content": skip link.
- "Week": accessible name of the week navigation.
- "Agenda": accessible name of the agenda region.
- "Loading bookings": the brief asks to say bookings are loading but gives no wording.
- "to" between start and end time in an entry (visible), and the decorative
  "→" / "to" separators in the two range groups (hidden from assistive technology).
- A comma between room and organiser in an entry.
- Page `<title>` "Room bookings".

## Left out, and why

- **No agenda or schedule component.** Forma 1.6.0 has none (`forma-find agenda`,
  `schedule`, `calendar` return nothing). The agenda is a stack of `feed-item`s.
  Times line up because every entry starts with its time range at the same left
  edge, not because there is a time column. `timeline` and `data-table` were
  rejected: a flat `data-each` list allows only one root per entry, and neither
  has a place for a day heading inside an item or row.
- **Day groups are not real groups.** The day heading is rendered inside the
  first entry's wrapper, because the list is flat and a template has one root.
  There is no list semantics around the entries (`stack` is not allowed on
  `ol`/`ul`); each entry is a labelled `article`.
- **Status lozenge has no state colour or glyph.** `enStatus` is display text and
  the contract has no key that maps to the lozenge's `data-state` values, so all
  three statuses look alike and differ in words only. Cancelled entries are not
  dimmed or struck through.
- **No "primary" emphasis on "Book room".** The registry refuses
  `data-forma-variant="primary"` on a native `button` (it is defined only for
  `forma-button`, which is for `a`/`label`), so all buttons look alike.
- **No separate "open" control.** The brief gives no label for it, so the entry
  title itself is the button that sends `cal:open`. It therefore looks like a
  button, not like heading text.
- **Empty week** is a plain paragraph; `empty-state` needs a symbol and heading
  the brief does not give.

## Unsure about

- **Unavailable result.** The contract has `available` but no opposite key, and
  Limen has no negation. The good-news message is rendered by
  `data-if="available"`; the bad-news message is always rendered while `checked`
  and hidden with `data-bind-hidden="available"`. This relies on the native
  `hidden` attribute winning, which I did not see in a browser.
- **"Dates group exposed as invalid".** `aria-invalid` is not valid on a
  fieldset, so it is bound on both date inputs (`data-bind-aria-invalid`), and
  the fieldset and both inputs point to the error with `aria-describedby`.
  When the range is valid the attribute reads `aria-invalid="false"` and the
  described-by target is absent.
- **Entry ids.** Each entry's `h3` takes its id from `enId` (`data-bind-id`) and
  the `article` is labelled by it. This assumes `enId` values are valid, unique
  ids that do not collide with the page's own (`main`, `book-heading`,
  `book-title`, `book-range-error`).
- **`range-entry` with time inputs.** The pattern shows number inputs; it is used
  here for the Start/End pair. Its legend is styled larger than the `date-range`
  legend, so the two groups may not look like siblings.
- **Field bindings.** Form fields bind values only (`data-bind-value`); the
  contract has no change events, so the engine must read values on `cal:check`
  and `cal:book`. The room `select` gets its value bound while its options come
  from a `data-each`; whether the value applies before the options exist is the
  engine's ordering.
- **Feed-item heading level.** The pattern uses `h2`; entries use `h3` to keep
  heading order under the day headings, so the component's heading margin reset
  does not apply.
- The booking form sits in the split pane's `aside`; it is a main task, not
  complementary content.
