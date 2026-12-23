# Aevor Virtual pilot, first slice: the four entry screens rebuilt with Forma

2026-12-22. FCR-R113 of `RQ-FORMA-2026-A005` (source intake, not canonical). WI-0095.

**What this is.** Aevor Virtual's landing, create, join and not-found screens rebuilt with Forma 2.0.0 components, run with Aevor's real F# engine in the browser, and compared with the unchanged screens. Everything was done in a scratch copy. **No file in the Aevor repository was changed**, nothing was pushed there, and nothing here is a qualification or an approval to adopt.

## Result

| Check | Aevor today | Rebuilt with Forma 2.0.0 |
| --- | --- | --- |
| Aevor's own browser tests (`journeys.spec.js`, `accessibility.spec.js`, Chromium, real engine in practice mode) | 36 of 36 pass | 36 of 36 pass |
| Events, headings and element ids on each screen | reference | Events and headings identical on all four screens. Ids identical on three; the join screen gains one, `join-name-hint` (corrected 2026-12-22: this row first said ids were identical on all four). |
| Renders with a split word, cut-off text, escaped content, sideways scroll, small target, script error or axe violation (6 screen states at 320, 390, 768, 1280 px and 320 px at 200% text: 30 renders) | 4 of 30 (14 split words, all on the create screen at 320 px) | 0 of 30 |
| Forma checker, on the four screens alone (`check.mjs`) | not applicable | 0 errors, with the identity extension approved until 2027-01-05. (Before the extension mechanism: 23 unknown-class errors.) |

The rebuilt screens work and measure clean. The checker accepts them while the identity extension's approval lasts, and they look different from today's screens in ways an owner has to judge. Both are below.

## What it took

- **Markup.** `screens/*.html` hold the four screens; `rebuild.mjs` substitutes them into Aevor's own `index.html` at commit `4807a28`, leaving the table and the print view untouched (the start-up states were rebuilt later: `STARTUP.md`). Every Limen binding, event name and id is kept.
- **One change to Aevor's stylesheet.** `a { color: … }` in `aevor.css` became `a:not(.forma-button) { … }`. Without it the label of the primary link-button is invisible (see finding 1).
- **Forma 2.0.0** in place of 1.0.1 in the scratch copy's `node_modules`.

## Findings

Each is a gap in Forma or in the gates unless it says otherwise.

1. **A consumer's unlayered CSS silently beats Forma.** Forma's rules are in cascade layers, so Aevor's plain `a { color: accent }` overrode the button's text colour: "Create a room" rendered accent on accent, unreadable. Aevor's 36 tests, axe and the rendered measures all passed with the label invisible. *Gate gap:* nothing measures text contrast as rendered. *Adoption cost:* a page that mixes its own global element rules with Forma components must scope them.
2. **Brand presentation had no accepted home; it now has a mechanism and no approval.** The wordmark, emblem, rule, frame and art are Aevor's identity and have no Forma component. They are now declared in a presentation extension (`extension/aevor-identity`, nine classes, `docs/PRESENTATION-EXTENSIONS.md`). The owner approved `aevor-identity` 0.1.0 on 2026-12-22 for two weeks (to 2027-01-05), so the checker now accepts the four screens with 0 errors and reports the extension once. From 2027-01-06 the page fails again until the extension is reviewed. The same person owns Forma and Aevor Virtual, so this is an owner decision, not an independent review.
3. **No lead paragraph.** Forma has no component for an introductory paragraph. `aevor-lead` has no rule in Aevor's stylesheet either, so the rebuilt screen uses a plain paragraph.
4. **No compact page header.** Aevor's header is one row: emblem, title, Back. Forma's record header is a bordered block that stacks; the pilot uses a cluster instead, and Back wraps under the title on a phone.
5. **Rule number clash, fixed.** The rule added after round 5 for a page-level key inside a list item had taken the number of an existing warning (`FORMA-P035`). It is now `FORMA-P037`.
6. **The checker refused Limen's image placeholder, fixed.** `src="data:,"` on an image that also carries `data-bind-src` is the placeholder Limen replaces; the checker now allows exactly that.
7. **An invalid status value rendered as "info", caught.** `data-forma-status="error"` is not a value; the message showed the info glyph. The checker reported it (`FORMA-P011`); the value is `danger`.
8. **Inline message split its lead word at 200% text on a phone, fixed.** Surface padding and the glyph's indent left 114 px for a 123 px word. In a region under 20rem the surface's padding now shrinks and the glyph joins the first line.
9. **Side effect of 8, recorded and not fixed.** With the smaller padding one rail example now breaks an identifier (`0x4f2a…91`) across lines in a 240 px column. It is in the sweep baseline, which now holds 33 components.
10. **Double gutter.** Aevor's page wrapper and Forma's container each add a side gutter, so the rebuilt column is narrower (at 320 px and 200% text, 192 px of 320). A composition matter for the full adoption, when the wrapper would be rebuilt too.

## Visible differences, accepted by the owner

The owner saw the side-by-side images and accepted every difference below on 2026-12-22 ("Accept all"). Forma is not changed to match today's look. This accepts the appearance of these four screens only; it is not an independent review and does not authorize changing the Aevor repository.

`evidence/pair-*.png` put each screen side by side. The rebuilt screens differ in these ways:

- Buttons are their natural width; Aevor's fill the card.
- The error is a line with a glyph and the word "Problem:"; Aevor's is bold red text with a red bar.
- Fields have a thinner outline and a hint above the input; Aevor's hint is below.
- The create screen's header has no double rule under it, and Back sits under the title on a phone.
- Screens are taller: 866 against 749 px for the landing screen at 390 px, 475 against 370 px for create.
- A pale band shows above the page (the body background differs under Forma 2.0.0).

## Since this report

The invisible button label is now caught. The rendered gate measures text contrast (`tools/render-check/measures.mjs`, `lowContrast`), and `tests/browser/render-check-contrast.spec.mjs` reproduces this pilot's case: a consumer's unlayered `a { color }` on a Forma primary button is reported as 1.00:1. The measure was not run on the Aevor page itself, because the gate uses a stand-in engine and Aevor's page starts its own.

## Limits

- One model authored the rebuild; no independent author, no blinded review.
- Chromium only. Aevor's Firefox and WebKit projects were not run.
- Practice mode runs the real engine in the browser. The server host, PostgreSQL store, multi-device polling and the p95 target of the first-playable document were not exercised.
- Start-up, loading-failed and fault states were not rebuilt and still use Aevor's classes.
- No cost measurement: tokens were not recorded.

## Reproduce

```
./dev build                                   # in a copy of aevor-virtual at 4807a28
node rebuild.mjs <aevor>/src/kernel/index.html <copy>/src/kernel/index.html
# replace <copy>/node_modules/@echelon-foundry/design-system/dist with Forma's dist, apply the one-line aevor.css change
npx playwright test --project=chromium tests/browser/journeys.spec.js tests/browser/accessibility.spec.js
node compare.mjs http://127.0.0.1:4321 http://127.0.0.1:4421 <out>   # each origin: python3 -m http.server at the checkout root
```
