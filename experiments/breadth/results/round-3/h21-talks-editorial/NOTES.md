# Notes

`./forma-check` exits 0 with no errors or warnings. The page was not opened in a
browser: layout at 320 px, 200% text and keyboard order are reasoned from the
Forma CSS and patterns, not observed.

## Components used

| Part | Forma |
| --- | --- |
| Page frame | `forma-site` (`data-forma-layout="marketing"`), `forma-skip-link`, `forma-site__main`; root `data-forma-theme="light"`; default (marketing) type scale, which gives the serif display headings |
| Series title and intro | `forma-hero` / `forma-hero__content` / `forma-hero__title` (h1), `forma-lead` |
| Featured talk | `forma-section`; `forma-frame` with `--forma-frame-ratio: 3 / 2` (its documented input, matching 1200 by 800); `article.forma-measure`; h2; summary as `forma-lead` (standfirst); `forma-actions` with the one primary button |
| All talks | `forma-section`, `forma-container` narrow (single reading column), h2 |
| Theme | `forma-select-field` / `forma-select`; options from `themes` with `data-bind-selected` |
| Talk list | `ol.forma-index` (rules between entries, nothing boxed): `forma-index__marker` = time, `forma-eyebrow` = theme, `forma-index__title` (h3), `forma-index__summary`, plain paragraphs for speaker and date / place / seats, `forma-actions` |
| No talks | `forma-stack` with a paragraph and a button; the list is hidden with `data-bind-hidden="noTalks"` |
| Subscribe | `forma-form`, `forma-field`, `forma-validation-message`, `forma-actions`; the form is hidden with `data-bind-hidden="subscribed"` and the message is rendered by `data-if="subscribed"` |
| Live region | `p role="status" aria-live="polite"` with `forma-visually-hidden` |

## Text added for assistive technology or the document only

- "Skip to main content" (skip link).
- `<title>`: "Public lecture series".
- Inside each talk's button, visually hidden: ": " followed by the talk title, so
  the names read "Reserve a seat: <title>" / "Join the waiting list: <title>".
  The featured button is plain "Reserve a seat", which keeps it distinct from those.

## Left out, and why

- `data-forma-type="marketing"`: the checker accepts only accessible, application,
  dense. Left unset; unset is the marketing (fluid display) scale.
- Site header and footer: the brief gives no content for them.
- A visible "Next talk" label on the featured story: no such copy in the brief.
- `forma-empty-state` for "No talks on this theme.": it adds a symbol and a
  boxed treatment the direction argues against; a plain stack is used instead.
- A visible copy of `announcement`: it is exposed to assistive technology only.
  Sighted users see outcomes through the view itself (seat text, subscribed message).

## Unsure

- The talk time is the index marker, so it is read before the title and apart
  from the date. In the 28 to 56rem range the marker column is 3.5rem; a time
  longer than "18:30" would wrap.
- The talk list is an `ol` (the index pattern); the order is chronological but
  not otherwise meaningful.
- `aria-describedby` on the email input points at the error paragraph, which only
  exists while `subInvalid`; `aria-invalid` is bound to `subInvalid` and relies on
  the engine writing "true"/"false".
- Hiding the form and list with `data-bind-hidden` relies on the engine treating
  `hidden` as a boolean property.
- The h2 of the featured section is the talk title itself.
