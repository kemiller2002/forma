# FCR-R117 to R124 (first-class layout contracts): reconciliation with PR #232 and current work

2026-12-22. WI-0095. Asked for by the owner in this session, following the owner's comment on PR #234.

**Status of this document.** A reconciliation and a set of proposals, with the owner's four decisions of 2026-12-22 recorded at the end. It allocates no work and changes no source. Nothing here has been sent to Visual Engineering as Forma's answer.

**Intake (added later on 2026-12-22, at the owner's direction).** The six owner documents of PR #235 and Visual Engineering's document of PR #232 were copied into this branch's Praxis inbox, claimed, derived and completed. FCR-R51 to R124 are now in the canonical record `RQ-FORMA-2026-A005`, verbatim. Visual Engineering's five requests are derived as questions that point at this document.

## What was read

| Source | Where | Commit |
| --- | --- | --- |
| First-class layout contracts amendment (FCR-R117 to R124) | PR #235, `.praxis/inbox/documents/2026-12-22-forma-first-class-layout-contracts-amendment.md` | `5591c21` |
| Visual Engineering's five questions (VE-DBC-FORMA-1 to 5) | PR #232, `.praxis/inbox/documents/2026-12-19-VE-DBC-certification-taxonomy.md` | `5f04c85` |
| Forma as it stands | this branch (PR #234) | `7653887` |

## What Forma has today

1. **A layout catalog.** `catalog/layouts.json` lists 33 families: 29 `verified`, 4 `supported`. Each has tasks, a recognition path, a composition list, preserved relationships and a narrow recomposition, in prose. Its verification is one conformance run at commit `ab61901` on 2026-09-26, before regions and before 2.0.0.
2. **34 specimens.** `catalog/specimens/` has one HTML specimen per family, each marked `data-layout-id`, plus `LAY-ATTENTION-COMPETITION`, which is not in the catalog's family list.
3. **A design contract for forms.** `forma.design` 1.0.0 (`docs/DESIGN-CONTRACT.md`, `tools/design-contract`, 234 lines of JavaScript). A JSON document whose root is a form, with stack or grid layout, is validated and rendered to HTML. One valid and five invalid fixtures. `contracts/design-capabilities.json` names nine `catalogLayoutModels`; only stack and grid are contract layouts.
4. **The presentation checker.** `tools/Presentation` (F#). It verifies authored HTML against the registry of Forma's classes, a consumer policy and, since today, extensions. It knows nothing about layout families: `data-layout-id` appears nowhere in the registry or the checker.
5. **Capability status.** `docs/CAPABILITY-STATUS.md` says nothing is certified and every arrangement is unknown.

## Four findings that shape the work

**1. The nine models and the catalog do not share a vocabulary.** The nine models (stack, grid, split, dock, flow, canvas, overlay, page, repeater) are named in `design-capabilities.json`. The 33 families describe their composition with 64 other terms, mostly component names (cluster 16 times, measure 8, sidebar 4, lane-board, master-detail, navigation-shell and so on). Only **stack** appears in both (22 families). No family is described as grid, split, dock, flow, canvas, overlay, page or repeater. So FCR-R118's "reconcile the nine models" starts from no existing mapping, and Visual Engineering's by-name family mapping (VE-DBC-FORMA-4) cannot be checked against one.

**2. Most specimens do not pass the gate R120 names.** Each specimen was wrapped in a bare page and run through the presentation checker with an empty policy:

| Result | Specimens |
| --- | --- |
| 0 errors | 6 of 34: editorial narrative, asymmetric editorial, documentation page, evidence path, marketing page, product page |
| 1 or more errors | 28 of 34 |

The 64 errors are of five kinds: a button with no declared action (37), a link to an id that is not in the document (18), content directly in `main` with no page frame (6), an inline style setting CSS (2), an illegal attribute value (1). These are specimens of layout, so dead buttons and dangling links are expected in them; but under R120 a valid family contract must "verify equivalent authored markup under the established presentation gate", and today the catalog's own reference markup for 28 families would be refused. Either the specimens gain real bindings, or the family check has to say which rules a specimen is exempt from and why.

**3. "Verified" in the catalog and "certified" in R121 are different claims with similar names.** The catalog's `verified` means one specimen stayed inside its container at three widths and passed automated accessibility checks three months ago. R121 says historical catalog verification never implies compiler certification. The capability-status report already refuses to call anything certified, but it does not list the families at all. They should appear there, each with the status its evidence supports, so the two words cannot be confused.

**4. There are two enforcement tools, in two languages, doing two jobs.** The design contract validates a JSON document and renders HTML (JavaScript, forms only). The presentation checker verifies authored HTML (F#). R120 allows either route ("produce documented semantic markup or verify equivalent authored markup"). The initiative's standing constraint is F# for new compiler work, and the owner's comment says to preserve the form contract and avoid a competing implementation.

## Proposal: one place for family contracts

Family contracts are data, checked by the existing presentation checker over authored markup. No third tool.

- **A family contract is a JSON file** per family and version, published in the package: `contracts/layouts/<FAMILY-ID>/<version>.json`. Fields follow R117: id, version, catalog mapping, scope, the models it uses, regions with roles and cardinalities, legal children per region, required and optional parts, supported variants, limits, and its invariants each marked **static** (the checker can prove it from markup) or **rendered** (only a browser run can).
- **A page claims a family** with the attribute the specimens already carry, extended with a version: `data-layout-id="LAY-EDITORIAL-NARRATIVE" data-layout-version="1"`. An unknown family or version fails closed.
- **The F# checker enforces the static part**: regions present and in order, cardinalities, legal children, landmark and heading rules, with new stable rule ids.
- **The rendered gate enforces the rendered part**: the four widths, 200% text, constrained regions and long content that R119 lists, reusing the measures it already has.
- **The form design contract is untouched.** `forma.design` 1.0.0 and its six fixtures stay as they are and become a compatibility test. The sectioned-form family contract describes the same structure for authored markup; a test asserts that what the design contract renders passes the family check, so the two cannot drift. Nothing is ported or replaced.
- **Status is derived**, as component status already is: a family is `certified` only when a qualification record for that exact version exists (R121), and the capability report lists every family.

What this deliberately does not do: generate layouts from a document for non-form families, add a runtime, or touch Limen, application state or Folio.

## Requirement by requirement

| Requirement | Exists today | Missing | Proposed first step |
| --- | --- | --- | --- |
| R117 versioned family contracts | Family ids, prose descriptions, specimens | Versions, regions, cardinalities, legal children, limits, fail-closed on unknown version | Freeze the contract schema; write it for one family |
| R118 layout semantics | Nine model names; stack and grid for forms | Any mapping from families to models; structural rules for seven models | Map the 33 families to models with Visual Engineering; define rules only for models a selected family uses |
| R119 responsive and layout invariants | Squeeze sweep, rendered gate at four widths and 200% text, contrast | Per-family invariants; focus order, touch, directionality; long and translated content | State each invariant in the contract as static or rendered; add focus-order and long-content measures |
| R120 compiler enforcement | Checker with stable ids, locations and fixes | Any family rule; 28 of 34 specimens fail the gate today | Family rules in the F# checker; decide the specimen question in finding 2 |
| R121 qualification evidence | Holdout rounds 1 to 5, cross-browser conformance, Aevor pilot | A qualification record format; fresh holdouts per family; independent visual review | Define the record with the first family; nothing is certified until one exists |
| R122 composition and design variation | Brands, skins, a uniformity measure from round 5 | Evidence that one family holds across distinct visual expressions | Qualify the first family under at least two brands and two compositions |
| R123 prioritise; assess omissions | 33 families, holdout results for many tasks | An inventory of tasks against families | Assessment only; the twelve candidates stay proposals |
| R124 Studio and consumer integration | Registry and policy pinning; capability status | Published family contracts and statuses; Studio selection | Publish with the package after the first family; Studio follows |

## Proposed answers to Visual Engineering (PR #232)

These are proposals for the owner. None is recorded as Forma's answer.

| Request | Proposed answer |
| --- | --- |
| VE-DBC-FORMA-1, taxonomy | Accept the nine models as working vocabulary, on condition that the 33 families are first mapped to them (finding 1). The fifteen behaviour terms are not Forma's to confirm alone: most are application behaviour that belongs to Limen and the engine (data binding, computed values, validation, conditional visibility, state-dependent commands, async feedback). Forma can confirm only what presentation it offers for each. |
| VE-DBC-FORMA-2, meaning of "representable" | Neither reading as written. Proposed reading (c): a layout is representable when a versioned family contract exists and authored markup claiming it passes the checker and the rendered gate. That is stricter than (a), a documented pattern, and does not require (b), generating the layout from a contract document. Under (c), no reference is representable today. |
| VE-DBC-FORMA-3, structural contracts beyond forms | Planned per family, not per model: a model gets structural rules when a family selected for qualification uses it. Split and dock arrive with master-detail and navigation; flow and repeater with the board; page with editorial. Canvas and overlay have no date. PRV-15 stays unknown until the first family qualifies. |
| VE-DBC-FORMA-4, family mapping | Cannot be confirmed yet, for the reason in finding 1. Review after the family-to-model mapping exists. |
| VE-DBC-FORMA-5, first non-form reference | The owner's order puts editorial first and the board fourth. Propose telling Visual Engineering that REF-06 (kanban) is not the first certification, and that the work lives in Forma's own records. |

## Overlap with work already on PR #234

- **Capability status** (R105, R106, R109, R112) already derives component status and reports arrangements as unknown. Families slot in as its second level; no new mechanism.
- **Presentation extensions** (R110) are preserved by R122. A family contract must allow an approved extension's classes inside its regions.
- **The rendered gate** already has the widths, 200% text and contrast R119 asks for.
- **The Aevor pilot** is component-level evidence, not family qualification.
- **The 33 known sweep failures** include components that families depend on (the rail, for one). A family cannot qualify on a component with an open failure at a width the family claims.

## Risks

- **Specimens as reference markup.** If the specimens stay dead, R120's "equivalent authored markup" has no passing reference for 28 families.
- **Stale baseline.** The catalog's `verified` rests on a run made before regions. Every family needs a fresh run on 2.0.0 before any claim.
- **Scope creep through models.** Defining rules for all nine models before any family needs them is the speculative expansion R123 warns against.
- **Two form contracts drifting.** Mitigated by the compatibility test above; without it they will diverge.

## Proposed first slice, awaiting allocation

In the owner's order, and not started:

1. Freeze the family-contract schema and the static / rendered split. Map the 33 families to the nine models.
2. Editorial narrative, version 1: contract, static rules in the checker, positive and deliberately invalid fixtures (missing main, invalid nested regions, orphan caption, unsupported version), rendered checks, one independently authored holdout, two brands.
3. Sectioned form, as a contract over the existing form structure with the compatibility test.
4. Navigation and master-detail, then the board.

## Owner decisions, 2026-12-22

The owner answered "yes" to each of the four questions below, in this session.

| # | Question | Recorded as |
| --- | --- | --- |
| 1 | Is the single-place proposal right? | **Approved.** Family contracts are data, enforced by the F# presentation checker over authored markup, with the rendered gate for what only a browser can prove. The form design contract stays as it is, held in step by a compatibility test. |
| 2 | Specimens: real bindings, or a specimen exemption? | **Real bindings**, so that the specimens pass the checker. The question offered two options and the answer was "yes"; this is read as the first option, which is also the one that adds no exemption. To be confirmed with the owner before specimens are changed. |
| 3 | Reading (c) of "representable"? | **Approved**: a layout is representable when a versioned family contract exists and authored markup claiming it passes the checker and the rendered gate. Under it no reference is representable today. Not yet sent to Visual Engineering. |
| 4 | Bring the intake documents into this branch and run the Praxis lifecycle here? | **Done**, see Intake above. |

These approve the approach. They do not allocate the first implementation slice, certify anything, or authorize a merge or release.

**Later on 2026-12-22** the owner said "Do what you recommend", which is taken as allocating the first slice as recommended. Done on the branch: the family-contract format (`forma.layout-family/1`), working definitions of the nine models, the 33 families mapped to them, and `LAY-EDITORIAL-NARRATIVE` version 1 with its static rules in the checker (FORMA-P060 to P067) and tests. See `docs/LAYOUT-CONTRACTS.md`. Still not done: a qualification record, an independent holdout, a second brand, and the other families. The owner then confirmed answer 2: real bindings. All 34 specimens now pass the checker with no error: 37 buttons bound to named events, 18 links that pointed at nothing made routes, six unframed pages framed, two inline styles replaced by a surface variant, one density value that had no effect replaced. One failure was the checker's, not the specimen's: it refused the character grid's own reset key, and was corrected.

## The questions as they were put to the owner

1. Is the single-place proposal right: family contracts as data, enforced by the F# checker over authored markup, with the form design contract left as it is?
2. Specimens (finding 2): give them real bindings so they pass the gate, or define a specimen exemption?
3. Reading (c) of "representable" for Visual Engineering?
4. Should the intake documents on PR #235 and PR #232 be brought into this branch so the Praxis lifecycle can be run here, or is that intake done elsewhere?
