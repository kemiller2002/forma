# Independent review of the three held-out forms

Scored from the rendered page and HTML before opening NOTES.md. Behaviour is judged as declared (bindings), not run. page.forma was not read. "Focus moves" is scored as met where the target is focusable and announced.

| Page | Met | Partly | Not met | Look 390 | Look 1280 |
|---|---|---|---|---|---|
| 1 Water damage | 5 | 4 | 6 | 3 | 2 |
| 2 Sperrmüll | 7 | 6 | 2 | 3 | 2 |
| 3 Mileage | 6 | 3 | 6 | 1 | 1 |
| **Total (45)** | **18** | **13** | **14** | | |

None of the three is fit to release as built.

## Page 1: water damage

| # | Score | Why |
|---|---|---|
| 1 | Partly | Title and five sections in order; photos question absent, belongings reworded, several hints added to |
| 2 | Met | Before question 1, tel: link |
| 3 | Not met | Both extra questions always show |
| 4 | Not met | Both conditional questions always show; nothing declares a condition |
| 5 | Partly | Emergency text is always under "No", small and grey; not a live announcement; number not a link. Does not block |
| 6 | Not met | One text box, no list |
| 7 | Not met | No add or remove |
| 8 | Not met | No upload |
| 9 | Met | Focusable alert summary, links in page order, all targets exist |
| 10 | Met | Text plus mark beside each question present, tied by aria-describedby |
| 11 | Partly | Form stays; but no photos, and the "could not match this policy" heading is absent |
| 12 | Met | Separate save button and saved message declared (see half-typed date defect) |
| 13 | Not met | No success state at all: no heading, claim number, steps or print link. Only double-press blocking exists |
| 14 | Met | Labels, group names, logical tab order, clear focus ring |
| 15 | Partly | No sideways scroll; emergency link 20 px high at 1280; no belongings fields to stack |

**Look, 390: 3. 1280: 2.** Worst faults:
1. The emergency notice looks like ordinary body text: no box, no weight, and its heading matches "Your policy". A stressed reader will scroll past it.
2. "Send claim" and "Save and finish later" are identical solid blue buttons side by side. Also "(only if ...)" questions sit in the flow as if required, making a page of about 5,200 px on a phone.
At 1280 a 656 px column is pinned left at x=128 and the right 40% is empty.

## Page 2: Sperrmüll

| # | Score | Why |
|---|---|---|
| 1 | Partly | German throughout, lang="de"; running total, no-dates text, "Wird gesendet" and most success copy absent; "Das nehmen wir nicht mit" repeated as a group title |
| 2 | Met | Visible first, though as loose paragraphs, not a list or box |
| 3 | Met | Four headed groups in order |
| 4 | Met | Seven typed fields at 0 |
| 5 | Not met | No total anywhere |
| 6 | Partly | No place for a total error; must borrow the "Sofas und Sessel" field |
| 7 | Partly | Format and single choice right; dates are fixed in the page |
| 8 | Not met | No replacement message; button always there |
| 9 | Met | Summary, valid links, message beside each field |
| 10 | Partly | Message slot exists; dates cannot be refreshed |
| 11 | Partly | Only the technical-fault heading exists; the other two would appear beneath the wrong heading |
| 12 | Met | Neither ticked |
| 13 | Partly | Heading and one text slot; no summary rows or cancel text, form remains, heading not focusable |
| 14 | Met | Wraps at 320 |
| 15 | Met | Lowest contrast 6.2:1; clear focus |

**Look, 390: 3. 1280: 2.** Worst faults:
1. The refused-items list reads as five unrelated grey paragraphs with gaps as large as between sections: no bullets, no box.
2. Seven full-width boxes, each for a one- or two-digit number, take roughly 650 px on a phone; "Was sollen wir abholen?" is grey body text weaker than the labels beneath it.
At 200% on 390, "Datenschutzerklärung" breaks as "Datenschutzerklärun / g".

## Page 3: mileage

