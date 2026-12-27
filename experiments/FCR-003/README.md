# FCR-003: Forma Studio qualification pilot

The first bounded consumer pilot under the readiness decision DF-FORMA-2026-0007 (Simplify). Consumer:
`kemiller2002/forma-studio`. Nothing in Studio is changed by this baseline.

## Baseline, 2026-12-23

Studio at `main` b38a481, which pins Forma 1.0.1. Checker: the presentation tool built from Forma `main`
89c9180 (Forma 2.0.0), `check --audit`, compatibility profile. Registry: `experiments/FCR-001/registry`.

The policy used is the FCR-001 route policy, which names none of Studio's files. So every stylesheet and
script finding below (FORMA-P006, P009, P044) says only that Studio has no policy yet, not that the file
is wrong. Raw results: `results/`.

| Surface | Findings | Without the policy findings |
|---|---|---|
| Marketing site (`site-dist/index.html`) | 57 | 52 |
| Editor (`app-dist/index.html`) | 105 | 95 |
| HTML export example (`examples/html-consumer/site`, 9 pages) | 68 | 33 |

### What the findings are

**Marketing site.** 51 uses of 28 classes Forma does not define (`hero`, `card-grid`, `site-header`,
`button primary`, ...), styled by Studio's own `site/styles.css`. One page with no page frame (FORMA-P026).
FCR-001 already generated this route from compositions with no local class; the live site was never
switched to it.

**Editor.** 85 uses of 22 `studio-*` classes, styled by `studio.css` and `studio-projection.css`. Three
uses of diagram-node parts outside their component (FORMA-P003). Two buttons with no declared action
(P024), one unlabelled textarea (P021), no page frame (P026). Its Limen bindings are checked against no
view contract (P035, a warning under this profile and an error under strict).

**HTML export.** No unknown class: the exporter writes Forma's classes only. 15 inline custom properties
that no component in scope reads (P004, `--forma-diagram-h`), 9 pages with no page frame (P026), 5 buttons
with no declared action (P024), and `forma-alert` on `<aside>` where the pattern uses `<div>` (P012).

### Not measured

- Strict profile. None of Studio's surfaces is written in `.forma` source, so strict cannot be claimed
  for any of them yet; this baseline is the compatibility profile only.
- Rendered behaviour, accessibility and visual parity under Forma 2.0.0. Studio still runs on 1.0.1.
- Studio's upgrade to 2.0.0. Its vendoring check compares against the npm package, and
  `@echelon-foundry/design-system@2.0.0` is on GitHub releases but not yet on npm.

## Finding 1: the release could not be used by a consumer (2026-12-23)

Moving Studio's marketing site to the page FCR-001 generated needs the compiler, the registry it judges
against and the marketing library. Forma 2.0.0's package has none of them: it ships the two strict
libraries and nothing that can read them. The tool lived only in this repository and the marketing
library only in an experiment folder.

Fixed in Forma as 2.1.0 (additive): the tool's source and a `forma-presentation` command, the registry
as `dist/presentation/registry.json`, `contracts/layouts`, and `compositions/marketing.forma`.

Checked by installing the packed 2.1.0 tarball into an empty project with nothing else from this
repository: the packaged command built itself and compiled Studio's route source with the packaged
library and registry, 0 errors, 8 seconds including the first build. `check` on the output passed, and
refused a stale copy of the marketing stylesheet (FORMA-P041) until the package's own copy was used.

Not done: Studio itself is unchanged. It can pin 2.1.0 once that release exists.

## Studio's marketing site on the compiled page (2026-12-24)

Done in forma-studio against 2.1.0: `site/index.forma` compiled with the packaged tool and library, checked
against the packaged registry, no stylesheet of Studio's own. The hand-written `site/index.html` and
`site/styles.css` (171 lines of local CSS, 28 local classes) are removed. Baseline for this surface was 57
findings; the compiled page has 0.

What the checker caught while doing it: Studio's theme copier put two stylesheets the page does not load
into the deploy folder, and `check` refused them (FORMA-P044) until the build copied only what the page loads.

Rendered in Chromium, Firefox and WebKit at 320, 768 and 1280 px: no failed requests, no horizontal
overflow, fonts loaded, both "Open Studio" links present. axe: no violations, light and dark.

## Finding 2: the launcher failed silently without .NET

Run through a shell with no `dotnet`, `forma-presentation` exited 1 and printed nothing. Fixed in 2.1.1:
it says what is missing and exits 6.

