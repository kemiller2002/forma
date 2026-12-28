# Forma Agent Usage Contract

## Identity

**Forma** is the Echelon Foundry application design system in this repository.
The current package identifier is `@echelon-foundry/design-system`.

Forma is not a JavaScript component framework. It is a zero-runtime collection
of semantic HTML contracts, CSS, design tokens, accessibility rules, and visual
patterns. Public examples use inert `<forma-*>` authoring wrappers, while
`.forma-*` classes style the canonical inner pattern. The tags are not registered
Custom Elements and own no hidden behavior.

## Required decision order

When an agent creates or changes UI:

1. Identify the user task and application/domain state.
2. Search `patterns/*.html` for an existing Forma contract.
3. Check `requirements/COMPONENT-CATALOG.md` if the needed pattern is not yet
   implemented.
4. Use the existing semantic HTML pattern unchanged where possible.
5. Supply application-specific labels, values, help text, and state without
   encoding domain meaning into visual position or color.
6. Put behavior beyond native HTML in the consuming application, normally at the
   Limen boundary.
7. Keep transition legality, obligations, scoring, permissions, and domain
   invariants in Ordo/application state, never in Forma.
8. Validate the result with repository and accessibility tests.
9. When an object has metadata, keep the metadata in the consuming model and render only the safe fields required by the UI; do not use CSS classes or color as the metadata store.
10. Workflow/diagram objects may use authored colors, but keep color independent from semantic type/status and always preserve a non-color cue.
11. For Figma/library work, read `docs/FIGMA.md` and use `figma/component-contracts.json`; never invent Figma node URLs or a second token source.

## Finding the right component

The documentation site (`npm run site:build`, output `site-dist/`) has one page
per public component with the same sections everywhere. The **Basic example**
on each page is the smallest correct markup, taken verbatim from
`patterns/<slug>.html`. `site-dist/site-manifest.json` lists every component's
tag, family, summary, documented attributes, CSS hooks, keyboard behavior,
related components and docs URL for tooling. Requirement-defined components
that are not implemented yet are listed in `docs/COMPONENT-INVENTORY.md`; do
not invent markup for them.

## How to consume Forma

The package is currently private/alpha. Do not invent a public npm installation
command. In this repository or a workspace checkout:

```bash
npm install
npm run build
```

Use the generated stylesheet appropriate to the application:

```html
<link rel="stylesheet" href="/path/to/forma/dist/all.css">
```

For finer-grained builds, use the generated token, foundation, component, and
assessment CSS files in `dist/`.

Copy or render the canonical markup contract from the corresponding file under
`patterns/`. Preserve labels, IDs, `for`, `aria-*`, native input types,
fieldset/legend relationships, and state attributes.

## Boundary rules

Agents must not:

- add runtime JavaScript or WebAssembly to Forma;
- add custom-element registration as a hidden behavior layer;
- replace a native element solely for styling;
- create duplicate components for presets such as Likert-5 vs Agreement-5 when
  one ordinal-scale contract already represents the structure;
- infer score, severity, legality, permission, or domain meaning from visual
  order;
- make drag, hover, color, or pointer input the only interaction path;
- hide required information solely in a tooltip or animation;
- fork a canonical pattern in an application only to change spacing or color;
- introduce an advanced behavioral control without naming the application/Limen
  behavior contract it depends on.

## Layout and demo-action conformance

Before adding or changing a UI layout, control or catalog demo, read [Universal UI Conformance](UNIVERSAL-UI-CONFORMANCE.md). Declare meaningful peer-alignment relationships, verify responsive geometry and require an observable result for every enabled live demo action. Documentation-only static specimens must be labeled honestly. A visual click without an expected state transition is not evidence of functionality.

## Machine operability

Read `requirements/MACHINE-OPERABILITY.md` before adding or changing an interaction.

