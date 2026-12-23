# Forma first-class layout contracts and certification
Date: 2026-12-22
Authority: Kevin Miller approved making the existing layout families first-class compiler capabilities rather than CSS examples alone. This is approved source direction for Praxis intake, pending canonical reconciliation; no family is certified by this document. Additional candidate families below are proposed for review, not approved additions.
Parent: RQ-FORMA-2026-A005, DF-FORMA-2026-0005; related RQ-FORMA-2026-A001 and RQ-VE-2026-E604. Extends FCR-R105–R116; preserves earlier readiness, independent visual/functional, release and consumer gates.

## Requirements

- **FCR-R117 — Versioned layout-family contracts.** Every in-scope family must have a stable ID, version, source catalog mapping, scope, permitted roles, children and cardinalities, required/optional regions, legal component combinations, supported variants and explicit limits. Maintain backwards compatibility or explicit migration; unknown versions and unsupported structures fail closed.
- **FCR-R118 — Fundamental layout semantics.** Reconcile the documented nine layout models (stack, grid, split, dock, flow, canvas, overlay, page, repeater) with Visual Engineering. Define structural validation and positive/negative fixtures for models selected for implementation, including nesting, ordering, sizing, containment and ownership. Unsupported models remain identifiable; no requirement to certify every conceivable design.
- **FCR-R119 — Responsive and layout invariants.** Specify min/max sizing, wrapping, region/container-dependent transformations, overflow policy, source/reading/focus order, touch and keyboard interaction, landmarks, accessible names, reduced motion and directionality where applicable. Test 320/390/768/1280 px, constrained regions, 200% text and long/translated content; verify actual measurement and exceptions. No silent clipping or rearrangement of semantic actions.
- **FCR-R120 — Compiler enforcement and diagnostics.** A valid contract must produce documented semantic markup or verify equivalent authored markup under the established presentation gate; an invalid contract must fail before promotion with stable diagnostic IDs, location and actionable correction. Distinguish static structural guarantees from rendered requirements; keep application state, authorization and transitions in Limen/F# and print qualification in Folio. No new component runtime.
- **FCR-R121 — Family qualification evidence.** Qualify each versioned family independently with positive, intentionally invalid and fresh holdout specimens, responsive/a11y and independent visual reviews, cross-browser tests, and real runtime actions for interactive layouts. Record exact SHAs, versions, variants, browsers, limits and requalification triggers. Historical catalog verification never implies compiler certification.
- **FCR-R122 — Composition and design variation.** Demonstrate multiple materially distinct visual expressions of the same family under the contract, including differing brands, typography, imagery and compositions where appropriate. Enforce structural guarantees without freezing visual identity or silently substituting unsupported designs. Preserve approved governed extensions.
- **FCR-R123 — Prioritize common families; assess omissions.** Inventory all existing family IDs and common interface tasks against existing components, roles, interaction and holdout evidence. Distinguish a missing composition contract from missing primitive, variant, behavior or complete unsupported surface. Prioritize frequent reusable needs and independently qualify them; avoid duplicate families and speculative expansion. Additional family candidates require review and necessity evidence.
- **FCR-R124 — Studio and consumer integration.** Publish machine-readable family contracts and statuses with compiler and presentation artifact compatibility. Studio must allow selection of a version-pinned family and supported variants, refuse unsupported constructs with an explicit diagnostic, provide a preview and preserve compatible export. Consumers must be able to pin, validate, upgrade and roll back. No broad adoption until existing documented readiness gates pass.

## Baseline and source evidence
Read at Forma candidate PR #234 SHA 07c0ee71d246ef965a0791340ca565d456e17cc2 (draft):
- catalog/layouts.json: 33 layout families, 29 catalog-verified and 4 supported. Its verification baseline is commit ab619019e9b3d40d570051ff154cf105823a02e7, run 36268942143 (2026-09-26). Historical catalog specimen checks are not compiler qualification.
- contracts/design-capabilities.json and docs/DESIGN-CONTRACT.md: forma.design 1.0.0 root is a form, stack and grid supported, native submit/reset; seven other model types named in the catalog are not equivalent structural contracts.
- docs/CAPABILITY-STATUS.md: no certification, arrangements unknown. Keep evidence at the appropriate level.
- Forma PR #232 at 5f04c85b52f4acc48b0811e6e4185a53bab2a61e asks taxonomy/representability/structural contract questions. Visual Engineering PR #53 at 3d791da proposes 22 references and 15 defect-prevention classes; not accepted as a certification verdict.

