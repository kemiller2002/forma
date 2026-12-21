# Notes

Deliverable: `index.forma` (compiles with `./forma-compile`: exit 0, 0 errors, 0 warnings; output `out/index.html`).

## Left out

- **Hero carousel of three product screenshots (auto-advancing).** Missing capability: `lib/marketing.forma`
  has no carousel or media composition and the `hero` composition has no aside/media slot. Forma's
  marketing CSS has no carousel pattern, auto-advance needs a script (none allowed), and no screenshot
  image files exist in this directory.
- **Hero primary action larger and more saturated than the standard primary button.** Missing
  capability: `link-button` exposes only `variant`; Forma ships no size or emphasis variant for
  `forma-button`, and `class`/`style`/`data-forma-*` are not permitted in page source. The action is
  rendered as the standard primary button.

## Revisions after a check or tool reported a problem

0. The first compile passed with no errors or warnings.

## Unsure about

- "A surface that contrasts with the page" is rendered as `tone="inverse"` on the Why band. `surface`
  and `elevated` are the other documented tones; inverse is the strongest contrast, but the choice was
  not verified visually.
- No-overflow at 320 CSS px and visual rendering were not checked in a browser (none used); this relies
  on Forma's patterns and the compiler's validation only.
- The page title and meta description are required by `page` but not given in the brief: I used
  "Forma Studio | Echelon Foundry" and the lead sentence. The card grid's required `label`
  ("Why Forma Studio exists") is likewise my wording.
- The brand link has no `aria-label` (optional param omitted); its accessible name is the visible
  "Echelon / Foundry".
- Card grid set to `columns="3"`; card body text is wrapped in plain `<p>`.