- Every human-operable action must have a deterministic semantic machine path to the same authoritative application state.
- Prefer role plus accessible name, then native stable identity such as label, `id`, `name`/value or URL target. Do not make CSS classes, DOM position, pixel coordinates or generated test IDs the canonical action interface.
- Direct-manipulation features such as drag, resize, pan, connect and reorder must keep a non-coordinate semantic path for meaningful state changes.
- State and completion must be observable through native state, valid ARIA, text/status output or documented public application state. Never require a fixed sleep to guess that an action finished.
- Animation is presentation only. Reduced motion and zero-duration rendering must reach the same final state.
- Machine actors do not bypass Limen/application behavior or Ordo/domain legality. They request the same actions under the same rules.
- Playwright is the reference conformance tool, not a production dependency or private automation API.

The package publishes the tool-neutral contract at `contracts/machine-operability.json`. Reference browser coverage lives in `tests/browser/machine-operability.spec.mjs` and can be run with `npm run test:machine`.

## State ownership

| Concern | Owner |
| --- | --- |
| Checked, open, required, disabled, native validity | Native HTML rendered by the application |
| Color, spacing, typography, responsive layout | Forma |\n| Brand identity and semantic visual tokens | Brand Manifest + Forma compiler |\n| Runtime brand/theme/skin selection and persistence | Consuming application / Limen |
| Async search, ranking movement, rule editing | Consuming application / Limen |
| Legal transitions, capabilities, obligations | Ordo/application domain state |
| Survey scoring or interpretation | Signal/application domain logic |
| Accessibility contract and non-color cues | Forma plus consuming application content |

## Choosing an existing pattern

Prefer the most semantic existing primitive.

- Binary assessment answer with an unanswered state: `binary-choice`, not a switch.
- Ordered agreement/frequency/confidence choices: `ordinal-scale`.
- Ordinary on/off preference: `switch`.
- Disclosure of optional content: native `details` via `disclosure`.
- Marketing site navigation that must collapse on a phone: `data-forma-nav="disclosure"` on `site-header` with the list in `details.forma-site-nav__disclosure`, not `menu` (a popover of actions) and not a script-driven menu button.
- Modal confirmation: native `dialog` via the `dialog` pattern.
- Edge-attached modal navigation, filters, details, or bounded work: `flyout` with `data-forma-side="left|right"`.
- Simple single/multi selection: `choice-group` / `multi-choice`.
- The one most important action in a view: `data-forma-variant="primary"` on its button; an action that removes, revokes or voids: `data-forma-variant="destructive"` with a label naming the verb and object.
- A consumer's few outstanding tasks, one action each: `task-list` (not `work-queue`, which is a staff queue).
- The accounting period figures belong to: `period-context`.
- Required approvers and an independence rule: `approval-quorum`.
- Mixed per-item results of a batch, Unknown distinct: `batch-outcome`.
- Status as the main fact on a consumer record: `status-lozenge` with `data-forma-variant="sentence"`.
- The path to the current page in a hierarchy: `breadcrumbs` (a labelled `nav` with an `ol`; the last item is `aria-current="page"` and not a link).
- Read-mostly rows and columns: `data-table` (a captioned semantic `table` in a `forma-table-region`); sortable, selectable or keyboard-navigated cells use `data-grid`.
- An applied, removable or selectable short value: `chip`; a static page label stays a `badge`.
- An action with an icon and no visible label: `icon-button` with visually hidden text naming the action and its object.
- Keys that trigger a command: `keyboard-shortcut` (native `kbd` elements, plus signs as text).
- Who owns, did or is assigned something: `avatar` (an image with `alt`, or initials with `role="img"` and the full name; hidden when the name is written beside it); several people: a `ul.forma-avatar-group`.
- A row of commands with a leading title, named groups or separators: `toolbar` (native tab order; no `role="toolbar"` unless the application implements arrow-key focus). A toggle or current button there, in `forma-actions` or in a `command-group` gets its selected look from `aria-pressed="true"` or `aria-current`.
- Rows a person selects, such as an outline or a list of pages, with optional compact controls per row, and rows that are read (title, status, secondary line) with one command: `item-list`; many short choices with an icon: the same with `data-forma-arrange="grid"`.
- The outer frame of an application page (header, alerts, navigation, main, contextual rail, footer): `app-shell`; a task screen's own regions inside its main region: `workspace-shell`.
- Progress in a compact square space: `progress-circle` (a visually hidden native `progress` plus a ring whose arc `stroke-dasharray` the application writes from the same value); with room for a bar, `progress-bar`.
- A rule between groups: `separator` (native `hr`); a short status sentence beside the thing it concerns: `inline-message` with a lead word that states the status.
- Complex ranking or rule construction: use the Forma visual contract and put
  behavior in Limen/application code.

