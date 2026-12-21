# Notes: Forma Studio landing page, first screen

## Left out, and why

1. **Auto-advancing carousel of three product screenshots (hero).** Not built.
   - Forma 1.6.0 as shipped has no carousel / slideshow pattern: nothing in
     `patterns/`, and no carousel, slide or scroll-snap rule in
     `assets/forma/forma-marketing.css`.
   - Auto-advance needs a script or authored CSS animation; both are forbidden by
     the brief, and Forma is zero-runtime (behaviour belongs to the application / Limen).
   - No screenshot image files exist in this directory.
   - Missing capability: a Forma carousel (or media/figure) presentation pattern for
     the hero aside, plus an application/Limen behaviour contract for auto-advance
     (with pause control and reduced-motion handling). The hero therefore has no
     `forma-hero__aside`; I did not substitute other content.

2. **Hero primary action "visually larger and more saturated than the standard
   primary button".** Not done. "See how it works" is the standard
   `forma-button` with `data-forma-variant="primary"`.
   - Missing capability: Forma ships exactly one primary button treatment. There is
     no button size variant and no emphasis/saturation variant, and the only way to
     get one would be local CSS, which is not allowed.

## Revisions after a check or tool reported a problem

**0.** The page was written once and not changed afterwards.

Checks run (headless Chrome, widths 320 / 390 / 768 / 1280): no horizontal page
overflow at any width (at 320: scrollWidth 320 = clientWidth 320, no element outside
the viewport); all links at least 44px tall; the three bundled font families load;
the Why section paints the secondary surface (#202421) against the page (#171a18).
Not run: axe, a structure test, or a screen reader — none is available here.

## Known issue left as is (reported, not fixed)

- **At 320px the hero heading breaks inside a word**: "implementation." wraps as
  "implementatio / n." Forma's h1 size at that width (about 47px with the Echelon
  theme) makes the word wider than the 288px column, and Forma's overflow-wrap
  breaks it instead of overflowing. The page does not overflow, so the brief's rule
  is met, but it reads badly. Fixing it needs either a smaller display size at
  narrow widths (a Forma/theme token change) or a soft hyphen in the copy (a change
  to the copy). I did neither.

## Unsure about

- **`aria-current`.** `docs/MARKETING-SITES.md` says exactly one navigation link is
  marked `aria-current="page"`. The brief's navigation has only an in-page anchor
  ("Why") and an external link ("Forma ↗"); neither is the current page, so I marked
  none. A Forma structure check that requires one would fail on this.
- **No footer and no CTA.** The marketing shell lists a `forma-site-footer`; the
  brief gives no footer copy and says not to add content, so there is none.
- **`<title>`.** The brief gives no title text. I used "Forma Studio | Echelon /
  Foundry", built from the given tagline and name.
- **Second-line emphasis.** Forma has no hero-title emphasis hook, so the second
  line is a native `<em>` after a `<br>`; it renders as Newsreader italic. On wide
  screens each of the two lines wraps again because of Forma's heading measure.
- **Facts.** The label ("Artifact") is the `dt` and the value the `dd`; Forma draws
  the `dt` bold, so the label is the stronger of the two.
- **Tagline.** Forma hides "Forma Studio" in the header at narrow widths (its own
  container rule); it is present in the markup.
- **Cards on the Why surface.** Cards default to the same surface tone as the
  section, so they are separated by hairline rules only, not by a fill.
- **Card grid name.** The list is named with `aria-labelledby` pointing at the h2,
  to avoid inventing label text.
- **External links** open in the same tab; "↗" is part of the link text as given.
- **Brand link** uses `href="#top"` as in `patterns/site-header.html`.
