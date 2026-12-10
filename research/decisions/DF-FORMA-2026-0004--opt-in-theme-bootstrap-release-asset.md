---
id: DF-FORMA-2026-0004
title: Own the theme-choice contract in Forma with an opt-in pre-paint bootstrap published beside the package
status: accepted
type: decision-record
created: 2026-12-10
updated: 2026-12-10
tags: [architecture, theming, zero-runtime, accessibility, distribution]
supersedes: []
superseded_by: []
related_documents:
  - docs/THEME-CHOICE.md
  - docs/decisions/ADR-0002-zero-runtime-html-css-components.md
  - research/decisions/DF-FORMA-2026-0002--allow-build-stamped-runtime-version-diagnostics.md
  - research/decisions/DF-FORMA-2026-0003--allow-site-only-documentation-demo-behavior.md
  - requirements/DESIGN-SYSTEM-REQUIREMENTS.md
  - requirements/WHITE-LABEL-AND-SKINNING.md
  - requirements/COMPONENT-CATALOG.md
provenance:
  contributions:
    EXE-20261210T202354455Z-55eb9686:
      operations: [created]
      at: 2026-12-10T20:32:55.655Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
      reason: "Record the forma#223 theme-choice ownership decision (WI-0077)"
---

# Context

forma#223 asked for a sanctioned Light / Dark / System theme choice: an
explicit choice, persistence where storage is available and harmless failure
where it is not, the correct theme before first paint on every load, an
accessible keyboard-operable control with announced state, and no inert
control without script. Forma brands already emit `[data-forma-theme]` maps
with a `prefers-color-scheme` fallback, but `docs/BRANDING.md` left selection
and persistence to the consuming application, "normally through Limen", and
every site that wanted an override had to invent its own head script and
control. The owner of Forma, Limen and the first consumer decided on
2026-12-10 (Aevor OD-WEB-003) that the reusable contract must be implemented,
released and integrated rather than worked around locally.

The issue offered three owners: Forma (a tiny pre-paint bootstrap and the
control anatomy), Limen (a synchronous pre-paint capability), or a split.

Constraints found in the repositories:

- **Pre-paint needs a classic, parser-blocking script in `<head>`.** Nothing
  else can read a stored preference before first paint on a static page.
- **Limen cannot do it.** Limen loads as an ES module after parsing, its
  `Storage` effect is requested by an engine and performed asynchronously by
  the kernel, its own placement table assigns "styling, spacing, theme" to
  CSS, and its rules forbid one-off browser calls and state outside the
  engine. A Limen pre-paint capability would be a second, synchronous runtime
  outside its kernel/engine boundary and would still need a Forma control.
- **Forma's package is zero-runtime by requirement.** `DS-ARCH-004` (consumers
  are not required to execute a design-system runtime), `DS-PERF-002` (the
  production package contains no JavaScript runtime), `ADR-0002`, and
  `requirements/COMPONENT-CATALOG.md` §12 (no catalog entry authorizes
  JavaScript inside the package) all hold, and `AGENTS.md` tells agents not to
  add JavaScript to Forma's components.
- **The theme attribute, its values and the fallback are already Forma's
  presentation contract** (`BRAND-SCOPE-003..005`), and Forma already
  distributes non-package release assets (the flat marketing CSS) with
  checksums for no-Node sites.

# Decision

Forma owns the whole theme-choice contract, in two parts kept apart:

1. **Control anatomy and attribute contract (in the package, CSS and HTML
   only).** `patterns/theme-choice.html` and `.forma-theme-choice`: a native
   `select` named by a visible `label`, carrying `data-forma-theme-choice` and
   the `hidden` attribute; fixed values `system`, `light`, `dark` with
   consumer-supplied labels; an explicit root theme also fixes the root
   `color-scheme`. Documented in `docs/THEME-CHOICE.md` and the catalog.
2. **The theme bootstrap (outside the package).**
   `src/theme-bootstrap/forma-theme-bootstrap.js`, a single self-contained
   classic script published **only** as a GitHub release asset
   (`forma-theme-bootstrap.js`, with `.sha256` and an integrity JSON carrying
   sha256, SRI and the CSP source for inline use). It applies the stored
   choice to `data-forma-theme` on `<html>` synchronously, then enables every
   `[data-forma-theme-choice]` control, persists changes to `localStorage`
   (`forma-theme`, or `data-forma-theme-key`), and re-applies on `storage` and
   back-forward-cache `pageshow`. It makes no network request, never
   navigates, injects no HTML, sets no inline style and evaluates no code.

This is an explicit, narrow exception to "Forma adds no JavaScript", in the
manner of `DF-FORMA-2026-0002` and `DF-FORMA-2026-0003`: the package's
zero-runtime guarantee is unchanged. The bootstrap is never in `dist/`, in
`package.json` `files` or `exports`, or in the packed tarball; only its JSON
integrity manifest ships (`dist/theme-bootstrap.json`), so a change to the
script changes the package and needs a version bump under the release guard.
Consumers who do not opt in execute nothing from Forma.

Limen is not changed. A Limen application may load the bootstrap and treat its
storage key as the single home of the preference, reading it through Limen's
`Storage` effect when its engine needs it.

# Consequences

- One sanctioned, tested mechanism replaces per-site head scripts.
- Forma now publishes one piece of opt-in JavaScript as a release asset; it is
  budgeted (3 KiB), boundary-scanned, unit-tested and browser-tested in all
  three engines, and documented as outside the package.
- The script carries no version string, so its bytes and published hashes stay
  stable across Forma releases unless its behavior changes; a consumer's CSP
  hash does not churn on unrelated upgrades.
- Pages that load the bootstrap must not also hard-code `data-forma-theme` on
  `<html>`: the bootstrap owns it there.
- Controls inserted after the document is parsed are not enabled; that is a
  documented limit, not a defect, and an application that renders controls
  dynamically owns their behavior.

# Rejected alternatives

- **A Limen synchronous capability.** Violates Limen's module/engine boundary
  and still needs Forma's control and attribute contract (see Context).
- **The bootstrap inside the npm package or `dist/`.** Would contradict
  `DS-PERF-002` and the packed-executable allowlist for every consumer, not
  only those who opt in.
- **A documented snippet with no published artifact.** Every consumer would
  copy and drift; a published asset with hashes is pinnable and verifiable.
- **CSS-only (`:has()` on a radio group).** Cannot persist across navigation
  or apply before first paint.

# Validation

`npm run test:runtime` (zero-runtime boundary and the bootstrap unit tests),
`tests/browser/theme-bootstrap.spec.mjs` in `npm run test:browser`,
`npm run catalog:check` and `npm run site:check` (the Theme choice page), and
the release workflow's asset checksum verification.
