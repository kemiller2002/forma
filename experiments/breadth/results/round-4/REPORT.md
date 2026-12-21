# Holdout round 4: report

Run 2026-12-21 under `HOLDOUT-PROTOCOL-ROUND-4.md`, registered in commit `f6bc644` before any trial ran. Forma at commit `0e243e5` (version 1.6.0 plus WI-0094 and WI-0095). Ten isolated authors, ten page reviewers, one comparative reviewer.

## Result

No page passes clean. Six pass with gaps and four fail. Round 3 had one pass with gaps and nine fails on the same archetypes.

| Id | Archetype | Result | Why it fails | Met | Declared missing | Silent | Absent | Substitutions listed | Visual (1 to 5) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| H24 | Dashboard/analytics | **Fail** | 1 approximated silently | 24 of 30 | 5 | 1 | 0 | 6 | 3 |
| H25 | Administrative/data-heavy | **Fail** | 4 approximated silently | 40 of 46 | 2 | 4 | 0 | 8 | 3 |
| H26 | Forms/assessment | **Pass with gaps** | n/a | 37 of 38 | 1 | 0 | 0 | 7 | 4 |
| H27 | Commerce/catalog | **Pass with gaps** | n/a | 38 of 41 | 3 | 0 | 0 | 9 | 4 |
| H28 | Scheduling/calendar | **Pass with gaps** | n/a | 32 of 34 | 2 | 0 | 0 | 8 | 3 |
| H29 | Workflow/diagram/editor | **Pass with gaps** | n/a | 31 of 36 | 5 | 0 | 0 | 9 | 3 |
| H30 | Game/specialised | **Fail** | 2 approximated silently | 33 of 40 | 5 | 2 | 0 | 11 | 2 |
| H31 | Diversity: editorial | **Pass with gaps** | n/a | 35 of 36 | 1 | 0 | 0 | 7 | 4 |
| H32 | Diversity: minimal | **Pass with gaps** | n/a | 24 of 30 | 6 | 0 | 0 | 8 | 4 |
| H33 | Diversity: dense board | **Fail** | 1 render overflows | 31 of 33 | 2 | 0 | 0 | 8 | 3 |

Under the owner's direction a pass with gaps is not an end state: every declared-missing requirement and every substitution below is Forma work.

Three archetypes that failed in every earlier round now pass with gaps: forms (H26), commerce (H27) and scheduling (H28). Workflow (H29) passes with gaps for the first time. Dashboard, administrative table and game still fail.

## Measured

| Id | Gate errors | Gate warnings | Gate runs | Renders | Axe violations | Renders with page overflow |
| --- | --- | --- | --- | --- | --- | --- |
| H24 | 0 | 0 | 2 | 30 | 0 | 0 |
| H25 | 0 | 0 | 1 | 35 | 0 | 0 |
| H26 | 0 | 0 | 3 | 35 | 0 | 0 |
| H27 | 0 | 1 | 2 | 35 | 0 | 0 |
| H28 | 0 | 0 | 2 | 35 | 0 | 0 |
| H29 | 0 | 0 | 2 | 35 | 0 | 0 |
| H30 | 0 | 0 | 3 | 35 | 0 | 0 |
| H31 | 0 | 0 | 2 | 25 | 0 | 0 |
| H32 | 0 | 3 | 3 | 25 | 0 | 0 |
| H33 | 0 | 1 | 4 | 25 | 0 | 1 |

First-run gate pass: 10 of 10 (round 3: 7 of 10). Page overflow: 1 of 325 renders (H33, empty state, 200% text at 320 px; the category select in a collection toolbar is 364 px wide). Round 3 had overflow on seven pages.

## Visual diversity (FCR-R49): partly shown

| Pair | Dimensions substantially different |
| --- | --- |
| H31-H32 | 4 of 7 |
| H31-H33 | 7 of 7 |
| H32-H33 | 4 of 7 |

Direction match (1 to 5): H31 4, H32 4, H33 4. Every pair meets the four-of-seven threshold and every page matches its direction at 3 or more. H31 and H32 pass with gaps; H33 fails on its one overflowing render, so the registered rule gives "partly shown". Round 3 was "not shown" (2, 7 and 5 of 7).

