# Holdout round 5: report

Run 2026-12-21 under `HOLDOUT-PROTOCOL-ROUND-5.md`, registered in commit `4205746` and pushed before any trial ran. Forma frozen at commit `d817d2e` (CI green on every job). Two brief writers, fourteen isolated authors, fourteen page reviewers, one comparative reviewer, one cross-application reviewer.

## Result

No page passes clean. Of the ten main trials, two pass with gaps and eight fail. By the decision rules registered before the round, the approach under test (hand-written Forma markup behind a mandatory gate, with Forma extended after each round) is **not converging**.

| Trial | Result | Why it fails | Met | Declared missing | Silent | Absent | Substitutions listed | Visual (1 to 5) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| H34 | **Fail** | Ready states render blank (kernel error); 1 axe violation; 20 approximated silently | 3 of 26 | 3 | 20 | 0 | 8 | 1 |
| H34 second model | **Pass with gaps** | n/a | 27 of 31 | 4 | 0 | 0 | 7 | 3 |
| H35 | **Pass with gaps** | n/a | 32 of 37 | 5 | 0 | 0 | 10 | 3 |
| H35 second model | **Fail** | 4 approximated silently | 29 of 36 | 3 | 4 | 0 | 9 | 3 |
| H36 | **Fail** | 1 word split at default text (an email address in an error link at 320 px) | 37 of 38 | 1 | 0 | 0 | 8 | 3 |
| H36 repeat | **Fail** | Same split word; 1 approximated silently | 37 of 39 | 1 | 1 | 0 | 10 | 4 |
| H37 | **Fail** | 3 renders overflow (200% text at 320 px); 1 approximated silently | 35 of 39 | 3 | 1 | 0 | 6 | 3 |
| H38 | **Fail** | 1 approximated silently | 39 of 45 | 5 | 1 | 0 | 9 | 4 |
| H39 | **Fail** | 1 approximated silently: the "Take this path" buttons never render | 34 of 41 | 6 | 1 | 0 | 10 | 2 |
| H39 second model | **Fail** | Same buttons absent; 3 approximated silently | 33 of 43 | 6 | 3 | 1 | 9 | 3 |
| H40 | **Fail** | 2 approximated silently | 32 of 38 | 4 | 2 | 0 | 11 | 3 |
| H41 | **Pass with gaps** | n/a | 46 of 48 | 2 | 0 | 0 | 9 | 3 |
| H42 | **Fail** | 3 approximated silently | 29 of 36 | 4 | 3 | 0 | 11 | 3 |
| H43 | **Fail** | 1 approximated silently (button label cut off at 200% text on a phone) | 31 of 32 | 0 | 1 | 0 | 8 | 4 |

The same result under round 4's narrower scoring (no 768 px render, no split-word rule) would change one page: H36 would pass with gaps. Everything else fails on rules round 4 already had.

### Against round 4, by archetype

| Archetype | Round 4 | Round 5 | Change |
| --- | --- | --- | --- |
| Dashboard/analytics | H24 fail | H34 fail | Same |
| Administrative/data-heavy | H25 fail | H35 pass with gaps | Better |
| Forms/assessment | H26 pass with gaps | H36 fail | Worse |
| Commerce/catalog | H27 pass with gaps | H37 fail | Worse |
| Scheduling/calendar | H28 pass with gaps | H38 fail | Worse |
| Workflow/diagram/editor | H29 pass with gaps | H39 fail | Worse |
| Game/specialised | H30 fail | H40 fail | Same |

Four archetypes have a worse result. The registered rule says two or more means not converging.

## Measured

