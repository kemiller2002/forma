# Holdout round 2: result

Work item WI-0087. Requirements FCR-R47 to FCR-R50 of `RQ-FORMA-2026-A005`. Protocol: `../../HOLDOUT-PROTOCOL-ROUND-2.md`, registered in commit `a0b13ed` before any trial ran. Run 2026-12-21.

## Result

Nine unseen interfaces, one per archetype that had no test. Three pass, two pass with gaps, four fail.

| Holdout | Archetype | Result | Deciding reason |
| --- | --- | --- | --- |
| H5 | Portfolio/gallery | **passes** | All rules hold. Composed grid and screen-fitted detail image declared missing (not core) |
| H6 | Commerce/catalog | **fails** | Rule 2: 12 contrast failures. Rule 3: 99 px overflow at 200% text, 320 px, three states. Rule 5: three silent approximations |
| H7 | Conversational/agent | **passes** | All rules hold. Sticky composer, newest-turn emphasis and a distinct review block declared missing (not core) |
| H8 | Operational workspace | **passes** | All rules hold. One pane at a time on a phone declared missing (not core) |
| H9 | Scheduling/calendar | **fails** | Rule 5: one silent approximation (days do not read as breaks) |
| H10 | Workflow/diagram/editor | **fails** | Rule 5: one silent approximation (the Kind select shows the wrong value). See "Both readings" |
| H11 | Media/document review | **passes with gaps** | Core gap declared: the current thumbnail and selected comment are exposed to assistive technology but have no visible state |
| H12 | Game/specialised interaction | **fails** | Rule 5: two silent approximations (does not feel like a game table; cards do not look like cards) |
| H13 | Mobile-first/self-service | **passes with gaps** | Core gap declared: the two working states are `aria-busy` only, with no visible words |

## Measured, every state under Limen 0.9.1

| Measure | H5 | H6 | H7 | H8 | H9 | H10 | H11 | H12 | H13 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Final check errors | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Final check warnings | 0 | 0 | 0 | 0 | 0 | 3 (P012) | 0 | 0 | 0 |
| Unregistered classes, `<style>`, `<script>` | none | none | none | none | none | none | none | none | none |
| Inline styles (documented inputs only) | 1 | 2 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| Page overflow | none | 99 px, 3 states | none | none | none | none | none | none | none |
| axe violations | 0 | contrast, 12 nodes | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Kernel running, no diagnostics, no console errors | yes | yes | yes | yes | yes | yes | yes | yes | yes |
| Targets under 44 px at 320 px | 8 | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| Bytes, elements, Forma blocks | 4,933, 82, 17 | 10,876, 148, 26 | 5,881, 88, 16 | 7,904, 112, 21 | 7,163, 98, 16 | 7,833, 96, 18 | 7,275, 105, 15 | 6,119, 94, 17 | 6,719, 94, 17 |

States rendered: 5 to 7 per holdout, at 320 and 1280 px, default and 200% text, and 768 px forced colours. axe at default text only.

## Authoring effort

| Measure | H5 | H6 | H7 | H8 | H9 | H10 | H11 | H12 | H13 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| First check run passed | yes | no | no | no | no | no | no | no | no |
| Errors on the first run | 0 | 2× P011 | P011 | P011 | P011 | 3× P011 | P045, then P011 | 2× P011 | 3× P011 |
| Check runs | 6 | 4 | 5 | 5 | 3 | 3 | 6 | 3 | 3 |
| Tokens | 163,992 | 177,812 | 133,226 | 149,082 | 141,875 | 164,569 | 173,578 | 109,337 | 118,530 |
| Tool uses | 38 | 36 | 31 | 29 | 19 | 26 | 38 | 12 | 16 |
| Wall time | 251 s | 338 s | 214 s | 267 s | 190 s | 230 s | 356 s | 121 s | 138 s |

First-pass success: 1 of 9. Every first-run failure included `FORMA-P011`, and eight authors traced it to the same cause, which is a defect in my validator (next section). First-pass success in this round therefore measures my defect more than the authors. Input, output and cached tokens and cost are unavailable.

## Review

One independent reviewer per page, with Limen-rendered screenshots and measured facts.

| Verdict | H5 | H6 | H7 | H8 | H9 | H10 | H11 | H12 | H13 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Met | 22 | 26 | 14 | 28 | 26 | 23 | 26 | 32 | 28 |
| Declared missing | 4 | 3 | 5 | 2 | 4 | 2 | 3 | 4 | 2 |
| Approximated silently | 0 | 3 | 0 | 0 | 1 | 1 | 0 | 2 | 0 |
| Absent | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Visual quality, out of 5 | 3 | 2 | 3 | 3 | 2 | 3 | 3 | 2 | 3 |

No page scored above 3 for visual quality. Round 1 had two pages at 4.