The comparative reviewer's summary: These are not one design in three colour schemes: H33 is a clearly separate design (full-width table board, banner feature, thumbnail, record-style phone reflow) and differs substantially from both others on most dimensions. H31 and H32 differ substantially in hierarchy, type scale, composition and imagery, since H31 is a hero-led magazine page and H32 a flat centred column. However H31 and H32 share essentially the same tool list: rule-separated entries with inline labelled fields, an outlined status pill and an outlined button below, plus the same four-row facts list, and at 320 px they look close. So there are three distinguishable designs at 1280, with the list module and phone layout of the editorial and minimal pages being the weak point.

## What the new components did

Authors were not told which components were new. They found and used: meter and bar column (H24), stacked table records (H24, H30, H33), row detail (H25), price (H27), button stepper (H27), agenda (H28), fork and timeline current step (H29), toggle tile (H30), entry index (H31). The search tool was used by every author.

## Forma defects found (not missing components)

| Defect | Pages | Evidence |
| --- | --- | --- |
| Short text breaks mid-word or one letter per line when its column is squeezed: status lozenges, figures in stacked table cells, reference numbers, a table caption | H24, H25, H30, H31, H33 | "9/4/./8/%" at 320 px; "Emergen/cy" at 1280 px; lozenges one letter per line at 768 px |
| A select is wider than its container, or truncates its current value | H33 (page overflow), H26, H28, H31, H32 | 364 px select at 200% text on a phone |
| State hooks take fixed words (`data-state="complete"`, `data-forma-kind="decision"`), but an engine supplies booleans and display words, so the state cannot be bound | H26 (done step), H29 (step kind), H25 (alert tone) | Authors' notes name the mismatch |
| A page with no page frame has no gutter | H29 | Content touches the viewport edge at every width |
| Narrow timeline (added in WI-0095) loses its connecting line and its markers float above the items | H26, H29 | 200% text at 320 px |
| Stacked table: only below 40rem, so a wide table at 768 px is cut off; an empty cell still shows its label; end-aligned numbers lose their alignment | H33, H30, H25 | Action column clipped at 768 px |
| Entry index: an empty marker column still indents entries; the list's rule remains when empty | H31 | 70 px indent at 1280 px |
| Tables in a narrow column scroll inside themselves and cut off totals | H27 | "£1,3" at 200% text on a phone |
| Error-summary links are 22 px tall | H26 | Under the 44 px target |
| Reviewer-reported, not reproduced: a button label unreadable in forced colours | H30 | Same kind of report as round 3 H23 |

## Components or variants still missing

| Missing | Pages |
| --- | --- |
| Chart with a target line; a target marker on a meter | H24 |
| Partly selected "select all" | H25 |
| Tone on an alert or notice, and on a note | H25, H28 |
| Step list with done, current and to-do that shows every step on a phone | H26 |
| Completed look for a progress bar | H27 |
| Button that changes its label and becomes unavailable while its action runs | H28, H29 |
| Steps grouped under a branch, and branches that rejoin | H29 |
| More than three step kinds | H29 |
| Round tile, a number on a tile face from a name, lifted look, distinct taken and blocked looks | H30 |
| Quiet variants: text-weight button, borderless status label, a light single-choice control with a visible current choice | H32 |
| No-wrap and column-width control for table cells | H33, H25 |

## Protocol deviations

- The registration commit was made before the trials but pushed after them, to avoid cancelling a CI run on the previous head. Its hash and timestamp precede every result file.
- The comparative reviewer's prompt was rewritten from the protocol because the round-3 text was not kept; it asks for the same ratings in the same result shape.
- Two reviewers wrote temporary image crops outside their package directory. They read nothing outside it.

## Limits

- n is 1 per trial; Chromium only; one model family wrote briefs, pages and reviews; nobody operated the pages.
- The round cannot separate the Forma changes from different briefs and from contracts that now carry tone words and share values.
- The agent that added the components also ran this round. The brief writers were isolated from the components.
- A pass with gaps on one brief does not show the archetype is covered.
