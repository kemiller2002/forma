---
id: DF-FORMA-2026-0006
title: Add a strict component-first source profile beside compatibility validation; a pass of one is never a pass of the other
status: accepted
type: decision-record
created: 2026-12-22
updated: 2026-12-22
tags: [architecture, presentation-enforcement, strict-profile, composition, zero-runtime]
supersedes: []
superseded_by: []
related_documents:
  - research/decisions/DF-FORMA-2026-0005--mandatory-presentation-validation-with-optional-composition-expansion.md
  - research/requirements/RQ-FORMA-2026-A005--compiler-readiness-and-presentation-enforcement.md
  - experiments/breadth/FCR-R125-R132-RECONCILIATION.md
  - docs/STRICT-PROFILE.md
derived_from: [INPUT-01aa65b5b85349fc]
provenance:
  contributions:
    EXE-20261221T172100257Z-b76aca32:
      operations: [created, modified]
      at: 2026-12-22T14:35:27.651Z
      last: 2026-12-22T15:13:14.441Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
      reason: "Owner accepted the decision in the working session on 2026-12-22; status draft to accepted"
---

# DF-FORMA-2026-0006

Status: **accepted** by the repository owner on 2026-12-22 (stated in the working session). The direction was first approved in the source document of 2026-12-22 (FCR-R125 to R132); this record states how it relates to DF-FORMA-2026-0005. Acceptance approves the decision. It certifies nothing and authorizes no merge, release or consumer migration.

## Decision

1. **Two profiles, two claims.** DF-FORMA-2026-0005 stands: validation of authored HTML stays the mandatory gate for existing consumers, and it is now named the **compatibility** profile. A second profile, **strict** (`forma-strict-source/1`), is added beside it. Under strict, a page is compiled from approved compositions and native HTML is admitted only where a slot's declared grammar allows it.
2. **Neither satisfies the other.** Every result of the tool names the profile it establishes. `check` cannot establish strict, whatever it finds. A build manifest made under one profile is refused under the other. A consumer's policy claims the profile; a strict requirement against a permissive policy fails.
3. **No migration.** No existing consumer is moved to strict by this decision. Strict is claimed per consumer, by its policy, after its own qualification.
4. **Same tool.** Strict is a mode of the existing F# presentation tool: the same registry, policy, validator, expander and manifest. No second compiler and no browser runtime.
5. **Libraries are governed by the policy.** Under strict the libraries a build may use are the ones its policy pins by digest. A page cannot bring, inline, edit or shadow a library.

## Why

A page of raw, class-free elements that rebuilds navigation, cards, a form and a table passes the compatibility checker with no error (`experiments/breadth/strict-probe/raw-page.html`). Validation judges what markup says, not where it came from, so it cannot stop a component being recreated by hand.

## Limits

This is a structural and provenance grammar. It does not detect that two pages look alike, and it is not an HTML security sanitizer. An agent with write access to the compiler, the registry, the policy or the pipeline can defeat it. One family (editorial narrative) has a strict library; nothing is certified.
