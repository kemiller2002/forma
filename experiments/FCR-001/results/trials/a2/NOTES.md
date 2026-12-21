# Notes: Forma Studio landing page, first screen

## Left out, and why

1. **Auto-advancing carousel of three product screenshots (hero aside).**
   Missing capability: Forma 1.6.0 marketing ships no carousel / slideshow
   pattern (nothing in `patterns/`, `docs/` or `forma-marketing.css`), and
   auto-advance needs either script or custom CSS animation, both forbidden
   here. No screenshot image files are present in this directory either. The
   `forma-hero__aside` is therefore omitted entirely; nothing was substituted.
2. **Hero primary action "visually larger and more saturated than the standard
   primary button".** Missing capability: `.forma-button` has only
   `data-forma-variant="primary"`; there is no size variant and no
   emphasis/saturation variant, and the primary colour is fixed by the tone's
   action tokens. Delivered as the standard primary button.
3. **Site footer.** The Marketing Shell lists a `forma-site-footer`, but the
   brief gives no footer copy and says not to add content, so there is none.

## Revisions after a check reported a problem

0. Checks run (headless Chrome, at 320 px in a frame and at 1280 px): no
   horizontal overflow at 320 (scrollWidth 320, no element past the viewport
   edge), fonts loaded, dark tokens applied, the Why section's surface differs
   from the page. No check reported a problem that I could fix within the rules,
   so the page was not revised. The issues the checks did show are listed below.

## Unsure / known imperfections

- **Heading line count.** The two lines are a `<br>` plus `<em>` for the second
  (native HTML; Forma has no hero-title line or emphasis hook). Forma's heading
  measure wraps each line again, so it renders as four lines at 1280 px, not
  two. No Forma option changes this.
- **Word break at 320 px.** "implementation." in the h1 breaks mid-word
  ("implementatio / n.") at 320 px because Forma's h1 minimum size is wider
  than the column. Nothing overflows, but it is unattractive. Fixing it needs a
  smaller title size (CSS) or a soft hyphen in the copy; I did neither.
- **`aria-current="page"`.** The shell guide says to mark exactly one nav link
  current. Neither "Why" (in-page anchor) nor "Forma ↗" (external) is the
  current page, so none is marked.
- **Cards on the Why surface.** Cards default to the same `surface` tone as the
  section, so I set `data-forma-tone="elevated"` on them (a shipped tone) to
  keep them distinguishable. The section itself uses `data-forma-tone="surface"`.
- **Card grid accessible name.** The `<ul>` pattern carries an `aria-label`; I
  used "What Forma Studio makes explicit", which is not brief copy (not visible).
  The `<title>` ("Forma Studio | Echelon Foundry") is likewise mine.
- **Brand link target.** "Top of the page" is `#top`, an id on `<body>`.
- **Skip link target** is `#main-content`, per the shell guide.
- External links open in the same tab; the "↗" is part of the link text as given.
- Stylesheet paths are relative (`assets/...`) so the page works from this directory.