## Brand and skin contract

Before changing application CSS for customer identity or presentation, read
`docs/BRANDING.md` and
`requirements/WHITE-LABEL-AND-SKINNING.md`.

- Express customer/product identity through a versioned Brand Manifest.
- Use documented `data-forma-skin` presets for presentation-only density or shape changes, and `data-forma-density="comfortable|compact"` for the row height and in-row targets of data components.
- Use `.forma-surface[data-forma-surface="raised|sunken|chrome"]` for application surfaces; do not derive surfaces with `color-mix()` in application CSS, because nothing checks the contrast of text on them.
- Align application layouts with the breakpoint tokens (`custom-media.css`: phone below 48rem, tablet 48 to 64rem, desktop from 64rem) instead of copying numbers.
- Use `data-forma-type="application|dense|accessible"` for an application, dense administrative or large-text heading and body scale (see `docs/CONSUMING-FORMA.md`, "Typography roles"). Do not restate `--forma-type-size-*` or heading `max-inline-size` in application CSS.
- Do not fork canonical component CSS, depend on internal selectors, or accept arbitrary customer CSS as the normal white-label path.
- Runtime brand/theme/skin selection, persistence, remote loading, and interactive preview behavior belong to the consuming application, normally through Limen.
- Brand terminology and asset references are application/build inputs; they are not hidden CSS content.
- Brand or skin changes must never alter legal actions, permissions, validation, scoring, obligations, or domain transitions.
- Do not restate semantic colors under `@media (forced-colors: active)` in a theme, brand or skin: Forma projects every `--forma-color-*` token to system colors there, and component state rules own `Highlight` usage.

### Color pairs

Every theme and brand guarantees WCAG AA (4.5:1 text, 3:1 focus ring) only
for these foreground/surface token pairs, which `tests/contrast-pairs.test.mjs`
checks against every compiled theme and brand:

| Surface | Foreground roles |
| --- | --- |
| `surface-primary` | `text-primary`, `text-heading`, `text-secondary`, `text-on-secondary-surface`, `accent-primary`, `accent-secondary`, all four `status-*` roles, and `text-muted` / `accent-hover` where declared |
| `surface-secondary` | `text-primary`, `text-heading`, `text-on-secondary-surface` |
| `surface-elevated` | `text-primary` |
| `surface-inverse` | `text-inverse` |

`text-secondary`, `text-muted` and the accent roles are **not** validated on
`surface-secondary` (graphite on stone is 4.0:1). Forma therefore re-pairs
them in every rule that paints `--forma-color-surface-secondary`
(`.forma-surface`, `.forma-fault--inline`, assistant turns, drop zones, table
headers and the rest): secondary and muted text resolve to
`text-on-secondary-surface`, and `--forma-surface-accent-text-color` makes links
and accent labels (kickers, record types) `text-primary`. Accent-colored text
must read `var(--forma-surface-accent-text-color, var(--forma-color-accent-*))`.
A new rule that paints the secondary surface must declare the
same three properties; the test fails until it does. Do not work
around the pairing with consumer CSS such as `p { color: inherit }`.
`tests/browser/pattern-contrast.spec.mjs` runs axe's color-contrast rule over
every `patterns/*.html` file in every theme, every brand (light and dark) and
forced colors.

