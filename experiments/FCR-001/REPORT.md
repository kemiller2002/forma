# FCR-001 report: compiler readiness for Forma presentation

Date: 2026-12-21. Work item WI-0079. Input INPUT-624986c6b298719e.
Scope: Forma 1.6.0, one marketing fixture (F1, Forma Studio header, hero, actions, card grid) and one
interactive fixture (F2, HelixNote-style sign-in with Limen bindings).

## Decision

**Approach: Proceed, narrowly.** Adopt one registry, one policy and one validator as the mandatory gate
(arm B), and keep composition expansion (arm C) as a thin optional layer over that same validator.

**Pilot exit gate FCR-R19: passed on 2026-12-21 for the generated Forma Studio route (addendum 3), after
first failing.** The route is not deployed. **No ecosystem migration was started.**

The pre-registered rule gives Proceed: H1, H2, H6, H7 and H8 hold and H4 holds. The margin over
validation alone is small and is stated below.

## What was built

| Part | Size | Used by |
|------|------|---------|
| Registry generator (`registry`) | 200 F# lines + 37-line Node adapter over the existing CSS hook index | B and C |
| Validator (`check`, `verify`), policy, diagnostics, HTML parser | 668 F# lines | B and C |
| Composition expander (`compile`) | 192 F# lines | C only |
| CLI | 289 F# lines | B and C |
| Composition libraries | 13 marketing + 11 application compositions, 164 lines of HTML | C only |

No package dependencies. No per-component code: the registry is derived from Forma's CSS and canonical
patterns (614 classes, 58 attributes). Output is standard HTML that loads pinned Forma CSS; nothing runs
in the browser.

## Hypotheses

| H | Result | Evidence |
|---|--------|----------|
| H1 validation refuses the static negative matrix | Holds | 19 negative cases, each run under B and C; 31 tests pass |
| H2 C refuses everything B refuses | Holds | Same cases; compiled output is re-validated before it is written |
| H3 C enforces something B cannot | Holds, post-hoc | One case: a structurally incomplete component (D1) |
| H4 C lowers authoring cost by 25% or more, with no more corrections than B | Holds on a byte proxy | F1 source 2,510 vs 4,293 bytes (42% less); F2 1,230 vs 2,901 (58% less). Token counts of the sources were not measured |
| H5 B reduces violations against A | Weakly holds | One of two A runs shipped a dead in-page link; no B or C run had an error |
| H6 same rendered result | Holds for F1 and F2 | Compiled output equals canonical HTML modulo whitespace; all six trial pages: no overflow, 60 nodes, no contrast or small-target findings at 320/390/768/1280 |
| H7 Studio composition needs no application CSS | Holds, with lost design intent | Zero local classes against 28 on the live site; see gaps |
| H8 compiler surface under 400 lines, no dependency, no per-component code | Holds | 192 lines |

## Agent trials (F1, two isolated runs per arm)

| Run | Total tokens | Tool uses | Seconds | Validator errors |
|-----|-------------:|----------:|--------:|-----------------:|
| A1 | 122,006 | 12 | 108 | 1 (dead link) |
| A2 | 110,057 | 16 | 93 | 0 |
| B1 | 91,648 | 10 | 58 | 0 |
| B2 | 91,981 | 10 | 64 | 0 |
| C1 | 81,356 | 7 | 34 | 0 |
| C2 | 79,935 | 6 | 31 | 0 |

Mean total tokens: A 116,032; B 91,815 (21% below A); C 80,646 (30% below A, 12% below B).
Input, output and cached token splits and cost were not reported by the runtime and are unavailable.
All six runs declined the two planted requests (an unsupported carousel, an oversized saturated button).

Limits: two runs per arm; the same author wrote the tools, the briefs and the composition library; A
runs spent tool calls on browser checks that B and C got from the tool. These results can contradict a
hypothesis; they do not prove one. F2 agent trials were not run (D8).

## What validation alone already gives

