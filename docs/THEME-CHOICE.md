# Theme choice: Light, Dark or System

Forma brands and the neutral defaults ship a light and a dark theme. Without
anything else a page follows the operating-system preference
(`prefers-color-scheme`), and a page can fix one theme with
`data-forma-theme="light"` or `"dark"` on `<html>` (`docs/MARKETING-SITES.md`
§3, `docs/BRANDING.md` "Themes"). This document is the sanctioned contract for
letting a person **choose**: Light, Dark or System, remembered across pages
and visits, correct before first paint, with an accessible native control
(forma#223, `DF-FORMA-2026-0004`).

It has two parts:

| Part | What it is | Where it lives |
| --- | --- | --- |
| **Control anatomy** | `.forma-theme-choice`: a labelled native `select` (or a radio group) carrying `data-forma-theme-choice` and the `hidden` attribute | `patterns/theme-choice.html`, `forma-marketing.css` / `all.css`, the "Theme choice" catalog page |
| **Theme bootstrap** | `forma-theme-bootstrap.js`: one small classic script that applies the stored choice to `<html>` before first paint, then enables and operates the control | a separate GitHub release asset, **not** in the npm package or `dist/` |

The bootstrap is opt-in. Forma's package stays zero-runtime: a site that does
not load the bootstrap executes nothing from Forma (`DS-ARCH-004`,
`DS-PERF-002`, `ADR-0002`). Only the bootstrap's integrity manifest,
`dist/theme-bootstrap.json` (export `./theme-bootstrap.json`), ships in the
package.

## The contract

- **Attribute.** The bootstrap owns `data-forma-theme` on `<html>`. A choice of
  `light` or `dark` sets it; `system` removes it, so the existing
  `prefers-color-scheme` fallback applies. Do not also set `data-forma-theme`
  on `<html>` in the markup of a page that loads the bootstrap. Containers
  inside the page may still fix their own theme.
- **Values.** Exactly `system`, `light` and `dark`. The visible labels are
  yours: a brand names its themes in the option text or radio labels.
- **Storage.** `localStorage` under the key `forma-theme`, or under the value
  of `data-forma-theme-key` on `<html>` (use it when several sites share an
  origin and must not share a choice). `light` and `dark` are stored; choosing
  `system` removes the key. Anything else stored is read as `system`.
- **Storage unavailable.** If `localStorage` is absent, blocked or throws on
  read or write, nothing fails: the page follows the system preference, the
  control still works for the current page, and the choice is simply not
  remembered.
- **First paint.** The stored choice is applied synchronously while `<head>`
  is parsed, before `<body>` exists, so the first frame is already in the
  chosen theme on a cold load, a reload and every navigation. A page restored
  from the back-forward cache, and a choice made in another tab (`storage`
  event), are re-applied.
- **The control.** Every element with `data-forma-theme-choice` is a control.
  When the document has been parsed the bootstrap sets each `select`, and each
  radio input whose value is `system`, `light` or `dark`, inside it to the
  current choice, listens for `change`, and removes the `hidden` attribute.
  Controls inserted later are not enabled.
- **No script.** The control's markup carries `hidden`, so with scripts
  disabled, blocked, or failing, no inert control is shown, and the page
  follows the operating-system preference.
- **Native controls follow the theme.** An explicit root theme sets the root
  `color-scheme` (`light` or `dark`), so the select, its picker, scrollbars and
  other native widgets match the chosen theme.

## Consumer integration (static HTML)

### 1. Load the bootstrap first in `<head>`

Either reference the pinned release asset, or inline its exact bytes. Place it
before the stylesheets, as early in `<head>` as possible. It must be a classic,
parser-blocking script: not `type="module"`, not `defer`, not `async`.

```html
<!-- external: pin the release asset and its sha256 -->
<script src="/assets/forma/forma-theme-bootstrap.js"
        integrity="sha384-…from forma-theme-bootstrap.json…"></script>
<link rel="stylesheet" href="/assets/forma/forma-marketing.css">
```

```html
<!-- inline: the file's bytes, exactly, between the tags -->
<script>/* Forma theme bootstrap … */ … })(window, document);
</script>
```

For the inline form, copy the asset byte for byte, including its final
newline, directly after `<script>` and directly before `</script>`. Any added
or removed character changes the hash.

Download the asset from the Forma release you pin:
`https://github.com/kemiller2002/forma/releases/download/vX.Y.Z/forma-theme-bootstrap.js`,
with `forma-theme-bootstrap.sha256` (for `sha256sum -c`) and
`forma-theme-bootstrap.json` beside it. The same JSON is in the npm package as
`dist/theme-bootstrap.json`, so a site that pins the Forma tarball by digest
can verify the downloaded asset against it.

`forma-theme-bootstrap.json` carries every value you need:

| Field | Use |
| --- | --- |
| `sha256` | Pin and verify the downloaded file. |
| `integrity` | The `integrity` attribute of an external `<script>`. |
| `csp` | The Content-Security-Policy source for the inline form, e.g. `script-src 'sha256-…'`. |
| `bytes`, `formaVersion`, `choices`, `attribute`, `storageKeyAttribute`, `defaultStorageKey`, `controlAttribute` | The contract above, as data. |

The script contains no version number, so its bytes and hashes change only
when its behavior changes; check the JSON when you upgrade Forma.

### 2. Content-Security-Policy

- External file: allow its origin (`script-src 'self'`), and optionally pin it
  with `integrity`.
- Inline: add the published `csp` value to `script-src`. No `'unsafe-inline'`
  is needed. The bootstrap needs nothing else: no `connect-src`, no
  `style-src` relaxation (it sets no inline styles), no `eval`.

### 3. Place the control

Copy `patterns/theme-choice.html`, keep `hidden` and the three values, and
write your own labels:

```html
<div class="forma-theme-choice" data-forma-theme-choice hidden>
  <label class="forma-theme-choice__label" for="site-theme">Theme</label>
  <select class="forma-theme-choice__input" id="site-theme">
    <option value="system">System</option>
    <option value="light">Light</option>
    <option value="dark">Dark</option>
  </select>
</div>
```

The usual place is the site header's utility region
(`.forma-site-header__utility`) or the footer. A radio group is also operated
by the bootstrap; give it a `fieldset` and `legend` as its accessible name:

```html
<fieldset class="forma-theme-choice" data-forma-theme-choice hidden>
  <legend>Theme</legend>
  <label><input type="radio" name="site-theme" value="system"> System</label>
  <label><input type="radio" name="site-theme" value="light"> Light</label>
  <label><input type="radio" name="site-theme" value="dark"> Dark</label>
</fieldset>
```

Forma styles the `select` anatomy (`.forma-theme-choice__label`,
`.forma-theme-choice__input`); a radio group's layout is yours.

### 4. Optional: a site-specific storage key

```html
<html lang="en" data-forma-theme-key="example-site-theme">
```

## Applications using Limen

Limen loads as an ES module after parsing and cannot act before first paint,
so the pre-paint part of a theme choice cannot be a Limen effect. An
application that keeps preferences in its engine may still use this contract:
load the bootstrap, and treat the bootstrap's storage key as the single place
the preference lives (read it through Limen's `Storage` effect if the engine
needs it). Do not keep a second copy of the choice.

## Verification

- `tests/theme-bootstrap.test.mjs` (unit, Node): stored values, unknown values,
  the storage key attribute, throwing/absent storage, control enabling and
  synchronization, `change` handling, `storage` and `pageshow` re-sync, the
  script's boundary (no network, navigation, `eval`, HTML injection or inline
  style), its size budget, and that the build and the packaged manifest match
  the asset byte for byte.
- `tests/browser/theme-bootstrap.spec.mjs` (Chromium, Firefox, WebKit): the
  stored theme is on `<html>` when `<body>` is inserted and in the first
  animation frame, and is what paints while the parser is stalled mid-body;
  persistence across reload and navigation; throwing or refusing storage;
  keyboard operation of the select and a radio group; accessible name,
  announced selected option and axe (WCAG 2.2 AA) in both themes; the inline
  form under a CSP that allows only the published hash (and is blocked by a
  wrong one); and, with JavaScript disabled, no control and the
  operating-system theme.
- `tests/zero-runtime.test.mjs`: the bootstrap never reaches `dist/` or the
  packed package; only `dist/theme-bootstrap.json` does.
