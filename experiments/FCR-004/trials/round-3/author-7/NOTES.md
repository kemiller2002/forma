# Notes: school visit request, Forma strict profile

Started 2026-12-28 03:19:53 UTC. Files: `page.forma`, `policy.json`, `view.json`, `build.sh` (pin, compile, verify), `out/` (compiled, plus the copied `forma/all.css`), `public/forma/all.css` (unchanged copy of the package's file), `preview.cjs`.

## Compile attempts

| # | UTC | Result |
|---|---|---|
| 0 | about 03:20 | Not a compile: the CLI's `--help` failed, "could not be built. It needs the .NET SDK 10.0 on PATH". I had not set PATH. |
| 1 | 03:21:15 | compile: 0 errors, 0 warnings. verify strict: 0 errors, 0 warnings. |
| 2 | 03:22:17, final | Same source, rebuilt after the pictures. 0 errors in both. |

The first attempt passed because I read the whole library source first, not because the documentation alone was enough.

## Pictures

`preview.cjs` stands in for the missing engine: it writes sample states into the page's bindings. It proves appearance and structure, not behaviour. `shot-390.png` and `shot-1280.png` show a refused form. I also looked at the confirmation (390) and the failed sending (1280). The empty and sending states were rendered and measured, not looked at. At 320, 390 and 1280 px no page scrolls sideways.

## Documentation and source

- Read: `docs/STRICT-PROFILE.md` (nearly all), the start of `docs/THEME-CHOICE.md`, all of `compositions/form-sectioned.forma` (both its comments and its markup), and the top of the package's own `experiments/strict/form/policy.json` and `form.view.json`, which the guide points to. No tool source read.
- Only the markup showed me: the asterisk is always written; `form-note` takes plain text only; `form-actions` takes no note; `form-confirmation` takes no button; `form-alert` cannot take focus.
- `find telephone`, `find preselected` and `find leaving` say Forma may not offer it. For the first two this is misleading: `type="tel"` and `checked` exist.
- `find date` shows `forma-date-range` (not available in strict) and nothing about how to ask for one date.
- Nothing says whether a warning on leaving the page is available.
- Copying the stylesheet beside the page and passing `--asset-root` has to be worked out from two paragraphs.

## Departures from the brief

1. **Privacy sentence.** No link inside a sentence is possible. It is now a note, "Usaremos sus datos solo para gestionar esta solicitud.", and a separate link, "Consulte nuestra política de privacidad." The words are kept, the link is longer. It stands at the end of section 4, since the actions take no text. The link's address is invented (`politica-de-privacidad.html`).
2. **"Solicitar otra visita" is a link**, not a button. It opens `page.html` again, which is empty.
3. **Reference not in bold**: the confirmation text is one plain text from the application.
4. **Asterisks** on required questions cannot be turned off, and the brief's note does not explain them.
5. **Dates are typed text**, with no calendar. `type="date"` would show the browser's own format, and the browser, not the application, would refuse a half-typed date. The expected format is first told in the error, since the brief's hint does not give it and I did not add copy.
6. **Email and numbers are `type="text"` with an `inputmode`**, so the application's messages answer, not the browser's.
7. **Failure message split**: its first sentence is the alert's title, the rest its text. The alert cannot take focus. From the end of a long page the engine should focus `title`, just above it.
8. **Leaving warning: missing.** The library has no way to declare it. The application must add `beforeunload` itself.
9. **Comments error** can clear while typing, not on leaving: the live count makes the field report at every key and there is no separate leaving event. Other fields report on change, which is when they are left.

## What the engine must do

Hear the events and project the states in `view.json`. On refusal: `hayErrores`, each `xxxError` with `xxxMensaje`, then focus `errores`. Date taken: `fechaError` with the server's words, plus `hayErrores` and focus on `errores`, which announces it. Sending: `enviando` and `botonTexto`. Failure: `envioFallido`. Success: `enviada`, then focus `confirmacion`. Answers are not projected back; they stay in the controls.

## Requirements

| # | Status | Reason |
|---|---|---|
| 1 | Partly | `lang="es"` and all words present, but the privacy sentence is split with a longer link, the reference is not bold, and unexplained asterisks are added. |
| 2 | Done (declared) | Four sections in order, each an h2. |
| 3 | Done (declared) | Visible labels, "(opcional)", `aria-required` on fields and groups. |
| 4 | Done (declared) | Radios with descriptions; clicking a description selected its option in Chromium. |
| 5 | Done (declared) | Castellano is `checked`; nothing else is. The level select shows its empty prompt. |
| 6 | Done (declared) | Rule and numbers are the engine's; field, state and message are declared. |
| 7 | Done (declared) | Text entry as day/month/year; checks and messages are the engine's. No calendar. |
| 8 | Done (declared) | Optional, with its own error state; the comparison is the engine's. |
| 9 | Done (declared) | Live count, no `maxlength`, so nothing is cut; error state declared. |
| 10 | Done (declared) | Summary is a focus target; 14 items, each linked to its field (first radio for a group). |
| 11 | Done (declared) | Text beside each field, tied by `aria-describedby` and `aria-invalid`. Not heard with a real screen reader. |
| 12 | Done (declared) | Button text and disabled state are declared; the engine must also ignore a second submit. |
| 13 | Done (declared) | Failure is a `role="alert"`; date taken shows beside the field and in the summary. The alert itself cannot take focus. |
| 14 | Done (declared) | Replaces the form, is a focus target, and has reference, address and three steps. |
| 15 | Partly | One column, no sideways scrolling at 320 px, keyboards declared, fields and buttons at least 44 px. But the summary's links are 26 px high when on one line. |

Total: 13 done (declared), 2 partly, 0 cannot. Outside the numbered list, the leaving warning is missing.