The generated public vocabulary, semantic pairings, fallback rules, validator,
data-visualization boundary, and Summa migration map are documented in
[`COLOR.md`](COLOR.md). Validate against the contract shipped by the pinned
Forma release; a plausible `--forma-color-*` spelling is not a token.

## Public component tags

Use Forma's public inert authoring tag around the canonical semantic pattern:

```html
<forma-switch class="forma-component-tag">
  <label class="forma-switch">
    <!-- canonical native switch markup -->
  </label>
</forma-switch>
```

Rules:

- the tag name is `forma-` plus the canonical pattern slug;
- keep `class="forma-component-tag"` on the wrapper;
- never register these wrappers with `customElements.define()`;
- do not move native semantics onto the wrapper;
- forms, labels, `dialog`, Popover, `details`, ARIA relationships, and application state stay inside the wrapper;
- Limen/application behavior may compose around the tag but must not assume a hidden Forma runtime.

The wrapper is the public authoring/readability surface. The inner native pattern remains the behavioral and accessibility contract.

## Motion and perceived weight

Forma's controls and transient surfaces share one physics-derived CSS motion vocabulary.

- Use the canonical component default unless there is a documented visual-mass reason to override it: light for disclosure/popover/menu/tab cues, standard for notifications, heavy for modal dialog/flyout/command-palette surfaces.
- `light`, `standard`, and `heavy` are presentation presets only. Never map them to risk, severity, permission, validation, destructive intent, or domain importance.
- Mass affects inertial/spring response. It does not affect the gravity-derived timing used for vertical cues.
- Do not add JavaScript to compute animation timing. The canonical model is expressed with CSS custom properties and CSS math, with static CSS fallbacks.
- A consuming application may override the exposed physics variables for a justified branded/interaction treatment, but it must preserve reduced-motion behavior and native semantic state timing.
- Entry and exit share the same model, duration and easing. Native dialog exit animation requires top-layer retention; otherwise closing is immediate.
- Native `details`, `popover`, and `dialog` state remains authoritative. Never create a second CSS-only semantic state machine.
- Direct manipulation remains immediate; no physics effect may introduce pointer lag.
- Modal flyouts are Forma's canonical left/right modal drawer baseline and use native dialog behavior; swipe/drag/resizing, bottom sheets, and persistent nonmodal drawers belong to Limen/application code.
- Read `requirements/MOTION-AND-INTERACTION.md` before adding a new animated pattern.

### Choosing the motion model before the timing

Every animation represents one of five phenomena (MOT-010). Choose the model first, then use only that model's variables:

| Model | Use for | Timing variables |
| --- | --- | --- |
| inertial / spring | an object with perceived mass settling after activation or release (switch thumb, selection indicator, surface entry, press) | `--forma-motion-inertia-duration`, `--forma-motion-exit-duration`, `--forma-motion-press-duration`; `--forma-motion-spring-easing`, `--forma-motion-damped-easing` |
| gravity-derived | a small vertical directional cue; timing ignores mass | `--forma-motion-gravity-duration`; `--forma-motion-damped-easing` |
| constant-velocity / cadence | repeated activity or a bounded discrete sequence | `--forma-motion-cadence-period`; `--forma-motion-cadence-easing` (`linear`) |
| direct manipulation / authoritative value | drag, resize, scroll-linked, native range and determinate progress | `--forma-motion-direct-duration` (`0ms`); `--forma-motion-direct-easing` |
| perceptual interpolation | opacity, color, background, border, shadow, backdrop; never assigned mass | `--forma-motion-perceptual-duration`, `--forma-motion-perceptual-emphasis-duration`; `--forma-motion-perceptual-easing` |

`--forma-motion-state-duration` is a legacy compatibility variable: it derives from inertial mass, so shipped selectors must not use it for non-spatial change.

