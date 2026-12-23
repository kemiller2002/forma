# FCR-R125 to R132 (strict component-first authoring): first reading against the branch

2026-12-22. WI-0095. Source: `.praxis/inbox/documents/2026-12-22-forma-component-first-authoring-enforcement.md` (intake PR #235 at `56af9fa`), taken into `RQ-FORMA-2026-A005` 0.4.0 verbatim as INPUT-01aa65b5b85349fc. It began as a reading; the first slice was then built (see "Done since this reading"). No requirement is marked addressed.

## The document's observations are correct

Checked against the branch at the time of writing.

- The mandatory gate (`tools/Presentation/Validate.fs`) judges authored HTML. It refuses unknown classes and attributes, dead actions, dangling references and broken layout claims. It does not ask where an element came from. It was tried: `experiments/breadth/strict-probe/raw-page.html` rebuilds navigation, two cards, a form and a table from bare elements, with one Forma class on `main`. The checker reports **0 errors** and 2 warnings. Without that one class it reports one error, the page-frame rule.
- Composition (`Expand.fs`, rules FORMA-C001 and C002) refuses page-authored classes and `data-forma-*`, but it is optional: decision DF-FORMA-2026-0005 made validation mandatory and composition a convenience.
- A layout claim is optional. A page that claims nothing is checked against no family contract. A bare `data-layout-id` is reported as information (FORMA-P067), not refused.

Two further facts found on the branch that bear on these requirements:

- **The page-frame rule has a hole.** FORMA-P026 is skipped for any `main` that carries any `forma-` class, so `<main class="forma-stack">` passes with content touching the screen edge. Found while giving the layout specimens real bindings. Not fixed here: closing it is a behaviour change that needs its own run against the fixtures and consumers.
- **The 34 layout specimens are authored HTML.** They now pass the mandatory gate with real bindings. Under a strict profile they would have to be rewritten as compositions, or stay as compatibility-profile evidence with that label.

## Relation to the standing decision

DF-FORMA-2026-0005 says: mandatory validation, optional composition. FCR-R125 does not reverse it. It adds a second, stricter claim beside it, in which composition is required and validation alone cannot qualify. The two must have different names in every report, policy and status page, so that "passed the checker" is never read as "strictly qualified". This needs a recorded decision (a new decision record, or an amendment to DF-0005) before code, because it changes what the gate promises. It is an owner decision already given in substance by the source document; the record has not been written.

## Requirement by requirement

| Requirement | Exists on the branch | Missing |
| --- | --- | --- |
| R125 strict profile | Composition expander with a native allowlist; policy file with pins | A named, versioned profile in the policy; a rule that a strict page has no page-authored governed structure; separate reporting of the two profiles |
| R126 slot grammar | One flat allowlist of 68 native elements for every position | Slots. The allowlist does not know prose from controls: `button`, `input`, `table`, `nav` are allowed anywhere |
| R127 structure and origin | Family contract and rules P060 to P067 for one family; registry, stylesheet and script pins | Claim required under strict; origin carried from source through expansion; output bound to source, library and compiler pins; refusal of a claim added to finished HTML |
| R128 governed libraries | Extension manifests with owner, approver, expiry and digest (P093 to P096) | The same governance for composition libraries: the expander takes its libraries from a `--lib` command-line argument, so whoever runs it chooses them; the policy does not pin them |
| R129 end-to-end gate | `verify` compares output with a recompile; CI runs the checker on fixtures | Per-route enforcement in a consumer build, stale-evidence detection, Studio exports, a guard against a silent switch of profile |
| R130 adversarial verification | Negative fixtures for the checker and for the editorial contract | Fixtures that rebuild controls, navigation, cards, tables and grids from raw elements; independent agent trials |
| R131 ergonomics | `describe` and `find` commands; capability status page | Slots, parameters and smallest examples in the registry; measurement against validation-only and unrestricted arms |
| R132 pilot | Aevor pilot in a scratch copy | The personal static site is not attached to this session and is outside its repository scope |

## Proposed first slice (not started)

The source document's own order, narrowed to what can be proved first:

1. Record the decision that separates the compatibility profile from the strict profile.
2. Strict profile for the editorial narrative only: the page is a composition source; the title, sections, figures and closing regions are slots; prose elements are allowed inside the prose slots and nowhere else; everything else comes from a pinned library.
3. Adversarial fixtures before any positive claim: a raw `button`, a `div` card grid, a list used as navigation, a table used for layout, an inlined library, a claim added to finished HTML, and a page passed through the compatibility checker and presented as strict. Each must fail with a stable id.
4. The existing compatibility tests rerun unchanged, to show nothing was reclassified.

## Done since this reading (later on 2026-12-22)

Steps 1 to 4 of the first slice are on the branch, for the editorial narrative only:

- Decision record `DF-FORMA-2026-0006`, accepted by the owner on 2026-12-22: two profiles, neither satisfies the other, no migration.
- The strict profile in the existing F# tool (`Strict.fs`, rules FORMA-S001 to S007): slot grammars, policy-pinned libraries, a required library-produced layout claim, and every result naming its profile. Described in `docs/STRICT-PROFILE.md`.
- One library, `compositions/editorial-narrative.forma`, and a compiled, verified fixture in `experiments/strict/editorial/`.
- `tests/strict-profile.test.mjs`: 41 adversarial cases refused by the rule written for each, three ways of offering a compatibility result as strict refused, parameters written as text, and the positive page compiling and verifying. The compatibility tests pass unchanged (presentation suite 69 of 69).

**Independent trials (R130), same day.** Three independent agents attacked the profile and each found a real bypass; all three are fixed with regression tests. See `experiments/strict/trials-2026-12-22/REPORT.md`.

Against the table above this moves R125, R126, R127 and R128 from "missing" to "present for one family", and gives R130 its fixtures but not its independent trials. R129, R131 and R132 are untouched. The page-frame hole is still open.

## What this does not claim

When this reading was written no strict profile existed. One probe page was run, by the same author who wrote the rules; that is one example, not an adversarial trial (FCR-R130). The limits in FCR-R129 stand: this is presentation assurance, and an agent with write access to the compiler, the registry or the pipeline can defeat it.
