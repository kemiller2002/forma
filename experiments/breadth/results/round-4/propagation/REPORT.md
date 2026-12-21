# Round-4 pages re-rendered on the fixed Forma (FCR-R64)

2026-12-21. The ten round-4 holdout pages, exactly as their authors delivered them, rendered twice under the real Limen kernel in every state: once with the stylesheet pinned in their kit (Forma at `0e243e5`) and once with the stylesheet built from this commit. Nothing in any page was changed. Measured by `experiments/breadth/harness/split-words.mjs` at 320, 768 and 1280 px at default text size and at 320 px with 200% text; 252 renders per stylesheet. Chromium only.

A split word is a run of letters, digits or figure marks whose own text occupies more than one line. Some splits are unavoidable: a word wider than the screen at 200% text must break.

| Page | Split words at default size, before | after | Split words at 200% on a phone, before | after | Renders with page overflow, before | after |
| --- | --- | --- | --- | --- | --- | --- |
| H24 | 58 | 0 | 6 | 6 | 0 | 0 |
| H25 | 81 | 1 | 0 | 0 | 0 | 0 |
| H26 | 0 | 0 | 24 | 24 | 0 | 0 |
| H27 | 0 | 0 | 3 | 3 | 0 | 0 |
| H28 | 0 | 0 | 0 | 0 | 0 | 0 |
| H29 | 0 | 0 | 0 | 12 | 0 | 0 |
| H30 | 7 | 0 | 76 | 69 | 0 | 0 |
| H31 | 0 | 0 | 17 | 17 | 0 | 0 |
| H32 | 0 | 0 | 2 | 2 | 0 | 0 |
| H33 | 48 | 0 | 2 | 2 | 1 | 0 |
| **All** | **194** | **1** | **130** | **135** | **1** | **0** |

## What this shows

- At default text size the defect is gone from unchanged pages: 194 split words fall to 1. The one left is the word "Dismiss" in a button on H25 at 768 px.
- The H33 page overflow is gone.
- At 200% text on a phone the count is 130 before and 135 after. Most of these are long words that do not fit a 320 px screen at double size. H29 is worse by 12: two long words in step-title buttons now break, because a narrow timeline keeps its rail where it used to drop it. That is a trade made on purpose after reviewers found the markers detached; it is recorded here as a cost.

## What the re-render found that the first fix missed

The first commit (`58530f1`) was tested on a fixture I wrote. Re-rendering the real pages showed three causes it did not reach:

1. H33 still overflowed by 28 px. The toolbar's result count was `white-space: nowrap`, and a control could set its grid column's minimum width.
2. H24 figures still broke one character per line at 320 px. The cell held a figure and a bar, and a `data-forma-cell="bar"` cell kept two fifths of the table's width inside a stacked record.
3. My first narrow-timeline change made H26 and H29 worse at 200% text.

All three are fixed in this commit and the fixture now reproduces the first two. The lesson for the method: a fix is checked against the pages that showed the defect, not only against a fixture written from memory of it.

## Limits

One browser. The pages are ten, from one round. A count of split words says nothing about whether a page reads well; no reviewer has looked at the re-rendered pages. This is one shared correction reaching unchanged pages inside the experiment, not a correction reaching deployed consumers.
