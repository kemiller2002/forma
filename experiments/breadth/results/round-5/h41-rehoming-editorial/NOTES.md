# Notes: animal rehoming centre (Forma 1.6.0, brand echelon)

`./forma-check` exits 0: 0 errors, 3 warnings (all FORMA-P012, explained below).
Root: `lang="en"`, `data-forma-brand="echelon"`, `data-forma-theme="light"`; the
default (marketing) type role, because it is the only shipped role whose h1 is at
least three times body size.

## Components used

| Part | Forma |
| --- | --- |
| Page frame | `forma-site`, `forma-skip-link`, `forma-site__main`, one `forma-section` per region (fluid section spacing) |
| Title, intro | plain `h1` (display-1), `forma-lead` inside `forma-measure` (65ch, about half the content width at 1280 px) |
| Featured animal layout | `forma-rail` with `data-side="end"` (the 12 to 18rem end track is the side margin and holds only the pull figure) around `forma-sidebar` (text column 18rem, image takes the rest: about 505 px against 288 px at 1280 px). Gaps set with the documented inputs `--forma-rail-space` and `--forma-sidebar-space` |
| Kicker, name, standfirst | `forma-eyebrow`, `h2` (display-2), `forma-lead`, in a `forma-stack` |
| Four facts | `forma-key-value-list` |
| Featured and list status | `forma-status-lozenge` with `data-forma-variant="plain"`, `data-state` bound to the tone (glyph plus word, no fill) |
| Main action | `button` with `data-forma-variant="primary"` in `forma-actions` (the only filled control) |
| Image | `forma-frame` with `--forma-frame-ratio: 3 / 2`, nothing over it |
| Pull figure | `forma-metric-card` (`__value` in display type, `__label` under it as the caption) |
| Kind of animal | `forma-field` + `forma-segmented` with `data-forma-variant="quiet"` (native radios; the checked radio is the current choice) |
| Listing and alert sections | `forma-prose` (reading measure, left aligned, h2 at statement size) |
| Animal entries | `forma-index` / `forma-index__item` / `__heading` / `__summary`, `h3` names, rules only |
| Entry actions | plain `button`s in `forma-actions`, each with a `forma-visually-hidden` suffix that adds the animal's name |
| Alert form | `forma-form`, `forma-field`, `forma-validation-message`, `forma-actions` |
| Live region | `forma-visually-hidden` paragraph with `role="status"` and `aria-live="polite"` |

## Text I added (not in the brief)

- `<title>`: "Animals waiting for a home" (reuses brief copy).
- Skip link: "Skip to main content".
- `aria-label` of the kind-of-animal region: "Choose a kind of animal".
- Visually hidden button suffixes: " to meet <name>" and " for <name>".
- Punctuation only in the entry text: a colon after each field label and full stops between fields.
- The "!" mark in the validation message is part of the Forma pattern (`aria-hidden`).

## Left out or not met, and the missing capability

- **Pull figure as large as the featured name.** Forma ships no display-size
  text role for a non-heading figure above 3.5rem. The largest is
  `forma-metric-card__value` (clamp 2rem to 3.5rem, 56 px at 1280 px); the
  featured name (h2, display-2) is about 66 px there. The figure is at least as
  large as the name only below roughly 1000 px wide. Missing: a pull-figure /
  display-figure text role on the display scale. (The Echelon app stylesheet
  contains `echelon-display` and `echelon-lead`, but the checker rejects them as
  non-Forma classes, so they are not used.)
- **Pull figure unboxed and overlapping the image edge.** No Forma component
  overlaps one element over another's edge, so the figure is placed in the side
  margin instead. The only shipped large display figure comes with the metric
  card's border, so the pull figure sits in a thin-ruled box.
- **Featured animal dominant on the first screen at 1280 px.** The marketing h1
  is capped at 14ch, so the title wraps to three lines of about 105 px and the
  featured block starts about 690 px down. On a 1280 x 800 screen only its top
  shows. No shipped input changes the h1 measure, and the other type roles make
  the title less than three times body size.
- **Standfirst.** No separate standfirst role; `fSummary` uses `forma-lead`, the
  same size as the intro.
- **Negation.** Limen has no "unless", so the form is hidden with
  `data-bind-hidden="alertSent"` and the message is mounted with
  `data-if="alertSent"`. While there are no animals the empty `ol` stays in the DOM.

## Unsure

- The three warnings: `forma-measure`, `forma-sidebar__side` and
  `forma-sidebar__content` are on `<div>` where the canonical patterns use
  `<article>`, `<aside>` and `<main>`. Those elements would be wrong here (the
  intro is not an article, the animal's text is not an aside, and the page
  already has a main), so I kept `div`.
- `forma-field` on a `div role="radiogroup"` with a `span` label instead of the
  pattern's `fieldset`/`legend`: the fieldset draws the browser's default border
  and the brief wants the choice unboxed.
- Animal names in the list are plain `h3` (1.25rem) rather than
  `forma-index__title`, which would make them the same size as the section h2.
- Fields in each entry are running text ("Breed: ...") rather than a `dl`, as the
  brief allows; `forma-key-value-list` would add a rule under every field.
- At 768 px the text and image stack in the main column and the pull figure
  stays in the end margin. On a phone the order is text, image, pull figure
  (the figure directly under the image).
- At 320 px the quiet segmented control stacks its six options full width.
- "Kind of animal you are looking for" is a free-text input, since `alertKind`
  is text and the contract gives no list for it.
- The image has no static `src`; it comes only from `data-bind-src`.
- The live region is visually hidden; the brief did not say whether
  `announcement` should be visible.
- I checked the layout by rendering the state files in headless Chrome at 320,
  768 and 1280 px (temporary files, removed). Not tested: 200% text, keyboard
  walk-through, a real screen reader, the real engine.
- By mistake I printed the `forma-check`, `forma-find` and `forma-describe`
  wrapper scripts (three-line shell files) while exploring. I did not open the
  checker program, registry or policy.
