# FCR-001 / WI-0079: initial compiler readiness evidence

Date: 2026-12-21. Execution EXE-20261221T133938981Z-55b27571.
Disposition: **inconclusive / blocked before rendered comparison**. No readiness
gate or production deployment has passed. No consumer working files edited.

## Pinned baseline

- Forma main: a087250fe718e8708a7b0ffda46e7e58387c97ef (contains b16756c and
  four amendments). Source package 1.6.0; not a claim about published release.
- Studio main: 8cf78deaee806fde4a832145cda7a58d4b728c95.
  Package pins Forma **1.0.1**, Echelon Theme 1.1.0, Limen 0.9.1.
  Toolchain Node 24.24.0, npm 11.21.3, .NET SDK 10.0.404, Praxis 3.26.0.
  Visual Engineering verify passed; context 1.0.1, b648cdef291d39c443ccb10215529ad69afe8b32.
- Actual checkout clean before work. Studio npm install and site:build passed.
  Studio CLI first build returned 1 with no reported diagnostics; retry
  `dotnet build tools/FormaStudio.Cli -c Release --no-restore -m:1 --disable-build-servers`
  succeeded (0 warnings/errors, 54.65 s).
- Marketing index 137 lines / 7,947 bytes; stylesheet 171 lines / 9,530 bytes;
  28 distinct class names, 0 forma-* names; 12 links. These are counts, not
  semantic conformance rates. No comparison with unequal pages.
- SHA-256 index ca65a2c41193e7a53bd9afbb0563bf615fd3f99f3d9b505daa1ebadfbba0bd48;
  styles 6bfd2d59b3501ddcfd71c3776dbb42b447e1cba3b8c3e0c5f1049bd440056ca7;
  installed Forma all.css c38f80d8dedb6b2f6a896f0200ae34a60d22c4ff28dd73422cf40d2d16c87950.

## Region inventory and initial candidate mapping (not conformance)

| Legacy region | Shared candidates in current Forma source | State |
| --- | --- | --- |
| Skip link | skip-link | not rendered |
| Site header / primary nav | site-header, site-nav | not rendered; Studio exporter lacks marketing header |
| Hero, lead, actions, facts | hero, actions, button, facts | partial Studio export of text and actions; missing hero, facts and emphasis |
| Why / card grid | section, split, surface, grid | deferred |
| Workflow steps | steps / native list | deferred |
| Comparison | section, split, semantic code | deferred |
| Architecture | shared diagram / workflow projection | deferred |
| What it is not / card grid | section, surface, grid | deferred |
| Status callout | cta | deferred |
| Footer | site footer | deferred |

## Reuse and falsification evidence

The existing Studio CLI validated the partial hero fixture with exit 0 and
exported twice, exit 0; both fragments hash
d5a6d6bbea231ccbf54f4987991f34132c3123777bb4e5b31b45b665c10c6929.
This is only deterministic partial output, not parity: the facts, heading
emphasis, header, layout and target section are absent. The source uses
the existing Studio project syntax, not a new DSL.

**Pin defect:** despite the project specifying 1.0.1, the exporter emits
dependencies on Forma 0.4.0 (tokens, foundations, components); theme 1.1.0.
Its fallback is the vendored workflow capability version. The prototype
F# strict adapter refused this actual export with FCR_EXPORT_DEPENDENCY,
exit 1 and no output file. Do not rewrite the comment to fake a passing pin.
Correct the exporter to use a verified selected release, then retest.

The existing design validator initially passed 7/7. It accepted the legacy
fixture's pre-1.0 range and did not validate textarea rows against its
published schema. A negative probe with a string containing an injected
attribute yielded no findings and rendered an event attribute. The shared
validator now checks the published integer 2–20 constraint and refuses
malformed rows before rendering. Post-change existing design suite 8/8
passed, including six invalid values and one valid control test.
The F# adapter accepts only standard mode with exact checked-out package pin
and rejects duplicate JSON members, forwards existing validator/renderer,
and publishes only a fresh file atomically after success. It refuses
exporter diagnostics rather than accepting omitted content. It is a
prototype CLI, not protected deployment infrastructure; caller-supplied
trusted tool paths, registry and dependency provenance still need enforcement.

New CLI tests 10/10 passed: deterministic native form output equals the
existing canonical pattern, no overwrite, refused stale pin, custom mode,
raw style, unknown member, unknown action, unsafe URL, injected rows,
duplicate JSON; authored markup escaped. Commands:
```
npm run test:design
dotnet build tools/PresentationCompiler -c Release -m:1 --disable-build-servers
node --test tests/presentation-compiler.test.mjs
dotnet tools/PresentationCompiler/bin/Release/net10.0/PresentationCompiler.dll studio <trusted-studio-cli.dll> 1.0.1 home experiments/FCR-001/studio-hero.forma-studio.json <new-output>
```

## Unavailable evidence and next action

Playwright launch at /usr/bin/chromium failed: /usr/lib/chromium/chromium
not found (exit 127). Browser install failed with HTTP 403 from
cdn.playwright.dev. No measurements of geometry, accessibility, keyboard,
actions, responsive states, screenshots, independent visual review, zoom,
theme, reduced/forced colors or perceived quality. No matched A/B/C
comparison, no agent token/cost telemetry, no controlled holdout, no
Limen binding verification or secured CI/runtime bypass proof. The
marketing fixture is an exploratory C arm, not an A/B/C comparison.
Form output is a compatibility probe on the shared native-form fixture,
not HelixNote auth. No local CSS, new browser runtime or production edits.

Next: fix/verify Studio export pin and repeat exact release dependency checks;
restore supported Playwright browser environment; capture actual screenshots
and semantic/action/geometry/a11y baseline at required viewports; then
compare matched A/B/C with proper hero/header/CTA composition including
facts and live link targets. Make no decision about validator-only versus
compiler until evidence supports it. Retain existing legacy site as rollback.
WI-0080–0085 remain captured, gated; no ecosystem inventory/migration yet.

## Interface breadth register (initial disposition)

| Archetype | Task | Status |
| --- | --- | --- |
| Marketing/landing | Studio hero/header/CTA | blocked: pin and browser |
| Editorial/content | long article with images/code | deferred |
| Portfolio/gallery | mixed aspect gallery | deferred |
| Commerce/catalog | mock product discovery/cart | deferred |
| Dashboard/analytics | HelixNote dashboard | deferred |
| Administrative/data-heavy | searchable collection and edits | deferred |
| Forms/assessment | HelixNote auth and conditional form | deferred (native form compatibility only) |
| Conversational/agent | HelixNote mock conversation | deferred |
| Operational workspace | master-detail triage | deferred |
| Scheduling/calendar | agenda and date selection | deferred |
| Workflow/diagram/editor | connected editable workflow | deferred |
| Media/document review | preview and annotations | deferred |
| Game/specialized interaction | Aevor Virtual mock table and hand | deferred |
| Mobile-first/self-service | narrow task flow | deferred |
| Settings/identity | preferences and recovery | deferred |
| Print/report | Folio Signal fixture | deferred, independent gate |

R47–R50 require fresh holdouts, three distinct visual treatments,
scope-specific review and evidence. No entries marked passed.