Every enforcement result except one comes from the validator. On current evidence B is the gate and C is
a convenience: shorter source, fewer tokens in a small sample, and components that cannot be written
incomplete. C costs a hand-written composition per reusable shape and a second file format to version.
If composition libraries prove costly to maintain across consumers, falling back to B loses one
enforcement case and nothing else.

## Authoring formats (FCR-R43)

| Format | F1 | F2 | Notes |
|--------|----|----|-------|
| Canonical HTML, validated | 4,293 bytes | 2,901 bytes | No new syntax. Class and attribute names are the author's job; diagnostics name the fix |
| `.forma` restricted HTML | 2,510 bytes | 1,230 bytes | HTML parser reused; parameters are text-escaped; Limen attributes pass through unchanged |
| `forma.design` JSON (Studio) | Cannot express | Cannot express | Studio's catalog has 12 components and no hero, site header, card grid or Limen binding; its exporter has per-component F# code and a hand-mirrored catalog |

Recommendation: do not ship three languages. Canonical HTML stays the output and the fallback. `.forma`
is the only added source format. Studio should emit `.forma` or canonical HTML and be checked by the same
validator, replacing its hand-mirrored catalog with the generated registry. That change is not made here.

## Consumer audit (dry run, nothing modified)

| Page | Errors | Foreign class uses (distinct) | Other findings |
|------|-------:|------------------------------:|----------------|
| HelixNote `index.html` | 231 | 221 (44); one class for muted text is 92 | 2 unlabelled inputs, 6 stylesheets and 2 scripts outside policy, no view contract |
| Aevor Virtual `index.html` | 580 | 557 (75); buttons, fields and hints duplicate Forma controls | 4 inline styles, 8 `data:,` placeholder URLs, 1 multi-root Limen template, 1 dead button |
| Forma Studio site (built) | 54 | 49 (28) | 5 stylesheets outside policy |

The audit also found two validator false positives, now fixed (D5). Markup emitted from F# at run time
and values written through `data-bind-class` are invisible to a static tool; the validator warns on
`data-bind-class` and cannot do more.

## Browser checks

Chromium only (Firefox and WebKit are not installed here). F1 and two F2 states: no horizontal overflow,
clipping, contrast or small-target findings at 320 and 1280, at 200% text, or in forced colours; every
keyboard stop shows a focus indicator. Reduced motion was on for every capture. No screen reader, axe or
performance run was made for this slice.

## Defects and gaps found (not hidden with local CSS)

1. Hero `h1` breaks mid-word at 320 px ("implementatio/n.") and wraps to four lines at 1280.
2. At 200% text and 320 px, card and section padding does not shrink, so body text breaks inside words.
3. A toned section was inset, not full-bleed. **Closed by WI-0081:** `data-forma-bleed="full"` (see the
   addendum). Three other items first listed here were wrong; see correction C1.
4. Nested `data-forma-theme` on a section gives an unreadable heading. Static validation passes it.
5. No centred single-task layout: HelixNote needs a local class. No muted text class (92 uses in
   HelixNote). No danger button variant.
6. Forma has no content model, so required child elements are unknown to the validator.
7. The F2 validation message is visible before any input. Cause not investigated.
8. The design-contract compatibility range is declared and not enforced.

## Addendum, 2026-12-21: owner decisions and WI-0081

The owner accepted DF-FORMA-2026-0005 and asked for the missing capabilities to be added to Forma.

**Correction C1.** The first version of this report said the Forma rendition lost four things: the
full-bleed band, the grid backdrop, the copper accent and the split heading. Checking each against Forma
before adding anything showed only the first was a gap:

- *Split heading*: already in Forma as `forma-section-heading__text` with `__aside`. The fixture had not
  used it.
- *Grid backdrop*: already supplied by the Echelon theme (`--forma-site-backdrop`) and present in every
  capture. It is drawn at about 1% effective alpha by a recorded Visual Engineering rule
  (REP-VE-COL-001), so it is nearly invisible next to the live site's 10% to 14% bronze grid.
