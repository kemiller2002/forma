# Holdout round 5: protocol

Registered before any round-5 trial runs. Work items WI-0087 and WI-0095. Requirements FCR-R48 and FCR-R49, and from the draft amendment (PR #235, not merged, not canonical) FCR-R51 to R53, R55, R56, R58, R59, R68, R80, R81, R83 and R84 as far as this round can serve them. Owner direction of 2026-12-21: "our job is to test if we have the right components. Substituting because something doesn't exist works against us. We need to update forma not compromise", and "run round 5 when CI is green". The earlier protocol files apply except where this file says otherwise.

## What is frozen

Forma at commit `d817d2e`, CI green on every job. Registry sha256 `c6b5adf590ef013f4595c2a6cd8642b4c880431d8ce3e91c00d177e17eb8256e`. Stylesheet `dist/marketing/forma-all.css` sha256 `2bd4c2b0740d79b465c3c05c8fcb67a4034e065f5fae09161e72944f7e184471`. The checker is built from the same commit. No file under `src/`, `catalog/`, `patterns/`, `docs/` or `tools/Presentation/` changes until every trial is scored.

## What changed since round 4

- The ten defects in the round-4 report were worked on: squeezed text, select width, boolean-friendly state hooks, the page-frame check (FORMA-P026), the narrow timeline, stacked tables, the entry index, error-summary link height.
- Added: partly selected checkbox, alert and message tone, wizard that lists every step on a phone, finished progress bar, fork branches that hold a list and a join, more timeline kinds, meter target, tile shapes and states, quiet button, quiet single choice, plain status label, no-wrap table cell.
- Not added, and expected to show again: a chart; a button whose label changes while its action runs.
- Authors are not told any of this.

## How the briefs were written

Two brief writers, isolated from Forma as in round 4: they could read the round-4 briefs for format and nothing else. New domains throughout. The writers were given rules drawn from round-4 contract faults: every flag its own boolean, a label that changes gets its own key, branch structure carried as nested lists. `COMMON.md` and `LIMEN.md` are round 4's, unchanged. The Part B writer kept round 4's sentence allowing root theme, type and density attributes; I changed no brief.

One correction before registration: I had told the Part A writer to carry branch structure as a list inside a list item. Limen cannot represent that (its API reference: list items hold only primitives), so the same writer, still isolated, changed H38 and H39 to one top-level list per part of the day and per path. That Limen limit is reported as a finding.

## Part A: retest of seven archetypes

| Id | Directory | Archetype | Earlier trials |
| --- | --- | --- | --- |
| H34 | `h34-recycling` | Dashboard/analytics | H24, H14, H4 |
| H35 | `h35-lost-property` | Administrative/data-heavy | H25, H15, H2 |
| H36 | `h36-market-stall` | Forms/assessment | H26, H16, H3 |
| H37 | `h37-cheese` | Commerce/catalog | H27, H17, H6 |
| H38 | `h38-rehearsal` | Scheduling/calendar | H28, H18, H9 |
| H39 | `h39-returns` | Workflow/diagram/editor | H29, H19, H10 |
| H40 | `h40-tally` | Game/specialised interaction | H30, H20, H12 |

Scoring rules, measurement and the four results (Pass, Pass with gaps, Fail, Void) are round 4's. Two measures are added to every render and reported, and a third viewport:

- 768 px at default text size is rendered and counts for the overflow rule (round 4 found a table cut off at that width).
- Split words: a run of letters, digits or figure marks that occupies more than one line. Reported per page. A split word at default text size at any width is a defect and makes the page **Fail**; at 200% text it is reported and does not decide the result.

Core requirements (not shown to the authors):

| Holdout | Core requirements |
| --- | --- |
| H34 | Period choice with the current one exposed; Refresh button labelled from the label key and unavailable while refreshing; loading, failed, empty and ready shown one at a time, with Try again on failure and "Show last month" when empty; stale notice above the headline figures with tone from its tone key in more than colour; each headline figure shows value, unit, change, direction word and verdict, or its reason when unavailable; verdict tone taken from the tone key and never carried by colour alone; chart over time headed from the heading key, with the target marked from the 0 to 100 key and an equivalent giving every point's exact figure; materials table with right-aligned numbers, a share bar driven by the 0 to 100 key, change with its direction word, and status in words with tone; the "All waste" row reads as a total; long material name wraps and the large figure does not break or widen the page at 320 px; polite live region bound to announcement. |
| H35 | Search form with a labelled field, a category filter exposing the current choice and the keep-until checkbox; select-all checkbox that shows the partly selected state; each row checkbox and each Details button named from its label key; bulk actions sit with the selection count, are unavailable with nothing selected, "Mark for disposal" shows its reason when blocked, and the working sentence shows while working; bulk result notice above the table with tone from the tone key in more than colour and a Dismiss; loading, failed, empty and ready shown one at a time with Try again and Clear; item state in words with tone from the tone key, and items past their keep-until date show the due text and stand out without colour alone; three sortable columns exposing the current order; Details exposes expanded state and the opened row shows all five extra fields, with the value right-aligned, without moving other rows; paging with Previous and Next unavailable at the ends and the page sentence; no sideways page scroll at 320 px, the long item name wraps, and the 300-row state renders every row; polite live region bound to announcement. |
| H36 | Progress shows all four steps, each as done, current or to do in words with tone from the tone key, and the current step exposed; one step visible at a time; error summary at the top with a link to each invalid field, and each invalid field or group exposed as invalid with its own message; labels above fields saying required or optional in words; what you sell shown all at once as a single choice with hints; the registration field appears only for food and the load field only with electricity, each directly under its question, the load with its unit; the vehicle field appears only when a vehicle is brought; check step lists all three sets of answers with their own Change actions, aligned in two columns when wide and stacked on a phone, the long answer wrapping; first-look word shown with tone in more than colour, and the fee unbroken; Send button labelled from the label key and unavailable while sending, with the failure message shown as an error when sending fails; sent state with heading, reference and restart; polite live region bound to announcement. |
| H37 | Cards with image, alternative text, name, maker, price and stock line in the same place on every card, lining up when a name wraps; stock in words with tone from the tone key, sold-out cheeses offer no action, and each "Choose a cut" is named from its label key; milk filter exposes the current choice and the empty result has "Show all cheeses"; cut is a single choice showing weight, price and note, with a sold-out cut that cannot be chosen and says so; quantity with Fewer and More unavailable at the limits and the quantity note; "Add to basket" unavailable with its reason when blocked, and the added message when just added; basket beside the listing when wide and after it on a phone, never covering content; basket lines with Remove named from its label key and money aligned in a right-hand column; total is the strongest line and the large total does not overflow at 320 px; minimum-order bar driven by the 0 to 100 key with its sentence and tone, reading as reached in more than colour; "Go to checkout" unavailable with its reason while blocked; polite live region bound to announcement. |
| H38 | Day navigation with "Today" unavailable on the current day, the day label and summary, and a room filter exposing the current choice; day notices each with their word, a warning differing from an ordinary note in more than colour, and the empty message; loading and ready shown one at a time; bookings grouped under the three parts of the day, each with its summary and visible separation, and "Nothing booked." in an empty part; start times form an aligned column, the band is the strongest text, and the long band name wraps at 320 px; booking state in words with tone from the tone key, cancelled not shown by strike-through alone; booking notes shown only where present, with their word, a warning distinct from an ordinary note; each booking opens and is named from its label key; booking form with labelled fields, length as a visible single choice, a closed room that cannot be chosen and says "Closed", and invalid name and room exposed with their messages; offered times as a large single choice with a taken time that cannot be chosen and says "Just taken", and a no-times summary that reads as bad news in more than colour; the Book button labelled from the label key, unavailable with its reason and while booking, and the booked message as good news; polite live region bound to announcement. |
| H39 | Steps shown in order with number, kind, title, detail, who does it and the written connection, the seven kinds told apart without colour; the decision's three ways forward listed with their answers, then shown as three visible branches, each headed by its answer with its own two or three steps kept inside it; the paths visibly come back together, with the join sentence before the closing steps; taken and not-taken paths told apart in words with tone, in more than colour, and "Take this path" on each path only while deciding; every step's state as done, current, to do or not needed in words with tone from the tone key, and the current step exposed as current; chosen step exposed as pressed, visibly chosen and distinct from the current step; progress sentence with its bar driven by the 0 to 100 key, and saved state in view with tone from the tone key; "Mark step as done" unavailable with its reason, and the prompt when nothing is chosen; step form with labelled fields, the wait field only for a wait step with its unit, invalid fields exposed with their messages, and the locked reason with unchangeable fields for a locked step; Save labelled from the label key and unavailable while blocked, Discard unavailable while unchanged, and the failure message shown as an error; paths stack and step text wraps at 320 px; polite live region bound to announcement. |
| H40 | Tiles are large press-to-toggle controls, each named and showing its number and state word, exposed as pressed and saying "Picked" when picked; tiles you hold say "Yours" and tiles held by another player say who holds them, both keeping their place and unable to be pressed; out-of-play tiles keep their place, cannot be pressed and say "Out of play"; blocked free tiles cannot be pressed and look unavailable, and none of the five looks rests on colour alone; the call shown large with its note; scoreboard with one line per player, tiles and points in an aligned column, and the current player exposed and saying "Playing now"; pick summary with tone from the tone key and the tiles-left bar driven by the 0 to 100 key; "Keep tiles" unavailable with its reason, "Put all back" unavailable with nothing picked, and Pass, only on your turn, with the waiting message and no keep action while waiting; Hint is a toggle exposing its pressed state with the hint text only while on; game over shows a heading, the final score and "Play again", with winning and losing differing in more than colour and the tiles still shown; moves list newest first with its empty message; tiles wrap and the long player name does not widen the page at 320 px, with a polite live region bound to announcement. |

## Part B: visual diversity

One functional brief, an animal rehoming centre's public page, built three times.

| Id | Directory | Direction | Brand |
| --- | --- | --- | --- |
| H41 | `h41-rehoming-editorial` | Editorial | Echelon |
| H42 | `h42-rehoming-minimal` | Minimal | Example Harbor |
| H43 | `h43-rehoming-dense` | Dense operations board | Example Orchard |

Scoring is round 4's: **shown** when all three pages pass or pass with gaps, every pair is substantially different on at least four of seven dimensions, and each page matches its direction at 3 or more; **partly shown** when two pages and their pair meet this; otherwise **not shown**. The editorial brief asks for asymmetry, an element set in a margin or over an image edge, and unequal columns (FCR-R59); the reviewer reports whether each was achieved and whether reading order held.

Core: On each of the three pages a scorer checks that: (1) there is one page heading from `centreTitle` followed by `intro`, with headings in order for the featured animal, the list and the form, and the reading order is heading, lead, featured animal, kind of animal, list, form; (2) the featured animal shows the "Longest stay" label, `fName`, `fSummary`, `fFigure` with `fFigureLabel`, all four labelled facts, its status as the word `fStatus` with tone taken from `fTone`, the image bound to `fImage` with alternative text from `fAlt`, and one "Book a visit to meet this animal" action sending `animals:meet-featured`; (3) "Kind of animal" is a labelled single-choice control built from `kinds`, sends `animals:kind`, and exposes the current choice programmatically from `kindSelected` (not by colour alone), with `listSummary` beside it; (4) every item of `animals` appears once with its name and all eight labelled fields, and in the all-animals state the long rabbit-pair name wraps without clipping or sideways scrolling at 320 px; (5) each status shows the word `anStatus`, takes its tone from `anTone` (ok, attention, blocked, unknown each look different) and never relies on colour alone; (6) "Book a visit" appears only while `anCanVisit` and "Join the waiting list" only while `anCanWait`, the animals with neither flag show no action, and each action's accessible name includes the animal so no two are the same; (7) while `noAnimals` the page shows "No animals of this kind are waiting at the moment." and "Show all animals" sending `animals:all`, and no empty list or table shell; (8) the form sends `animals:alert`, has visible labels "Kind of animal you are looking for" and "Email address" bound to `alertKind` and `alertEmail`, and while `alertInvalid` the email field is marked invalid with `alertError` shown and tied to that field; (9) while `alertSent`, `alertSentMessage` replaces the form; (10) there is exactly one polite live region carrying `announcement`, and the whole page works by keyboard and from 320 px wide without sideways scrolling.

## Part C: replication (FCR-R80)

Chosen before any trial:

| Trial | Brief | Author model | Purpose |
| --- | --- | --- | --- |
| `h34-recycling-m2` | H34 | Second model (Sonnet) | Does another model reach the same result? |
| `h35-lost-property-m2` | H35 | Second model (Sonnet) | Same |
| `h39-returns-m2` | H39 | Second model (Sonnet) | Same |
| `h36-market-stall-r2` | H36 | Same model as the main trial | Does the same model reach the same result twice? |

Each replica has its own kit and is scored and reviewed like a main trial. Replicas are reported beside the main trial and do not change the main result. Reported: result, requirement counts and substitutions per replica, and whether each Forma finding appears in both.

## Part D: cross-application uniformity (FCR-R58)

One reviewer sees the 1280 px and 320 px ready-state screenshots of the seven Part A pages, which are unrelated applications in one brand. It lists what repeats: primitives (type, colour, controls), which is intended, and whole-page composition (same header, same column, same block order), which is not. It rates composition as "seven distinct", "a few shared skeletons" or "one skeleton" and names the skeletons. Reported, no pass rule: there is no baseline.

## Part E: a large collection (FCR-R68)

The administrative brief carries one state with 300 rows (the requirements map proposed 500; 300 is what the brief writer was asked for). Recorded for that state at 320, 768 and 1280 px: overflow, split words, axe, and time from navigation to the engine's ready signal. Reported, no pass rule.

## Cost and context (FCR-R51, R55)

For every agent in the round (brief writers, authors, reviewers) the report records the total tokens, tool calls and wall time that the agent runner reports when the agent finishes. Where it reports none, the cell says unavailable. These are whole-run totals including the kit documents the agent chose to read; they are not split into reading and writing. Files read are not observable.

## Diagnostics (FCR-R53)

From each `checks.log`: per rule code, the number of pages on which it fired, the number of runs until it cleared, and whether it was present at delivery. From authors' notes: any diagnostic the author says was unclear.

## Discovery (FCR-R52)

For every substitution a reviewer lists, I classify it afterwards as: Forma has no such thing; Forma has it and the author did not find it; Forma has it and the author found it but could not use it. The second and third are discovery or contract failures and are counted separately from missing components.

## Decision rules registered in advance (FCR-R83)

The approach under test is: mandatory validation of hand-written Forma markup, with Forma extended whenever a round finds a gap. Findings are counted as in round 4's report: one row per distinct Forma defect and one per distinct missing component or variant, across all main trials. Round 4 had 10 defects and 11 missing.

- **Converging**: round 5 has fewer findings than round 4 in each list, and no archetype has a worse result than in round 4.
- **Not converging**: round 5 has as many or more findings in either list, or two or more archetypes have a worse result. Then I do not start a round 6 of the same kind. I report it to the owner as evidence that fix-and-retest is not closing the gap, with the simpler alternative (a fixed, smaller set of supported page kinds) and the stronger one (compiled source) set beside it.
- **Recurrence**: any round-4 defect that appears again on a round-5 page is reported as a failed fix, by name, whatever the totals say.
- **Stop for this experiment**: all seven archetypes pass or pass with gaps, with at most three findings in total and no recurrence. Then breadth is treated as shown for these archetypes on arm B, and further rounds wait for a new trigger.
- Replicas: if a replica's result differs from its main trial by more than one step (Pass against Fail), the archetype's result is reported as unstable and counts as not passed for the stop rule.

## Revalidation trigger (FCR-R84)

A new holdout round is due when any of these happens: a Forma change that adds or alters a component contract used by a holdout archetype; a change to the checker's rules; a new Limen version; a new brand; a change of the author model family. Until then the round's result stands for the frozen commit only.

## Limits known in advance

- Chromium only. One model family writes briefs and reviews; authors are the same family except the three second-model replicas, which are a smaller model of the same vendor, not an independent one.
- n is 1 per main trial and 2 for four briefs.
- Stand-in engine with fixed projections; nobody operates the pages. No real device and no assistive technology user (FCR-R71).
- No blind comparison across arms (FCR-R60): every page is arm B.
- Reviews use the brief and a five-point visual scale, not a pinned Visual Engineering rubric version (FCR-R57).
- The agent that changed Forma runs the round and classifies the findings. Brief writers were isolated from Forma.
- The round cannot separate the Forma changes from different briefs and from contracts that carry more keys.