| Trial | Gate errors | Gate warnings | Gate runs | First run passed | Renders | Axe violations | Renders with page overflow | Split words, default text | Split words, 200% text | Kernel errors |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| H34 | 0 | 0 | 1 | yes | 36 | 1 | 0 | 0 | 3 | yes |
| H34 second model | 0 | 0 | 2 | yes | 36 | 0 | 0 | 0 | 2 | no |
| H35 | 0 | 0 | 3 | yes | 48 | 0 | 0 | 0 | 1 | no |
| H35 second model | 0 | 0 | 2 | yes | 48 | 0 | 0 | 0 | 2 | no |
| H36 | 0 | 0 | 1 | yes | 42 | 0 | 0 | 1 | 70 | no |
| H36 repeat | 0 | 0 | 3 | yes | 42 | 0 | 0 | 1 | 73 | no |
| H37 | 0 | 1 | 3 | yes | 42 | 0 | 3 | 0 | 31 | no |
| H38 | 0 | 0 | 2 | yes | 42 | 0 | 0 | 0 | 6 | no |
| H39 | 0 | 0 | 2 | yes | 42 | 0 | 0 | 0 | 287 | no |
| H39 second model | 0 | 0 | 4 | yes | 42 | 0 | 0 | 0 | 15 | no |
| H40 | 0 | 0 | 5 | no | 42 | 0 | 0 | 0 | 171 | no |
| H41 | 0 | 3 | 5 | no | 30 | 0 | 0 | 0 | 16 | no |
| H42 | 0 | 0 | 3 | yes | 30 | 0 | 0 | 0 | 1 | no |
| H43 | 0 | 0 | 4 | yes | 30 | 0 | 0 | 0 | 1 | no |

All fourteen pages passed the gate at delivery. First-run gate pass: 12 of 14. Page overflow: 3 of 552 renders (all H37, 200% text at 320 px; a no-wrap price is 286 px wide). Axe: one violation (H34, a button with no name, caused by the kernel error below).

**The gate passed three pages that do not work.** H34 binds a page-level key to an attribute inside a repeated item; Limen stops with `Attribute binding "value" requires a scalar view value` and the ready, stale and refreshing states are blank. H39 and its second-model replica put `data-if` on a page-level key inside a repeated item; Limen raises nothing and renders nothing, so the "Take this path" buttons never appear. The checker knows the contract and does not check which keys are in scope inside a list. My own first summary of the scoring run missed H34 because it read the kernel's status and not its diagnostics; a reviewer found it.

## Decision rules (registered in advance)

| Rule | Registered test | Round 5 | Outcome |
| --- | --- | --- | --- |
| Converging | Fewer findings than round 4 in each list, and no archetype worse | 5 recurrences plus 19 new defects against 10; 13 missing against 11; 4 archetypes worse | **Not met** |
| Not converging | As many or more findings in either list, or two or more archetypes worse | All three conditions hold | **Met** |
| Recurrence | Any round-4 defect seen again is a failed fix | 5 of 10 seen again (below) | **5 failed or partial fixes** |
| Stop for this experiment | All seven archetypes pass or pass with gaps, at most three findings, no recurrence | 1 of 7 | Not met |
| Replicas | A replica differing from its main trial by more than one step makes the archetype unstable | No pair differs by more than one step | None unstable by the rule |

Under the registered consequence I do not start a round 6 of the same kind. The alternatives the protocol said to set beside this result:

- **Simpler**: a fixed, smaller set of supported page kinds, each with a worked pattern that a page must start from, and the gate refusing anything else. Rounds 1 and 2 passed editorial, gallery and similar pages; the seven archetypes retested here have not passed clean in any of five rounds.
- **Stronger**: compiled source (arm C), where structure the author cannot get wrong is generated. It would remove the scope errors and the hand-assembled composite components that fail here. It would not remove the layout defects below, which are in Forma's CSS whoever writes the markup.

What this result does not show: that validation is worse than a compiler. Every page is arm B, so there is no comparison. And the counts are not like for like: round 5 measures more (a 768 px render, a split-word count on every render, a kernel-diagnostic check prompted by a reviewer), the briefs ask for more (four-step forms, three-path branches, four tile states, 300 rows), and each reviewer lists what it sees with no cap.

## Forma defects

### Round-4 defects seen again

