# NOTES — workflow editor

`./forma-check` exits 0 with 0 errors and 3 warnings (all the same one, see "Unsure").

## Forma components used

| Part | Forma |
| --- | --- |
| Page frame; flow and inspector side by side on wide screens, inspector below the flow on a phone | `app-shell` (`__alerts`, `__main`, `__rail`), `skip-link`, `data-forma-type="application"` |
| Live region with `announcement` | `app-shell__alerts` (`aria-live="polite"`) |
| Heading, `saveState`, `problemSummary`, Publish | `stack`, `inline-message` (`data-forma-status="warning"`: "!" mark, not colour alone) while `hasProblems`, `forma-actions`, button `data-forma-variant="primary"`; `publishReason` sits beside Publish and is its `aria-describedby` |
| "Edit workflow" toolbar | `command-group` (heading "Edit workflow"; the commands row has `role="toolbar"` named by that heading); unavailable commands are natively `disabled`; Delete step uses `data-forma-variant="destructive"` |
| The flow | `timeline` (ordered list, marker and connecting rail per step) holding one `choice` radio card per step inside a `choice-group` fieldset. The radio is how a step is chosen (`flow:select`); the checked card (filled dot, accent border, tint) is the visible selected state, and the `li` also carries `aria-current` from `ndSelected`. `ndNumber`, `ndKind`, `ndTitle`, `ndSummary` are in the card; `ndNext` is a sentence under it; `ndProblem` is a `validation-message` while `ndInvalid` |
| Empty flow | `empty-state` |
| Inspector | `form`, `field` (text-field), `select`, `switch`, `validation-message`, `forma-actions` |

## Left out / not possible with Forma as shipped

- **Drawn branches.** Forma's `diagram` family can draw connectors and branch lines, but only from geometry the page supplies per node (`--forma-diagram-x/y/w`, SVG paths). The contract has no geometry keys, Limen refuses `style` bindings, and there is no script. So the two branches are not drawn: the flow is one ordered rail (timeline), and each branch is stated only in words (`ndNext`). Missing capability: an auto-laid-out flow/branch presentation driven by data.
- **Kind by shape.** Diagram node shapes (`data-forma-shape`) are not available on timeline items and could not be bound from `ndKind` anyway. Kind is distinguished by its text ("Trigger", "Condition", ...), which is non-colour, but there is no per-kind shape or icon.
- **Unit affix.** Forma has no input unit/suffix component. "hours" is rendered as the field's description (above the number input, linked with `aria-describedby`).
- **Toolbar arrow-key navigation.** No script, so the toolbar has no roving tabindex; every command is a normal tab stop.
- The plain `problemSummary` sentence is hidden (`data-bind-hidden="hasProblems"`) while the warning version is shown, because the contract has no "no problems" key.

## Text added only for assistive technology

- "Skip to main content" (skip link)
- "Announcements" (label of the live region)
- "Workflow steps" (visually hidden legend of the step radio group)
- "Step inspector" (label of the inspector `aside`)
- `<title>`: "Workflow editor"

## Unsure

- The checker requires a Forma class for `data-forma-variant`, so the three emphasised buttons carry `class="forma-button"`; it then warns (FORMA-P012) that patterns put that class on `a`/`label`. The docs say to put the variant on the button, so I kept it and accepted the warnings.
- Selecting by radio rather than a button: chosen because Forma ships no selected state for timeline items, and because a step with an empty title (state `invalid`) would leave a title-only button without a name. The radio's name is number + kind + title + summary.
- `aria-current` is bound from a boolean, so it renders as `true`/`false`.
- `aria-invalid` on Step name is bound the same way; its error paragraph exists only while `sNameInvalid`, so `aria-describedby` points at nothing otherwise.
- Field inputs send no events of their own (the contract has none); values go with the form's `flow:save`.
- The inspector rail keeps app-shell's default width (17rem); I did not override `--forma-app-shell-rail-size`.
- Visual check was a static render of the `invalid` state at 320 and 1280 px only; 200% text and the other states were not rendered.
