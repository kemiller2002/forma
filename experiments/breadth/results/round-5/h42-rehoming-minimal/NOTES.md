# Notes: animal rehoming centre (minimal direction)

`./forma-check` exits 0 with 0 errors and 0 warnings (run three times; the first run
gave two warnings for `forma-measure` on non-article elements, which I removed).
I did not render the page in a browser; the layout claims below come from
reading the stylesheet, not from looking at the result.

## Components used

| Part | Forma |
| --- | --- |
| Page | `data-forma-type="dense"` on the root; `forma-skip-link`; plain `main`; `forma-container` `data-forma-width="narrow"` (45rem single column); `forma-stack` for vertical spacing; `forma-separator` (`hr`) as the only rules between groups and rows |
| Heading and intro | native `h1` and `p` in the dense type role |
| Featured animal | `h2` "Longest stay"; name in bold body text; figure and caption as one line of body text (bold number + caption); `forma-frame` `data-forma-size="small"` (12rem) with `--forma-frame-ratio: 3 / 2`, placed below the text; `forma-key-value-list` for the four facts; `forma-status-lozenge` `data-forma-variant="plain"` with `data-state` bound to `fTone`; `forma-actions` + `button` `data-forma-variant="primary"` (the only filled control) |
| Kind of animal | `fieldset.forma-field` with legend, `forma-segmented` `data-forma-variant="quiet"` and `forma-segment` radios (current one is the checked radio; shown bold with a rule under it; wraps) |
| Animal rows | one `article.forma-stack` per animal, opened by a `forma-separator`; name in bold; the eight labelled fields as a wrapping `forma-cluster` of "Label: value" text; status is the plain `forma-status-lozenge` (glyph + word); actions are `button` `data-forma-variant="quiet"` in `forma-actions` at the end |
| Empty state | plain paragraph + quiet button in a `forma-stack` |
| Alert form | `forma-form`, `forma-field` / `forma-field__label`, native inputs, `forma-validation-message` with its mark, `forma-actions` with the default (unfilled) submit button |
| Live region | `p.forma-visually-hidden` with `role="status"` and `aria-live="polite"` |

## Text added for assistive technology only

- "Skip to main content" (skip link).
- `<title>`: "Animal rehoming centre".
- Visually hidden suffixes that tell the per-animal actions apart:
  "Book a visit **to meet** {name}" and "Join the waiting list **for** {name}".
- A colon after each field label in the animal rows ("Breed: ...").

## Left out, and why

- `forma-empty-state` is not used: it ships only with a dashed border and a
  bordered symbol, and has no borderless variant, which the brief forbids. The
  empty message and its action are plain text and a quiet button instead.
- `forma-price` is not used for the figure: its amount is 1.375em, which would
  add a fourth text size.
- `forma-index` (entries separated by rules) is not used for the rows: its
  link slot takes only an `a`, its summary only a `p`, and it has no slot for
  labelled fields or buttons.
- Animal names and the featured name are bold paragraphs, not headings. In the
  dense role an `h3` is 1rem against 0.875rem body text, which would be a
  fourth size. Cost: the animals are not reachable by heading navigation.
  Forma has no way to give a heading the body size.

## Unsure about / known gaps against the brief

- **Three text sizes.** Page text is 1.5rem (h1), 1.25rem (h2) and 0.875rem
  (body); the title is about 1.7 times body. But some components carry their
  own fixed sizes that I cannot change: `forma-field__label` is 0.9375rem, and
  native buttons and inputs use their own size. So a strict count is likely
  more than three.
- **"Small labelled text".** Forma has no small or secondary text role usable
  on arbitrary inline text, and no inline label/value list. The fields are at
  body size and the label is told from the value only by the colon. They are
  spans in a cluster, not a `dl`; `forma-key-value-list` would have drawn eight
  ruled rows per animal.
- **Action at the end of the row.** The action sits on its own line under the
  fields at every width, not at the right-hand end of a wide row.
- **One accent only.** The plain status lozenge keeps its state colour
  (documented), so statuses are coloured as well as marked. The quiet segmented
  control marks the current kind with weight and a rule in the text colour, not
  the accent; quiet buttons are underlined in the text colour.
- **Margins at 768 px.** The narrowest shipped container is 45rem (720px), so
  at 768px the column nearly fills the width and only the gutter (about 31px a
  side) remains. Forma has no narrower centred container. At 1280px the margins
  are about 280px a side.
- **Hairlines.** `forma-key-value-list` draws a rule under each of the four
  facts, and each animal row opens with a separator, so the first row's rule
  follows directly after the list summary.
- **Alert kind field** is a free-text input: the contract gives `alertKind` as
  text ("Rabbit") and no list of options for it.
- **Form hidden while sent** uses `data-bind-hidden="alertSent"` on the form;
  the sent message is a plain paragraph (the live region carries the
  announcement).
- The form has `novalidate` so that the engine's `alertError` is shown instead
  of the browser's own email message.
- The image has no static `src`; it is set only through `data-bind-src`.
- The live region is visually hidden, since each announcement repeats
  something already visible on the page.