| Round-4 defect | Round-5 evidence | What the round-4 fix covered |
| --- | --- | --- |
| Short text breaks mid-word when squeezed | Default text: an email address in an error-summary link at 320 px (H36, both runs). 200% text: button labels, choice-card labels, tile labels, a page title, a lozenge, validation messages (twelve of fourteen pages; 287 on H39, 171 on H40) | Tables and lozenges inside tables only |
| A select truncates its current value | "Last 13 ..." at 200% text on a phone (H34, H35, H39 and replicas) | Overflow only; truncation was not addressed |
| A page with no gutter | H39: no outer margin at any width, content flush to the viewport edge | FORMA-P026 checks that a frame exists; the frame H39 used has no gutter |
| Error-summary links too short | 26 px tall at 768 and 1280 px (H36, both runs) | Raised from 22 px to 24 px; the target is 44 px |
| Stacked table | End-aligned money loses its column when stacked (H37, H34 second model); the early-stack option stacks a table at 768 px that would fit (H35, both runs); a stacked total row repeats a column label | Stacking threshold, empty cells and multi-child cells |

Not seen again: select overflow, timeline rail on a phone, entry index markers, table cut off at 768 px, state hooks that cannot take a true/false value (authors bound `data-forma-done`, `data-forma-mixed` and `data-state` directly).

### New defects

| Defect | Pages |
| --- | --- |
| Checker passes a page-level key used inside a repeated item; the page is blank or loses controls at run time | H34, H39, H39 second model |
| Checker rejects `--forma-tile-count`, which the toggle-tile entry documents (FORMA-P004) | H40 |
| A two-pane layout keeps both panes at 768 px and at 200% text, squeezing one to 100 to 175 px | H39 |
| Alert: an empty icon slot draws a box; the icon cannot follow a bound tone; the action button is one character wide at 200% text and 590 px wide at 1280 px | H34, H35 and replica, H38 |
| Inline message with no text still draws its icon | H35 |
| A no-wrap price overflows its card and the page at 200% text | H37 |
| Toggle tile: the lifted tile covers the label above it; faces and numbers do not grow with text size; "large" is 50 px with 13 px numbers at 320 px | H40 |
| One `tbody` per item (Limen needs one root per item) drops the rule between rows | H35 and replica |
| Sort header buttons wrap and overlap; the sort arrow drops below its label | H35 and replica |
| Wizard step strip: label and state word touch; steps are uneven at 768 and 1280 px | H36, both runs |
| A fieldset draws a border round a segmented control (a box in a box); the control stacks full width at 320 px and orphans one option at 768 px | H38, H41, H42 |
| Fork: only one stem enters the join; branch rails end in space; nothing joins a timeline to the fork below it; done markers inside branches are a dot | H39 and replica |
| Disabled primary button is white on pale tan; disabled styles differ between buttons on one page | H37, H39 and replica, H40 |
| Pagination control style applies to links only, so paging buttons are unstyled | H35 and replica |
| An invalid group (fieldset, single checkbox) shows no invalid cue of its own | H36, both runs |
| Quiet button is indented 17 px from the text it sits under | H36, H42 |
| In a stacked record at 200% text a status label runs through its own border and a button label is cut off | H43 |
| Row checkbox hit area is 32 px wide | H35 and replica |
| Marketing page title is capped at 14 characters wide and takes three lines | H41 |

Reported by three reviewers independently, not yet reproduced by me: in forced colours a checked and a partly selected checkbox are both solid squares (H35, H35 second model, H39 second model). Rounds 3 and 4 each had one unreproduced forced-colours report; three in one round should be treated as real until shown otherwise.

## Components or variants still missing