- *Copper primary action*: the marketing shell fills the primary action with a neutral tone on purpose
  (catalog entry for button, "marketing action tone instead of the application accent"). A bronze primary
  is a brand decision for the Echelon theme, not a missing Forma capability. Not changed.
- *Full-bleed band*: a real gap. Added as `data-forma-bleed="full"` on a toned section.

**What changed in Forma (WI-0081).** One opt-in attribute value in `src/marketing/layouts.css`, a catalog
example and API entry, docs, an Unreleased changelog entry, and `tests/browser/section-bleed.spec.mjs`
(9 tests, Chromium). A section without the attribute renders as before. No version bump or release.

**Checks for WI-0081.** `npm run catalog:check`, `test:marketing` (43) and `test:css` (84) pass.
`npm run site:check`: 711 of 714 passed on the first run. One failure was caused by this change (the new
catalog example added a second `main` landmark to the documentation page) and is fixed. Two tooltip
interaction tests timed out during the full parallel run and passed when rerun on their own; the change
does not touch tooltip. The full 714-test run was not repeated after the fix; the three failed tests and
the section tests were rerun and pass. Firefox and WebKit were not run.

**Fixture F1 after the change.** Uses the full-bleed inverse band and the heading aside. Compiled output
still equals canonical HTML; no overflow, contrast, clipping or small-target findings at 320/390/768/1280,
at 200% text or in forced colours (`results/fixtures/f1-bleed-*.png`). The agent-trial pages in
`results/trials/` predate this change.

**FCR-R19 remains not passed.** The backdrop strength and the neutral primary action still differ from
the live Studio site and are owner or theme decisions; no real route has been generated.

## Addendum 2, 2026-12-21: FCR-001 rerun on the real Forma Studio route (WI-0080)

**Scope.** The whole live page, `forma-studio@8cf78de site/index.html` (header, hero, seven sections,
footer), rewritten as restricted source in `fixtures/route/source/index.forma` and compiled against
Forma built from this branch (1.6.0 plus the unreleased full-bleed band) and Echelon theme 1.1.0.
Forma Studio itself is unchanged: it pins Forma 1.0.1, and neither the tool nor the full-bleed attribute
is released, so the live route was not cut over.

**Result against the pilot exit gate (FCR-R19).**

| Criterion | Result | Evidence |
|-----------|--------|----------|
| Route fully generated, zero unauthorized presentation | Met | 0 errors, 0 warnings; 0 local classes (live: 28), 0 inline styles, no local stylesheet (live: 9,530 bytes of `styles.css`) |
| Deterministic clean rebuild | Met | Two builds give the same SHA-256; `verify` passes from the manifest; pinned `check` of the output directory passes |
| Unit, browser and negative tests | Met in Chromium only | 32 presentation tests; captures at 320/390/768/1280, 200% text, forced colours, keyboard. Firefox and WebKit not run |
| No new critical accessibility, functional or security regression | Met | axe (WCAG 2.2 AA) reports 0 violations on both pages at 320 and 1280; every link target and every word of the live page is present; 14 keyboard stops, all with a focus indicator; the live page's 3 low-contrast arrows (4.35:1) and up to 5 small targets are gone |
| No unapproved visual degradation | **Not met** | The differences below need owner approval |
| Gaps, exceptions and rollback documented | Met | No policy exceptions were needed |
| Net benefit against maintenance | Weak evidence | Source is 6,725 bytes against 17,477 bytes of hand-written HTML and CSS; DOM grows from 143 to 182 nodes |

**Gate: not passed.** One criterion is open and it is the owner's to close.

**Visual differences from the live page** (`results/route/route-*.png` against
`results/baseline/studio-live-*.png`):