| # | Score | Why |
|---|---|---|
| 1 | Met | Plain text, tel: link beneath |
| 2 | Met | Three months, newest first, none chosen |
| 3 | Not met | Opens with 31 rows; no "Add another journey" |
| 4 | Not met | No add or remove |
| 5 | Not met | No removal |
| 6 | Not met | No total |
| 7 | Not met | No receipts question |
| 8 | Met | Rows do not depend on month; per-row message slots |
| 9 | Met | Summary links to each field in the right row |
| 10 | Met | "Date, journey 1" and so on |
| 11 | Partly | Save message is at the top of a 13,000 px page, not beside the button; heading "Your claim" is not in the brief |
| 12 | Partly | Fault heading only; "already claimed" heading absent; no files |
| 13 | Not met | No thank-you heading, table or print link; form stays; not focusable |
| 14 | Met | Stacked rows, headings, numeric and decimal keypads |
| 15 | Partly | Body 16, labels 15, hints 13 px against an 18 px minimum; links 20 px high. 200% text reflows cleanly |

**Look, 390: 1. 1280: 1.** Worst faults:
1. 31 open journeys make the page about 13,100 px long (about 27,600 px at 200% on 390). One journey looks like the start of an endless form.
2. The skip link appears only after some journeys (1, 5, 10, ...). After journey 2 the reader must pass three more to find it. Labels repeat "journey 12" on every field, burying "Date / Miles / Parking"; the two buttons look equal.

## Defects that lose an answer or stop a person

| Page | Severity | Defect |
|---|---|---|
| 1 | High | Photos cannot be sent |
| 1 | High | Item, age and cost go in one free text box; missing parts cannot be pinned to an item |
| 1 | High | No confirmation: person never gets a place showing the claim number, may send again |
| 1, 3 | High | A half-typed date blocks "Save" with the browser's own message (tested in Chromium); the brief says saving checks no such thing |
| 1, 3 | Medium | The brief's "real date" messages cannot appear for a half-typed date: the browser stops it first |
| 1 | Medium | "Answer every question unless optional" contradicts the always-shown conditional questions, so readers may invent answers |
| 2 | High | With no dates free, the person is still offered fixed dates and a send button |
| 2 | Medium | No running total: over 12 is found only after sending, and shown on the sofa field |
| 2 | Medium | "Your registration was not sent" heads an out-of-area or used-up refusal |
| 3 | High | Parking cannot be claimed properly: receipts required, no upload |
| 3 | High | No total, the main purpose of the page |
| 3 | High | 31 rows: likely abandonment by keyboard and older users (6 tab stops per row, 186 in all, unless the skip link is used) |
| 3 | Medium | Save confirmation appears about 13,000 px above the button; user sees nothing |

Keyboard order follows the visual order on all three, with no trap. 200% text (root font size) gives no sideways scroll or overlap at 390 or 1280.

## Compared with NOTES.md (opened after scoring)

37 of 45 agree. The notes are candid; none hides a missing feature.

| Page, # | Mine | Notes | View |
|---|---|---|---|
| 1, 9 | Met | Partly | Notes count focus as undeclared; I judged the focusable target enough. Their stricter reading is fair |
| 1, 10 | Met | Partly | They count missing item/file messages and aria-invalid on tick boxes; I counted those under 6 and 8 |
| 1, 13 | Not met | Partly | Notes too kind: only the double-press part exists |
| 2, 9 | Met | Partly | Focus again |
| 3, 1 | Met | Partly | They mark down fixed sample name; correct as rendered |
| 3, 3 | Not met | Partly | Notes too kind: one starting row and the add button both fail |
| 3, 9 | Met | Partly | Focus again |
| 3, 13 | Not met | Partly | Notes too kind: a generic text slot is not the confirmation |

On the strict reading of focus (the three "9" rows become Partly), totals are 15 met, 16 partly, 14 not met.

The half-typed date also blocks Save, which page 1's notes (row 12, "Done") and page 3's row 11 miss.
