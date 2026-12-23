# After round 5: gates and class fixes

Round 5 was scored "not converging". This records what was changed in Forma and its tooling in response, and
what was measured afterwards. It is **not** a holdout result: no fresh brief was authored. Head `01aedde`.

## What changed

| Change | Where | Why |
| --- | --- | --- |
| Checker refuses a page-level key inside a list item (`FORMA-P037`) | `tools/Presentation/Validate.fs` | H34 went blank and H39 (and its replica) lost a control; the checker passed all three. |
| Rendered gate | `tools/render-check/render-check.mjs`; `./forma-render` in the holdout kit | The checker reads vocabulary. Nothing ran the page before delivery. |
| Layout regions with generated container twins for every viewport-width rule | `src/styles/foundations.css`, `tools/region-queries.mjs` | Components stacked by viewport width, so in a narrow column on a wide screen a fluid track collapsed and words split. |
| Narrow tier: marker-and-body rows stack in a region under 20rem | end of `components.css` and `assessment.css` | A fixed marker beside a body left less room than one word. |
| Tables in a declared scroller keep whole words | `components.css` | Cells gave their width away instead of scrolling. |
| Catalog-wide squeeze sweep with a baseline that can only shrink | `tests/conformance/catalog-squeeze.spec.mjs` | Holdout rounds were finding these one page at a time. |

## Measured

**Checker over delivered pages.** `FORMA-P037` run over every engine-driven page delivered in rounds 3 to 5
flags three pages (h34-recycling, h39-returns, h39-returns-m2) and no other.

**Squeeze sweep, all 191 catalog components, one font (DejaVu Sans), same measures before and after.**

| Pass | Components failing before (`3e3e634`) | After (`01aedde`) |
| --- | ---: | ---: |
| 320 px column, wide viewport | 36 | 2 |
| 240 px column, wide viewport | 60 | 10 |
| 320 px screen, 200% text | 39 | 28 |
| 1280 px screen, 200% text | 8 | 5 |
| Any pass | 81 | 32 |

Of the 32, 18 fail only on a 320 px screen at 200% text. The 32 are listed in
`tests/conformance/squeeze-baseline.json`.

**Replay of the ten round-5 main pages under the rendered gate.** Same `index.html` and state files; the
stylesheet is the one frozen for round 5, then today's. Findings are grouped: one defect seen in several states
is one finding. "Other than 320 at 200%" counts findings that appear at any other viewport.

| Page | Frozen: findings | of which other than 320 at 200% | Today: findings | of which other than 320 at 200% |
| --- | ---: | ---: | ---: | ---: |
| h34-recycling | 1 (kernel error) | 1 | 1 (kernel error) | 1 |
| h35-lost-property | 1 | 0 | 1 | 0 |
| h36-market-stall | 36 | 1 | 19 | 0 |
| h37-cheese | 6 (incl. sideways scroll) | 0 | 4 | 0 |
| h38-rehearsal | 2 | 0 | 2 | 0 |
| h39-returns | 1 | 0 | 1 | 0 |
| h40-tally | 7 | 0 | 7 | 0 |
| h41-rehoming-editorial | 0 | 0 | 0 | 0 |
| h42-rehoming-minimal | 0 | 0 | 0 | 0 |
| h43-rehoming-dense | 0 | 0 | 0 | 0 |

Against the round-5 measured failures: H36's split email address at 320 px is gone; H37's 39 px sideways scroll
is gone; H34 is unchanged as a page but is now refused by both gates before delivery; H39's missing control is
refused by the checker (the rendered gate cannot see a control that is silently absent).

**Suites on `01aedde`.** Chromium browser suite 1,659 passed, 1 skipped. Conformance suite 1,030 passed.
Unit suites pass. WebKit and Firefox run only in CI and had not reported when this was written.

## What this does not show

- No fresh page was authored with the new gates. Whether authors now deliver working pages is a round-6 question.
- The rendered gate uses a stand-in engine that returns each state file. It shows a page renders its declared
  states, not that an engine produces them.
- Every remaining replay finding is a split word on a 320 px screen at 200% text. They are real and not fixed.
- H40's seven are the tile labels. Two earlier requirements conflict there: five tiles stay on one row on a
  phone at 200% text, and a label is never split. At that size a tile is 53 px wide and "Picked" needs 84 px.
- A blanket change from `overflow-wrap: anywhere` to `break-word` was tried and reverted: it stopped words
  splitting but made 14 containment tests fail. The default stays `anywhere`; the fix is to stop boxes being
  squeezed, which is what regions and the narrow tier do.
- Regions change behaviour for existing consumers: a component in a slot narrower than 48rem now takes its narrow
  layout on a wide screen. Forma Studio and HelixNote have not been re-verified against this.
- The 13 missing components or variants and the Limen limits listed in `REPORT.md` are untouched.

Note, 2026-12-22: the checker rule for a page-level key inside a list item was first numbered FORMA-P035, which was already the number of the "no view contract" warning. It is FORMA-P037 from Forma 2.0.0; this record uses the new number throughout.
