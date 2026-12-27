# FCR-002: HelixNote sign-in, loading and failed-start states

Work item WI-0086. Requirement: `RQ-FORMA-2026-A005` (FCR-002: "HelixNote authentication and loading/failed boot states, prove Limen contract and no unauthorized CSS"). Decision in force: `DF-FORMA-2026-0005` (validation is the gate; composition expansion is an optional layer).

## Result

The bounded scope passes. HelixNote's sign-in route, written as 1,396 bytes of Forma source, compiles to a page with no local class, no local stylesheet and no inline script. The real Limen 0.9.1 kernel renders it for the engine's real view keys. It also shows three states the live page does not have: starting before any script runs, failed start, and scripting turned off.

Nothing in HelixNote was changed. This is a generated route in the Forma repository, not a cutover.

| Check | Result |
| --- | --- |
| Compile (`compile`) | 0 errors, 3 warnings (listed below) |
| Rebuild from manifest (`verify`) | passes |
| Output check with registry and policy pins (`check`) | 0 errors |
| Deterministic output | yes, byte-identical on recompile (`sha256 53b29ad5…`) |
| Local classes (`hn-*`), `<style>`, local stylesheet, inline script | none |
| Inline style | one, `--forma-container-width: 28rem`, a documented container input |
| Limen kernel status, 2 engine states x 2 widths | `running`, handshake `Compatible`, 0 console errors |
| Bound links | both resolve to the projected URLs |
| Key declaration on `#app` | the `?` key reaches the engine as a `limen.events` fact |
| axe, WCAG 2.2 AA tags | 0 violations in pre-runtime, failed, checking and signed-out states at 320 and 1280 px. Not run with scripting off, because axe needs page scripting |
| 320 and 1280 px, 200% text, forced colours | no overflow, clipping, low contrast or small targets in checking and signed-out |
| Bypass attempts | 10 of 10 refused (`results/bypass.txt`) |

Limits of this evidence:

- The engine in the Limen runs is a stand-in transport that returns a fixed projection. HelixNote's F# engine was not run. The keys and URLs are the ones the engine projects (read from the pinned source, `b43b14e`).
- The baseline captures and the 200% text and forced-colour checks use the harness's static projection, not the Limen runtime. The Limen runs cover default rendering only.
- Chromium only.
- Baseline is Forma 1.0.1 (what HelixNote pins). The generated route uses Forma 1.6.0 plus the unreleased `data-forma-fill`. Some differences below come from the Forma version, not from the compiler.

## What was built

- `source/index.forma`: the route.
- `helixnote-auth.view.json`: view contract with the engine's keys (`checking`, `signedOut`, `signedIn`, `announcement`, `loginGoogleUrl`, `loginMicrosoftUrl`) and the `key` event.
- `policy.json`: pinned registry and stylesheets; one script, `main.js`.
- `harness/limen-run.mjs`: serves the compiled page with the real Limen kernel and a stand-in engine, and records what a person gets.
- `results/baseline/`: the live page's two states. `results/generated/`: the generated route's five states.

Shared changes this pilot needed:

| Change | Where | Why |
| --- | --- | --- |
| `data-forma-fill="viewport"` on `.forma-container` | Forma CSS, catalog, tests | The live page centres its card with local CSS (`.hn-auth`). Forma had no single-task page. |
| Empty `href` allowed as the start-up screen's reload action | validator (`FORMA-P024`) | The validator refused Forma's own canonical pattern (`patterns/startup.html`). Still an error anywhere else. |
| Optional parameter inside a `style` value is left out when not given | expander | An omitted width parameter produced `style="--forma-container-width: "`. Found by the F2 fixture test. |
| `task-main` 1.1.0 (`fill`, `max`), `app-page` 1.1.0 (head slot), new `startup`, `pending-main`, `action-row`, `bound-link`, `host-setting` | `experiments/FCR-001/compositions/application.forma` | Compositions the route uses. |

The validator stayed the gate. The expander grew from 192 to 200 lines.

## States (FCR-R37)

| State | Live page | Generated route |
| --- | --- | --- |
| Before the runtime loads | blank page | app name and "Starting HelixNote" in a status region; a "still starting" note after 8 seconds, with no script |
| Runtime fails to start | blank page | alert: "HelixNote could not start. Nothing you entered has been lost. Reload the page to try again." and a Reload link |
| Scripting off | blank page | "HelixNote needs JavaScript and WebAssembly…" |
| Checking the session | plain text "Loading…" | app name and "Checking your session" in a status region |
| Signed out | card with two sign-in links | the same card with the same two links |
| Session check fails | not a state: the engine maps the error to signed out (`Update.fs`, `Error _ -> … SignedOut`) | not a state, for the same reason |

The first three use Forma's existing start-up screen (`forma-startup`). It needs three lines in the host loader: hide the screen once the kernel runs, mark it `failed` otherwise. The harness has those lines. HelixNote's `main.js` does not. That is a host change, not presentation.

A failed session check still looks like "signed out". Showing it needs a new engine key. That belongs to the application, so the route does not invent one.

## Differences from the live page

These need owner approval before any cutover.

