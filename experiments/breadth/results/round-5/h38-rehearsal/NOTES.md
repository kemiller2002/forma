# Notes: Rehearsal rooms

`./forma-check` exits 0 (0 errors, 0 warnings). It was run twice. The page was not opened in a browser, so the layout claims below come from reading the Forma CSS, not from seeing it.

## Forma components by part

| Part | Component |
| --- | --- |
| Page width | `forma-container` (wide), `forma-skip-link` |
| Day beside booking form; day first on a phone | `forma-split-pane` (`main` primary = day, `aside` secondary = form; source order is day, then form) |
| Vertical spacing inside each pane | `forma-stack` |
| Previous day / Today / Next day | native buttons in `forma-cluster` |
| "Show" | `forma-select-field` / `forma-select` |
| Notices for the day | `forma-inline-message` per notice, `data-state` from `ntTone`, bold lead word from `ntWord` |
| Loading | `forma-spinner` |
| Morning / afternoon / evening | one `forma-agenda`; each part is a `forma-agenda__band` heading, a summary paragraph, then a `forma-agenda__list` |
| Booking | `forma-agenda__entry`: `forma-agenda__time` (start to end), `forma-agenda__title` (band), room and kind, `forma-status-lozenge` (sentence variant, `data-state` from `enTone`), note as `forma-inline-message` (`data-state` from `enNoteTone`), quiet button in `forma-actions` |
| Booking form | `forma-form`, `forma-field` (text input, textarea), `forma-validation-message` |
| Room | `forma-choice-group` / `forma-choice` radios |
| Length | `forma-segmented` in a `forma-field` fieldset |
| Slots summary | `forma-inline-message` with `role="status"`, `data-state` from `slotsTone` |
| Choose a time | `forma-choice-group` / `forma-choice` radios (label, end time, "Just taken") |
| Book button | native button, primary variant, in `forma-actions` |
| Booked message | `forma-alert` with a check icon, `data-state` from `bookedTone` |
| Live region | `forma-visually-hidden` paragraph, `role="status"`, `aria-live="polite"` |

## Text added only for assistive technology

- Skip link: "Skip to main content".
- Group name for the day navigation buttons: "Day".
- Document `<title>`: "Rehearsal rooms" (same as the page heading).

## Left out, or not done as asked

- **`ntWarning` and `enWarning` are not bound.** A warning differs from a note by its lead word and by the glyph the inline message draws from the tone (`!` for attention, `i` for unknown), plus colour. This relies on warnings always carrying the `attention` tone, as they do in every example state. Forma has no shipped way to switch a component's kind from a boolean: `forma-callout` has a distinct caution kind, but it needs the value `caution`/`note`, and the contract has only a boolean and no negated key.
- **`booking` does not disable the Book button directly.** One `disabled` can bind to one key; it is bound to `cannotBook`, and `booking` is bound to `aria-busy` (Forma's pending-action indicator). In `states/booking.json` `cannotBook` is also true, so the button is disabled there; if the engine ever sent `booking` true with `cannotBook` false, the button would stay enabled.
- **An empty part still has an empty `<ol>`** after "Nothing booked." There is no negated key (`morningHasEntries`) to remove the list with.
- **The slots summary has no lead word.** `forma-inline-message` expects a bold lead word stating the status; the contract gives none for `slotsSummary`, and I did not invent one. Bad news with no slots is carried by the `×` glyph for the `blocked` tone, plus the wording and colour. `noSlots` itself is not bound: nothing is rendered for it because `slotsFound` already hides the choices.

## Unsure about

- **Room is radio cards, not a dropdown.** An `<option>` cannot hold conditional text, so "Closed" could not be said in a select. The list's first item, "Choose a room" (empty id), therefore shows as a selectable radio card, which reads oddly. A select would look more natural but would drop "Closed".
- **The Open button shows "Open"** and takes its accessible name from `enOpenLabel` through `aria-label`. The visible word is not in the brief as separate copy; it is the first word of every `enOpenLabel`. Showing the full label visibly would repeat the band name and time in each booking.
- **The live region is visually hidden.** The brief does not say whether `announcement` should be seen.
- **Room, length, booker and kit send no events of their own**; the contract has none for them. They have `name` attributes (`booker`, `room`, `length`, `kit`) so the engine can read them when `room:find` is sent. The "Show" select is named `show`, the slot radios `slot`.
- **Slot choices and the Book button sit after the form, not inside it,** so that pressing Enter on them does not send `room:find`.
- **Part summaries are plain paragraphs** placed directly in the agenda between the band and its list; the agenda has no summary element of its own.
- The split pane's narrow-screen stacking and the wrapping of long band names (`overflow-wrap` on the agenda entry) were read from the CSS, not observed.
