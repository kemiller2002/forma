# Notes: studio portfolio (`index.html`)

`./forma-check` exits 0 with 0 errors and 0 warnings. I rendered every file in `states/` to static HTML and looked at
screenshots at 320 px and 1280 px in headless Chrome (the preview files are removed). I did not test with a screen
reader, with the real engine, or at 200% text size.

## Forma components used

| Part | Forma |
| --- | --- |
| Page shell | `body.forma-site`, `a.forma-skip-link`, `main.forma-site__main`, `section.forma-section.forma-stack` |
| Heading and intro | `forma-section-heading` (+ `__text`), `p.forma-lead` |
| Discipline filter | `fieldset.forma-field` / `legend.forma-field__label`, radio `label.forma-chip` (`forma-chip__input`, `forma-chip__label`) in a `div.forma-cluster` |
| Loading | `forma-spinner` (`role="status"`) |
| Gallery | `section.forma-responsive-grid` of `article.forma-card` (`forma-eyebrow`, `forma-card__title`, `forma-card__link`) |
| No works | `forma-empty-state` |
| Detail | `article.forma-stack`, two `dl.forma-key-value-list` (facts, credits), `div.forma-actions` with native buttons |
| Live region | `p.forma-visually-hidden` with `role="status"` and `aria-live="polite"` |

The only inline style is `--forma-responsive-grid-min: 22rem` on the gallery grid, so two columns appear only from
about 48rem (Forma's phone boundary); below that the gallery is one column.

## Text I added (not in the brief)

- "Skip to main content" (skip link).
- "Discipline" (legend that names the filter group; it is visible).
- "Projects" (`aria-label` of the nav around the position sentence and the three detail buttons).
- "Loading work" (the brief asks for a loading message but gives no wording).
- `<title>`: "Selected work" (same as the page heading).

## Left out, and why

- **A composed, shape-aware gallery layout.** Forma has no masonry or justified-row layout, and its span hooks
  (`data-span="2"` on mosaic, `forma-span-2`) cannot be driven from `wShape` because the view only gives the words
  "landscape" / "portrait" / "square". The gallery is an even grid of cards; cards in one row are equal height, so
  shorter images leave empty space under their text. `wShape` is not bound to anything.
- **Reserved image space.** `forma-frame` crops (`object-fit: cover`) and needs a ratio as an inline custom property,
  which Limen refuses to bind (`style`), and no key carries width or height. Images are plain `<img>` at their own
  proportions (never cropped or stretched), but the layout shifts as they load.
- **Fitting the detail image to the screen height.** Forma has nothing that bounds an image by the viewport's height
  without cropping. The detail image is shown at up to its natural width, limited by the page width; a portrait image
  is taller than a desktop screen and has to be scrolled.
- **The empty-state symbol and heading** from the `empty-state` pattern: the brief gives one sentence and one action.

## Unsure about

- **"Exposed as current."** The filter is a native radio group; the current choice is the checked radio
  (`data-bind-checked`), shown with a check mark, heavier border and bold text. I did not use `aria-current`: Forma
  has no visible current style for buttons, and the styled option (`forma-site-nav__link`) is a site-header link.
- **Segmented control not used.** It is the closest Forma pattern, but at 320 px its selection indicator is drawn in
  the wrong place and size in Chrome 158, also in the unmodified `patterns/segmented-control.html`. That looks like a
  Forma defect.
- **Chips sit in `forma-cluster`, not `ul.forma-chip-list`.** Inside `forma-site`, the site list rules push the chips
  out of line (list indent and an `li + li` top margin).
- **The entry link.** `forma-card__link` must be an `<a>`, and the view has no URL per work, so it is
  `href="#main"` with `data-event="gallery:open"`. Its name is the title only; the stretched link makes the whole card
  the target. I do not know whether Limen prevents the default jump; if not, focus moves to `<main>`, which is
  acceptable when the detail replaces the gallery. Focus after Previous / Next / Back is the engine's business.
- **Empty gallery.** With `noWorks` the grid `<section>` is still rendered, empty and unlabelled, above the empty state.
- **During loading** `resultSummary` is an empty string, so an empty paragraph is present.
- **Two status regions** exist while loading (the spinner and the announcement region).
- Card order is image, discipline, title, client, year; the detail title is an `h2` under the page `h1`, "Credits" an `h3`.