| Missing | Pages |
| --- | --- |
| Chart with a target line (known before the round) | H34 and replica |
| Button whose label changes while its action runs (known before the round) | H38 |
| Chosen look for a step, and a pressed look for a text button | H39, H40 |
| Taken and set-aside looks for a fork branch; skipped look for a step | H39 and replica |
| Tile states: held by me, held by another, turned over | H40 |
| Display figure set apart from text; a standfirst distinct from the lead | H41 |
| Small text and an inline label-and-value run | H42, H43 |
| Treatment that ties a dependent question to the answer above it | H36 |
| Status kept in view on a phone | H39 and replica |
| Row-level stand-out for a table row; selected look for a row in a plain table | H35 and replica |
| A container narrow enough to leave margins at 768 px | H42 |
| Status label with a mark and no colour | H42 |
| Unavailable choice that says why ("Sold out") | H37 |

## Discovery (FCR-R52)

Classified from authors' notes and reviewers' substitution lists (125 listed across fourteen pages; many repeat):

| Class | Distinct cases | Examples |
| --- | --- | --- |
| Forma has no such thing | 13 | The table above |
| Forma has it; the author found it and could not use it | 6 | Tile count (checker refused it); pagination control (links only); alert icon (cannot follow a bound tone); wizard progress bar (needs a number the contract lacked); native partly selected state (Limen cannot bind it); fork origin box (would repeat the decision step) |
| Forma has it; the author did not find it | 0 identified | Not verified from transcripts; notes name no case |

Every author used the search tool. No author reported being unable to find a component that exists. The six "found, could not use" cases are contract faults, not discovery faults.

## Diagnostics (FCR-R53)

| Rule | Pages it fired on | Runs to clear | Present at delivery |
| --- | --- | --- | --- |
| FORMA-P012 (element-choice warning) | 8 | 1 on six pages | H37 (1), H41 (3) |
| FORMA-P004 (inline style) | 1 (H40) | 2 | No; cleared by removing a documented property, so the diagnostic was wrong |
| FORMA-P002 | 1 (H41) | 1 | No |
| FORMA-P026 (page frame, new) | 0 | n/a | n/a |

No author's notes call a diagnostic unclear. The gate's false negatives matter more than its diagnostics this round: three delivered pages with 0 errors do not work under the engine.

## Visual diversity (FCR-R49, R56): not shown

| Pair | Dimensions substantially different |
| --- | --- |
| H41-H42 | 3 of 7 |
| H41-H43 | 7 of 7 |
| H42-H43 | 4 of 7 |

Direction match (1 to 5): H41 4, H42 3, H43 5. One pair is under the four-of-seven threshold and two of the three pages fail as holdouts, so the registered rule gives "not shown" (round 4: partly shown; round 3: not shown). The comparative reviewer's own answer is that these are three visibly different designs, with H42 the weakest: it shares its type scale with H43 and its list idiom with H41.

Expressive composition (FCR-R59), editorial page at 1280 px, as the reviewer saw it: off-centre with unequal columns, achieved (text about 290 px, image about 505 px); wide empty margin, achieved; pull figure set apart, achieved in its own column but as a boxed metric card smaller than the name, with no overlap; reading order on a phone, held. The page reviewer marks the pull figure and first-screen dominance as declared missing. So asymmetry is reachable; display type outside a card and overlap are not.

## Replication (FCR-R80)

| Brief | Main trial | Replica | Same result | Findings in both |
| --- | --- | --- | --- | --- |
| H34 | Fail (blank) | Second model: pass with gaps | No | No chart; unit placement in the metric card. The scope error is in the main trial only; the replica's notes say the key was out of scope and worked round it |
| H35 | Pass with gaps | Second model: fail (4 silent) | No | Early stacking at 768 px; one `tbody` per item; unstyled paging buttons; alert icon; partly selected state not exposed |
| H39 | Fail | Second model: fail | Yes | The page-level key inside a list; no taken or skipped look; fork join; status not in view on a phone |
| H36 | Fail | Same model again: fail | Yes | The split email address; wizard strip; no invalid cue on a group; 26 px error links |

Two of three second-model replicas reach a different result from the main trial, one step apart each time and in opposite directions. Most Forma findings appear in both runs of a brief; the pass or fail line depends on what one author happened to declare or get wrong. A single trial's result for an archetype should be read with that spread.

## Cross-application uniformity (FCR-R58)

