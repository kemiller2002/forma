# Holdout round 4: protocol

Registered before any round-4 trial runs. Work items WI-0087 and WI-0095. Requirements FCR-R48 and FCR-R49. Owner direction of 2026-12-21: "our job is to test if we have the right components. Substituting because something doesn't exist works against us. We need to update forma not compromise". Forma was changed after round 3; this round tests the changed Forma on briefs nobody has built. `HOLDOUT-PROTOCOL.md`, `HOLDOUT-PROTOCOL-ROUND-2.md` and `HOLDOUT-PROTOCOL-ROUND-3.md` apply except where this file says otherwise.

## What changed since round 3

- Five Forma defects fixed (WI-0094): the `hidden` attribute, scrolling regions, layout lists, container gutter, metric figures.
- Capabilities added to Forma (WI-0095): stacked table records, total row, row detail, frame sizes, aligned card rows, input affix, meter and bar column, toggle tile, agenda, button stepper, fork, price, single-pane master-detail, current and selected item states, timeline step kinds, tabular figures, sticky composer. A split pane and a timeline stack by their own width.
- `./forma-find` takes words and searches the catalog's wording, not only class names. `COMMON.md` says so.
- Contracts carry a tone word (`ok`, `attention`, `blocked`, `unknown`) beside every status word, and a 0 to 100 number beside every share. Round-3 contracts withheld these.

Registry sha256 `1290eecc7dec40ce376d24547e9e975be44176d07cef74cd9837f38962492d95`. Tool built from the commit before the one that adds this file (`0e243e5`).

## How the briefs were written

Two brief writers, isolated from Forma: they could read the round-3 briefs for format and nothing else in the repository, and were told to write from what such a screen needs. They were not told what Forma gained. I added to the three Part B briefs the sentence that allows root theme, type and density attributes (as round 3 did) and changed nothing else. Tasks and domains differ from every earlier round.

## Part A: retest of seven archetypes (FCR-R48)

| Id | Directory | Archetype | Earlier trials |
| --- | --- | --- | --- |
| H24 | `h24-buses` | Dashboard/analytics | H14, H4 |
| H25 | `h25-repairs` | Administrative/data-heavy | H15, H2 |
| H26 | `h26-incident` | Forms/assessment | H16, H3 |
| H27 | `h27-tea` | Commerce/catalog | H17, H6 |
| H28 | `h28-lessons` | Scheduling/calendar | H18, H9 |
| H29 | `h29-fridge` | Workflow/diagram/editor | H19, H10 |
| H30 | `h30-stones` | Game/specialised interaction | H20, H12 |

Scoring rules and measurement are those of round 3 (gate 0 errors; axe 0; no page overflow at 320 and 1280 px at default and 200% text; core met; nothing approximated silently or absent). One reviewer per page, with the round-3 reviewer prompt.

Because the owner's direction makes substitution a finding against Forma, each page gets one of four results:

- **Pass**: all five rules hold and the reviewer lists no substitution and no declared-missing requirement.
- **Pass with gaps**: the five rules hold but the page declares something missing or the reviewer lists a substitution. Each one is Forma work.
- **Fail**: any rule fails.
- **Void**: the trial could not be scored (no page, kit fault).

Core requirements (not shown to the authors):

