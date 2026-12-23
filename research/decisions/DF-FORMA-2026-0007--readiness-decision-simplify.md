---
id: DF-FORMA-2026-0007
title: Readiness decision under FCR-R19 is Simplify; the compiler validates supported source, enforces compositions and contracts, and writes canonical HTML
status: accepted
type: decision-record
created: 2026-12-23
updated: 2026-12-23
tags: [architecture, presentation-enforcement, strict-profile, readiness, scope]
supersedes: []
superseded_by: []
related_documents:
  - research/decisions/DF-FORMA-2026-0006--strict-component-first-profile-beside-compatibility-validation.md
  - research/requirements/RQ-FORMA-2026-A005--compiler-readiness-and-presentation-enforcement.md
  - docs/STRICT-PROFILE.md
  - experiments/strict/trials-2026-12-22/ROUND-9.md
  - experiments/strict/form/FINDINGS.md
derived_from: []
provenance:
  contributions:
    EXE-20261221T172100257Z-b76aca32:
      operations: [created]
      at: 2026-12-23T12:47:38.000Z
      last: 2026-12-23T12:47:38.000Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
      reason: "Owner stated the readiness decision in the working session on 2026-12-23"
---

# DF-FORMA-2026-0007

Status: **accepted**. The repository owner stated this decision in the working session on 2026-12-23. This record writes it down; it adds nothing to it. It certifies nothing and authorizes no merge, release or consumer migration.

## Decision

The readiness decision required by FCR-R19 and FCR-R45 of `RQ-FORMA-2026-A005` is **Simplify**. In the owner's words:

> Record the FCR-R19 readiness decision as Simplify. Preserve the existing compiler and component-first enforcement. Limit its responsibilities to validating supported Forma source, enforcing governed compositions and layout contracts, and generating canonical HTML. Continue expanding capabilities through approved libraries rather than increasing compiler complexity. Proceed with bounded consumer qualification pilots under the remaining readiness gates.

1. **Kept.** The existing compiler and the component-first (strict) enforcement of DF-FORMA-2026-0006.
2. **The compiler's responsibilities are three.** Validate supported Forma source; enforce governed compositions and layout contracts; generate canonical HTML.
3. **Growth is by library.** New capability comes through approved composition libraries, not through more compiler complexity.
4. **Pilots proceed, bounded.** Consumer qualification pilots go ahead under the readiness gates that remain.

## What preceded it

The owner's direction earlier the same day set the first capability: governed reusable components, strict layout contracts, supported semantic content, ordinary raster images, approved SVG assets in place of unrestricted SVG authoring, and application behaviour only through the established application interfaces, with the warning not to build a browser engine or a graphics validator inside Forma.

## Evidence the decision rests on

- Nine rounds of independent adversarial trials (`experiments/strict/trials-2026-12-22`). Thirty-one of thirty-three trials found a defect and no frozen-tool round came back clean. The grammars for addresses, ids and markup held in round nine; the parts that kept failing were estimates of what a browser's renderer would do, above all for SVG.
- The SVG inspector was removed on 2026-12-23. An SVG is carried only if the policy lists its digest.
- A second family, the sectioned form, was added through a library and a layout contract and bound to the application through Limen (`experiments/strict/form/FINDINGS.md`).

## What this does not decide

- It is not a Proceed. No consumer is qualified, and the strict profile is not qualified (FCR-R121 has no record format or holdout yet).
- It does not say which consumers pilot first, or which gates each must pass. Those remain per FCR-R19 and each repository's own tests.
- It does not remove compiler features that exist. Where a later change would add to the compiler what a library could carry, this record is the reason to prefer the library.

## Open against this decision

Stated by the agent, not by the owner:

- Several checker rules added on 2026-12-23 judge behaviour a browser has (FORMA-P027 accessible names, FORMA-P028 field values, FORMA-P038 Limen events). They are small and each is held to browsers or to Limen by a test, but they are compiler complexity. Whether each stays in the compiler under point 3 has not been asked.
- `Shape.fs` (round nine) predicts how a browser's tree builder re-nests a page. It is the same kind of estimate that failed for SVG, on a much smaller and better specified surface.

## Rollback

The decision is a scope statement. Reversing it is a new decision record; no code depends on this file.
