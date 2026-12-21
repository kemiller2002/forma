---
id: DF-FORMA-2026-0005
title: Make presentation validation the mandatory gate and keep composition expansion as an optional thin layer; do not start ecosystem migration
status: accepted
type: decision-record
created: 2026-12-21
updated: 2026-12-21
tags: [architecture, presentation-enforcement, compiler-readiness, zero-runtime, migration]
supersedes: []
superseded_by: []
related_documents:
  - experiments/FCR-001/REPORT.md
  - experiments/FCR-001/DECISIONS.md
  - research/experiments/EX-FORMA-2026-0005--fcr-001-three-arm-presentation-enforcement.md
  - research/requirements/RQ-FORMA-2026-A005--compiler-readiness-and-presentation-enforcement.md
  - docs/decisions/ADR-0002-zero-runtime-html-css-components.md
derived_from: [INPUT-624986c6b298719e]
provenance:
  contributions:
    EXE-20261221T075931775Z-92b80d44:
      operations: [created]
      at: 2026-12-21T08:31:09.348Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
    EXE-20261221T083733795Z-89ff9d95:
      operations: [modified]
      at: 2026-12-21T08:37:34.760Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
      reason: "Owner accepted the decision in the working session on 2026-12-21; status draft to accepted"
    EXE-20261221T094555793Z-3e8d647d:
      operations: [modified]
      at: 2026-12-21T12:34:10.371Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
      reason: "FCR-R19 passed for the generated Studio route after owner approval of visual differences on 2026-12-21"
---

# DF-FORMA-2026-0005

Status: **accepted** by the repository owner on 2026-12-21 (stated in the working session; pull request forma#233). Recorded by the agent that ran FCR-001.

## Decision

1. **Approach: Proceed, narrowly** (FCR-R45). One generated registry, one policy and one validator are the
   enforcement gate for every consumer (arm B). Composition expansion (arm C, 192 F# lines over the same
   validator) is kept as an optional authoring layer.
2. **Pilot exit gate FCR-R19: passed on 2026-12-21** for the generated Forma Studio route, after first
   failing. The owner approved the visual differences. Scope: generated in the Forma repository, not
   deployed; route captures in Chromium only (`experiments/FCR-001/REPORT.md`, addenda 2 and 3).
3. **Ecosystem migration: not started.** The next bounded pilot (FCR-002) may begin; every consumer still
   needs its own baseline, generated route, checks and owner approval before cutover.

## Why

- Every refusal in the negative matrix except one comes from the validator. Validation is the part that
  enforces; it must exist first whichever way authoring goes.
- Expansion is cheap, has no dependency and no per-component code, and its output is re-validated, so
  keeping it does not widen the trust boundary.
- Its measured advantage over validation alone is small and comes from two agent runs per arm on one
  fixture.

## Alternatives considered

- **Validation only (Simplify).** Loses structural completeness and shorter source. Chosen as the fallback
  if composition libraries prove costly across consumers.
- **JSON design contract as the source.** Cannot express the fixtures today and needs per-component
  exporter code.
- **Stop.** Not supported: the bounded composition needs no application CSS, and the gaps are shared
  Forma capabilities.

## Limits of enforcement

The gate holds only when CI supplies registry and policy pins from outside the repository and runs a
pinned tool. An agent with rights over CI, pins or the tool can bypass it. Static checks do not see
markup emitted at run time or values written through `data-bind-class`, and they did not catch the visual
defects recorded in the report.

## Revisit when

FCR-001 is rerun on the real Studio route; an interactive fixture has agent trials; or composition
libraries exceed what one maintainer can keep in step with Forma releases.
