# FCR-004 results

**Neither round passed. The strict form family stays unqualified.** Both rounds were frozen first, built by authors new to Forma, and scored by a reviewer who had not built the pages or read the authors' notes.

| | Round 1 | Round 2 |
| --- | ---: | ---: |
| Library | form-sectioned 3.0.0 | form-sectioned 3.1.0 |
| Pages that passed | 0 of 3 | 0 of 3 |
| Requirements met | 18 of 45 | 32 of 44 |
| Partly | 13 | 10 |
| Not met | 14 | 2 |
| First clean compile | 1st, 2nd and 1st attempt | 1st, within 3 compiles, 2nd attempt |

The rounds used different briefs and different reviewers, so the difference shows a direction and is not a measurement. "Met" means that the page declares what is needed. No application ran behind any of these pages.

## What stopped each round

Round 1: no conditional questions, no repeated rows, no computed total, no way to save an unfinished form, no confirmation, no file upload.

Round 2:

1. **Saved answers cannot be put back into ordinary fields.** Back, Change and a returning link open empty questions, and saving again could overwrite good answers. This is the worst fault of either round.
2. No file upload. One page needed two documents and cannot be finished.
3. The headings of the error summary and the confirmation are fixed, and a confirmation cannot leave out a row.
4. A refusal can show far above the button that caused it.
5. A half-typed optional date may stop the browser from sending the form. An author suspected it; the reviewer did not reproduce it.

## What held in both rounds

Labels, group names, keyboard order, visible focus, contrast, 320 px screens and 200% text. The exceptions are long words that break badly in titles at a large text size or on a phone.

## What a compile does not show

All six pages compiled under the strict profile with no exception, and none was fit to release. A clean compile means that the page keeps to the contract. It does not mean that the form does its job.

## Limits

The authors and reviewers are AI agents. Several read the library's composition source because the documentation was not enough. One read the checker's source. The author's notes, pages and pictures are in `trials/`, as delivered, with each review.

These six briefs are now spent. A change made because of them needs new briefs before the family can qualify.
