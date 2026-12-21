---
id: EX-FORMA-2026-0005
title: "FCR-001: Three-arm comparison of presentation enforcement (practice, validation, compilation)"
research_area: presentation-enforcement
status: completed
created: 2026-12-21
author_agent: anthropic/claude-code
tests_hypotheses: [HY-FORMA-2026-0003]
related_theories: []
inputs:
  - research/requirements/RQ-FORMA-2026-A005--compiler-readiness-and-presentation-enforcement.md
  - experiments/FCR-001/HYPOTHESES.md
  - experiments/FCR-001/PROTOCOL.md
outputs:
  - experiments/FCR-001/REPORT.md
  - experiments/FCR-001/DECISIONS.md
  - experiments/FCR-001/results/
  - tools/Presentation/
  - tests/presentation.test.mjs
derived_from: [INPUT-624986c6b298719e]
provenance:
  contributions:
    EXE-20261221T075931775Z-92b80d44:
      operations: [created]
      at: 2026-12-21T08:31:08.749Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
---

# EX-FORMA-2026-0005: FCR-001

**Question.** Does compiling restricted source beat mandatory validation of canonical HTML, and does
either beat existing practice, for enforcing Forma presentation?

**Design.** One registry generated from Forma 1.6.0 CSS and patterns, one policy, one validator. Arm B
validates canonical HTML. Arm C expands named compositions to canonical HTML and runs the same validator.
Arm A has neither tool. Fixtures: F1 Forma Studio marketing composition; F2 HelixNote-style sign-in with
Limen bindings. Hypotheses, thresholds and decision rules were committed before the tools were built
(commit `819578b`).

**Checks run.** 31 node tests (19 negative cases under B and C, determinism, tamper detection, pins,
exceptions, Limen contract, compositions, escaping); Chromium captures at 320/390/768/1280, 200% text and
forced colours; six isolated agent runs on F1; dry-run audits of HelixNote, Aevor Virtual and the Forma
Studio site.

**Result.** H1, H2, H4 (byte proxy), H6, H7 and H8 hold; H3 holds on post-hoc evidence; H5 holds weakly.
Pre-registered rule: Proceed. Pilot exit gate FCR-R19: not passed. See the report for numbers, limits and
what was not done.

**Not run.** F2 agent trials; Firefox and WebKit; screen reader, axe and performance runs for the
fixtures; Limen runtime rendering of F2; any consumer cutover.
