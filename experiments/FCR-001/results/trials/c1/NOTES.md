# Notes

Deliverable: `index.forma` (compiles with `./forma-compile`: 0 errors, 0 warnings; output in `out/index.html`).

## Left out

1. **Auto-advancing carousel of three product screenshots beside the heading.**
   Missing capability: `lib/marketing.forma` has no carousel or media composition,
   and the `hero` composition exposes no slot for Forma's `forma-hero__aside`
   region. Forma 1.6.0 itself ships no carousel pattern in `patterns/`, and
   auto-advance would need a script, which the rules forbid. No screenshot
   image files are supplied in `assets/` either.
2. **Hero primary action larger and more saturated than the standard primary button.**
   Missing capability: `link-button` only offers `variant`, and Forma's button has
   only the standard `primary` variant; there is no size or emphasis option.
   The action is rendered as the standard primary button.

## Revisions after a check or tool reported a problem

0. The first compile exited 0 with no errors or warnings.

## Unsure about

- The Why section uses `tone="inverse"` as the surface that "contrasts with the
  page". `surface` or `elevated` are the other shipped tones and are subtler.
- Text the brief did not supply but the compositions require: the page `title`
  ("Forma Studio | Echelon Foundry"), the meta `description` (the hero lead,
  reused), and the card list's accessible label ("Why Forma Studio exists").
  The brand link's `label` repeats the visible name "Echelon / Foundry".
- The h1's second line uses `<br>` plus `<em>` for emphasis; I did not verify
  how the Echelon theme renders `em` inside the hero title.
- I did not render the page in a browser, so the 320px no-overflow requirement
  rests on Forma's own patterns and the compiler's validation, not on a
  measurement.
