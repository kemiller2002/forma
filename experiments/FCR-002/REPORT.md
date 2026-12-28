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

A baseline for the signed-in views, not a migration. HelixNote at `b43b14e`, page `ui/HelixNote.Ui.Browser/wwwroot/index.html` (1,361 lines), checked with the released 2.1.1 tool, `check --audit`, compatibility profile. HelixNote was read, not changed. HelixNote is a private repository and this one is public, so the raw result, which lists its page structure, is not kept here.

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

## The whole live page with Forma 2.2.0 only (2026-12-27)

A test of whether Forma has the parts HelixNote needs. It is not a migration. HelixNote at `b43b14e` was read and copied, not changed. The candidate is the packed 2.2.0, not yet released.

### Findings

| | 2.1.1, no policy | 2.2.0, page unchanged | 2.2.0, page rewritten |
| --- | --- | --- | --- |
| Total | 292 | 246 | 16 |
| P002 local class | 221 | 221 | 0 |
| P012 class on an element the patterns do not use | 56 | 20 | 11 |
| P022 id repeated across branches | 4 | 4 | 4 |
| P021 input with no accepted label | 2 | 0 | 0 |
| P006, P009 policy | 8 | 1 | 1 |
| P035 no view contract | 1 | 0 | 0 |

The first column had no policy and no view contract. The other two have both, so part of the drop from 292 is set-up, not Forma. The policy pins the real files. The view contract's keys and kinds were taken from what HelixNote's own F# engine projects across its binding-test session. Its event names were copied from the page, so the check says nothing about whether the engine accepts each event.

The one policy finding is the inline script that sets the theme before first paint.

### The rewrite

`app.css` is not loaded and no CSS was added. The rewritten page was given to the owner and is not kept here. All 992 `data-*` attributes are the same, in the same order and inside the same templates. Ids, names, ARIA attributes and the 490 runs of text are the same. The only differences are 19 added `role="list"`, which the item-list pattern asks for, and the removed stylesheet link. Some elements changed to the ones the patterns use, for example `aside` to `div` on a toast.

`hn-muted` (92 uses), the list rows and the navigation, the three largest groups in the baseline, now have a Forma part.

### Gaps

Ranked by the number of places in the page that need them. None was worked around with CSS.

| Gap | Places | Smallest markup wanted |
| --- | --- | --- |
| List rows have no separation. Rows of records run together without the card each had | 14 lists | `<ul class="forma-item-list" data-forma-rows="separated">` |
| A statistic that is also a button | 8 | `<button class="forma-metric-card">` with `__label` and `__value` as spans |
| A page title beside a command shrinks to 1.25rem, so an `h1` with a button is smaller than one without | 8 | the toolbar title keeps its heading level's size |
| Side navigation is only allowed on links and `h2` labels. It works on buttons, but the checker warns | 4 links, 5 labels | `<button class="forma-side-nav__link">`, `<p class="forma-side-nav__label">` in a pattern |
| A main line of text in a row, below the title. It now sits beside the title | 3 | `<p class="forma-item-list__body">` |
| A status in a row's trailing part is stretched to the height of the buttons, and looks like one | 3 lists | the trailing part centers what is not a control |
| Text whose line breaks matter, in the reading font, that wraps | 2 | `<pre class="forma-preserved-text">` |
| An input that takes the rest of a row, with its button beside it | 1 | `<div class="forma-cluster"><input data-forma-grow>` |
| Navigation that folds at phone width when the engine owns the open state | 1, on every screen | `<button aria-expanded aria-controls>` before a `forma-side-nav`, hidden when there is room |
| Vertical tabs. In a sidebar the tab strip scrolls sideways and can hide the selected tab | 1, on every topic screen | `<div class="forma-tabs__list" aria-orientation="vertical">` |
| Shell header content at the end of the bar | 1, on every screen | `<div class="forma-app-shell__header-end">` |
| A menu panel the engine opens. `forma-menu` needs the browser's popover | 1 | `<div class="forma-menu" data-forma-open>` under its button |
| Chat turns with no visible speaker. `forma-turn` keeps a column for one | 1 | `<li class="forma-turn">` with only `__content` |
| Content that is only for print, and hides the rest when printing | 1 | `<div class="forma-print-only">` |
| A compact row of counts from a key-value list | 1 | `<dl class="forma-key-value-list" data-forma-arrange="grid">` |

