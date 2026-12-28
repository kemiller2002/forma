# Independent review of held-out forms 4, 5 and 6

Scored from the briefs, the built HTML and my own renders before opening any NOTES.md. The scores below were not changed afterwards. page.forma and the preview scripts were never read. I did read the library's own docs and composition file to assign causes.
Behaviour is judged as declared, not run. "Met" on a behaviour means that the page holds the parts for it, not that it works.

| Page | Met | Partly | Not met | Look 390 | Look 1280 |
|---|---|---|---|---|---|
| 4 Parking permit (French) | 10 | 3 | 2 | 3 | 2.5 |
| 5 Rent a home | 12 | 3 | 0 | 3 | 2.5 |
| 6 Cleaning quote | 10 | 4 | 0 | 3 | 2 |

## Page 4

| Req | Score | Why | Cause |
|---|---|---|---|
| 1 | Partly | `lang="fr"`, accents and « » right. Missing: "Corrigez les points suivants :", "Réessayer", all upload copy. Two French lines were invented for the upload box | Library (upload, summary lead line); page (Réessayer) |
| 2, 3, 4 | Met | One h1, five h2 in order; three optional labels; six zones, prompt only | |
| 5 | Met | Read as a term and value, not a control. The value is bound, so it is blank until the application runs | |
| 6, 7 | Met | Day/month text field and free text; the checks are the application's | |
| 8 | Met | Template below the question, `role="status"`. Doubt: it arrives with its words already inside, which some screen readers miss | |
| 9, 10 | Not met | No file control, file list or Supprimer | Library (its docs say upload is not offered) |
| 11, 12 | Met | Focusable summary, 12 links that all resolve, bound messages with `aria-describedby` and `aria-invalid`, mark plus text | |
| 13 | Partly | Typed answers stay in the page; there are no files to keep | Library |
| 14 | Partly | Order right and focus visible on every stop, but the form cannot be completed without uploads | Library |
| 15 | Met | No sideways scroll at 320; controls at least 44 px; email, tel and numeric keyboards. Stand-alone links are 26 px | |

## Page 5

| Req | Score | Why | Cause |
|---|---|---|---|
| 1, 2, 3 | Met | Six pages in order, step line, property line on all of them | |
| 4 | Met | Repeater, add (with an off state), remove, running total. "Previous addresses" is a sentence, not a heading | |
| 5, 6, 7, 8 | Met | One declared state per branch; the rules are the application's. "Adult 2" is a label prefix, not a heading or group | |
| 9 | Met | Summary, links and row errors. On step 4 the summary lists Adults 2 to 4 before the "How many adults" question above them | |
| 10 | Partly | Button on every step, but no ordinary field declares a way to get its saved answer back; only the previous-address rows do (`data-bind-value`) | Library (`form-field` has a fixed `value` only); engine |
| 11 | Partly | All answers shown and Change goes to the right step with `?return=check`, but that step declares no stored answers, so it opens blank | Library; engine |
| 12 | Met | Separate, unticked, only the first marked | |
| 13 | Met | Revealed questions come directly after the choice; groups are fieldsets. Dates are one text box, so there are no parts to group | |
| 14 | Partly | The tab title names the step. The step heading is not focusable and is not a focus target | Library (h1 has no target); engine |
| 15 | Met | 320 px clean, with rows and check page mounted; decimal and numeric keyboards | |

## Page 6

| Req | Score | Why | Cause |
|---|---|---|---|
| 1 | Partly | Three groups in order. Copy changed: "Prefer to talk?" folded into a sentence and its number repeated; privacy sentence split; summary heading rewritten; no name in the thanks; "Sending your request" added | Library (fixed headings); page (panel, privacy) |
| 2, 3, 4, 5 | Met | Optional labels; frequency in its own template; one preselected answer; free-text Eircode | |
| 6 | Met | Live count, no `maxlength`, own error | |
| 7 | Partly | Links, focus target and kept answers, but no count: "Every field listed here needs your attention" | Library (summary title is fixed text) |
| 8 | Met | Bound message beside each field | |
| 9 | Met | Area alert above the form; answers untouched | |
| 10 | Met | Button off while sending, plus a status message. Same doubt as 4.8 | |
| 11 | Met | The whole sentence is bound | |
| 12 | Partly | Focus target present. "How often" and "Ideal start date" rows always show, blank if not asked or not given | Library (a confirmation admits no conditional part) |
| 13 | Met | Labels visible, no placeholders, lowest contrast measured 6.15:1, keyboard order right | |
| 14 | Partly | Tap-to-call works and nothing scrolls sideways, but the panel is above the form at every width, never beside or below | Library (no side area); page (chose above) |

