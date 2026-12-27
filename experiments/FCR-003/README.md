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

## Finding 5, open: Studio nests lists, which Limen does not support

Each row of the Layout panel contains two more lists (`contentFields`, `propertyChoices`). Limen's protocol
says a list item holds only simple values. The 0.9.1 kernel happens to render them. Forma reports the six
bindings (P034). The fix is in Studio, not Forma: choose an item in the page structure and edit it in one
panel, as the Flow canvas already works. That changes how people use the Layout screen, so it waits for the owner.
