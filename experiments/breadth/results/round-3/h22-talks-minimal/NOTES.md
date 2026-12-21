# Notes

Direction: minimal. Root uses `data-forma-type="application"` (restrained type scale); no theme or density override.

## Components per part
- Page frame: `forma-site` / `forma-site__main`, `forma-skip-link`, `forma-container` (`data-forma-width="narrow"`) for the single narrow column, `forma-section` for block rhythm, `forma-stack` for vertical spacing.
- Heading and intro: `h1`, `forma-lead`.
- Featured talk: `h2` + plain paragraphs in a `forma-stack`, `forma-frame` (documented input `--forma-frame-ratio: 3 / 2`, matching 1200 by 800), `forma-actions` with a native button.
- Theme: `forma-select-field` / `forma-select` (options from `themes`, `data-bind-selected`), then `listSummary` as a paragraph. It sits under the "All talks" heading because it filters that list.
- All talks: one `article.forma-stack` per talk: `h3` title, speaker and date, a `forma-disclosure` holding summary, time, place, theme and seats, then `forma-actions`.
- Empty case: plain paragraph + button (not `forma-empty-state`, which adds a decorative symbol and a box).
- Subscribe: `forma-form`, `forma-field`, `forma-validation-message`, `forma-actions`.
- Live region: `forma-visually-hidden` paragraph with `role="status"` and `aria-live="polite"`.

## Text added for assistive technology or to name a control
- "Skip to main content" (skip link).
- "Details" (the disclosure's summary; the brief gives no label for it).
- Visually hidden ": <talk title>" appended to each "Reserve a seat", "Join the waiting list" and "Details" so they are distinguishable.
- `<title>`: "Public lecture series".
- Separators: a comma between speaker and role, date/time and place.

## Left out
- A *small* featured image. `forma-frame` has only a ratio input, no size input, and Forma ships no media-width utility that fits here, so the image fills the narrow column.
- "Slightly more prominent" featured talk is expressed only by heading level (h2 against h3) and position; no extra treatment.
- `forma-disclosure` draws rules above and below itself; there is no borderless variant, so each talk carries those two lines.

## Unsure
- Not rendered in a browser here; layout was reasoned from the CSS only.
- The form is hidden while `subscribed` through `data-bind-hidden` on a plain wrapper `div` (the form itself sets `display`, which would defeat `hidden`). There is no negated `data-if` in the contract.
- `aria-invalid` is bound to `subInvalid`; assumes the engine writes "true"/"false" for a boolean on an `aria-*` attribute.
- `aria-describedby` on the email input points at the error, which exists only while `subInvalid`.
- The select's `talks:theme` event carries the option value (`thId`).
