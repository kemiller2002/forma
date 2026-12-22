# Aevor Virtual pilot, second slice: start-up and fault states rebuilt with Forma

2026-12-22. FCR-R113 of `RQ-FORMA-2026-A005` (source intake, not canonical). WI-0095. Follows `REPORT.md` (the four entry screens).

**What this is.** Aevor's loading state, failed-start state, operational-fault panel and screen-reader announcer rebuilt with Forma 2.0.0 (`screens/startup.html`), substituted into Aevor's own page at commit `4807a28` in a scratch copy, and compared with the unchanged page. **No file in the Aevor repository was changed.**

## Result

| Check | Aevor today | Rebuilt with Forma 2.0.0 |
| --- | --- | --- |
| Aevor's own browser tests: `journeys`, `accessibility` and `smoke` (Chromium) | 40 of 40 pass | 39 of 40 pass. The one failure is a test that looks for the old loading bar by class name (below). |
| Renders with a defect, of 45 (nine states at 320, 390, 768, 1280 px and 320 px at 200% text). Defects counted: split word, cut-off text, escaped content, sideways scroll, low contrast, axe violation, script error, animation under reduced motion. | 5 of 45: the four known create-screen renders, and the loading bar reaching 64 px past the screen at 320 px with 200% text | 0 of 45 |
| Forma checker on the start-up states and the four screens (`check.mjs`) | not applicable | **1 error**, 2 warnings (below) |

## The two things that do not pass

1. **One Aevor test fails because it names a class that no longer exists.** `accessibility.spec.js` "the system's reduced-motion setting stops every animation" reads the animation of `.aevor-loading__bar`. The rebuild has Forma's spinner in place of the bar, so the locator finds nothing and the test times out. The behaviour the test protects was measured another way: with reduced motion requested, no element in the rebuilt loading state has a running animation (`movingUnderReducedMotion` is empty in `evidence/startup/compare.json`). Adopting the rebuild would need that test to name the new indicator.
2. **The checker refuses the "Try again" button** (FORMA-P024: a button with no declared action). Aevor's script attaches the reload to it at run time, which the checker cannot see. Forma's own start-up pattern uses a link that reloads the page with no script (`<a class="forma-button" href="">`). The rebuild keeps Aevor's button, because Aevor's smoke test asks for a button by role. This is an owner decision: change it to Forma's reload link and the test with it, or keep the button and give the checker a way to know a start-up script owns it.

The two warnings: the failed-start title is an `h1` where Forma's pattern has a paragraph (kept, so the page still has its heading), and the policy names no view contract.

## What was rebuilt, and with what

| Aevor today | Rebuilt with |
| --- | --- |
| `#loading`: emblem, name, sliding bar, "Setting up the table…" | `forma-startup` with `forma-app-identity` and `forma-spinner` |
| `#load-failed`: emblem, heading, remembered room, advice, "Try again" | a second `forma-startup` in its `failed` state, using `forma-startup__problem` |
| `#fault`: title, message, reference | `forma-fault` (inline, error) with `forma-fault-reference`, in a narrow `forma-container` |
| `#announcer` (`aevor-visually-hidden`) | `forma-visually-hidden` |
| Mock-table banner (`aevor-banner--mock`) | **not rebuilt**: Forma has no component for an environment or mode banner |

All ids, Limen bindings, roles on the live regions and Aevor's start-up script are unchanged.

## Findings

1. **Forma has no environment or mode banner.** Aevor marks a mock table with a full-width inverse strip. Forma's fault banner is for Aegis faults and its callout is for prose. This is a missing component, left as Aevor's own markup and recorded as a gap, not substituted.
2. **Forma's start-up component models state one way and Aevor's script another.** Forma has one element whose `data-forma-state` moves from starting to failed. Aevor's script hides one panel and shows another. The rebuild uses two `forma-startup` elements so that Aevor's script is untouched. One element would be the faithful use and needs a small change to Aevor's script.
3. **The fault state has no browser path.** Nothing in Aevor's browser tests raises an operational fault, so the comparison stamps the page's own fault template with sample words. Both versions are rendered the same way; neither is the real engine raising a real fault.
4. **Forma's fault needs a severity word; Aevor does not project one.** The rebuild writes a fixed "Error", matching the error styling Aevor gives the panel today. If Aevor's faults have other severities, the engine should project it.
5. **Correction to the first report.** It said ids were identical on all four entry screens. The join screen gained one id, `join-name-hint`, for the field's description. `REPORT.md` is corrected.

## Visible differences an owner must judge

Side by side in `evidence/startup/pair-*.png`.

- **Loading.** The name is set in the interface face beside the emblem, not in widely spaced display capitals beneath it. A small spinner replaces the sliding bar.
- **Failed start.** The message sits in a bordered box with a red edge and is left-aligned; today it is centred with no box. The emblem stands alone above it.
- **Fault.** A round marker and a small "ERROR" label are added; the panel has a grey edge where today's has a red one; the reference is in a fixed-width face.
- **Height.** Both start-up states fill the whole screen (900 px of 900), where today's take 720 px, so the "Display and sound for you" panel starts below the fold.

## Limits

One author, no independent review, Chromium only. The loading and failed-start states are reached as Aevor's smoke test reaches them, by holding back or refusing the WebAssembly runtime. The fault state is a stand-in. The slow-start note of Forma's component is not used, because Aevor has no words for it. The server host and multi-device play were not exercised.

## Reproduce

```sh
node rebuild.mjs <aevor>/src/kernel/index.html <copy>/src/kernel/index.html   # screens and start-up states
# in <copy>, with Forma's dist installed as in REPORT.md:
npx playwright test --project=chromium tests/browser/journeys.spec.js tests/browser/accessibility.spec.js tests/browser/smoke.spec.js
node compare.mjs <baseline origin> <candidate origin> <out dir>
node pair-startup.mjs <out dir>
node check.mjs <out dir> <forma root> <aevor checkout>
```
