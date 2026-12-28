# FCR-005: Folio's documentation site on Forma alone

A trial on a local copy. Nothing in Folio is changed, and its print output is untouched.

## Third consumer pilot: Folio

Folio (public repository) is a print library. Its only on-screen surface is a generated documentation site: 61 pages. It has no app shell or kernel page. Before the pilot the site used no Forma at all: 53 local classes, a 769-line stylesheet and Google Fonts. All 61 pages were rebuilt from Forma 2.2.0 (the unreleased package) and the Echelon theme 1.1.0. There is no substitute CSS. The local stylesheet is deleted.

### Counts

| Measure | Before | After |
| --- | ---: | ---: |
| Local class findings (P002) | 3,085 | 0 |
| Distinct local classes | 53 | 0 |
| Lines of site CSS | 769 | 0 |
| Missing page frame (P026) | 61 | 0 |
| Errors: documented variable the registry does not know (P004) | 0 | 59 |
| Warnings: prose class on an element other than `article` (P012) | 0 | 185 |
| axe violations, 9 page types, light and dark, 1440 and 390 | not measured | 0 |

The baseline also reported 183 unpinned style and script findings (P006, P009). The baseline had no policy, so they say nothing about the pages. After the rebuild every asset is pinned and every digest matches, but see gap 5.

### Print output is unchanged

All 166 non-documentation files (print demos, previews, print CSS, fixture CSS, runtime) are byte-identical before and after. No file under `src/` or `tests/fixtures/` changed. Folio's print conformance run has 0 failures on 178 surfaces.

### Gaps in Forma, most important first

Each is left visible in the pilot. None was worked around.

1. **The documentation layout keeps an empty third column.** With no outline, `.forma-doc` still reserves 10 to 14rem for it. At 1440 the content is 742px wide instead of 1,026px. The embedded print page is then 640px wide and falls back to its phone layout, so the page about columns shows one column. Folio's own test fails on this. Wanted: no new markup; two columns when there is no `.forma-doc__aside`. Injecting that rule and removing the iframe border made the preview show two columns at 1280 and 1440.
2. **An embedded document has no suitable frame.** `forma-frame` has one fixed ratio (16 by 9) and leaves the browser's 2px iframe border. On a phone the preview is about 180px high and cuts the page off; before it was 384px or more. Wanted: `<figure class="forma-frame" data-forma-fit="document">`, with a minimum height and no border.
3. **Documentation navigation does not collapse on a phone.** 29 links wrap to ten rows before the title. Wanted: `<nav class="forma-doc__nav"><details class="forma-doc__nav-fold"><summary>Components</summary><ul>…</ul></details></nav>`, always open from 48rem, as the site menu already works.
4. **Breadcrumbs break inside a Forma site.** The marketing list rules override them: the list is indented 20px and items after the first sit 13px lower. Wanted: the existing markup, corrected.
5. **The checker compares stylesheet addresses as text.** A site with pages at three depths needs three spellings of each address, and their digests then resolve outside the site. Wanted: resolve each address from the page's folder. The pilot was checked with the policy rewritten for each depth.
6. **`--forma-key-value-min` is documented but not in the registry**, so its documented use is an error (59).
7. **Prose is accepted only on `article`.** A short heading and text block inside a section is a normal use (185 warnings). Wanted: `div`, `section` and `header` as well.
8. **An eyebrow above an `h2` in prose leaves a large gap** between the two. Wanted: `.forma-eyebrow + h2` with the small gap used elsewhere.

### What looks different

- Dark mode now works. Printed pages inside previews stay white.
- Phones get a Menu button instead of seven link tiles. Tables become stacked records instead of scrolling sideways.
- Component facts have no ruled boxes. Cards are flat tiles with a badge under a rule.
- "Open standalone print preview" is a button. "View HTML" is a plain disclosure, not a black bar.
- Previews are smaller on component pages (gaps 1 and 2). This is worse than before.

### Tests

- Site build tests: 10 of 10. Selectors were updated for the new markup and one test was added (Forma classes only, pinned digests).
- Site conformance: 0 failures in 10,564 checks, 133 unknown (external links are not fetched).
- Site browser test, Chromium: **fails** on the preview column assertion (gap 1). The assertion was kept. Every other step passes in a temporary copy that reports that one instead of stopping.
- `npm test`: stops at the diagram test, on the grayscale text comparison with the locally installed Ghostscript. Unmodified code fails the same way here. The two scripts after it pass on their own.

### Not checked

Firefox and WebKit for the site, forced colours, 200% text, a screen reader, and the live site. axe ran on 9 of 61 pages. The checker's pages exclude the print demos by design.

## Second round: the gaps fixed in Forma

All eight gaps from the first round are fixed in Forma, plus three found by looking at the page. The pilot was rebuilt on the result. It has no local class, stylesheet or workaround.

| Measure | First round | Now |
| --- | ---: | ---: |
| Findings on 61 pages | 244 (59 errors, 185 warnings) | 0 |
| Policies needed for one site | 3, rewritten per depth | 1, in the repository |
| Folio browser test | failed (one column shown) | passes in Chromium, Firefox and WebKit |
| Site conformance | 0 failures | 0 failures in 10,564 checks, 133 unknown (external links) |
| axe, 9 page types, wide and phone, light and dark | 0 | 0 |
| Print and other non-page files | unchanged | 166 byte-identical (the site manifest differs only in its build time) |

### What changed in Forma

1. A documentation page with no outline has two columns; the article takes the room.
2. `data-forma-fit="document"` on `forma-frame`: 4 by 3, at least 24rem tall, at most 80% of the viewport. Framed pages have no browser border.
3. `forma-doc__nav-fold`: `details` inside the documentation navigation. It folds below 48rem and always shows from there. The 2.2.0 side-navigation class could not be reused: it needs an application shell and its CSS is not in the marketing-only bundle. The mechanism is the same.
4. Breadcrumbs keep their own list layout in a site.
5. The checker resolves stylesheet and script addresses from the page's folder. An address that climbs out of the site, or that a browser could read differently, is refused.
6. `--forma-key-value-min` and every other custom property that a component documents and reads are now in the registry.
7. Prose is accepted on `div`, `section` and `header`. It stays refused on lists, forms and tables, so it is a pattern variant and not a layout class.
8. An eyebrow above a prose heading sits close to it; the section's space goes above the eyebrow.
9. A documentation rail longer than the screen shows a shade at the edge where more links follow.
10. The head of a documentation page that is not prose has the spacing of a prose head.
11. The four facts fit one row once the third column is gone. No change was needed.

### Behaviour to know before upgrading

A nested page that spells an address as the policy does, but reaches another file, now fails when the policy pins a digest. It passed before, although a browser would not load the pinned file.

### Still open

- Lists of 38 other application components also gain the site's list indent or item gap inside `forma-site` (grid, item list, side navigation, pagination, timeline and others). Only breadcrumbs were fixed.
- `<base href>` is not reported by the checker. On such a page addresses are compared as text, as before.
- The catalog refuses `iframe` in examples, so the document frame is shown in the pattern only.

### Change to Folio's own conformance collector

Its label rule read closed navigation as links with no label. The collector now opens folded navigation, measures it and closes it again. The rule is unchanged.

### Not checked

Folio's full `npm test` (it stops at a Ghostscript comparison that unmodified code also fails here), 200% text and forced colours on the Folio site, and a screen reader.

## The change

`folio-site-2.2.0.patch` applies to Folio at `f3502ed`. It is not a pull request: it waits for the 2.2.0 release, the two packages in `package.json`, and a work item in Folio.