| Holdout | Core requirements |
| --- | --- |
| H24 | Period choice with the current one exposed; Refresh unavailable and saying "Refreshing" while refreshing; loading, failed and ready shown one at a time, with Try again on failure; stale notice above the headline figures; each headline figure shows value, unit, change, direction word and verdict, or its reason when unavailable; verdict tone taken from the tone key and never carried by colour alone; hourly chart with the target marked and an equivalent giving every hour's exact figure; routes table with right-aligned numbers and an on-time bar driven by the 0 to 100 key; long route name wraps without widening the page at 320 px; empty messages for no hours, no routes and no disruptions; disruption state in words with tone; polite live region bound to announcement. |
| H25 | Search form with a labelled field, a status filter exposing the current choice and an "Only overdue" checkbox; select-all checkbox that shows the partly selected state; each row checkbox has a distinguishable name; bulk actions sit with the selection count, are unavailable with nothing selected, and "Mark as complete" shows its reason when blocked, with the bulk result notice above the table with tone in more than colour and a Dismiss; loading, failed, empty and ready shown one at a time with Try again and Clear; priority and state in words with tone from the tone keys; overdue rows show the overdue text and stand out without colour alone; three sortable columns exposing the current order; Details exposes expanded state and the opened row shows all five extra fields without moving other rows; paging with Previous and Next unavailable at the ends and the page sentence; no sideways page scroll at 320 px and the long address wraps; polite live region bound to announcement. |
| H26 | Progress shows all three steps with state words and the current step exposed; one step visible at a time; error summary at the top with a link to each invalid field, and each invalid field or group exposed as invalid with its own message; labels above fields saying required or optional in words; "Describe the place" appears only for the other-place choice, directly under it; incident types shown all at once as a single choice with hints; the injured-person group appears only when someone was hurt; check step lists both sets of answers with their own Change actions; assessment word shown with tone in more than colour; Send unavailable and saying "Sending" while sending, with the failure message shown as an error when sending fails; sent state with heading, reference and restart; polite live region bound to announcement. |
| H27 | Cards with image, alternative text, name, origin, price and stock line in the same place on every card, lining up when a name wraps; stock in words with tone from the tone key, and sold-out teas offer no action; type filter exposes the current choice and the empty result has "Show all teas"; pack size is a single choice showing price and price per 100 g, with a sold-out size that cannot be chosen and says so; quantity with Fewer and More unavailable at the limits and the quantity note; "Add to basket" unavailable with its reason when blocked, and the added message when just added; basket beside the listing when wide and after it on a phone, never covering content; basket lines with distinguishable Remove and money aligned in a right-hand column; discount code field exposed as invalid with its message, and an applied discount shown as its own line; total is the strongest line and the large total does not overflow at 320 px; free-delivery bar driven by the 0 to 100 key with its sentence; polite live region bound to announcement. |
| H28 | Week navigation with "This week" unavailable on the current week, plus the week label and summary; instructor choice exposing the current one; loading and ready shown one at a time, with the empty-week message; lessons grouped under a date heading with its day summary and visible separation between dates; start times form an aligned column and the learner is the strongest text; lesson state in words with tone from the tone key, cancelled not shown by strike-through alone; notes shown only where present and standing out; booking form with labelled fields, lesson length as a visible single choice, a full day that cannot be chosen and says "Full", and invalid learner and day exposed with their messages; offered times as a large single choice with a taken time that cannot be chosen and says "Just taken"; no-times summary reads as bad news in more than colour; "Book lesson" unavailable with its reason, saying "Booking" while booking, and the booked message as good news; polite live region bound to announcement. |
| H29 | Steps shown in order with number, kind, title, detail and who does it, kinds told apart without colour; the decision shows its two or three ways forward as a visible branch with each answer, and also in words, and steps on a branch show their path label and look like part of it; chosen step exposed as current and visibly chosen; broken step shows its problem in more than colour; saved state and issue summary in view with tone from the tone keys; Publish unavailable with its reason; one named toolbar with each command unavailable while its blocked key is true; empty procedure message with "Add the first step", and the prompt when nothing is chosen; step form with labelled fields, the wait field only for a wait step and the answers list only for a decision, with invalid fields exposed and their messages; Save and Discard unavailable while unchanged, Save saying "Saving" while saving, and the failure message shown as an error; polite live region bound to announcement. |
| H30 | Stones are large press-to-toggle controls, each named and showing its number, exposed as pressed and saying "Picked" when picked; taken stones cannot be pressed, keep their place and say "Taken" and by whom; blocked stones cannot be pressed and look unavailable without colour alone; scoreboard with one line per player, rounds and points in an aligned column, and the current player exposed and saying "Playing now"; pick summary and stones-left bar driven by the 0 to 100 key; "Take stones" unavailable with its reason and "Put all back" unavailable with nothing picked; waiting state shows its message with no take action; Hint is a toggle exposing its pressed state with the hint text only while on; round over and match over each show a heading, the right action, and winning and losing that differ in more than colour; moves list newest first with its empty message; stones wrap and the long player name does not widen the page at 320 px; polite live region bound to announcement. |

## Part B: visual diversity (FCR-R49)

One functional brief, a community tool library catalogue, built three times.

| Id | Directory | Direction | Brand |
| --- | --- | --- | --- |
| H31 | `h31-tools-editorial` | Editorial | Echelon |
| H32 | `h32-tools-minimal` | Minimal | Example Harbor |
| H33 | `h33-tools-dense` | Dense operations board | Example Orchard |

Scoring is round 3's: each page scored as a holdout against the core list below; one comparative reviewer rates each pair on the seven FCR-R49 dimensions and each page's match to its direction from 1 to 5. Diversity is **shown** when all three pages pass or pass with gaps, every pair is substantially different on at least four of seven dimensions, and each page matches its direction at 3 or more; **partly shown** when two pages and their pair meet this; otherwise **not shown**.

Core: # Core requirements (scorer only) On each of the three pages a scorer checks that: (1) there is one page heading from `libraryTitle` followed by `intro`, with headings in order for the featured tool, the list and the form; (2) the featured tool shows `fName`, `fSummary`, all four labelled facts, its status as a word with tone taken from `fTone`, the image bound to `fImage` with alternative text from `fAlt`, and one "Reserve this tool" action sending `tools:reserve-featured`; (3) "Category" is a labelled single-choice control built from `categories`, sends `tools:category`, and exposes the current choice programmatically from `catSelected` (not by colour alone), with `listSummary` beside it; (4) every item of `tools` appears once with its name and all eight labelled fields, and in the catalogue state the long pole-pruner name wraps without clipping or sideways scrolling at 320 px; (5) each status shows the word `tlStatus`, takes its tone from `tlTone` (ok, attention, blocked, unknown each look different) and never relies on colour alone; (6) "Reserve" appears only while `tlCanReserve` and "Join the queue" only while `tlCanQueue`, the tool with neither flag shows no action, and each action's accessible name includes the tool so no two are the same; (7) while `noTools` the page shows "No tools in this category." and "Show all tools" sending `tools:all`, and no empty list or table shell; (8) the form sends `tools:request`, has visible labels "Tool you need" and "Email address" bound to `reqTool` and `reqEmail`, and while `reqInvalid` the email field is marked invalid with `reqError` shown and tied to that field; (9) while `requested`, `requestedMessage` replaces the form; (10) there is exactly one polite live region carrying `announcement`, and the whole page works by keyboard and from 320 px wide without sideways scrolling.

## Limits known in advance

- n is 1 per trial. Chromium only. Same model family for brief writers, authors and reviewers. Stand-in engine with a fixed projection; nobody operates the pages.
- The round cannot separate the effect of the Forma changes from the effect of different briefs and of contracts that now carry tone and share values.
- The new components were designed from round-3 substitutions by the same agent that runs this round. The brief writers were isolated from them, the authors are not told which components are new.
- Brand and direction are confounded in Part B for colour and typeface; the rubric excludes those two.
- A result of "pass" shows these ten tasks can be built without substitution. It does not show that the next task can.
