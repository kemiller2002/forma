---
id: HY-FORMA-2026-0003
title: Compiling restricted presentation source gives enforcement and authoring benefit beyond mandatory validation of canonical HTML
research_area: presentation-enforcement
status: proposed
confidence: low
created: 2026-12-21
author_agent: anthropic/claude-code
supporting_evidence: [EX-FORMA-2026-0005]
contradicting_evidence: []
related_theories: []
supersedes: []
superseded_by: []
derived_from: [INPUT-624986c6b298719e]
provenance:
  contributions:
    EXE-20261221T075931775Z-92b80d44:
      operations: [created]
      at: 2026-12-21T08:31:08.026Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
---

# HY-FORMA-2026-0003

**Statement.** For the same content, brand and gates, restricted declarative source compiled to canonical
HTML (arm C) rejects more invalid presentation and costs less to author than validated canonical HTML
(arm B), which in turn beats canonical HTML under ordinary practice (arm A).

**Falsifiers.** Pre-registered as H1 to H8 in `experiments/FCR-001/HYPOTHESES.md`.

**State after EX-FORMA-2026-0005.** Not falsified; weakly supported. Nearly all enforcement comes from
validation, which B and C share. C added one enforcement case (found after pre-registration), 42% to 58%
smaller source by bytes, and 12% fewer total tokens than B across two agent runs per arm on one fixture.
Confidence stays low until the comparison is repeated on a real route and an interactive fixture with
agents. Status stays `proposed` for that reason.