### Adding or changing an animation legally

1. Pick the model from the table above. Do not invent a sixth model in CSS; record the gap through ROS first (MOT-030).
2. Use only that model's variables. Literal durations/easings are allowed only as a var() fallback that restates the token value, as a canonical-variable definition, or as a literal justified on the classification entry with a requirement reference (MOT-012).
3. Classify every animated selector/property in `catalog/motion/classification.json` and declare its reduced-motion strategy (MOT-027): `explicit`, `scope-tokens`, `global`, `stop` (repeated/sequenced), `brief` (non-spatial only) or `preserve` (direct manipulation only).
4. Add or extend a browser test for the behavior (not just the timing) and list it under the matching requirement in `catalog/motion/conformance.json`; the gate verifies that every listed test exists.
5. Run `npm run test:motion` (part of `npm run check`, `release:check` and CI). It runs `node tools/motion-audit.mjs --strict` and fails on any new unclassified track, unexplained literal, generic-token timing, model/token mismatch, missing or unverified reduced-motion substitution, repeated motion that does not stop, the animated `transform` shorthand, unclassified keyframes or starting styles, and any stale classification.
6. The debt ledger `catalog/motion/debt.json` is closed and must stay empty: strict mode fails while it has any entry. Fix the finding; never record it.

## Mobile contract

Every Forma component must have a usable 320 CSS px presentation. Agents must:

- preserve semantic order and domain meaning across breakpoints;
- avoid page-level horizontal overflow for essential content at both 320px and a representative 390px phone width;
- provide approximately 44 by 44 CSS pixel standalone touch targets where practical;
- provide non-hover, non-drag, non-pointer-only alternatives;
- keep critical actions reachable when toolbars, tabs, panes, and grids collapse;
- preserve deep-link/URL state meaning when controls recompose;
- test reduced motion, focus, and forced-colors behavior after recomposition;
- use the documented Mobile · 320px example as a minimum baseline, not a device-specific fork.

Read `requirements/MOBILE-COMPONENT-CONTRACT.md` before adding or modifying a component.

A component must also hold up where pages really put it: in a column narrower than the viewport, and at 200% text. `tests/conformance/catalog-squeeze.spec.mjs` renders every catalog example in a 320 px and a 240 px grid cell on a wide viewport, on a 320 px screen at 200% text and on a wide screen at 200% text, and fails on a split word that fits its column, content past the column, or cut-off text. `tests/conformance/squeeze-baseline.json` lists the passes each component is known to fail; it may only shrink. Write a component's narrow layout as a `@media (width < 30rem | 48rem | 64rem)` block: the build adds the matching `@container forma-region` rule, so the same layout applies in a narrow slot. Do not style what is inside one of the component's own region slots from such a block; set a custom property on the slot and read it inside (see the master-detail back link).

For an engine-driven page, run the rendered gate as well as the checker: `node tools/render-check/render-check.mjs <page-dir> --limen <limen-dist>` runs the page under the Limen kernel for every file in `states/` at six viewports. It fails on a page that does not load; a style sheet that answers with an error, cannot be reached or has a type the browser refuses; a page that shows no text and no element with a size once the kernel has run; a kernel diagnostic; a script error; sideways scrolling; a split word; cut-off text; and low contrast. The checker reads vocabulary; only the rendered gate sees a page that goes blank. An empty box that still has a size, such as a padded `main`, counts as something shown.

## Visual Engineering verification

Before claiming consequential UI complete, apply `requirements/VISUAL-ENGINEERING-VERIFICATION.md`.