Two smaller points. The shell fills the window's height only as a direct child of `<body>`; under Limen it sits inside the application's root element. The shell's navigation is 13rem wide where HelixNote uses 17rem, so "Not available yet" wraps.

### Rendering

17 signed-in views, before and after, at 1440 and 390 pixels, light and dark: 136 renders in Chromium. They ran Limen 0.9.1, HelixNote's own `kernel.js` and its real F# engine. The engine ran as a .NET process, not as WebAssembly, and the API was scripted. Every render started and logged no error.

- **Sideways overflow:** none before. After, the generated report only: 236 pixels at 1440 and 990 at 390. The cause is the preserved-text gap.
- **axe, renders with a finding:** 32 before, 28 after. The toast finding is gone. Heading order (20) is HelixNote's own and unchanged. New findings are on the report screen only, where the print document now shows on screen.
- **Phone:** the main content starts at 1,567 pixels, not 396, on most screens. All navigation shows, because nothing folds it. This alone would stop a cutover.
- **Better:** the current section is now marked in the navigation. Before, nothing visible marked it.
- **Worse:** statistics are flat buttons, chat is a numbered list, page controls moved to the left of the top bar, and "Browse sections" shows on wide screens where it does nothing.

### Not checked

- WebAssembly, the real API, Firefox, WebKit, forced colors, enlarged text and keyboard use.
- Printed output. By reading, printing a report would now print the application too.
- HelixNote's own tests against the rewritten page.
- Screens not in the 17. The checker read their markup; nobody looked at them.
- Whether the engine accepts each event name.
- By eye: 11 of the 17 views were looked at, not in every width and theme.

### After the gaps were filled in Forma (2026-12-28)

Twelve of the fifteen gaps above were filled in Forma 2.2.0 and used in the same trial page. Vertical tabs, a menu the application opens, and print-only content are listed as planned in `catalog/planned.json` and are not built.

| | Before | After |
| --- | --- | --- |
| Findings | 16 | 6 |
| Phone: where the main content starts | 1,567px | 429px, 503px on topic screens |
| Sideways overflow, 68 renders | the report, 990px | none |
| axe, renders with a finding | 28 | 28 (heading order, HelixNote's own, and the print document) |

The six left are ids repeated across branches (4), the inline theme script (1) and a validation title on an `h3` (1). What "Not checked" lists above is still not checked, so this is evidence that Forma has the parts, not that HelixNote is ready to change over.

### Third round: the last gaps, and the checks that were missing

Forma gained vertical tabs, a menu the application opens, and content for paper only. The trial page now uses them. It has no style sheet of its own and no inline style. The engine was the application's real one, published to WebAssembly; only its API was scripted.

| Check | Result |
| --- | --- |
| Strict checker | 1 error (the application's own inline script), 5 warnings |
| Firefox and WebKit, desktop and phone, 68 renders | no overflow, no clipped content, no console error |
| Forced colors; 200% text on a phone, 43 renders | no overflow; one Forma fault found and fixed |
| Keyboard, 14 views | every stop shows a focus mark; the menu opens, is reached and closes |
| Report printed to PDF from Chromium | only the report, in dark ink; one Forma fault found and fixed |
| The application's own interface, conformance and contrast tests | original page 74 of 74; rewritten page 59 of 74 with the tests unchanged; 74 of 74 with new selectors, the new version number and the header fix |

Of the 15 failures with unchanged tests, 11 looked for classes or a version that the rewrite changed. Four were one real Forma fault, header controls of unequal height. The renders were made before the last Forma fixes; the keyboard walk, the PDF and the adapted tests were repeated after them.

Not checked: the real API, real devices, a screen reader, printing from Firefox or WebKit, and one of the application's test files. The trial is a local copy; the application itself is unchanged and still needs its own work before a cutover.
