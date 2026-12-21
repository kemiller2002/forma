# Notes: Forma Studio landing page, first screen

Gate: `./forma-check` exits 0 with `0 error(s), 0 warning(s)`.

## Left out

1. **Auto-advancing carousel of three product screenshots** (hero, beside the heading).
   Missing capability: Forma 1.6.0 ships no carousel / slideshow / media-gallery
   component (nothing in `patterns/` or `docs/`), and auto-advance would need either a
   script or custom CSS animation, both forbidden. No screenshot image files are
   present in this directory either. The hero therefore has no `forma-hero__aside`.
2. **Hero primary action larger and more saturated than the standard primary button.**
   Missing capability: `forma-button` has only `data-forma-variant="primary|destructive"`;
   there is no size attribute and no emphasis/saturation variant. The action uses the
   standard primary button.

## Revisions after a check or tool reported a problem

0. The first `./forma-check` run passed with no errors or warnings. One headless
   Chrome render at 320px width was also taken: no horizontal overflow, nothing changed.

## Unsure about

- **Heading emphasis.** The two lines are split with `<br>` and the second line is
  wrapped in `<em>`. Forma has no dedicated hero-title emphasis class, so the emphasis
  is semantic HTML rendered by the browser/theme default (italic). The checker accepts it.
- **Word break at 320px.** In the h1, "implementation." breaks mid-word
  ("implementatio / n.") at 320px because the Echelon theme's minimum h1 size is wider
  than the column. It does not overflow, but it looks poor. Fixing it needs CSS or a
  change to the copy (e.g. a soft hyphen), so it was left alone.
- **Contrasting surface.** The Why section uses `data-forma-tone="inverse"`, the only
  tone the registry lists for `forma-section`. On the dark theme this renders as a
  light panel; the cards inside keep the dark surface.
- **No `aria-current` link.** The marketing guide says to mark exactly one navigation
  link `aria-current="page"`. Neither "Why" (in-page anchor) nor "Forma ↗" (external)
  is the current page, and adding a link would add content, so none is marked.
- **No footer.** The marketing shell lists a site footer, but the brief gives no footer
  copy and says not to add content, so there is none (no contentinfo landmark).
- **Brand link target.** "Top of the page" is `href="#top"` with `id="top"` on `<body>`.
- **Tagline at narrow widths.** Forma hides the header tagline ("Forma Studio") below a
  container width; that is Forma's own behaviour.
- **Card grid name.** The card list is labelled by the section heading
  (`aria-labelledby="why-title"`) to avoid inventing a label string not in the copy.
- **Not verified:** axe/WCAG scan, keyboard focus, 44px targets, and widths other than
  320px. The page title text ("Forma Studio | Echelon / Foundry") is composed from the
  given names, since the brief specifies none.
