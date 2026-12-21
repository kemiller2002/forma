# Notes: Forma Studio landing page, first screen

Gate: `./forma-check` exits 0 with `0 error(s), 0 warning(s)`.

## Left out

1. **Auto-advancing carousel of three product screenshots** (hero aside). Missing
   capability: Forma 1.6.0 marketing has no carousel / slideshow component and no
   auto-advance behaviour (zero runtime; scripts and local CSS are forbidden by the
   brief). No screenshot image files are present under `assets/` either. The hero
   therefore has no `forma-hero__aside`. I did not substitute a static
   `forma-frame`, since that would be a different thing than what was asked.
2. **Hero primary action larger and more saturated than the standard primary
   button.** Missing capability: `forma-button` has only `data-forma-variant`
   (`primary`, `destructive`); there is no size or emphasis/saturation variant.
   "See how it works" uses the standard primary button.

## Revisions after a check or tool reported a problem

0. The first run of `./forma-check` passed. I made one voluntary edit afterwards
   (removed an `aria-labelledby` on the card list that duplicated the section's
   name) and re-ran the gate; still clean.

## Unsure about

- **Emphasised second heading line.** Forma has no hero-title emphasis part, so I
  used plain HTML: `<br>` for the line break and `<em>` for the second line. It
  renders with whatever the theme gives `em` in a heading (italic); no dedicated
  Forma treatment exists, so the result may be weaker than intended.
- **"Surface that contrasts with the page."** I used `data-forma-tone="inverse"` on
  the Why `forma-section`, the only tone the registry lists for that component
  (the CSS also has `surface` and `elevated`, which contrast less).
- **Footer.** The Marketing Shell docs list a `forma-site-footer`, but the brief
  gives no footer copy and says not to add content, so there is none. The checker
  accepts this.
- **`aria-current`.** The docs say to mark one navigation link as the current
  page. Neither nav link ("Why" is an in-page anchor, "Forma ↗" is external) is
  the current page, so none is marked.
- **Card list name.** The pattern gives the card list an `aria-label`; I omitted
  it because any label would be copy not in the brief. The enclosing section is
  labelled by its h2.
- **Not browser-tested.** No browser was used; the 320px no-overflow, contrast and
  focus requirements rest on Forma's own patterns and the checker, not on a
  rendered measurement. Document title ("Forma Studio | Echelon Foundry") is my
  own wording, since the brief gives none.
