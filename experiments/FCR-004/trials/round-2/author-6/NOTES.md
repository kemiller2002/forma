# Notes: office cleaning quote form, Forma 2.2.0, strict profile

Files: `page.forma`, `policy.json`, `view.json`, `build.sh`, `out/page.html`. The stylesheet the page asks for is a copy of the package's `dist/all.css` in `site/forma/`.
**No application runs this page.** `view.json` states what an application would own. In the screenshots a throwaway script (outside this folder) filled in the state names; it is not a test of Limen or of any behaviour. `Engine` below means: declared here, not written, not tested.

## Compile attempts (UTC, 2026-12-28; started 02:50:23)

| # | Time | Result |
|---|---|---|
| 1 | 02:51:51 | Refused, 2 errors: FORMA-C004 `<form-message>` needs `tone`; FORMA-C004 `<form-notice>` needs `tone` |
| - | 02:51:56 | Tool did not run: I had not exported the .NET path in that shell. My mistake |
| 2 | 02:51:59 | Compiled and verified, 0 errors, 0 warnings |

The source did not change after attempt 2. Rendered with states: editing, refused, area not covered, sending failed, sending, sent (390 and 1280) and fresh (320). Only editing is saved here.

## Documentation

- Read: STRICT-PROFILE.md, LAYOUT-CONTRACTS.md and DESIGN-CONTRACT.md. Source read: all of `compositions/form-sectioned.forma`. No F# tool source, no CSS.
- I needed the composition source, not only `describe`, to learn that titles and headings are fixed words, that required marks are asterisks on every form, and that `form-message` announces while `form-submit` does not.
- `tone` is required on `form-notice` with only `attention` or `unknown`: there is no neutral notice. `form-message` has no "in progress" tone.
- STRICT-PROFILE.md points to `experiments/strict/form/...` and `catalog/planned.json`, which are not in the package.
- The guide does not say that the page heading, intro and lead notes stay on screen after `done-from`. I saw it in the render.

## Gaps in the library, and what I did

1. **No panel beside the form.** The strict form is one column. "Prefer to talk?" stands above the form at every width, as a note and a link. On phones it is therefore above the form, not below. `form-notice` was rejected: it would mark a phone number as a warning.
2. **No link inside a sentence.** The phone number appears twice (sentence, then `tel:` link). "Read our [privacy notice]" became a separate link line. The number in the "couldn't send" message is not a link.
3. **`form-summary` title is fixed words**, so there is no count. It reads "Check your answers. Every field listed here needs your attention." A second alert carrying the count would be two messages for one state, which Forma refuses; I did not rename the state to get round that.
4. **`form-confirmation` heading is fixed words**, so there is no first name: "Thanks. We've got your request".
5. **No heading inside the confirmation.** "What you asked for" is a plain paragraph.
6. **`form-fact` cannot be conditional** and `form-when` is not allowed in the confirmation. Rows not asked or not answered say "Not asked" and "No date given".
7. **`form-checkbox-group` has no `app-required`.** Services is the one required question with no asterisk and no spoken "required" of its own.
8. **Asterisks cannot be turned off** and the brief's note does not explain them. Dropping `app-required` would remove them, and also the spoken "required", so I kept it.
9. **The intro, "Fields are required" and the call line stay above the confirmation.**
10. **No event on leaving a field.** Fields report on change, which is when a changed answer is left. The message box reports at every key, so its error could go while typing.

## My choices departing from the brief

- Start date is a native date field. A half-typed date is held by the browser, in its words, and the application's summary does not appear. A text field would avoid this but needs a format hint the brief does not have.
- Work email is a text field with an email keyboard, so the application gives the brief's messages.
- "Sending your request" is added text, because a change of button words is not announced. It shows an attention mark that is not deserved.
- `privacy.html` and the `page.html` reset link are assumed addresses. The privacy link opens in the same tab, so answers may be lost; the link has no other option.
- Visually, the space between the call link and "Your workplace" is tight. Forma's spacing; no parameter for it.

## Requirements

| # | Status | Reason |
|---|---|---|
| 1 | Partly | Three headed groups in order, field copy exact. Privacy sentence split, added asterisks, added sending words |
| 2 | Partly | All five marked "(optional)", none required. A half-typed date still blocks sending. Sending: engine |
| 3 | Partly | The question is on the page only while `regularCleaning` is true. Skipping its check and dropping an earlier answer: engine |
| 4 | Done | Only "No preference" is checked in the page. "Select a type" shows as the prompt, with an empty value |
| 5 | Partly | Field accepts both, no pattern. Treating them as the same: engine |
| 6 | Partly | Place for the count and the error, no `maxlength`, so nothing is cut. Counting and the check: engine |
| 7 | Partly | Links to each field work; focus target `check-answers` present. **The count cannot be shown.** Moving focus, keeping answers: engine |
| 8 | Partly | Text at the field and `aria-describedby` checked for three refused fields. Removing it when corrected: engine, see gap 10 |
| 9 | Partly | Exact message in place, form stays editable. The check and resending: engine |
| 10 | Partly | Button is disabled and `role="status"` text appears while `sending`. One request only, Enter included: engine |
| 11 | Partly | One text the application writes, `sentText`; either wording fits (site-visit one rendered). Choosing: engine |
| 12 | Cannot | Focus target `request-sent` present, moving is engine. **The summary always lists every row** |
| 13 | Partly | Labels always visible, no placeholders. Lowest text contrast measured 6.15:1 in the rendered states (disabled button left out). Tab reaches each control in order; arrow keys, choosing and sending by keyboard not tested |
| 14 | Partly | Number is a `tel:` link; no sideways scroll at 320 (fresh page), 390 or 1280. **The panel is never beside the form and never below it** |

Totals: 1 done, 12 partly, 1 cannot.
