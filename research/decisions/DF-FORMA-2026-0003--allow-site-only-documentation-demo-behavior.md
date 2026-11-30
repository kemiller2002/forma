---
id: DF-FORMA-2026-0003
title: Allow site-only demonstration behavior in the documentation site
status: accepted
type: decision-record
created: 2026-11-30
updated: 2026-11-30
tags: [architecture, documentation-site, ui-conformance, zero-runtime]
supersedes: []
superseded_by: []
related_documents:
  - docs/decisions/ADR-0002-zero-runtime-html-css-components.md
  - research/decisions/DF-FORMA-2026-0002--allow-build-stamped-runtime-version-diagnostics.md
  - requirements/QUALITY-AND-DISTRIBUTION.md
  - docs/UNIVERSAL-UI-CONFORMANCE.md
provenance:
  contributions:
    EXE-20261130T150235916Z-33f918e4:
      operations: [created]
      at: 2026-11-30T15:02:46.616Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
      reason: "Record the site-only documentation demo behavior decision for WI-0071"
---

# Context

The documentation site rendered about 240 catalog examples whose buttons
stand for application behavior (refresh, approve, sort, dismiss, submit) as
inert "static specimens". `visual-engineering/UI-LAYOUT-INTERACTION@1.0.0`
(ULI-A01, ULI-A10) prefers live demos whose every enabled action has a
declared, asserted outcome. Forma is zero-component-runtime (ADR-0002,
QD-002): no component JavaScript ships in the package. Requirement QD §8
already allows a documentation playground to use application behavior,
provided copyable pattern output stays HTML and CSS. The pilot left "whether
the documentation site may run demo scripts" as an open product decision;
the rollout owner requested it (WI-0071; the work was first proposed in PR #217, superseded after a work-item ID collision).

# Decision

The documentation site may load one site-only module, `site/demo.js`
(built to `site-dist/assets/demo.js`), on pages that render an example whose
catalog declaration says `interaction.demo: true`. It is wired only inside
elements the site build marks `data-demo`. It:

- leaves native behavior (details, popover, dialog invokers, reset, in-page
  links, constraint validation) to the browser;
- changes local presentation state for real (tab selection, pressed state,
  sorting a table, moving or removing an item);
- reports application actions in a visible demo log ("activated … this page
  sent nothing and saved nothing") instead of faking success; and
- makes no network request, never navigates, and stores nothing.

The component markup shown and copied on each page is unchanged; demo hooks
live on the site's own wrappers, never in patterns or example markup.

# Consequences

- The published `@echelon-foundry/design-system` package is unchanged: no
  file under `site/` is in `package.json` `files` or `exports`, `dist/` keeps
  `runtime.js` as its only JavaScript, and `tests/zero-runtime.test.mjs`
  fails if the demo script, its markers, or any non-allowlisted JavaScript
  reaches `dist/` or the packed tarball.
- Every demo action is declared (`announce` for the demo log text,
  `attribute` for an ARIA state) and asserted by
  `tests/site-browser/catalog-interactions.spec.mjs`; `npm run catalog:check`
  rejects demo outcomes without `demo: true` and `demo: true` without a demo
  outcome.
- Examples the script cannot serve honestly stay static with a stated reason
  (`indistinct-actions`, `application-revealed`, `canvas-layout-defect`).

# Validation

`npm run test:runtime`, `npm run site:check` and `npm run ui:conformance`
prove the package boundary, the site script allowance, and each declared
demo outcome.
