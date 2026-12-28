# FCR-004 results

**No round passed. The strict form family stays unqualified.** Each round was frozen first, built by authors new to Forma, and scored by a reviewer who had not built the pages or read the authors' notes.

| | Round 1 | Round 2 | Round 3 |
| --- | ---: | ---: | ---: |
| Library | form-sectioned 3.0.0 | 3.1.0 | 3.1.0, with files and stored answers |
| Pages that passed | 0 of 3 | 0 of 3 | 0 of 3 |
| Requirements met | 18 of 45 | 32 of 44 | 37 of 44 |
| Partly | 13 | 10 | 6 |
| Not met | 14 | 2 | 1 |
| First clean compile | 1st, 2nd and 1st attempt | 1st, within 3 compiles, 2nd attempt | 1st, 1st and 1st attempt |

The rounds used different briefs and different reviewers, so the differences show a direction and is not a measurement. "Met" means that the page declares what is needed. No application ran behind any of these pages.

## What stopped each round

Round 1: no conditional questions, no repeated rows, no computed total, no way to save an unfinished form, no confirmation, no file upload.

Round 2:

1. **Saved answers cannot be put back into ordinary fields.** Back, Change and a returning link open empty questions, and saving again could overwrite good answers. This is the worst fault of either round.
2. No file upload. One page needed two documents and cannot be finished.
3. The headings of the error summary and the confirmation are fixed, and a confirmation cannot leave out a row.
4. A refusal can show far above the button that caused it.
5. A half-typed optional date may stop the browser from sending the form. An author suspected it; the reviewer did not reproduce it.

Round 3: one page met all 15 of its requirements and still failed.

1. **A refusal about the whole form stood out of sight.** It appears above the first section, on a phone over 3,000 px from the button, and focus could not be moved to it. Two pages failed on this. Fixed after the round: `form-alert` and `form-outcome` can take focus, tested with Limen in three browsers. The fix has not been through a round.
2. No preview of a chosen photo, and no button to change it. Not built.
3. A line of the confirmation takes only fixed words, so it cannot name the person or the number. Not built.
4. No warning about leaving with unsaved answers can be declared.
5. The page's own choices: a step could be left while a file was being sent, and "saved" showed with the form still open.

## What held in all rounds

Labels, group names, keyboard order, visible focus, contrast, 320 px screens and 200% text. The exceptions are long words that break badly in titles at a large text size or on a phone.

## What a compile does not show

All nine forms compiled under the strict profile with no exception, and none was fit to release. A clean compile means that the page keeps to the contract. It does not mean that the form does its job.

## Limits

The authors and reviewers are AI agents. Several read the library's composition source because the documentation was not enough. One read the checker's source. The author's notes, pages and pictures are in `trials/`, as delivered, with each review.

These nine briefs are now spent. A change made because of them needs new briefs before the family can qualify.
