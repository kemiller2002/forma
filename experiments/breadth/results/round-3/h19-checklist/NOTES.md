# Notes: checklist builder

`./forma-check` exits 0 with 0 errors and 0 warnings.

## Forma components used

| Part | Component |
| --- | --- |
| Page frame | `forma-container` around `main.forma-workspace-shell` (`__landmark` header, `__primary` steps, `__inspector` settings) |
| Skip link | `forma-skip-link` |
| Problem summary while `hasIssues`, step problem, title error | `forma-validation-message` with its "!" mark (shape plus weight, not colour alone) |
| Publish | `forma-actions`, button `data-forma-variant="primary"`, reason linked with `aria-describedby` |
| Editing commands | `forma-command-group`; its commands row carries `role="toolbar"` named by the "Edit steps" heading; Remove step is `data-forma-variant="destructive"` |
| Step path | `ol.forma-timeline` (markers joined by a line, in order), one `forma-timeline__item` per task |
| Choosing a step | `forma-choice` radio card inside each item, in a `fieldset.forma-choice-group`; the checked card (filled dot, accent border, tint) is the chosen look; the list item carries `aria-current` |
| Two ways at a decision | `forma-badge-list` with two `forma-badge` items (`tYes`, `tNo`) |
| No steps | `forma-empty-state` |
| Settings form | `forma-form`, `forma-field`, `forma-select-field` / `forma-select`, `forma-numeric-stepper`, `forma-checkbox`, `forma-actions` |
| Live region | `p role="status" aria-live="polite"` |

## Left out, and why

- **A drawn fork.** The path is a single line; at the decision the two ways are two separate labelled badges, but no two lines diverge and rejoin. `forma-diagram` is the only Forma component that draws branches, and it needs per-node coordinates and wire paths through inline custom properties. The contract has no geometry, and Limen refuses `style` bindings, so it cannot be driven from `tasks`. Missing capability: a flow list that lays out branches from list order.
- **Arrow-key movement inside the toolbar.** No script is allowed and Forma ships no toolbar behaviour; the buttons are reached with Tab.
- **Different marker shapes per kind.** The timeline marker is the same for every step; kind is told apart by its word (`tKind`) only.
- **The empty-state symbol** from the pattern, because it would add content.

## Text added only for assistive technology

- "Skip to the steps" (skip link; visible on focus)
- "Steps" (name of the steps region)
- "Steps, in order" (visually hidden legend of the step choice group)
- "Step settings" as the `aside` label (same words as the brief's heading)
- `<title>`: "Checklist builder"

## Unsure about

- Choosing a step is a radio (change sends `list:choose`), not a button; arrow keys move and choose in one go. `aria-current` is bound from `tSelected` on the list item, so it reads `true`/`false` depending on how the engine writes booleans.
- The contract has no negated keys, so `issueSummary` and `tThen` each have a plain element hidden with `data-bind-hidden` (`hasIssues`, `tBranches`) beside the conditional one.
- Form fields carry no events (the contract has none for them); I assume the engine reads values on `list:save`.
- `publishReason` renders as an empty paragraph when blank; the title field's `aria-describedby` points at an error that exists only while invalid.
- On desktop the workspace shell keeps an empty navigation column, since the page has no navigation.
- Checked by screenshot at 320px and 1280px only; 200% text size and a real keyboard pass were not run. `forma-container` adds no side padding at 320px.
