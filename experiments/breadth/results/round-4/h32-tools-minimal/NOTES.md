# Notes: tool library catalogue

Root: `lang="en"`, `data-forma-brand="example-harbor"`, `data-forma-type="dense"` (the smallest shipped scale:
h1 1.5rem, h2 1.25rem, body 0.875rem, so the title is about 1.7 times body). No theme or density attribute set.
`./forma-check` exits 0 with 0 errors and 3 warnings (see "Unsure").

## Components used

- Page frame: `forma-skip-link`, `main` > `forma-container` (`data-forma-width="narrow"`, 45rem, one column with
  wide margins at 1280 px), `forma-section` for the three regions, `forma-stack` for vertical rhythm.
- Heading and intro: plain `h1` and `p` in a `header`.
- Tool of the month: `h2` (`fName`), `p` (`fSummary`), `forma-frame` with `data-forma-size="small"` (12rem, below
  the text, never above the title; `--forma-frame-ratio: 3 / 2` is the frame's documented input, for the 1200 by
  800 image), `forma-key-value-list` for the four facts (hairline rules only), `forma-status-lozenge`
  (`data-forma-variant="sentence"`, `data-state` bound to `fTone`), a native button with
  `data-forma-variant="primary"` in `forma-actions`.
- Category: `forma-select-field` / `forma-select` (native select; options bind `data-bind-selected`), beside
  `listSummary` in a `forma-cluster`.
- Tools: `ul.forma-stack[role=list]`; each item is `forma-separator` (hairline) plus `forma-feed-item`: name in
  `forma-feed-item__primary`, the eight labelled fields as a wrapping `ul.forma-cluster[role=list]` in the
  `forma-feed-item__summary` slot, status as `forma-status-lozenge` (`data-state` bound to `tlTone`, glyph plus
  word), actions in `forma-feed-item__actions` / `forma-actions`. The list is hidden while `noTools`.
- Empty state: plain `p` and a button in a `forma-stack`.
- Request form: `forma-form`, `forma-field` + `forma-field__label`, `forma-validation-message` (rendered while
  `reqInvalid`, with `aria-invalid` bound and `aria-describedby`), `forma-actions`. While `requested` the form is
  hidden (`data-bind-hidden`) and `requestedMessage` is rendered in its place.
- Live region: `p.forma-visually-hidden` with `role="status"` and `aria-live="polite"`.

## Text added that the brief does not give

- "Skip to main content" (skip link).
- `<title>`: bound to `libraryTitle`, static fallback "Tool library".
- Visually hidden suffixes naming each row action: the tool name after "Reserve", and "for" plus the tool name
  after "Join the queue".
- A colon after each field label in the tool rows ("Make:", ...), because the inline list has no other shipped
  way to tell label from value.
- The validation mark "!" (`aria-hidden`, part of the Forma validation-message pattern).

## Left out, and the missing capability

- **Text-weight row action.** Forma ships no text/link-style button variant. A link would be the only
  text-weight control, but these are actions, not navigation, and the engine does not cancel a link's default.
  "Reserve" and "Join the queue" are therefore default (secondary) native buttons: bordered, bold, 44 px. This
  breaks "no boxes" and "not a heavy button".
- **Status with no label shape.** The only shipped component whose tone values are ok / attention / blocked /
  unknown is `forma-status-lozenge`. It is unfilled and has a glyph plus the word, but it has a border and uses
  the four status colours, so the page is not strictly one-accent. No plain "mark and word" status exists.
- **Empty state component.** `forma-empty-state` has a dashed box and a decorative symbol, so it was not used.
- **Accent on the current category.** The select shows the current choice natively; no shipped light control
  (link list or similar) can both send a change event correctly and mark the current choice with the accent.
- **Three text sizes, strictly.** Headings and body give three sizes (1.5 / 1.25 / 0.875rem). Components fix
  their own near-body sizes that cannot be changed without CSS: field labels 0.9375rem, the lozenge 0.8125rem.
  To avoid a fourth clear size, tool names are bold body text, not `h3` (dense `h3` is 1rem); so tool names are
  not headings, and the list semantics carry the structure.
- Inputs, the select and the buttons keep their shipped borders; Forma has no borderless form controls.

## Unsure

- The three checker warnings (FORMA-P012): `forma-stack` and `forma-cluster` on `ul`, and
  `forma-feed-item__summary` on `ul` instead of `p`. Forma's CSS explicitly resets `ul.forma-stack[role=list]`
  and `ul.forma-cluster[role=list]`, so the first two are supported; the summary slot on a list is my reading.
- `data-bind-data-state` for the tone: the checker accepts it; I assume the engine sets it with `setAttribute`.
- Featured status has no visible "Status" label (the brief gives none for the featured tool).
- Fields wrap to two lines at 1280 px and to five or six short lines at 320 px, more than "one or two".
- Checked by eye only with a static fill of `states/request-error.json` at 1280 and 320 px (no sideways scroll);
  200% text and the other states were not rendered.