## Look

| Page | 390 | 1280 | Two worst faults |
|---|---|---|---|
| 4 | 3 | 2.5 | (a) A dashed box saying that upload is unavailable is the strongest object on the page and is a dead end. (b) Section headings are light serif, barely heavier than the bold labels, and the first sits about as close to the intro as a paragraph, so five sections read as one list |
| 5 | 3 | 2.5 | (a) Step line, required note, property and Back are four identical grey lines, 350 px before the first field; the home and progress do not stand out. (b) The check page is broken into many small tables with uneven gaps and a narrow label column that wraps to 3 to 5 lines |
| 6 | 3 | 2 | (a) A sales page with no brand, no panel and a bare column in 1280 px, 2,900 px tall for "3 minutes"; radio cards run the full 656 px for "Up to 100 m²". (b) The phone number appears twice in a row as grey text and a link crowding the first heading |

All three: an asterisk on every required label contradicts the note "required unless marked optional" (4, 6). The services question in 6 is required but has no asterisk. Error text is black; only a thin red edge marks the field. The refusal summary is blue and grey, calmer than an ordinary alert.

## Keyboard and 200% text

- Tab order matches reading order on all nine pages; every stop has an outline; no traps, no duplicate ids, no dead summary links.
- 200% text at 390 and 1280: nothing cut off, no sideways scroll. At 390 the French title breaks inside a word ("stationneme / nt").

## Defects that lose an answer or stop a person

| # | Page | Defect | Cause |
|---|---|---|---|
| 1 | 4 | The two required documents cannot be given. The Send button still works, so an incomplete application can be sent with no way offered to supply them | Library; page gives no other route |
| 2 | 5 | Change, Back and the emailed link open a step whose fields declare no stored value. Saving again could overwrite good answers with blanks | Library, engine |
| 3 | 5 | Back is a plain link: answers typed since the last save depend entirely on the application having kept each event | Page, engine |
| 4 | 5 | On the check page "This home is no longer available" shows at the top while its link sits below the Send button, and the form stays open | Page |
| 5 | 6 | Refusals of area or sending appear above the form, up to about 2,500 px from the button on a phone, with no focus target; a sighted person may see nothing happen | Library (alert has no focus target) |
| 6 | 5 | "Your application is saved" appears under the buttons with the form still open; not a clear end | Page |
| 7 | 4 | After success the title and "Préparez votre certificat…" remain above the confirmation (same pattern on 5's check page and 6) | Library |

Added after reading NOTES.md (I had missed these; both agree with the built HTML):

| # | Page | Defect | Cause |
|---|---|---|---|
| 8 | 6 | The start date is a native date field, so a half-typed optional date can stop the browser sending the form, in its own words. Not reproduced by me | Page (choice of `type="date"`) |
| 9 | 6 | The privacy link just above Send opens in the same tab; answers may be lost | Page, library |

## Compared with NOTES.md

Most differences are one of method: the authors mark anything that needs the application "partly"; I was asked to judge it as declared.

| Page | Author: done / partly / cannot | Mine: met / partly / not met | Same finding, method only | Real disagreements |
|---|---|---|---|---|
| 4 | 3 / 10 / 2 | 10 / 3 / 2 | 5, 6, 7, 8, 11, 12, 15 | None. Not in the notes: Send still works with no documents and no other route to supply them |
| 5 | 3 / 11 / 1 | 12 / 3 / 0 | 3 to 9, 13, 15 | 10: the author says cannot, I say partly, because saving is there on every step and only the return is missing. 1, 2, 12 agree; 11, 14 agree. The notes disclose the split home-let message on the check page, but not that Send stays open. Not in the notes: a "saved" message that does not end the task |
| 6 | 1 / 12 / 1 | 10 / 4 / 0 | 2, 3, 5, 6, 8 to 11, 13 | 12: the author says cannot, I say partly, because the focus half is declared. 14: same score, but the author blames the library only; a last section below the questions was open to the page, and the notes do not discuss it. Not in the notes: refusals appear far from the button without a focus target |

The authors' notes are candid. No requirement was claimed as done that I found missing.
