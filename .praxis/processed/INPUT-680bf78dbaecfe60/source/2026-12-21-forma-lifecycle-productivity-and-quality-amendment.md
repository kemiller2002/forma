# Forma compiler readiness: lifecycle productivity, quality and interoperability amendment

Date captured: 2026-12-21
Authority: Kevin Miller requested that all 34 proposed additions be added. This is owner-approved source intake, not a claim of canonical ingestion, implementation, readiness or release.
Parent requirement: RQ-FORMA-2026-A005, FCR-R01–R50.
Related accepted decision: DF-FORMA-2026-0005 (mandatory presentation validation, optional thin composition expansion).

## Objective

Test whether Forma reduces the total intellectual and economic cost of developing, maintaining and evolving high-quality interfaces, without constraining useful expressive range. A compiler is a possible means, not the objective. Preserve the bounded initial pilot, matched A/B/C design, existing readiness gates, independent Folio gate and individual consumer approvals. No production publication, broad migration, speculative implementation or self-approved exception follows from this amendment.

The following identifiers are source locators continuing FCR-R01–R50; ingest and reconcile through Praxis before allocating or changing canonical records. Cross-references identify existing overlap so that the same evidence, rule or test need not be duplicated.

## Agent productivity and comprehension (extend R17, R24, R38, R40–R41, R48)

- **FCR-R51 — Lifecycle token consumption:** Measure total observed token usage across implementation, testing, correction and subsequent maintenance, not just initial generation. Record input/output/cache/reasoning categories when exposed, provider/model/toolchain/revision, failed attempts and missing measurements; compare equal tasks and do not substitute estimates for observations.
- **FCR-R52 — Unfamiliar-agent capability:** Test agents with no prior task-specific Forma context using only the pinned public capabilities and documentation plus equivalent briefs/assets. Measure compliant functional, accessible and visually acceptable task completion, first-pass success and discovery failures.
- **FCR-R53 — Diagnostic effectiveness:** Measure whether agents correctly repair violations on their first attempt using actionable diagnostics. Track stable rule IDs, time/attempts/tokens to repair, residual errors and regressions; include positive and negative cases.
- **FCR-R54 — Local modification:** Test whether an agent can modify existing interfaces without understanding the entire application or causing unrelated presentation changes. Isolate the requested change, compare source/rendered diffs and semantics/action parity, and record unrelated files or visual regressions.
- **FCR-R55 — Context demand:** Measure repository context retrieved for equal presentation assignments, including files, bytes/tokens where observable, tool calls and dependency/context retrieval. Compare like-for-like starting context and record unavailable telemetry.

## Creative range and visual quality (extend R21, R28–R29, R42, R47–R50)

- **FCR-R56 — Visual diversity:** Produce multiple substantially distinct interfaces from identical content, functionality and pinned Forma capabilities. At least three treatments under R49; do not count palette substitution as meaningful variation.
- **FCR-R57 — Research-backed assessment:** Evaluate generated interfaces against the applicable pinned Visual Engineering research and measurable design criteria. Record rubric version, observed geometry, hierarchy, reflow, interaction, accessible semantics and limits of subjective judgment.
- **FCR-R58 — Cross-application uniformity:** Detect excessive visual uniformity across unrelated applications while preserving legitimate consistency within an established brand/design system. Compare visual structures and reviewer assessments; distinguish repeated primitives from repeated whole-page composition.
- **FCR-R59 — Expressive composition:** Demonstrate deliberate asymmetry, visual hierarchy, negative space and unconventional composition using approved capabilities. Test responsive and accessible reading order, clipping, overlap and intent; gaps become shared enhancements or reviewed exceptions, not arbitrary CSS.
- **FCR-R60 — Blind independent review:** Obtain independent visual assessment without disclosing implementation arm to reviewers. Normalize presentation order, viewport/content and artifacts; record reviewer criteria, disagreement, sample limits and whether blinding was possible.

## Evolution and maintainability (extend R14, R35, R38–R39, R45)

- **FCR-R61 — Upgrade effort:** Measure effort to upgrade applications between pinned Forma versions, including compatibility fixes, test reruns, manual changes, elapsed time and observed tokens/cost.
- **FCR-R62 — Consumer impact identification:** Identify affected consumers when component contracts change using actual pinned manifests, usage and versioned dependency evidence; classify direct, transitive and unknown impacts.
- **FCR-R63 — Compatibility diagnostics:** Provide actionable compatibility and deprecation diagnostics with old/new contract, source location, safe replacement or migration guidance and release/expiry information. Verify version skew and fail closed for unsupported constructs.
- **FCR-R64 — Shared correction propagation:** Demonstrate a shared component correction resolving the same defect in multiple representative consumers without application-specific changes. Measure changes needed, regression results and cases where propagation is not possible.
- **FCR-R65 — Pre-change impact analysis:** Support automated compatibility/consumer impact analysis before accepting a breaking presentation change. Report affected contracts, known consumers, uncertainty, migration/rollback implications and required tests; no automatic approval.
- **FCR-R66 — Longitudinal maintenance:** Evaluate maintenance across multiple rounds of equivalent feature development, bug fixes and dependency upgrades. Capture human and agent effort, regression, rework, tests, churn, cost and capability maintenance; do not equate initial build success with lifetime benefit.

## Performance and resilience (extend R16, R26, R32, R36–R37)

