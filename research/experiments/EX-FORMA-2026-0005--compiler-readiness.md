---
id: EX-FORMA-2026-0005
title: Forma compiler readiness three-arm experiment and holdout verification
research_area: agent-ui-construction
status: proposed
created: 2026-12-21
author_agent: openai/codex
tests_hypotheses: [HY-FORMA-2026-0003]
related_theories: []
inputs:
  - research/requirements/RQ-FORMA-2026-A005--compiler-readiness.md
outputs:
  - experiments/FCR-001/REPORT.md
  - experiments/FCR-001/FOLLOWUP.md
  - experiments/FCR-001/rendered/measurements.json
  - experiments/FCR-001/studio-hero.forma-studio.json
provenance:
  contributions:
    EXE-20261221T133938981Z-55b27571:
      operations: [created, modified]
      at: 2026-12-21T13:41:07.380Z
      last: 2026-12-21T13:55:28.731Z
      actor:
        kind: agent
        id: openai/codex
        provider: openai
        model: unknown
        runtime: codex
      reason: "Derive compiler readiness requirements and falsifiable experiment from full amended input"
      evidence: [experiments/FCR-001/REPORT.md, experiments/FCR-001/FOLLOWUP.md]
derived_from: [INPUT-4abda8d18b6842d2]
---

# Experiment

WI-0079 is the initial marketing slice. Freeze the input and compare A
(existing canonical HTML), B (validated canonical HTML), C (restricted
source with the same trusted gate). Pin the real source, assets and tooling;
hold content, task, brand, viewport and outcome constant. The real legacy
Studio page is a separate observational baseline, not a conforming arm A.

Evaluate the existing design JSON validator, Studio F# exporter, and
restricted HTML-compatible source rather than introducing a production DSL.
Start with header, hero and CTA, then card grid if successful. Next test
mock HelixNote auth, loading/failure, dashboard and conversation, then
Aevor mock table; separate Folio print experiment. No production data.

Predeclared gates: FCR-R19, R40–R46 and R47–R50. Use the 16-archetype matrix
in RQ-FORMA-2026-A005 and fresh holdouts across different archetypes. Test
at 320/390/768/1280 CSS pixels, enlarged text, themes, keyboard, state and
action outcomes, accessibility, geometry and visual review. Report every
negative case, bypass attempt, unsupported capability or unavailable metric.
Measure comparable maintenance/effort, not invented token or cost metrics.

Decision remains go, simplify to B, stop, or inconclusive. No broader
migration inventory or rollout before the gate; no release or deployment.

## Initial result

Inconclusive. See [FCR-001 evidence](../../experiments/FCR-001/REPORT.md).

Follow-up recovered the browser and corrected the candidate dependency pin,
but the partial candidate failed functional and visual parity. See
[FCR-001 follow-up](../../experiments/FCR-001/FOLLOWUP.md).
