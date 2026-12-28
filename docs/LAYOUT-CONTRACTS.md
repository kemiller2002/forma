# Layout-family contracts

FCR-R117 to R120 of `RQ-FORMA-2026-A005`. Checker rules FORMA-P060 to P067. Status: the format and two families (`LAY-EDITORIAL-NARRATIVE` and `LAY-FORM-SECTIONED`, version 1 each) are implemented and ship in the package. Nothing is certified: no family has a qualification record (FCR-R121).

## What a contract is

A layout family in `catalog/layouts.json` is a description and a specimen. A **family contract** is a versioned data file that says what a page claiming the family must be and hold, in terms a tool can check. Contracts live in `contracts/layouts/<FAMILY-ID>/<version>.json` (schema `forma.layout-family/1`) and are copied into the presentation registry when it is built, so the registry digest a policy pins covers classes and layouts alike.

A page claims a family on one element:

```html
<main class="forma-measure forma-stack" data-layout-id="LAY-EDITORIAL-NARRATIVE" data-layout-version="1">
```

The checker (`tools/Presentation`, `Layout.fs`) reads the claim, finds the contract and reports every departure. A contract separates two kinds of invariant:

- **static**: provable from markup. The checker enforces these.
- **rendered**: true only of a laid-out page (reading measure, no sideways scroll, nothing cut off). These belong to the rendered gate (`tools/render-check`). Each contract lists them and says which the gate measures today and which it does not.

## Rules

| Rule | Refuses |
| --- | --- |
| FORMA-P060 | A claim for a family or version the pinned registry does not hold. A catalog family without a contract cannot be claimed. |
| FORMA-P061 | The claim on the wrong element, or without the classes the contract requires. |
| FORMA-P062 | A missing, repeated or misplaced region, or a region without what it must contain. |
| FORMA-P063 | A direct child that is not one of the family's regions. |
| FORMA-P064 | A second title, a region that does not open with its heading, or a skipped heading level. |
| FORMA-P065 | A figure without a caption, or a caption outside a figure. |
| FORMA-P066 | A second `main`, or another layout claim, inside the claimed element. |
| FORMA-P067 (information) | `data-layout-id` without `data-layout-version`: the family is named but no contract is checked. This is how the catalog's specimens are labelled. It is reported so that it is never mistaken for a pass. |

## What exists

- `contracts/layouts/models.json`: working definitions of the nine layout models (stack, grid, split, dock, flow, canvas, overlay, page, repeater). Proposed by Forma; not reconciled with Visual Engineering.
- `contracts/layouts/family-models.json`: each of the 33 catalog families mapped to the models it uses. Made by one author from the catalog's composition lists; not reviewed and not verified against the specimens.
- `contracts/layouts/LAY-EDITORIAL-NARRATIVE/1.json`: the first contract. Ten invariants: six static and enforced, four rendered, of which the gate measures sideways scroll, escaped content, cut-off text, split words and contrast; it does not yet measure the reading measure, overlap, or that focus order matches source order.
- `contracts/layouts/LAY-FORM-SECTIONED/1.json`: the second contract. A title, one form (with, at most, a confirmation that takes its place), and inside the form up to eight messages, headed sections followed by one group of actions. It needed regions inside a region (a region may now declare `regions` and `otherChildren` of its own). Five static invariants enforced; three of four rendered invariants measured in Chromium, Firefox and WebKit by `tests/browser/strict-form.spec.mjs` (labels, one column, focus order), and whole pages at 200% text, in forced colors and with less motion by `tests/browser/strict-form-modes.spec.mjs`. Both families run with two brands.
- `tests/layout-family.test.mjs`: the catalog specimen and a second, differently shaped article pass; 3 fail-closed cases and 17 deliberately invalid documents are each refused by the rule written for them.

## What does not exist yet

- A qualification record format and an independent holdout (FCR-R121). Until then the contract's status is `experimental`.
- Contracts for the other 31 families. Of the 34 catalog specimens, the editorial narrative claims its contract; the rest carry a bare `data-layout-id`. All 34 have real bindings and pass the checker as pages with no error (`tests/layout-family.test.mjs`), by owner decision of 2026-12-22.
- Rendered invariants bound to a family (the gate runs the same measures on every page).
- The form design contract (`forma.design` 1.0.0) is untouched and not yet related to `LAY-FORM-SECTIONED`.
- The catalog specimen for `LAY-FORM-SECTIONED` still carries a bare claim; it uses bare labels and a cluster, not Forma's field and action components, and has not been moved to the contract.
