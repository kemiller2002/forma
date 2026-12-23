# Notes

Root: `data-forma-brand="example-orchard"`, `data-forma-theme="dark"`, `data-forma-type="dense"`.

## Forma components used

- Page frame: `forma-app-shell` (`__alerts`, `__main`, `__rail`) with `forma-skip-link`. The rail is the side panel on a wide screen and drops below the main region on narrower ones.
- Live region: `forma-app-shell__alerts` (`aria-live="polite"`) holding `announcement`.
- Heading and intro: plain `h1` / `p` under the dense type role.
- Featured talk: `forma-surface` (raised) containing `forma-split-pane` (text in the primary pane, image in the secondary pane), `forma-frame` for the image, `forma-identifier` (monospaced) for `fWhen`, `forma-actions` with a primary button.
- All talks: `forma-table-region` + `forma-table` (striped, tabular numerals), `data-forma-density="compact"` on the region. Row actions are native buttons; each carries the talk title as `forma-visually-hidden` text so the names differ.
- No talks: `forma-empty-state` with the "Show all talks" button; the table wrapper is hidden with `data-bind-hidden="noTalks"`.
- Theme filter: `forma-select-field` / `forma-select`; `listSummary` is a status paragraph beneath it.
- Subscription: `forma-form`, `forma-field`, `forma-validation-message`, `forma-actions`; `forma-separator` between the two rail groups. The form wrapper is hidden with `data-bind-hidden="subscribed"` and `subscribedMessage` renders in its place.

## Left out

- **Stacked records on a phone.** Forma's `forma-table` has no stacked/record presentation at narrow widths; `forma-table-region` scrolls the table horizontally inside a focusable named region instead. I did not approximate stacking. Missing capability: a responsive table-to-record variant.
- **Monospaced table columns.** The table uses Forma's tabular numerals rather than a monospaced face: `forma-identifier` breaks anywhere, which split times such as "18:30" across lines in narrow columns. Only the featured date/time is monospaced.
- **Small featured image at every width.** Forma has no thumbnail or sized-media component. The image takes the secondary split pane (about a third of the banner) and becomes full width below 48rem.
- The empty-state symbol and description paragraph from the pattern are omitted because the brief gives no copy for them.

## Text added for assistive technology or structure (not in the brief)

- Skip link: "Skip to main content"
- Live region label: "Notifications"
- Side panel label: "Filter and subscription"
- Theme group label: "Theme filter"
- Document title: "Public lecture series"
- Table column headers: "Date", "Time", "Title", "Summary", "Speaker", "Place", "Theme", "Seats", "Action" ("Summary" is not in the brief's column list; it was added so `tkSummary` has its own column and the title can be the row header)
- Each row action's name ends with the talk title (visually hidden).

## Unsure

- `data-bind-aria-invalid="subInvalid"` on the email input is not in the brief's example list of bindings; the checker accepts it.
- The form has `novalidate` so the engine's `subInvalid` / `subError` own validation rather than the browser.
- The featured section is named by `fTitle`; there is no "Next talk" label because the brief gives none.
- The table has no `<caption>`; its region is named by the "All talks" heading.
- At tablet widths the nine columns compress and wrap rather than scroll.
- Checked only with static renders of the five states in headless Chrome (1440, 1024, 390, 320 wide); not tested with the real engine, a screen reader, or at 200% text.
