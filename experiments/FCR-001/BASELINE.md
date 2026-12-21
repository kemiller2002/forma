# FCR-001 baseline (2026-12-21)

## Pins

| Item | Value |
|---|---|
| forma | `87b492d` (`main`), package `@echelon-foundry/design-system` 1.6.0 |
| forma-studio | `8cf78de`; pins Forma 1.0.1, echelon-theme 1.1.0, Limen 0.9.1 |
| helix-note-application | `b43b14e` (shallow) |
| aevor-virtual | `4807a28` (shallow, read only) |
| limen | `3eac420` (shallow, read only), 0.9.1 |
| folio | `645c268` |
| Toolchain | Node 22.23.5, .NET SDK 10.0.100, Praxis 3.26.0, Playwright Chromium (version recorded per capture) |

Forma `npm run build` from source: exit 0, 18 s wall (one run).

## Verified against source (not documentation)

- 185 catalog modules, 185 patterns in the catalog, 185 Figma contracts, 18 categories, 812 examples, 307 live demos. `catalog:check` passes. (`patterns/` holds 193 files; 8 are not catalog components.)
- Catalog entries carry attributes, states and accessibility notes as prose. **No machine-readable content model exists**: no allowed children, slots, nesting or required elements.
- `tools/catalog/css-hooks.mjs` derives roots, elements, modifiers and attribute values from `dist/all.css`: 210 roots, 601 classes, 43 attribute names. It is in memory only and misses 31 `data-*` names that appear only in non-class selectors or patterns.
- **No tool validates consumer HTML against a registry.** `catalog/validate.mjs` checks catalog examples only.
- Consumer CSS is already checkable in F#: `tools/SiteCssPolicy` (5 rules, exception comments) and `tools/TokenValidator`.
- The design contract (`tools/design-contract`, 202 LOC of JavaScript) validates and renders forms only. Its compatibility range is not enforced: the valid fixture declares `>=0.8.0 <1.0.0` and passes against 1.6.0.
- Rendered checks exist: `packages/conformance` (`forma-conformance` 0.3.0) and Playwright suites.
- Pinning exists: `forma.lock` with SHA-256 asset digests for marketing sites; Conditor release sets pin native CLIs by digest.
- Safe F# HTML emission exists: `src/workflow/Forma.Workflow/Markup.fs` (no raw case, refuses `on*`). A lossless F# tokenizer exists in `experiments/RLP-002/compiler/Html.fs`.
- Limen 0.9.1 has a view-contract checker (`src/tooling/view-contract.ts`) for binding names. It does not check the single-root template rule or `data-rich-*`. Neither HelixNote nor Studio ships a `*.view.json`.
- Forma Studio's exporter covers 12 components from a hand-mirrored catalog with hard-coded class names.

Full matrix: `baseline/forma-capability-matrix.json` (39 entries, produced with
tokens unbuilt; class counts above are from that run).

## Composition primitives

Implemented: stack, grid (several), split, cluster/actions (flow), spatial canvas,
site/section/hero/container (page). Partial: full-bleed (`forma-breakout`, capped),
asymmetric grids (fixed shapes only), image crop (`forma-frame`, no focal point).
Missing: repeater, layering tokens, generic overlay primitive. Planned: dock.

## Reference capture

`results/baseline/studio-live*`: the live Forma Studio landing page built with its
own pins, at 320/390/768/1280, reduced motion, device scale 1. No page overflow at
any width. The page uses 28 local classes and no `forma-*` class.

## Known limitations at start

- Firefox and WebKit are not installed here; browser evidence is Chromium only.
- HelixNote and Aevor are inspected statically; their application test suites were not run.