1. Three new states (table above).
2. Checking state: name plus spinner and "Checking your session" replaces "Loading…".
3. The auth states now have a `main` landmark. The live page has none until signed in.
4. The skip link is gone from the auth states. On the live page it points at `#main-content`, which does not exist until signed in. First Tab now lands on "Sign in with Google".
5. Card heading sits closer to the card's top edge (stack spacing instead of the heading's own top margin). Not measured.
6. Sign-in links are not underlined. Attributed to Forma 1.0.1 against 1.6.0, not isolated.
7. Card width and position match: 448 px wide, centred, at 1280 px; 288 px with a 16 px gutter at 320 px.

## Gaps found

| Gap | Effect | Owner |
| --- | --- | --- |
| The live page sets the stored theme with an inline script before first paint. Inline scripts are refused. Forma's sanctioned theme bootstrap must be a classic script in `<head>` with an integrity value; the tool only emits module scripts at the end of `<body>`. | The route follows the system colour scheme. A stored light or dark choice is not applied before paint. | tool (policy script placement) |
| Policy stylesheets have no `media`. The live page loads Folio's print stylesheet with `media="print"`. | Not in this route. Needed for the signed-in views. | tool |
| `<link rel="icon" href="data:,">` is refused (`data:` scheme). | The browser requests `/favicon.ico`. | decide: allow the empty icon idiom or supply an icon |
| Ids repeated across mutually exclusive `data-if` branches are a warning (2 here, `main-content`). Exclusivity is not checked. | Relies on the engine never setting `checking` and `signedOut` together. | engine contract |
| `forma-visually-hidden` on a `div` live region is a warning: canonical patterns use it on `p`, `span`, `label`, `caption`. | None seen. The live page does the same. | Forma pattern coverage |
| Failed start, pre-runtime and failed-session states are not in any contract the tool checks. | A route can omit them and still pass. FCR-R37 is met by hand here, not enforced. | tool (WI-0082) |
| The no-script state has no automated accessibility check. | Reviewed by screenshot only. | harness |

## Cost

| Measure | Live page | Generated route |
| --- | --- | --- |
| Authored markup for these states | 804 bytes of HTML plus 2 local CSS rules (133 bytes) | 1,396 bytes of source |
| States covered | 2 | 5 |
| Output | n/a | 2,901 bytes of HTML, 46 elements |
| Compile time | n/a | about 0.16 s |

The source is larger than the live markup because it covers three more states. Like for like (checking and signed out only) was not measured. Token, effort and cost figures for authoring are unavailable for this pilot: no agent trial was run.

## Gate

FCR-002's bounded scope passes: baseline taken, canonical components mapped, vertical slice compiled and rendered under Limen, bypasses attempted and refused, gaps and costs recorded.

Not done, and not claimed:

- No change to HelixNote. It pins Forma 1.0.1; `data-forma-fill` and the tool are unreleased.
- No run against HelixNote's real engine or API.
- No Firefox or WebKit run of the pilot route.

Before a cutover of this route: release Forma with `data-forma-fill`; add the three loader lines to HelixNote's `main.js`; decide the theme bootstrap gap; get the differences above approved; run HelixNote's own browser tests against the generated page.

## Reproduce

From the Forma repository root, with .NET 10 and the Echelon theme and Limen packages installed:

```sh
npm run build
sh experiments/FCR-001/harness/rebuild.sh <echelon-theme-dist>
node experiments/FCR-002/harness/limen-run.mjs experiments/FCR-002/out <limen-dist> experiments/FCR-002/results/generated experiments/FCR-002/states/checking.json experiments/FCR-002/states/signed-out.json
npm run test:presentation
```

## The whole live page against 2.1.1 (2026-12-27)

A baseline for the signed-in views, not a migration. HelixNote at `b43b14e`, page `ui/HelixNote.Ui.Browser/wwwroot/index.html` (1,361 lines), checked with the released 2.1.1 tool, `check --audit`, compatibility profile. HelixNote was read, not changed. Raw result: `results/live-app-2.1.1.json`.

292 findings. 8 are policy findings: HelixNote has no policy, so its stylesheets and scripts are unnamed. The rest:

| Rule | Count | Meaning |
| --- | --- | --- |
| P002 | 221 | 44 local `hn-*` classes |
| P012 | 56 | a Forma class on an element its patterns do not use |
| P022 | 4 | ids repeated across conditional branches |
| P021 | 2 | an input with no label the checker accepts |
| P035 | 1 | no view contract |

What the local classes stand for, by use:

| Local classes | Uses | Forma today |
| --- | --- | --- |
| `hn-muted` (secondary text line) | 92 | gap: no standalone text role |
| `hn-list`, `hn-row`, `hn-row__head` | 52 | gap: list rows with a title, a secondary line and a trailing control. Studio's `studio-list` needs the same |
| `hn-stat*`, `hn-stats` | 26 | `forma-metric-card` exists, but not as a button |
| `hn-nav*`, `hn-planned`, `hn-tabs`, sidebar and shell | about 20 | shells exist; `forma-side-nav` is planned and not built |
| the rest (identity, chat, account menu, toast placement, print) | about 30 | not mapped yet |

Most P012 findings are layout classes on native elements that suit them (`forma-stack` or `forma-surface` on `<form>`, `<fieldset>` and `<ul>`). They are warnings drawn from what Forma's own patterns happen to use, not faults in HelixNote.

Not measured: rendering, accessibility or behaviour of the signed-in views under 2.x.