Rating: "a few shared skeletons". Three of the six pages that rendered (shop, schedule, procedure) share one frame: title, a list column about two thirds wide, and a right rail holding a form that ends in the primary button. The table and the game share a looser single column. The wizard is a centred card. The dominant block is purpose-made on most pages. Outer page margins are 0, 16, 51 and 128 px on four pages of one brand. The dashboard was blank and could not be assessed. No baseline exists to compare this with.

## A large collection (FCR-R68)

The 300-row state, two pages (H35 and its replica), Chromium, median of five:

| State | Elements | Kernel projection | First layout | Overflow, split words, axe |
| --- | --- | --- | --- | --- |
| Ordinary (10 rows) | 242 to 249 | 7 to 9 ms | 11 to 16 ms | None |
| 300 rows | 5,901 to 6,200 | 70 to 78 ms | 156 to 285 ms | None |

The page is 19,176 px tall at 1280 px and 124,004 to 170,858 px tall at 320 px, because each row becomes a stacked record. Nothing keeps the bulk actions or the column headings in reach. The contract puts all 300 rows on one page; a real engine would page them.

## Cost and context (FCR-R51, R55)

Totals the agent runner reported when each agent finished: tokens used by the agent across its whole run, tool calls and wall time. Full table: `agent-usage.tsv`.

| Role | Agents | Tokens, total | Tokens, median (range) | Tool calls, median | Wall time, median |
| --- | --- | --- | --- | --- | --- |
| Brief writers | 2 | 265,895 | 132,947 (84,744 to 181,151) | 16 | 424 s |
| Authors, main model | 11 | 1,524,743 | 131,346 (119,588 to 199,606) | 19 | 181 s |
| Authors, second model | 3 | 430,753 | 140,681 (125,919 to 164,153) | 14 | 95 s |
| Reviewers | 16 | 2,175,801 | 133,020 (104,612 to 184,889) | 29 | 111 s |
| All | 32 | 4,397,192 | | | |

One page costs about 131,000 tokens to write and about 133,000 to review. The editorial page cost most (199,606 tokens, 46 tool calls, 449 s): the author ran the gate five times chasing a composition the components did not offer. These are the first token figures in the experiment. They are not split into reading the kit and writing the page, there is no arm A or arm C figure to compare with, and they exclude my own orchestration.

## Protocol deviations

- H38 and H39 contracts were corrected before registration (nested lists, which Limen cannot carry). Recorded in the protocol.
- The H43 author checked its layout in a headless browser with its own binding shim. No other author rendered a page. H43 has the best visual score in Part B; the advantage is not separable.
- Two authors (H39 second model, H41) printed the kit's wrapper scripts; one ran a search on the gate log outside its directory. Both reported it. Neither read another trial.
- Two reviewers wrote temporary image crops outside their package directory.
- Part E was to use 500 rows in the requirements map; the protocol registered 300.
- The diversity brief writer added a figure ("112 days waiting") to the shared content so the editorial direction had something to set apart. All three pages carry it.

## Limits

- Chromium only. One model family wrote briefs and reviews; three replicas used a smaller model from the same vendor. Nobody operated the pages; no real device, no assistive technology user.
- n is 1 per main trial, 2 for four briefs.
- Reviews use the brief and a five-point scale, not a pinned Visual Engineering rubric (FCR-R57). No blind comparison across arms (FCR-R60).
- I changed Forma, ran the round and classified the findings. Grouping reviewer observations into "distinct findings" is my judgement; the per-page reviews are in each result directory for anyone to recount.
- The round cannot separate Forma's changes from harder briefs and wider measurement.

## Evidence kept

Each trial directory holds the delivered page, the author's notes, the gate log, the final check, the kernel record (`limen.json`), the review and the screenshots. 19 screenshots over 1 MB (the 300-row state and the tallest 200%-text renders) are not committed; `SCREENSHOTS-NOT-KEPT.txt` lists them and the harness regenerates them from the committed page and state files.
