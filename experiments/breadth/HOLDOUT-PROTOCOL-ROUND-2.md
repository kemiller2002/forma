# Holdout round 2: protocol

Registered before any round-2 trial runs. Work item WI-0087. Requirements FCR-R47 to FCR-R50. Requested by the owner on 2026-12-21 ("carry on to the untested archetypes"). Everything in `HOLDOUT-PROTOCOL.md` applies except where this file says otherwise.

## Holdouts

Nine archetypes that had no test. Briefs are in `holdouts/round-2/`.

| Id | Archetype |
| --- | --- |
| H5 | Portfolio/gallery |
| H6 | Commerce/catalog |
| H7 | Conversational/agent |
| H8 | Operational workspace |
| H9 | Scheduling/calendar |
| H10 | Workflow/diagram/editor |
| H11 | Media/document review |
| H12 | Game/specialised interaction |
| H13 | Mobile-first/self-service |

H7 and H12 are generic briefs. They do not replace FCR-003/004 (HelixNote) or FCR-005 (Aevor Virtual), which test real applications.

## Frozen for the round

Forma CSS, the registry (sha256 `d0c72122…d86fcb`) and the validator rules are the same as round 1. No shared capability was added after round 1, so round 1's gaps are still open and may recur.

## Changes from round 1, and why

| Change | Reason |
| --- | --- |
| Tool built from the commit that adds this file. `check` reports a missing input as `FORMA-P045` instead of aborting (WI-0088) | The abort polluted every round-1 check log |
| Every state is rendered by the real Limen 0.9.1 kernel with a stand-in engine. The static projection is not used | It ignored several bindings and gave reviewers false defects (WI-0089) |
| Rule 3 is measured as page overflow only, at 320 and 1280 px, default and 200% root text size, in every state. Clipped text is judged by the reviewer from screenshots | The clipped-text probe produced mostly false positives |
| Reviewers see Limen-rendered screenshots and the recorded facts (checked, values, current, invalid, disabled, small targets) | Same |
| `LIMEN.md` says that `data-event` also fires on change of an input, select or textarea, and names `data-bind-src` and `data-bind-alt` | Round 1's wording was incomplete; Limen 0.9.1 does this (`TRIGGER_BY_TAG` in `browser-kernel.js`) |
| `COMMON.md` allows text that only names a landmark, group, skip link or control for assistive technology, if listed in `NOTES.md` | Round 1 penalised accessible names the brief could not have given |
| Contracts use prefixed item keys, so no key is shared between the root and a list item | Round 1's H2 contract had a collision |
| Forced colours are captured at 768 px under Limen. Targets under 44 px are recorded | Round 1 captured forced colours on the static projection only |

Scoring rules 1 to 5 and the pass, passes-with-gaps and fails definitions are unchanged, apart from the measurement of rule 3 above.

## Core requirements (not shown to the agents)

| Holdout | Core requirements |
| --- | --- |
| H5 | Filter with the current choice exposed; entries with image, alternative text, title and client; all three image shapes keep their proportions; each entry is one target that opens its detail; loading and no-work states; detail with image, three facts, summary and credits; previous and next with unavailable ends; back to all work; no page overflow |
| H6 | Search, category and sort bound to their events; cards with image, name, price and rating; out of stock said in words with the action unavailable; no-results state; size and colour as single choices with selected and unavailable exposed; quantity controls with a minimum; add to basket unavailable with its reason; basket lines with distinguishable Remove actions; subtotal, delivery and total; checkout unavailable and empty text when the basket is empty |
| H7 | Turns with author, time and body, told apart without colour or side; pending and failed turns; sources as links; working steps with state words and Stop; review block with changes, Approve and Reject; labelled composer with Send unavailable while sending or working; empty state with suggestions; the long link does not widen the page |
| H8 | Alert with Acknowledge; three views with counts and the current one exposed; queue entries with reference, title, service, severity in words, age and owner; selected entry exposed; inspector with four facts, summary, timeline and three actions; Assign unavailable when mine; confirmation with required note, invalid state and Cancel; empty-queue and no-selection text; Back to queue; no page overflow at 320 px |
| H9 | Three week actions and the week label; day headings that group entries; entry with time range, title, room, organiser and status in words; conflict text; empty and loading states; six labelled form fields with required in words; dates grouped and times grouped; invalid range exposed with its message; good and bad availability differ in more than colour; Book unavailable while it cannot be used |
| H10 | Named toolbar with six commands and their unavailable states; steps with number, kind, title, summary and next step in words; selected step exposed; invalid step shows its problem; empty state; inspector with five fields; invalid name exposed; Save and Discard unavailable while clean; Publish unavailable with its reason; save state and problem summary |
| H11 | Page navigation with unavailable ends, label and go-to form; zoom with limits; page image with alternative text, keeping its proportions; loading and failed states with retry; thumbnails with the current page exposed and comment counts; comments with number, author, time, marked quotation and body; Resolve, Reopen and the word Resolved; show-resolved checkbox; no-comments text; comment form with invalid state; Approve unavailable with its reason; Request changes |
| H12 | Opponent name, health and intent; resources with value, maximum and Low; cards with name, labelled cost, type and text; selected card exposed; unplayable card shows its reason and cannot be chosen; Play, Roll and End turn with unavailable states; rolling state; dice with values and kept or dropped in words, total and outcome; end state with message and Play again, won and lost differing in more than colour; log; the hand does not widen the page at 320 px |
| H13 | Menu button exposing open or closed; navigation with the current link exposed; offline notice; step label; postcode form with help, invalid and working states; address as a single choice; bin as a single choice; choose error; Change postcode; Report unavailable and working states; failure with Try again and a phone link; done state with reference, two sentences and restart; controls at least 44 px at 320 px, as measured, with the reviewer deciding whether a small inline link counts |

Design intents that are not in a core list (for example a composed gallery grid, position markers on the document page, a game-table feel, queue and inspector side by side) are scored and reported and do not decide pass or fail.

## Limits known in advance

- n is 1 per holdout. Chromium only. Same model for authors, reviewers and the briefs.
- The stand-in engine returns a fixed projection. No event is sent and answered, so behaviour after an interaction is not tested.
- Nine briefs written in one sitting by the party that wrote the tool. A pass covers that bounded test only.
