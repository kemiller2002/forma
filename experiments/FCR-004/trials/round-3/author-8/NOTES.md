# Notes: student travel pass, Forma strict profile

Sources: `page.forma` (step 1, with the not-eligible outcome), `step-2.forma` to `step-5.forma` (step 5 has the confirmation). `sh build.sh` pins, compiles and verifies. `gen.py` writes `step-2.forma` and `view.py` writes `view.json` from the sources; both are authoring helpers. `shot.cjs` stands in for the engine, for pictures only.

## Compile attempts (UTC, 2026-12-28)
| # | Time | Result |
|---|---|---|
| 1 | 03:22:12 | 0 errors, 4 warnings, all FORMA-P012 (`forma-file-upload` on `<div>`), raised by the library's own `form-files`, not by my source. Verify passed. |
| 2 | 03:22:55 | Same, after two wording changes (below). Verify passed. |

Between them I looked at the pictures. The saved message said the same thing twice, and the confirmation gave the reference twice. Both were my wording and are fixed.

## Documentation
- Read: STRICT-PROFILE.md, `compositions/form-sectioned.forma` in full, CLI usage text, `find`, `describe form-files`. In source beyond that: only a grep of `dist/*.css` for `.forma-form-row`. I did not open the package's `experiments/`, though the guide points there for a policy, a view contract and a step example.
- The guide does not say that several sources go in one `compile` call (the CLI usage does), or that `pin` accepts empty digests (it does; I guessed).
- The guide does not say what `--asset-root` should be for the shipped `all.css`. I used the package's `dist`.
- FORMA-P012 warnings come from an approved composition and cannot be fixed by an author.
- `find photo` finds nothing. `find preview` and `find image` find components no strict composition writes.
- The library says `form-pair` is for two questions, but three were accepted without a word.

## Departures from the brief
- **No picture of the photo**, on step 3 or on the check page. The name, size and state are shown instead.
- **"Change photo"** is not a button. `choose-label` is fixed, so the button stays "Take or choose a photo" and the hint (my words) says to choose another to change it.
- **Date of birth and end dates** are separate fields with no fieldset or shared label. Each label says what it belongs to ("Day of birth", "Course end month"); the hint is on the first. At 1280 px the year falls to a second line. A date message stands under one part only. No birthday autofill: `form-field` has no `bday-day` and the like.
- **Study choices** come from the engine (`form-radio-list`), so that focus has somewhere to go when the "Keep my answer" button disappears. Their words are therefore not in the source.
- **"Change and remove proof" / "Keep my answer"**: a message holds one action, so the second button stands below the box.
- **Not eligible, and submitted**: the new heading is an h2; the step's h1 and "Step n of 5" stay above it.
- **Saved**: a message beside the buttons. Its title is bold text, not a heading. The brief's two sentences are split and reworded, because the fixed text is required and the text with the email follows it.
- **Confirmation**: the reference is a labelled fact, not bold in a sentence. For collection the text says "the travel centre below", with the name as a fact, since a note cannot hold an engine value.
- **Parent or guardian** has no heading: a section cannot be conditional and `form-when` takes no subheading.
- **Several failed proof files on Continue**: one message for the question; each file has its own in the list.
- Added words: section headings, asterisk note, "(optional)", "The questions that follow depend on your answer."
- "Child pass" and "Other tickets" lead to placeholder addresses; the brief gives none.
- The policy names no script, as none exists.

## Checks
Pictures: `shot-390.png`, `shot-1280.png` (step 1, two errors), and `ineligible-*`, `step-2-*` to `step-5-*`, `done-*`. No sideways overflow in these 7 states at 320, 390 and 1280 px, or at 320 px with the root font size at 200%. I did not look at pictures of the 320 px runs. Tab order on step 2 reaches every control, the file controls included, each with an outline. Not tested: a screen reader, a phone, real file choosing, Limen itself.

## Requirements
"Done (declared)" means the page names every event and state; the engine must supply the behaviour.

| # | Status | Reason |
|---|---|---|
| 1 | done (declared) | One page per step, each with position and name; h1 is the focus target `title` |
| 2 | done (declared) | Back is a link, so no validation; every answer has its own event and `value-from`/`checked-from`; files must be held by the engine |
| 3 | done (declared) | Shown while `hadPassYes`; not marked required |
| 4 | done (declared) | Three `form-when` branches, each with its own proof label and hint |
| 5 | done (declared) | `confirmChange`, two events; layout as noted above |
| 6 | done (declared) | Name, size, state, Remove with the file's name; the limit of two is `*Full` plus the engine |
| 7 | done (declared) | A refused file is listed with its own message; others are untouched |
| 8 | partly | No preview (no strict composition shows an application's image) and no "Change photo" button. Replace and remove are declared. Camera or library is the phone's own menu from `accept`; not tried on a phone |
| 9 | done (declared) | `notEligible` replaces the form; link back to step 1. It is a state of step 1, not a page of its own |
| 10 | done (declared) | `under18`, `toHome`, `toCentre` |
| 11 | done (declared) | Conditional facts; four Change links that name their group; the return route is the engine's |
| 12 | done (declared) | Summary is a focus target, links to each field; messages tied by `aria-describedby`. A date's message is on one part |
| 13 | partly | Upload results have a status text. Questions that appear are not announced: `form-when` has no live text. The study and delivery hints say beforehand that questions follow; the previous pass question has no such hint |
| 14 | done (declared) | Every question can be refilled and files listed; the link and the step are the engine's |
| 15 | partly | Overflow and tab order checked as above with a stand-in; adding and removing files by keyboard was not exercised end to end |

Totals: 12 done (declared), 3 partly (8 and 13 are library gaps, 15 lacks an end-to-end test), 0 cannot.
