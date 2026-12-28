# Notes: Sperrmüll abholen lassen

Start 01:43:49, first clean compile 01:46:08 (UTC, machine clock): about 2.3 minutes.

## Compile attempts
| # | Time | Exit | Result |
|---|---|---|---|
| 1 | 01:45:55 | 3 | FORMA-P062: 5 `message` regions, contract allows 0 to 3 (summary, three refusals, success). The limit was already known from the contract; compiled to confirm it. |
| 2 | 01:46:08 | 0 | 0 errors, 0 warnings, after merging the three refusals into one alert |
| 3 | 01:46:25 | 0 | Unchanged source, compiled over the previous out/ |

`verify --profile strict` exits 0, with the pinned stylesheet copied to out/forma/all.css.
Delete `out/forma` before compiling again: STRICT-PROFILE.md says a build only replaces a directory whose manifest lists everything in it (not tried).

## Requirements
| # | Status | Reason |
|---|---|---|
| 1 | partly | German copy, `lang="de"`. "Wird gesendet" cannot be shown: `form-submit` only disables the button. |
| 2 | done | A headed section before the first question. It is paragraphs, not a marked-up list or a box: the section takes no list. |
| 3 | done | Four headed sections in order, after the information section. |
| 4 | done | Seven labelled fields starting at 0. Text fields with a numeric keypad; 0 to 12 is the application's check (`form-field` has no min, max or step). |
| 5 | cannot | No composition shows projected text outside an error, alert or outcome. The running total is left out, not faked. |
| 6 | partly | State and message are declared, but there is no group for the quantities, so the total's message sits beside the first kind (Sofas und Sessel). |
| 7 | partly | Five German dates, one choice. **They are example data written at compile time**; only 12 January is from the brief. No repeated or projected radio exists, so the service cannot supply them at run time. |
| 8 | cannot | Sections, groups and the button cannot be conditional, and the layout requires a button. Nothing stands in for it: the no-dates message is absent. |
| 9 | partly | Summary, a link per field and messages beside fields are declared. Focus on the summary is left to the application (`tabindex="-1"` is there). The confirmation box gets a message but no `aria-invalid`. |
| 10 | partly | The message can show at the date question and other answers are untouched. The page cannot clear the chosen radio or offer refreshed dates. |
| 11 | partly | One alert for three refusals. Only the technical fault has its exact heading. For the other two, the heading and text run together in `ablehnungText` under "Ihre Anmeldung wurde nicht gesendet", which is not quite what happened: it was sent and refused. |
| 12 | done | Both unticked; only the confirmation has an error state. |
| 13 | partly | Exact heading and one projected paragraph that can hold the facts. No summary rows, bold, "Termin absagen" heading, link or focusable heading, and the form is not replaced. |
| 14 | done | No sideways scroll at 320, 390 and 1280, also with every message mounted by a test script. |
| 15 | done | Lowest computed text contrast 6.15:1 (solid backgrounds, 390 px); every Tab stop reached and changes appearance on focus. |

## Workarounds
- No control is `required` and the e-mail field is `type="text"` with `inputmode="email"`. Otherwise the browser stops the submit with its own bubble, so the brief's summary never appears. Cost: screen readers get "required" only from the note at the top.
- `form-consent` is always `required`, so the reading confirmation is a one-box `form-checkbox-group`. A legend is compulsory; it reuses the brief's "Das nehmen wir nicht mit".
- The 300-character limit is the application's check: `form-textarea` has no maxlength.
- `datenschutz.html` is a placeholder address.
- No engine was run. Error, refusal and success states were only checked for layout.

## What misled me or was missing
- The view contract's format is not in the package docs (they point to "Limen docs/28"). I took it from `Policy.fs`; the value types in view.json are my guess and the tool does not check them.
- STRICT-PROFILE.md's policy example shows no `stylesheets` or `viewContract`; also found in `Policy.fs`.
- `find` and `describe` cover CSS classes, not compositions, and need `--registry`. `find stepper` offers `forma-numeric-stepper`, which no form composition exposes.
- The three-message limit is in the layout contract, not in the library file.
- STRICT-PROFILE.md does not say that `required` conflicts with an error summary.
- The compiler does not copy or mention the stylesheet, so out/ alone is unstyled.
- P062's message was exact and helpful.