## Finding 3, open: a long word in the hero title breaks mid-word at 320 px

"implementation." in the display heading wraps as "implementatio / n." at 320 px. Forma breaks a word only
when it cannot fit (deliberate, MKT-CONTAIN); the size that makes it not fit, 47 px at 320 px, is set by the
Echelon theme's `--forma-type-size-h1` (`clamp(2.5rem, 1.75rem + 6vw, 7.25rem)`). The hand-written site
used a larger minimum (52.8 px), so this is not new with the compiled page. The theme lives in
echelon-design-system, outside this initiative's repositories. Not fixed.


## The editor on 2.1.1 (2026-12-27)

forma-studio pull request #45. The editor moves from Forma 1.0.1 to 2.1.1. Nine full-page screenshots (three
views; 1400 px light and dark, 320 px light) are identical before and after, 0 pixels differ. Studio's
engine tests pass (124) and its browser suite passes (80).

With a policy and a view contract the editor has 100 findings (`results/editor-2.1.1.json`), against 95 on the
same basis before. The five extra come from the contract making bindings checkable, see finding 5.

## Finding 4: the editor had no view contract

Now `src/kernel/index.view.json`: 117 values the F# engine projects, 96 events it accepts. Studio's engine
tests hold every view projected in every characterization scenario to it, and Limen's own checker holds
the page to it. Four events were sent from two places with different arguments, which a contract cannot
state; each now has its own name.

## Finding 5, closed: Studio nested lists, which Limen does not support

Each row of the Layout panel contained two more lists (`contentFields`, `propertyChoices`). Limen's protocol
says a list item holds only simple values; the 0.9.1 kernel happens to render them. Forma reported the six
bindings (P034). The page structure is now a list to choose from and one panel edits the chosen item, as the
Flow canvas already works. This changes how people use the Layout screen; it was decided under the owner's
instruction of 2026-12-27 to make decisions where necessary and is theirs to confirm at the Studio pull request.
Focus used to fall to the page after Remove. It now stays on Remove, for the neighbouring item, except when
the last item goes: Limen has no way to move focus.

## The editor on Forma alone (2026-12-27, Forma 2.2.0 candidate)

| | 2.1.1 | 2.2.0 candidate |
| --- | --- | --- |
| Findings by Forma's checker on the built editor | 100 | 2, both known |
| Stylesheets of its own | 2 (239 lines) | 0 |
| Classes that are not Forma's | 21 | 0 |
| Bindings the view contract cannot state | 6 | 0 |

Every other class the editor had needed a piece Forma did not have, or already had one Studio had missed. The
missing pieces are in Forma 2.2.0: toolbar, item list with a second line, a selected state for ordinary
buttons, secondary text, diagram editing affordances, diagram geometry as attributes, icon files.

The two findings that remain are the download buttons (P024). They act through a script because Limen cannot
save a file. They are listed with that reason in Studio's `src/kernel/forma.known.json`.

Checked: Studio's engine tests, 135 passed (7 new); its Chromium suite, 80 passed; no sideways scroll at 1440 or
390 px, light and dark. Every accessible name, role and event of the old page was compared with the new one:
four `role="toolbar"` became `role="group"`, because they never had a toolbar's arrow keys, and the icon choices
became a list. What looks different: selected buttons are tinted, the selection ring takes the accent colour, the
handles are larger, the header has a rule, the inspector is 20rem wide instead of 22rem, and the Layout panel.

Not done: this is not released or merged. Studio can install 2.2.0 only once it is published, so the change is
kept here as `studio-editor-2.2.0.patch`, which applies to forma-studio pull request #45. It leaves out
`vendor/forma`, which `scripts/sync-forma.mjs` writes, and the engine tests' golden files (`FORMA_STUDIO_UPDATE_GOLDEN=1`), and its policy digests must be recorded again
(`npm run forma:pin`) against the published release. Firefox and WebKit are not tested: the editor relies on
Chromium 133 or later. No screen reader was used.

## Consumer gate

The first gate for these pages was a script in Studio. Two consumers would have needed two copies, so it is now
Forma's: `forma-presentation check --known FILE` and `forma-presentation pin`. A page with old findings is held
to having no new ones, the list can only shrink on purpose, and it cannot excuse a pin or an approval.
Someone who can edit the workflow or the policy can still switch it off.
