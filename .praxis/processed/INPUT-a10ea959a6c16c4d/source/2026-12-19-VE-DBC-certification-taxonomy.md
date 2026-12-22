# Pending Praxis intake: Design by Construction certification taxonomy (from Visual Engineering)

**Status:** Unprocessed source material. This is **not** a canonical requirement record, work item, approved decision, or proof of implementation.

- Submitted for later Praxis ingestion: 2026-12-19
- Target repository: `kemiller2002/forma`
- Originating repository: `kemiller2002/visual-engineering`
- Originating records: `RQ-VE-2026-E604` (Design by Construction certification matrix and evidence methodology), work item `WI-0026`, backlog items `WI-0031` and `WI-0032`
- Source: visual-engineering pull request #53, commit `3d791da` (`content/layouts/certification/`). The suite there is **proposed**; the Visual Engineering owner has not accepted it.
- Related Forma record: `RQ-FORMA-2026-A001` (Forma Design by Construction), which states that cross-repository certification of twenty diverse layouts remains proposed follow-up work.

## Ingestion instructions

Use the supported `praxis inbox claim`, `praxis inbox derive`, and `praxis inbox complete` lifecycle. Check for existing or duplicate work first. Derive requirements, questions, or decisions according to this repository's governance; do not mark anything accepted or complete on the strength of this document. Per the Design by Construction input, track resulting work in repository-local Praxis work items, not GitHub issues.

## Why this is addressed to Forma

The Design by Construction input says the contract and schema owners must agree on the layout model taxonomy and compatibility rules before consumer enforcement, and that Visual Engineering owns the certification matrix and evidence methodology. Visual Engineering has drafted the matrix using Forma's published vocabulary. Forma owns the contract it is expressed in.

## What Visual Engineering observed in Forma

At Forma commit `88a533b402917785396555d6e672bd81674870db` (design system 1.6.0):

- `node tools/design-contract/cli.mjs validate` exits 1 with a specific diagnostic for each of the five fixtures under `examples/design/invalid/` and exits 0 for `examples/design/valid/customer-form.forma-design.json`.
- `contracts/design-capabilities.json` lists nine `catalogLayoutModels` (stack, grid, split, dock, flow, canvas, overlay, page, repeater) and two `formLayouts` (stack, grid).
- `docs/DESIGN-CONTRACT.md` describes a contract whose root is a form.

## Requests

- **VE-DBC-FORMA-1 (taxonomy agreement).** Confirm, amend, or reject the nine layout models as the shared taxonomy for the reference suite, and the fifteen behavior terms the suite uses: data-binding, computed-values, validation, conditional-visibility, state-dependent-commands, async-feedback, drag-drop, reorder, resize, docking, virtualization, keyboard-navigation, specialized-content, pagination, safe-area. Traces to VE-DBC-009, 013, 014, 015 in `RQ-VE-2026-E604`.
- **VE-DBC-FORMA-2 (meaning of "representable").** State which reading Forma supports for the target "100% of reference layouts representable via documented APIs": (a) a hand-authored documented catalog pattern counts, or (b) only a contract document that can be validated before rendering counts. Under (b), 21 of the 22 proposed references are not representable in `forma.design` 1.0.0 and one is partly representable. Traces to VE-DBC-019.
- **VE-DBC-FORMA-3 (structural contracts beyond forms).** For each of split, dock, flow, canvas, overlay, page, and repeater, state whether a structural contract with refusable invalid fixtures is planned, out of scope, or not possible, so that prevention class PRV-15 can move from `unknown`. Traces to VE-DBC-005, 009, 010.
- **VE-DBC-FORMA-4 (family mapping review).** Fifteen references name a candidate Forma family (for example dashboard to `LAY-ANALYTICAL-DASHBOARD`, kanban board to `LAY-BOARD`, visual workflow editor to `LAY-SPATIAL-CANVAS`, financial ledger to `LAY-DENSE-OPERATIONS`). The mappings were made by name and description and are unverified. Correct any that are wrong. Traces to VE-DBC-017, 018.
- **VE-DBC-FORMA-5 (first non-form reference).** Visual Engineering proposes building reference REF-06 (kanban board: flow, repeater, stack; data binding, drag and drop with a keyboard alternative, reorder, state-dependent commands) with documented Forma APIs as the first certification, and recording evidence in the UI conformance and visual review record forms. Say where that work should live and who owns it. Traces to VE-DBC-018, 020.

## Acceptance for this input

- Each request has a recorded answer, decision, or question in Forma's own records, citing this input.
- No answer is reported back to Visual Engineering as agreement unless a Forma record says so.