- **FCR-R67 — Runtime performance:** Measure initial rendering time, layout stability, transferred assets and browser memory where supported. Record device, viewport, browser, network, cache and runtime measurement conditions; compare controlled repeated runs with baseline and report unavailable metrics.
- **FCR-R68 — Large-scale content:** Test very large representative collections, tables, documents and complex compositions, including empty and extreme content. Verify usability, accessibility, response time, memory/reflow, and native or authorized virtualization where appropriate.
- **FCR-R69 — Degraded conditions:** Verify operation with slow networks, unavailable services and interrupted runtime initialization. Tests cover appropriate loading/offline/error/retry states, recovery, meaningful fallback and no fabricated success; use mocks, not production data.
- **FCR-R70 — Output overhead:** Confirm that presentation generation introduces no unnecessary wrappers, dependencies or runtime overhead. Measure DOM structure, generated bytes and complexity relative to equivalent native HTML; justify additions for semantics, layout or accessibility and preserve the zero-runtime Forma boundary.
- **FCR-R71 — Device and assistive use:** Test representative low-powered devices or calibrated emulation, touch interfaces and applicable assistive technologies. Distinguish real-device/human assistive tests from automation or emulation; verify keyboard, touch, zoom/reflow and semantic interaction.

## Forma Studio interoperability (extend R11, R30, R34, R43)

- **FCR-R72 — Lossless supported round trip:** Demonstrate lossless round-trip conversion between supported authored compositions and Studio projects. Preserve semantic structure, slots, actions, version/pins and approved presentation intent; explicitly delimit unsupported cases and compare normalized structures/behavior, not merely byte equality.
- **FCR-R73 — Preview/export parity:** Ensure Studio previews and compiled browser output produce equivalent presentation for supported profiles, pins and states. Compare semantic structure, screenshots/geometry and action contracts; reuse one authoritative registry and validation semantics.
- **FCR-R74 — Unsupported capability reporting:** Studio must identify unsupported capabilities without silently discarding design intent. Provide stable diagnostics and safe refusal or preserved unresolved representation; test import, edit, preview and export failure paths.
- **FCR-R75 — Localized composition editing:** Support localized modifications to compositions without regenerating unrelated presentation. Validate deterministic targeted changes, stable identities, source mappings and unrelated content/behavior preservation.

## Forma and Folio integration (extend R12, R29, R34; independent Folio gate)

- **FCR-R76 — Shared semantic content:** Generate web and printable representations from a shared semantic content model for representative documents; preserve data/content ownership and provenance while using target-appropriate renderers and contracts.
- **FCR-R77 — Cross-target intent:** Preserve information hierarchy, brand identity and accessibility across web and print to the extent the target supports them. Verify semantic equivalence and appropriate target differences rather than identical pixel layouts.
- **FCR-R78 — Independent pagination validation:** Validate pagination, table continuation, figures, footnotes and document references independently of browser layout. Use Folio print profiles, deterministic outputs and multipage fixtures; check orphaned labels, missing data, overlaps and clipping.
- **FCR-R79 — Target-specific presentation:** Allow distinct web and print presentation structures without duplicating underlying content or application logic. Test one content change propagating to both targets, independently validated layouts and documented rules for target-specific metadata; do not force Folio onto a web compiler.

## Experimental integrity (extend R17, R38, R40–R46, R48–R50)

- **FCR-R80 — Model and execution replication:** Repeat appropriately matched experiments across different AI models and independent executions. Pin model/version where known, available tools/context, instructions, budgets and tasks; report sample size, variance, unknowns and model-specific effect rather than universally generalizing.
- **FCR-R81 — Independent unseen holdouts:** Reserve previously unseen tasks separately from implementation/tuning and practice fixtures. Freeze shared capabilities during scored trials and use fresh holdouts after enhancements; prevent leaking reference implementations or answers.
- **FCR-R82 — Total system cost:** Measure the full cost of the approach, including Forma itself: shared registry/components, validation/expansion tooling, test/CI, Studio integration, documentation, upgrades, exceptions and support; distinguish measured expense/effort from estimates and amortization assumptions.
- **FCR-R83 — Falsification and decision:** Establish explicit preregistered conditions under which the compiler/composition approach should be simplified, reconsidered or abandoned, including negligible advantage over validation alone, unacceptable function/quality/accessibility decline, frequent legitimate exceptions or excessive ongoing cost. Record proceed/simplify/stop/inconclusive with evidence and preserve rollback.
- **FCR-R84 — Comparative revalidation:** Repeat comparative experiments after substantial changes to models, Forma capabilities or authoring tools. Define meaningful trigger criteria and pin revisions; preserve previous results, test representative and fresh unseen fixtures, investigate regressions before extending readiness claims.

## Prioritization and evidence

Critical first evaluation priorities: lifecycle cost, agent context/comprehension, creative diversity. High priorities: cross-application upgrade propagation, independent model comparisons, Studio round-trip fidelity, shared Forma/Folio semantics. Phase exact tests and thresholds through the existing experiment rather than treating every possible target as an immediate implementation prerequisite. Prefer paired tasks and predeclared acceptance criteria; preserve failures, unknowns and dissent. No inferred savings, no assumption of accessible print unsupported by the target, and no broad readiness from one fixture.

Create a traceable mapping to every FCR-R51–R84 item when processing; preserve all source locators and any consolidation rationale. Use existing work and accepted decision rather than starting a parallel compiler. Coordinate with Forma Studio, Folio, Visual Engineering and Praxis owners before cross-repo implementation. Keep source/experiment/decision/work evidence durable; do not change current production deployments or reopen the paused merge effort without separate authorization.

Separate Praxis concurrency follow-up: the two Forma branches independently assigned WI-0079–WI-0086 and ingested overlapping requirements; investigate cross-branch intake ownership, ID allocation and stale-write prevention in Praxis rather than weakening Forma governance.