## Cross-cutting findings

### 1. My validator refuses the primary button (tool defect)

Forma's CSS defines `:where(button, .forma-button)[data-forma-variant="primary"]` (`src/styles/components.css`). The gate reports `FORMA-P011` for `data-forma-variant` on a `<button>` with no Forma class. Confirmed with a three-line probe. Effects: eight of nine first-run failures; seven pages have no visibly main action; two authors found a way round (H6 used the mobile action bar, H10 put `forma-button` on the button and took warnings). Not fixed during the round.

### 2. A select with list-driven options shows the wrong value under Limen

Seen in H6 (Category), H9 (Room) and H10 (Kind): `data-bind-value` on a `<select>` whose `<option>` elements come from `data-each`. The select shows its first option. H6's "Sort by", with fixed options, shows the right value. Likely cause: the value is applied before the options exist. The cause is inferred from these three cases and one counter-case; Limen's code was not read for it. No author could fix this from inside a brief, and my contracts give no per-option "selected" key.

### 3. Muted text in a card on the card-grid surface fails contrast

H6: `<p>` text inside `forma-card` within `forma-card-grid` fails WCAG AA (12 nodes, both browse states). The markup uses registered components only and passes the gate.

### 4. 200% text on a 320 px screen

No page overflows there except H6, but seven reviewers report mid-word breaks, and H10's step cards collapse to one character per line (page about 20,000 px tall). Rule 3 as registered measures overflow only, so this does not decide a result. It is a real usability failure that the rules do not catch.

### 5. Reported and not verified

The H5 author reports that the segmented control's selection indicator is misplaced at 320 px in Forma's own pattern. I did not check it.

## Both readings

- **H10.** Its one silent approximation is finding 2, which the author could not have known or fixed. Without it H10 has no silent approximation and every core requirement is met, so it would pass. As registered it fails. The same defect appears in H9, where the author flagged it as a risk and the reviewer scored it declared.
- **H5.** The reviewer scored "current filter exposed" as declared missing because the author used a checked radio, not `aria-current`. A checked radio does expose the current choice, so I count the core requirement as met. On the reviewer's reading H5 passes with gaps.
- **H8.** At 200% text on 320 px the queue's text is cut at the edge of its scroll region and reached by scrolling sideways inside it. Round 1 did not count content inside scroll regions as clipped, and I kept that. A stricter reading fails H8 on rule 3.
- **H11.** The current thumbnail carries `aria-current`. I count the missing visible state as a declared core gap, hence passes with gaps.

## Missing shared capabilities named in this round

Declared by authors. Checked against the registry only where marked.

| Gap | Holdout | Checked |
| --- | --- | --- |
| Composed or masonry gallery layout; layout driven by a bound shape word | H5 | no |
| Image fitted to the viewport height | H5 | no |
| Product cards with rows aligned across the grid | H6 | no |
| Quantity stepper | H6 | no |
| Sticky composer; speaker tint from a boolean | H7 | no |
| Show one pane at a time by viewport | H8 | no |
| Agenda with a time column and day groups | H9 | no |
| Branching flow drawn from data; unit affix on a field | H10 | no |
| Marker overlay on an image; visible current state on a thumbnail or list entry | H11 | no |
| Sideways-scrolling hand of equal cards; corner slot on a card; die face | H12 | no |
| Visible "working" label on a busy button; one-link-per-row menu panel | H13 | no |

Round 1's gaps (chart, prose breakout, data-grid sorting on a phone, step state from a boolean) are still open.

## Protocol deviations

- The H7 and H11 authors each listed `~/.cache/ms-playwright` while looking for a browser. Both reported it. Neither used anything from it.
- Several authors rendered their own static screenshots inside the trial directory. That is allowed.
- Screenshots for 200% text at 1280 px and forced colours were shown to reviewers and then left out of the repository to limit size. The measured facts for them are in each `limen.json`.

## What this does and does not show

- Across both rounds, 13 unseen interfaces were all built with no local CSS, no scripts and no unregistered classes, and the Limen kernel ran every state of the 12 bound pages without a diagnostic. The gate holds as a containment measure.
- The gate still does not make a page good. Failures in this round came from contrast, overflow, a platform binding defect and design intent, none of which the gate sees.
- Design intent is where Forma is weakest. Pages that are mostly forms, lists and facts passed (queue, conversation, self-service). Pages whose value is spatial or expressive failed or carried gaps (game table, shop cards, agenda, flow diagram, gallery composition).
- The result depends on rule 5 and on one same-model reviewer per page. H9 fails on a single design-intent judgement. H6 fails on measurements.
- n is 1 per holdout. Chromium only. The engine is a stand-in with a fixed projection; nothing was clicked.
- H7 and H12 are generic briefs. They are not FCR-003/004 or FCR-005.
