# Holdout round 3: protocol

Registered before any round-3 trial runs. Work item WI-0087. Requirements FCR-R48 and FCR-R49. Requested by the owner on 2026-12-21 ("Do 1, 2, then 3": fix the captured defects and retest the failed archetypes with fresh briefs, then run the visual-diversity trials). `HOLDOUT-PROTOCOL.md` and `HOLDOUT-PROTOCOL-ROUND-2.md` apply except where this file says otherwise.

## What changed since round 2

Three defects found in round 2 were fixed in one commit before this round. These are the only shared changes.

| Change | Work item |
| --- | --- |
| The registry records attributes that Forma's stylesheet defines on a native element; `data-forma-variant="primary"` is legal on `<button>` | WI-0091 |
| `FORMA-P025` warns when a select binds its value while its options come from `data-each`. `LIMEN.md` says to bind `selected` on each option. Contracts give each option a boolean | WI-0092 |
| Forma CSS: card paragraphs take the card's tone outside `.forma-site` | WI-0093 |

Registry sha256 `c55aa2ab5ad3b8520d29ef5528b5ebb6efcb7b94a1e942f6b5589351f7de102c`. Tool built from the commit that adds this file. No shared component was added: round 1 and round 2 capability gaps (chart, agenda, card hand, and the rest) are still open, so a brief that needs one can at best pass with gaps.

## Part A: retest of the seven failed archetypes (FCR-R48)

Fresh briefs, different tasks in the same archetype. Briefs in `holdouts/round-3/`.

| Id | Archetype | Failed as |
| --- | --- | --- |
| H14 | Dashboard/analytics | H4 |
| H15 | Administrative/data-heavy | H2 |
| H16 | Forms/assessment | H3 |
| H17 | Commerce/catalog | H6 |
| H18 | Scheduling/calendar | H9 |
| H19 | Workflow/diagram/editor | H10 |
| H20 | Game/specialised interaction | H12 |

Scoring rules and measurement are those of round 2. Core requirements (not shown to the agents):

| Holdout | Core requirements |
| --- | --- |
| H14 | Period choice with the current one exposed; Refresh unavailable while refreshing; four totals with value, unit, change, direction word and target word; unavailable total shows its reason; chart of the days; exact-figure equivalent; meter table with aligned numbers; long meter name does not widen the page; loading, failed, ready and partial states |
| H15 | Labelled search and status choice bound to events; select-all, selection sentence and two bulk actions unavailable with no selection; rows with six fields, a distinguishable checkbox and Details; open row shows three facts; three sortable columns with order exposed; paging with unavailable ends; loading, failed, empty and ready states; no page overflow at any measured size |
| H16 | Three steps with state words and the current one exposed; every field labelled with required or optional in words; charity number only while charity, with help text; match detail only while match; error summary linking to fields; per-field messages and invalid state; two answer groups each with its own change action; confirmation checkbox with invalid state; sending state said in words; sent state |
| H17 | Search and light choice bound; cards with image, name, botanical name, price and light; sold out in words with no action; nothing-found state; pot size as a single choice with selected and sold-out exposed; quantity controls with a minimum; add unavailable with reason; basket lines with distinguishable Remove; subtotal, delivery, total; checkout unavailable when empty; the basket never covers other content |
| H18 | Three day actions with Today unavailable when today; clinician choice with current exposed; part-of-day headings before the right entries; entry with time range, patient, type, room and state in words; note shown; empty and loading states; four labelled form fields with required in words; dates grouped, invalid exposed with message; slots as a single choice with taken ones not choosable; no-slots reads as bad news in more than colour; Book unavailable while blocked |
| H19 | Named toolbar with six commands and unavailable states; steps with number, kind, title, detail and next step in words; both branches in words at the decision; chosen step exposed and visibly chosen; broken step shows its problem; no-steps state; settings form with five fields; invalid title exposed; Save and Discard unavailable while unchanged; Publish unavailable with reason; step text wraps as words at 200% text on a phone |
| H20 | Players with scores and the current one exposed and said in words; dice with numerals, a name each, hold as a pressed state and the word Held; held summary; Rolling state; Roll unavailable with reason; must-score prompt; sheet rows with name, rule, and either score and Scored or offer and a distinguishable Score here; total; game-over state with message and Play again, won and lost differing in more than colour; turn log; nothing widens the page |

## Part B: visual diversity (FCR-R49)

One functional brief, a public lecture series programme, built three times with three visual directions and three brands. Content, contract and states are identical.

| Id | Direction | Brand |
| --- | --- | --- |
| H21 | Editorial | Echelon |
| H22 | Minimal | Example Harbor |
| H23 | Dense operations board | Example Orchard |

Authors may set `data-forma-theme` and `data-forma-type` on the root and `data-forma-density` where supported, with shipped values only. Everything else is as for a holdout: no local CSS, no scripts, the same gate. The policy for H22 and H23 lists `forma-all.css` and the brand stylesheet built from `brands/`.

The converse case in FCR-R49, several archetypes under one brand, is already covered: all 20 other holdouts use Echelon.

Scoring:

1. Each page is scored like a holdout against this core list: heading and intro; featured talk with six facts, image with alternative text and Reserve; theme choice with current exposed; six talks each with eight fields and the right action, distinguishably named; no-talks state; subscription form with invalid state; subscribed state; live region.
2. One comparative reviewer sees all three pages and screenshots and rates each pair on seven dimensions from FCR-R49: visual hierarchy, typography, composition, density, imagery, information organisation, responsive reflow. Each rating is "substantially different", "somewhat different" or "same apart from colour and typeface". The reviewer also rates how well each page matches its direction, 1 to 5.
3. **Diversity is shown** when all three pages pass or pass with gaps, every pair is substantially different on at least four of the seven dimensions, and each page matches its direction at 3 or more. **Partly shown** when two pages and their pair meet this. Otherwise **not shown**.

A difference that comes only from the brand's colours, fonts and radii counts as "same apart from colour and typeface".

## Limits known in advance

- n is 1 per trial. Chromium only. Same model for briefs, authors and reviewers. Stand-in engine with a fixed projection.
- Part A cannot separate the effect of the three fixes from the effect of a different brief.
- Part B uses three brands, so brand and direction are confounded for colour and typeface. The rubric excludes those two for that reason.
- The two example brands ship with Forma as examples. They are not production brands.
