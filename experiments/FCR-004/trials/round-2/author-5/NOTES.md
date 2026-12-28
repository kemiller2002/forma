# Notes: apply to rent a home, Forma strict profile

Seven sources, one per screen: `page.forma` (start), `step-1` to `step-5`, `check`. They share `policy.json` and `view.json`. The library cannot show and hide a `form-section` or change a page's title, so one page cannot hold six steps.

`gen.py` wrote the `.forma` files and `view.json`; the `.forma` files are what is compiled. `build.sh` pins, compiles and verifies. `shot.js` renders.

**The page does nothing by itself.** There is no engine and no script in the policy. `shot.js` puts a fixed state into the compiled pages with a small stand-in for Limen. The pictures show layout and wording, not working behaviour. The real Limen kernel was not run.

Pictures: `shot-390.png` and `shot-1280.png` are step 2 with errors. `shots/` has 11 states at both widths.

## Compile attempts (UTC, 2026-12-28; work began 02:50:23)

| # | Time | Result |
|---|---|---|
| 1 | 02:52:36 | 2 errors. FORMA-P053: a control named `children` replaces the form's own `children` (renamed `child-count`). FORMA-C004: `form-notice` needs `tone` (added) |
| 2 | 02:52:40 | 0 errors; verify 0 errors |
| 3 | 02:53:30 | 0 errors; verify 0 errors. After looking at the pictures, I put the summary's items in page order |

Before attempt 1, `cli.mjs --help` failed because .NET was not yet on PATH; the message said so.

## Documentation

- Read: `docs/STRICT-PROFILE.md`; all of `compositions/form-sectioned.forma` (I relied on its markup, not only its comments); CLI `--help`, `find`, `describe`. I read no tool source (`.fs`).
- STRICT-PROFILE.md points to `experiments/strict/form/...` as the worked example. It is not in the package.
- Nothing says how to build a form of several steps. That one policy and view contract serve several pages I found from `compile SOURCE...` in the help, and by trying.
- `form-notice` is described as "always there", but `tone` offers only `attention` or `unknown`; there is no neutral tone.
- Nothing warns that `form-field`, `form-textarea`, `form-select` and `form-radio-group` cannot be given a saved answer. Only the `form-row-field` and `form-radio-list` comments mention bringing answers back.

## Missing from the library

1. **Saved answers cannot be put back** into ordinary fields, text areas, static radios or checkboxes. Back, Change and the emailed link open a step that looks empty although the application has the answers. This is the most serious gap. Only previous addresses (`form-row-field value-from`) can be refilled. `form-radio-list` could refill radios; I did not use it, because half-filled steps would mislead and its choices would leave the page source.
2. No grouped date (day, month, year). Each date is one text field.
3. The step heading is not a focus target.
4. No conditional section or sub-heading, so "Previous addresses" and "Adult 2" are not headings.
5. No £ prefix on a money field.
6. `form-checkbox-group` cannot be marked required.
7. `form-alert` takes no link or button. A link cannot look like a button in a message or confirmation.
8. After sending, the page title and h1 stay "Check your answers"; the property line, Back link and required note also stay.
9. Saved (`ok`) messages show an exclamation mark. `form-message` has no heading.

## Departures from the brief

- The progress line is under the h1, not at the very top.
- "Save and finish later" is a button, not a link. "See available homes" is a link, not a button.
- Money labels end "in pounds (£)". The contact question ends "(choose at least one)". Date hints gained examples where the brief had none.
- Section headings inside steps, "Time covered so far", "Tell us where to send the link to your saved application." and, on the check page, "You can use your answers to apply for another home." are my words.
- "Previous addresses" is the start of a sentence, and adults are "Adult 2: full name".
- Asterisks and a note mark required questions, as the library does.
- Change links are worded per step ("Change your income").
- If the home is let, steps 1 to 5 and the start page replace the form with the message. The check page can have only one replacement (sent), so there it is an alert plus a message with the link by the buttons.
- Success text about other adults is joined to the reference paragraph, because a confirmation admits no conditional part.
- `homes.html` and `application.pdf` are placeholder addresses; the brief gives none.
- The email request for saving is on step 1 only: later steps cannot be reached without a valid email.

## Requirements

"Declared" means that the page has the structure, states and events, and the missing engine must do the work.

| # | Result | Reason |
|---|---|---|
| 1 | done | Start, five steps and check page in order; each names its step and position. The engine must move between them |
| 2 | done | On every page |
| 3 | partly | Declared: `isRenting` holds the three questions; switching not run |
| 4 | partly | Declared: rows, add, remove, add disabled at 6, total. The 3-year rule, limit and total are the engine's. No real heading |
| 5 | partly | Declared: one state per work situation, fixed term nested. Not run |
| 6 | partly | Declared: `asksGuarantor`. The calculation is the engine's |
| 7 | partly | Declared: `hasAdult2` to `hasAdult4`, enough for the maximum of 4. The count is the engine's; no "Adult 2" headings |
| 8 | partly | Hidden questions leave the page, and the check page uses the same states. Not validating or sending them is the engine's |
| 9 | partly | Summary, links to each question, messages beside questions and a focus target exist; in the rendered states every link had a target. Focus and checks are the engine's. The address total's message sits by the total |
| 10 | cannot (in full) | The save button is on all six steps and is not held up by the browser. "Answers intact" cannot be shown on return: gap 1 |
| 11 | partly | Every answer has a place and Change opens the right step with `?return=check`, but that step's fields look empty: gap 1. The return is the engine's |
| 12 | done | Two separate boxes, both unticked; only the declaration is marked required. Refusing or accepting is the engine's |
| 13 | partly | New questions follow in source order (landlord questions come straight after the choice); radios and checkboxes are grouped. Date parts cannot be grouped: gap 2. Focus staying put not tested |
| 14 | partly | Each page's title names its step. Focus cannot be sent to the heading: gap 3. The sent state keeps the old title |
| 15 | partly | No sideways scroll at 320, 390 or 1280 px in 11 states; 320 px stands for 400% zoom at 1280, real zoom not tested. Money is `decimal`, counts `numeric`. Dates use the ordinary keyboard, because some numeric keypads have no space key |

Not tested: screen readers, keyboard use, other browsers, contrast.
