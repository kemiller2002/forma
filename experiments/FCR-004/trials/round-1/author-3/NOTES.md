# Notes: volunteer mileage claim in Forma strict

**Not usable as a real claim form.** It compiles, but it has no running total and cannot take parking receipts.
Rebuild with `node gen.mjs && sh build.sh` (gen.mjs writes page.forma and view.json; `shot.cjs` takes the screenshots).

## Compile attempts (UTC, 2026-12-28; work began 01:43:50)

| # | Time | What | Exit | Errors |
|---|---|---|---|---|
| 1 | 01:45:44 | page.forma | 0 | none |
| probe | 01:46:08 | page with a fourth message above the sections (not delivered) | 3 | FORMA-P062: 0 to 3 'message' regions |
| probe | 01:46:09 | page with `type="file"` and `accept` (not delivered) | 3 | FORMA-C011, C003, S003 |
| verify | 01:46:11 | out/ | 0 | none |

Start to first clean compile: **2 minutes** (measured by the clock), one attempt.

## Requirements

| # | Result | Reason |
|---|---|---|
| 1 | partly | Plain text and a `tel:` link. The name and account ending are the brief's sample, fixed in the page: no library part shows bound plain text, so each driver would need their own compile. The whole sentence is the link; a link cannot sit inside a note. |
| 2 | done | Three months, newest first, none chosen. Fixed text: recompile each month. |
| 3 | partly | Up to 31 journeys can be entered, but all 31 rows are always there. No repeating part, no "Add another journey". |
| 4 | cannot | No add or remove button, no focus control. |
| 5 | cannot | No removal, dialog or undo. |
| 6 | cannot | No part shows live text among the sections. The only neutral-to-good live text is `form-outcome`, a green tick at the top of the page; an unsent claim must not look accepted. **The volunteer sees no total before sending.** |
| 7 | cannot | No file field and no conditional field or section. Left out completely, with its four error messages. |
| 8 | done | Nothing on the page depends on the month; each date has its own projected message. The check is the application's. |
| 9 | partly | Summary, exact-field links and field messages are declared for all 95 questions. Focus on the summary cannot be declared (it has `tabindex="-1"` and `role="alert"`; the application must move focus). |
| 10 | done | Visible labels: "Date, journey 1", "Miles, journey 1", "Parking, journey 1 (optional)". |
| 11 | partly | Message with the time is projected, page stays. It shows at the top, not beside the button, under a heading "Your claim" that the brief does not have. "Save for later" can only be a second primary button. |
| 12 | partly | Fault is exact. "Already claimed" and "could not save" share its fixed heading "Your claim was not sent", with their own words in the text. Phone number there is not a link. No files to keep. |
| 13 | partly | Amount, account, date and reference fit in one projected sentence under "Your claim". No journeys table, no "Print a copy", form not replaced, focus not declared. |
| 14 | done | 320 px: no sideways scroll, one column, a heading per journey, visible labels; `inputmode` numeric and decimal. Keypad not tried on a device. |
| 15 | partly | Measured text is 16 px, labels 15 px, hints 13 px; no library parameter changes it. Fields and buttons are 44 px or more; text links are about 20 px high. At 200% no sideways scroll at 390 px; overlap was not checked by eye. |

Done 4, partly 7, cannot 4. "Done" means declared; no engine has run it.

"Sending" as the button text also cannot be expressed: the button only becomes disabled.

## Choices I made

- **31 fixed rows, not one.** One row would copy the opening state but let nobody claim a second journey. The brief ignores empty rows, so fixed rows work. The cost is a page about 13,000 px tall. Added copy: "(optional)" on journeys 2 to 31, the link "No more journeys? Go to your declaration", the headings, and "Please confirm".
- **No control is marked `required`.** Browser validation runs for any submit button, so a required control would stop "Save for later" on an unfinished claim and stop the brief's own summary appearing. The declaration is therefore a one-box `form-checkbox-group`, not `form-consent`, which is always required. Cost: screen readers hear no "required" on each field, only the note at the top.
- **Native date field.** A half-typed date is stopped by the browser with its own words, before "enter a real date" can show.
- **Three message slots shared by six states**, because the contract allows three (P062).
- Values the application must supply: every `*-message` key; the exact wording is in BRIEF.md.

## What misled me

- Every documented starting point says `find` and `describe`; without `--registry` they print the whole usage text and never name the missing option. The registry's path (`dist/presentation/registry.json`) is in none of the three documents I was pointed to.
- `find` answers nothing, not "no match", for "repeat", "total", "money".
- `find file` returns `forma-file-upload`, and the table parts are listed too, but no form composition can use them. `find` does not say what is reachable from the strict library.
- The view-contract format (`view`, `events`) and policy field `viewContract` are not documented in the package ("Limen docs/28" is not shipped). I read `Policy.fs`. The value types in view.json ("bool", "string") are my guess; the tool reads only names.
- The policy's `stylesheets` list and `--asset-root` are missing from STRICT-PROFILE.md's example. Compile does not copy the stylesheet to out/; build.sh does.
- The limit of three messages is only in the layout contract JSON, not in the library's comments.
- STRICT-PROFILE.md opens with "implemented for one family" and later describes two. README links to documents that are not shipped (CONSUMING-FORMA, AGENT-USAGE).

## Rendering

Viewed shot-390.png and shot-1280.png (top and end of page), and both widths with messages forced open and test words in them. No overlap or clipping seen; nothing needed changing in the page source.
