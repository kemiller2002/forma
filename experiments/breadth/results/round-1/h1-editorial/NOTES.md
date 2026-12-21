# NOTES

`./forma-check` exits 0 (0 errors, 0 warnings). Forma 1.6.0, Echelon theme. No CSS, no script, no invented classes.

## Components used

| Part | Forma component |
| --- | --- |
| Page shell | `forma-site` on `body`, `data-forma-layout="documentation"`, `forma-site__main` on `main` |
| Skip link | `forma-skip-link`, targets `main#article` |
| Header | `forma-site-header` with `data-forma-variant="editorial"` (the masthead Forma documents for publications), `forma-site-nav`. "Essays" carries `aria-current="true"` (current section, not current page) |
| Article header | `forma-hero` with `forma-eyebrow` (kicker), `forma-hero__title` (h1), `forma-lead` (standfirst), plain `p` with a `time` element (byline) |
| Contents + text column | `forma-doc`: `forma-doc__nav` holds the contents list, `forma-doc__content forma-prose` holds the article. Forma puts the nav above the text on narrow screens, beside it from 48rem, and sticky from 64rem |
| Section headings and body | `forma-prose` (h2 and p as direct children, so prose rhythm applies) |
| Pull quote | `blockquote.forma-statement` (display face, larger size, accent rule above) |
| Table | `forma-table-region` + `forma-table` with a `caption`, column and row headers |
| Code sample | `forma-code-figure` + `forma-code` (focusable, scrolls inside itself) |
| Figure | `forma-frame` + `forma-frame__media`, with `--forma-frame-ratio: 8 / 3` |
| Related reading | `forma-section` with an h2, `forma-card-grid` (3 columns) of `forma-card`, each with `forma-card__title` (h3) and `forma-card__link` |
| Footer | `forma-site-footer` (inverse tone), `forma-site-footer__main`, `forma-site-footer__nav` |

## Left out

- **Figure and table wider than the text column.** Not done. `forma-prose` caps the whole article at the reading measure and Forma ships no breakout or wide variant for a child of prose. Dropping `forma-prose` would let them fill the column, but it loses the prose heading rhythm and turns body text muted, so I did not approximate it. Missing capability: a prose breakout for figures and tables.
- **Sticky contents between 48rem and 64rem** (and on viewports shorter than 36rem). Forma places the list beside the text there but only makes it sticky from 64rem. Nothing in Forma changes that threshold.

## Unsure about

- The one inline style is `--forma-frame-ratio: 8 / 3` on the figure. Forma's stylesheet defines that property on `forma-frame` (default 16 / 9) and the checker accepts it, but I found no prose documentation for it in `docs/`. Without it the frame crops the 960 x 360 image. If it is not a documented input, the fallback is a plain `figure` inside prose.
- The article title, standfirst and byline sit in `forma-hero` above the `article` element, not inside it, because `forma-doc__content` shrinks an h1 to h2 size. The article is tied to the title with `aria-labelledby`.
- The sections are h2 headings with ids, not `section` elements: prose rhythm only applies to direct children.
- The pull quote has no typed quotation marks. I read the brief's quotes as delimiters; the `blockquote` element carries the meaning.
- The long address is plain text, as the brief gives it, not a link. It wraps inside the column.
- No brand mark or tagline in the header: the brief gives none.
- Checked visually in headless Chrome at 320, 768 and 1280 px: no page overflow, code scrolls inside its box. I did not run a 200% text test or an automated accessibility scan.