## First implementation slices (proposed order; reuse existing work)
1. Reconcile taxonomy and freeze family-contract schema/version, structural-vs-rendered guarantees, and compatibility. Existing stack/grid form validator remains a compatibility test; do not replace it unnecessarily.
2. Editorial narrative (LAY-EDITORIAL-NARRATIVE), page+stack: bounded article, reading width, heading hierarchy, figures and captions, navigation and source order. Refuse missing main role, invalid nested regions, orphan captions, unauthorized overlap, unsupported version. Test independently authored brief with long text/links and narrow/large-text renders.
3. Sectioned form (LAY-FORM-SECTIONED), stack+grid: extend existing structural contract only where scope is authorized, verify existing legacy fixtures, labels/field associations, error focus, peer alignment, action legality. Full conditional F# behavior is a separate real-engine obligation.
4. Adaptive navigation plus master-detail workspace; exercise split/dock and source order, preserve selected record, action and recovery on one-pane mobile fallback. Follow with board/lane (flow/repeater/stack), the Visual Engineering proposed REF-06, including real keyboard reorder alternative and semantic state. Do not let board-specific failure block unrelated editorial qualification.
5. Marketing page and product page: define bounded hero, section, CTA and variants; run existing high-end matched comparison/holdout gates before claiming high-end expressiveness. Review other families in evidence-based priority order, not a target count.

## Candidate omissions to assess (not approval to expand)
The following common tasks have no dedicated named family in the 33-family catalog, even though some primitives or related families exist. Start with contract/variant mapping, not new CSS or new primitives by default.

| Candidate | Existing related coverage | Why assess a separate contract |
| --- | --- | --- |
| Calendar / appointments / scheduling | Timeline, agenda, date-range, grid, repeater; H38 failed | Time axis, overlapping events, time zones, day/week/month, touch and keyboard changes |
| Chat / conversational assistant | Human-agent handoff, feed, conversation, composer; H7 scoped pass | Persistent composer, ordered messages, sources, streaming/progress, scroll/focus behavior |
| Gallery / media browser | Search, card-grid, mosaic, immersive preview; H5 scoped pass | Mixed aspect ratios, filters, detail navigation, responsive images |
| Account / settings / identity | Sectioned form, navigation, FCR-002 partly passed | Tabs/sections, session/recovery, security-sensitive actions and preferences |
| Authentication / onboarding | Progressive disclosure, sectioned form, startup | Step recovery, errors, keyboard focus, sign-in/create account/multi-step variants |
| Commerce discovery / cart / checkout | Product page, search, comparison, form; H37 failed | Product options, persistent totals, cart and mobile checkout; product page here focuses adoption not transactions |
| Data table / record list / CRUD | Dense operations, master-detail, search | Ordinary collection workflow, sorting/filtering/pagination, empty/loading/error/bulk actions; may be a variant rather than distinct family |
| Document review / annotation | Immersive preview, inspector, evidence path; H11 gaps | Page/thumbnails, anchored comment selection, toolbars, annotations, read order |
| Mobile task / self-service | Adaptive navigation, progressive disclosure, sticky action frame; H13 gaps | Task-oriented one-column flow, safe area, visible async status, touch and recovery; likely a cross-family variant |
| Map / spatial directory | Spatial canvas, search | Geospatial marker/list sync, accessible map alternative; consider domain extension if not reusable |
| Media playback | Immersive preview | Player controls/captions/transcript, keyboard and accessible state; domain adapter rather than arbitrary player runtime |
| Print documents | Folio independent gate | Do not count paper layouts as Forma browser qualification |

Prefer calendar, conversation, gallery, and common account/collection flows for evaluation after foundational qualification. Commercial, map and media playback should be prioritized by consumer demand. No broad migration, release or competing implementation authorized. Coordinate with active PR #234 and PR #232; use Praxis claim/derive/complete and approved work allocation before implementation. No tests or source changes claimed by this amendment.
