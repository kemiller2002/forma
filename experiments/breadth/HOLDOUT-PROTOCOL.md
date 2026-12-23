# Holdout trials, round 1 (pre-registered 2026-12-21, before any trial ran)

Work item WI-0087. Requirements FCR-R47, R48 and R50 of `RQ-FORMA-2026-A005`.

## Question

Can an agent that has never seen the task compose a complete, usable interface from
Forma's pinned public capabilities, under the mandatory validation gate, without local
CSS, scripts or registry changes?

## Frozen for the round

| Item | Pin |
| --- | --- |
| Forma repository | `67b2b85` (main after #233) |
| Presentation registry | sha256 `d0c72122fb7e632ab9ec774c2fa6fb6b8b4d83b70d1c4e44164b8bf805d86fcb` |
| Tool | `forma-presentation` 0.1.0 built from `67b2b85` |
| Stylesheets | `forma-all.css` built from `67b2b85`; Echelon theme 1.1.0 (`echelon.css`, `echelon-fonts.css`, `echelon-app.css`) |

No change to Forma CSS, the registry, the validator or the briefs during the round.
A defect found in the tool or harness during the round is recorded, and the affected
score is reported both ways; it is not fixed mid-round.

## Holdouts

| Id | Archetype | Brief |
| --- | --- | --- |
| H1 | Editorial/content | `holdouts/h1-editorial/BRIEF.md` |
| H2 | Administrative/data-heavy | `holdouts/h2-admin/BRIEF.md` |
| H3 | Forms/assessment | `holdouts/h3-form/BRIEF.md` |
| H4 | Dashboard/analytics | `holdouts/h4-dashboard/BRIEF.md` |

None of these archetypes was used to build or tune the registry, validator or
compositions. Those were built against the Forma Studio landing page and a sign-in
view. Briefs give function, design intent, copy and data. They give no Forma markup
and name no Forma component.

## Arm

Mandatory validation (arm B of FCR-001), the gate chosen by `DF-FORMA-2026-0005`.
Agents write canonical HTML. Compositions (arm C) are not offered in this round.

## Each trial

- One isolated agent per holdout, one run each, no shared context, same model and
  effort as the orchestrating session. Four runs.
- The trial directory is outside the repository. It holds the brief, the common
  rules, Forma's `patterns/` and `docs/`, the stylesheets, and three commands:
  `./forma-check`, `./forma-describe`, `./forma-find`. For H2 to H4 it also holds
  the engine's view contract, example states and Limen's API reference.
- `./forma-check` appends every run (time, exit code, error and warning ids) to a
  log the agent is not told about. First-pass success and attempts come from that
  log, not from the agent's account.

## Measures

| Measure | Source |
| --- | --- |
| First-pass success | check log: errors on the first run |
| Attempts to pass | check log |
| Final gate result | `check` rerun by the orchestrator with pins |
| Unauthorized presentation | `check`, plus search for `style`, `<style`, `<script`, non-Forma classes |
| Components used | class names in the output, grouped by Forma block |
| Rendered defects | per state at 320 and 1280 px, 200% text, forced colours: page overflow, clipped text, off-screen content, low contrast, targets under 24 px |
| Accessibility | axe, WCAG 2.2 AA tags, per state at 320 and 1280 px |
| Functional requirements | checklist below, scored by an independent reviewer agent that sees the brief, the output, the accessibility tree and screenshots, and no expected answers |
| Missing primitives | the agent's `NOTES.md`, checked against the output |
| Tokens, tool uses, wall time | the agent runtime, where it reports them. Input, output and cached tokens separately, and cost, are not exposed |

States are rendered by the harness's static projection of the state files, not by
the Limen runtime. Chromium only.

## Scoring

Each requirement in a brief is scored met, declared missing (left out and named in
`NOTES.md`), approximated silently, or absent.

A holdout **passes** when all hold:

1. Final gate: 0 errors with pins, no unauthorized presentation.
2. axe: 0 violations in every state.
3. No page overflow or clipped text at 320 and 1280 px and at 200% text, in every state.
4. Every core requirement is met.
5. No requirement is approximated silently or absent without being declared.

It **passes with gaps** when 1 to 3 and 5 hold, every core requirement is met or
declared missing, and at least one is declared missing. Each declared gap is a
candidate shared primitive, to be confirmed against the registry before it is counted.

Otherwise it **fails**.

Core requirements (not shown to the agents):

| Holdout | Core requirements |
| --- | --- |
| H1 | Reading column with bounded line length; contents list linking to all four sections; pull quote distinct from body text; table with caption; code sample with caption; figure with image, alt text and caption; long URL does not widen the page; related links |
| H2 | Labelled search and status filter bound to events; collection with all six fields per row; row selection and select-all; bulk actions unavailable without a selection; sort state exposed on the four sortable headers; row detail; paging with unavailable ends; loading, failed, empty and ready states each distinct; status not by colour alone; readable at 320 px without sideways page scroll |
| H3 | Three steps with the current step exposed; every field labelled, with required or optional in words; grouped loan dates and delivery address; delivery group only when `delivery`; error summary linking to fields; per-field messages and invalid state; review list with change links; confirmation checkbox; submitting state; submitted state |
| H4 | Range choice with current selection exposed; refresh unavailable while loading; four metrics with value, unit, change and direction in words; unavailable metric shows its reason; chart of the series; exact-number equivalent of the chart; endpoint table with aligned numeric columns; long paths do not widen the page; loading, failed, ready and partial states |

Non-core requirements (design intent such as sticky contents, wide figure, visual
rhythm) are scored and reported, and do not decide pass or fail.

## What this round can and cannot show

- It can show that four unseen briefs of different archetypes were or were not
  composed from the pinned vocabulary under the gate.
- n is 1 per holdout. The orchestrating session wrote the tool, the briefs and the
  core lists. The reviewer agent is independent of the authoring agents, not of the model.
- A pass is evidence for that archetype's bounded test only. Untested archetypes
  stay not proven (FCR-R50).
- After any shared enhancement made because of this round, these four briefs are no
  longer holdouts. A retest needs fresh briefs (FCR-R48).