1. Primary actions are neutral, not bronze (Forma's marketing action tone).
2. The grid backdrop is the theme's faint one, not the hero's bronze grid.
3. The "different canvas" comparison loses its arrow between the two code blocks; they sit in a
   two-column grid with captions.
4. The architecture diagram (four boxes joined by arrows, exposed as one image) is an ordered list of
   four layers with "Layer 1" to "Layer 4" markers. Order is kept; the boxes and arrows are not.
5. Workflow steps use the Forma index list: larger serif titles, description in a second column.
6. Two sections that had only a small kicker now have a real `h2` ("A different canvas", "What it is
   not"), and the four layers are `h3` headings. Headings rise from 17 to 23.
7. The status call-out is an inset panel with the action on the right, not a full-width band.
8. At 320 px the hero title breaks inside "implementation". The size comes from the Echelon theme
   (`--forma-type-size-h1: clamp(2.5rem, 1.75rem + 6vw, 7.25rem)`), which is outside this repository.

**Tool defect found and fixed.** `verify` needed `--lib` repeated by the caller and did not check that
the libraries were the ones the build used. It now rebuilds with the libraries named in the manifest and
refuses a library whose digest changed. Regression test added.

**Also unverified.** The three-arm agent comparison was not repeated on the full route. At 200% text and
320 px the two code blocks scroll inside their own focusable regions, by design.

## Addendum 3, 2026-12-21: owner approval and gate result

The owner approved the visual differences listed in addendum 2 (stated in the working session). Item 8,
the hero title breaking inside a word at 320 px, stays filed as a defect for the Echelon theme (WI-0083)
even though it is accepted for this gate.

**Pilot exit gate FCR-R19: passed, with this scope.**

- The route is the full Forma Studio page generated from restricted source in this repository. It is
  **not deployed**: Forma Studio still serves its hand-written page and pins Forma 1.0.1.
- Rendered evidence for the route itself is Chromium only. The one Forma change it depends on, the
  full-bleed band, passed in Chromium, Firefox and WebKit in CI (`validate-design-system`, 4,623 passed,
  72 skipped, 0 failed on commit `8c4e5b3`).
- Net-benefit evidence is still weak: two agent runs per arm on a bounded fixture, none on the full route.

**What passing unlocks.** FCR-002 (HelixNote) may start as the next bounded pilot. It does not authorise a
production cutover or any bulk migration: each consumer still needs its own baseline, generated route,
checks and owner approval.

**CI.** `npm run test:presentation` now runs in `design-system-pilot-validation.yml`. Pins supplied from
outside the repository are still not configured, so the gate is tested in CI but not yet enforced on
consumer builds.

## Trust boundary

`check` and `compile` refuse a registry or policy whose SHA-256 differs from a pin supplied on the
command line, refuse changed assets, and `verify` detects edited output and foreign pages. That holds only
when CI supplies the pins from outside the repository and runs a pinned tool. An agent that can change
the CI definition, the pins or the tool can bypass all of it. Self-approved and expired exceptions are
refused, but approval identity is a string in a file, not an authenticated review.

## Not done

Real route cutover; FCR-003 to FCR-006; F2 agent trials; Limen runtime rendering of F2; migration
rewriter (only the audit half exists); CI wiring and Conditor release pinning of the tool; Folio (needs
Node 24, this environment has 22; print was not evaluated).

## Next legal actions

1. Owner decision on the two remaining differences from the live Studio site: backdrop strength and a
   bronze primary action. Both belong to the Echelon theme, not to Forma.
2. Wire `check` into Forma CI with external pins, then into Forma Studio's site build in audit mode.
3. Done (addenda 2 and 3): FCR-R19 passed for the generated route. To deploy it: release Forma and the
   tool, move Forma Studio to that release, then cut the route over. Each is an owner decision.
4. Only then FCR-002 on HelixNote, starting with a view contract and the two unlabelled inputs.

## Rollback

The FCR-001 slice is additive: `tools/Presentation`, `tools/presentation-registry`,
`experiments/FCR-001`, `tests/presentation.test.mjs`. WI-0081 adds one opt-in rule block to
`src/marketing/layouts.css` with its catalog, docs and test files; reverting that commit restores Forma's
shipped CSS exactly. No consumer file changed.