- Separate first-glance recognition from deliberate verification.
- Use `.forma-identifier` and `.forma-critical-value` for low-context values when appropriate.
- Use `verification-frame` when the task explicitly requires recognize -> verify -> act.
- Preserve unknown, partial, stale, reconciling, unavailable, and other application states without strengthening them.
- Exercise semantic-channel dropout, content stress, text spacing, grayscale/CVD screening, low-brightness/glare screening, zoom/reflow, forced colors, and reduced motion as applicable.
- Treat these as engineering screens, not proof of universal human performance.
- For consequential screens with competing regions, declare the intended attention path with `attention-path` and use `emphasis-budget` when one independently scoped decision region should have a single primary claimant.
- A `one-primary` budget applies to its own direct region only. Nested independent budgets are permitted. Do not interpret visual emphasis as severity, authority, permission, or transition legality.

## Figma contract

Figma mirrors Forma; it does not own Forma. For Figma-facing changes:

- keep `tokens/forma.tokens.json` authoritative for token values;
- keep `patterns/*.html` authoritative for semantic anatomy;
- preserve the shared Figma property vocabulary in `figma/component-contracts.json`;
- use real published library node URLs before adding Code Connect templates;
- use the current template-file Code Connect workflow rather than legacy framework parsers;
- run `npm run test:figma` before claiming coverage complete.

A complete local Figma contract does not imply that the external Figma library or Code Connect publication has been verified.

## Verification

Before claiming a Forma UI change complete:

```bash
npm run check
npm run site:check
./ros registry check
./ros validate
```

The documentation build enforces that every implemented `patterns/*.html`
component has a dedicated page with at least three rendered examples including
a true 320px mobile preview, that the published site contains no runtime
`<script>` element, and that generated-site mobile containment regressions are
tested. The browser suite also checks canonical patterns for mobile reflow and
touch-target behavior.

## Documentation site

The site is generated, not hand-maintained page by page. Canonical component
markup remains in `patterns/`; `tools/build-site.mjs` creates the catalog and
individual pages.

When adding a pattern:

1. add the canonical `patterns/<slug>.html` file and tests;
2. add its metadata to `tools/build-site.mjs`;
3. run `npm run site:check`;
4. confirm the new component page contains at least three meaningful examples, including the explicit Mobile · 320px example;
5. update requirements/decision records through ROS when the addition changes
   the public design-system contract.


## Character grids (terminal-style screens)

When a screen is keyboard-first and its information model depends on fixed
character positions (IBM 3270/5250-style, text-mode, TUI, or modern
character-grid tools), use the CharacterGrid family instead of inventing a
terminal component:

1. read `requirements/CHARACTER-GRID.md` and `docs/CHARACTER-GRID-AUTHORING.md`;
2. start from `patterns/character-grid*.html`; the three-screen reference is
   `patterns/character-grid-workflow.html`;
3. declare geometry and `data-forma-row/col/len` per run, and write runs in
   row-major order — never use positive `tabindex` or inline `style`;
   `data-forma-rows` is the application's rows; a device status line outside
   them (the 3270 OIA) is `data-forma-status-rows="1"` and holds status only;
4. fields are native inputs with `maxlength` = `data-forma-len` and a preceding
   `<label for>`; protected values are text, never `readonly` inputs;
5. keys are native buttons (`data-forma-action`, `<kbd>`), Enter first, Reset
   `type="button"`, never `type="reset"`;
6. key mapping, Enter/Clear/Reset/PF processing, transitions, input
   inhibition, and reveal orchestration are Limen/application behavior;
   legality is Ordo;
7. profiles (`data-forma-profile="ibm-3270"`) change presentation only;
   SequentialReveal is optional, protected-text-only, and static under
   reduced motion;
8. run `node tools/character-grid-conformance.mjs` on your markup, plus
   `npm run test:character-grid`.

## Aegis fault presentation

When presenting a fault produced by Aegis:

1. map the safe `Aegis.Presentation.T` view into Forma; do not bind the raw `Fault`;
2. map `Silent` to no visible fault surface;
3. map `Inline`, `Notification`, `Banner`, and `Blocking` to `fault-inline`, `fault-notification`, `fault-banner`, and `fault-blocking`;
4. render exact Aegis recovery capability identity through `data-forma-aegis-capability`;
5. treat that DOM attribute as descriptive only and revalidate current capability/Ordo state at activation;
6. keep `TechnicalDetails`, exception chains, stack traces, raw context, breadcrumbs, snapshots, and secrets out of normal presentation;
7. use `fault-details` only with an explicitly approved and already-sanitized view model;
8. let Aegis/application logic own fingerprinting, throttling, lifecycle, resolution, and occurrence counts;
9. let Limen/application behavior own notification lifetime, copy actions, blocking-dialog policy, focus transitions, and recovery execution.

Read `docs/AEGIS-INTEGRATION.md` and `requirements/AEGIS-FAULT-PRESENTATION.md` before creating a new fault presentation.


## Marketing and public sites

For an Echelon marketing, product, or documentation website, follow
`docs/MARKETING-SITES.md`. That page covers new sites; for an existing site,
follow `docs/marketing/MIGRATION-CONTRACT.md`.

- Consume a pinned release through `forma.lock` and
  `actions/install-presentation`. Never copy Forma CSS.
- Start from `patterns/marketing-shell.html`. Compose pages from the marketing
  patterns. Write content, not CSS.
- Site-local CSS is limited to identity imagery, content unique to the site,
  and allowlisted identity-token retargets. `tools/SiteCssPolicy` enforces
  this.
- A presentation need that other sites could share is a Forma capability gap
  (`requirements/MARKETING-PRESENTATION.md`, MKT-LOCAL-4). Do not build a
  local look-alike.


## Object metadata and diagram/workflow color

Read `requirements/OBJECT-METADATA-AND-DIAGRAM-PRESENTATION.md` before adding metadata-rich or diagram/workflow presentation.

- Object identity, metadata, type/status, and color are separate concepts.
- Forma may render metadata but does not own or calculate it.
- Use semantic metadata presentation rather than burying important values in `data-*` attributes.
- Do not put secrets or suppressed values in attributes, CSS content, hidden text, or diagnostics.
- Workflow/diagram items may have authored fill, stroke, accent, connector, and when safe foreground colors.
- Prefer Forma tokens/palette slots; explicit consumer literals are allowed only when the consuming product contract permits them.
- Never infer workflow meaning from color. A metadata-to-color rule must be explicit application/profile data.
- Verify dark/light, forced colors, grayscale, and backgrounds-disabled output when diagram color matters.
- Graph topology, routing, drag/drop, commands, workflow execution, and legal transitions remain outside Forma.
- Render diagrams with the public `.forma-diagram*` family (`patterns/diagram.html`); pass resolved geometry and colors only through the documented custom properties. [ADR-0004](decisions/ADR-0004-diagram-presentation-boundary.md) lists what Forma owns, what stays Studio editor chrome, and the deferred gaps. Report a missing visual as a Forma issue instead of adding private diagram CSS.
- Give every connector a matching item in `.forma-diagram__relations`, and give every node visible kind text.
- Read `contracts/diagram-presentation.json` (package export `./contracts/diagram-presentation.json`) for the machine-readable list of shapes, group variants, line styles, value states, appearance and geometry custom properties, token references, and fallbacks. Do not scrape the CSS.
- Put `.forma-diagram-group` boundaries (group, lane, phase) first in the canvas and state membership in text; overlap never implies membership.
- Mark metadata values the author did not write with `.forma-diagram-value-state` text (default, derived, source-bound, unknown, unavailable, invalid).


## Portable workflows

To produce or change a workflow, write a `.forma-workflow.json` file at
`forma/workflows/<id>.forma-workflow.json` that follows
`docs/workflow/FORMAT.md`. Do not hand-place diagram markup. Leave out
coordinates unless they are intended. Validate with
`forma-workflow validate --json` and render with `forma-workflow render`.
Never put interoperable meaning only in `extensions`. Never add executable
content: interactions are intents.
