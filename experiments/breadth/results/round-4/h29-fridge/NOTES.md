# Notes: kitchen procedure editor

`./forma-check` exits 0 with 0 errors and 0 warnings. Nothing was rendered in a browser; layout claims below come from reading the Forma CSS.

## Forma components used

| Part | Component |
| --- | --- |
| Skip link | `forma-skip-link` |
| Saved state, always in view | `forma-landmark-region` (sticky band) holding a `forma-status-lozenge` (sentence variant), `data-state` bound to `savedTone` |
| Issue summary | `forma-status-lozenge` (sentence variant), `data-state` bound to `issueTone`: glyph and thick start border as well as colour |
| Publish | native button, `data-forma-variant="primary"`, in `forma-actions`; `publishReason` linked with `aria-describedby` |
| Page layout | `forma-stack`, `forma-split-pane` (steps primary, settings in the secondary `aside`; stacks when narrow) |
| "Edit steps" toolbar | `forma-command-group`, with `role="toolbar"` on its commands row; "Delete step" uses the destructive variant |
| Steps | `forma-timeline`: one item per step, joined by the rail; `aria-current` on the item gives the chosen look (thick marker, accent start border) |
| Choosing a step | native button holding the step title inside the item's `h3`, sends `proc:choose`, carries `aria-current` |
| Ways forward at a decision | `forma-fork` inside the decision's timeline item, one branch box per answer |
| Step problem | `forma-status-lozenge`, `data-state="blocked"` (× glyph, border, colour) |
| No steps | `forma-empty-state` |
| Settings form | `forma-form`, `forma-field`, `forma-select`, `forma-field__affix` ("minutes"), `forma-checkbox`, `forma-validation-message`, `forma-cluster` (answer lines), `forma-actions` |
| Save failure | `forma-validation-message` with `role="alert"` |
| Saving | `aria-busy` on "Save step" (Forma's in-place busy indicator) and on the form |

## Left out, and the missing capability

- **Branch steps that look like they belong to their way, and ways that visibly rejoin.** Not done. `forma-fork` draws branches only for content nested inside it, and `forma-timeline` has no branch/indent/rejoin hook; the steps arrive as one flat list, so they cannot be nested per branch. `forma-diagram` needs coordinates the contract does not supply. Branch steps show `stPathLabel` in bold text only. The fork shows the three ways with their answers, but its boxes are not joined to the steps they lead to.
- **Step kind by marker shape.** Kind is told apart by its text (`stKind`) only. The timeline offers three marker shapes (`decision`, `wait`, `milestone`) for six kinds, and `data-forma-kind` needs lower-case tokens that no contract key provides ("Decision" does not match).
- **"Save step" saying "Saving".** The button label does not change: there is no key for the label and no "not saving" key to swap two buttons. Instead the button shows Forma's busy indicator and a separate status line "Saving" appears beside it.
- **"Save step" unavailable while saving.** `disabled` is bound to `unchanged`; while `saving` the button only gets `aria-disabled="true"` and `aria-busy="true"` (one key per attribute). The engine must ignore a repeat submit.
- **Toolbar arrow-key movement.** `role="toolbar"` is set, but Forma has no toolbar component (listed as not implemented) and there is no script, so every button is a tab stop.

## Text added only to name things

- `<title>`: "Kitchen procedure editor"
- Skip link: "Skip to main content"
- Sticky band label: "Saved state"
- Visually hidden heading and list name: "Steps"
- Fork group label: "Ways forward"
- Settings `aside` label: "Step settings"
- Hidden ": <answer>" appended to each "Remove answer" button name

## Unsure

- `stNumber` and `stKind` are shown bare ("3", "Decision") in the timeline meta row; I did not add the word "Step".
- The fork has no `forma-fork__from` or `forma-fork__condition`: each `stPathX` is one string ("Under 2 hours: step 4") so it sits whole in the branch box. The checker accepts it; the stem line starts from the step's text above.
- `stThen` renders an empty paragraph on a decision step (no key to omit it).
- `aria-current` is on both the list item (for the look) and the button (for exposure); when not chosen the attribute is "false".
- Field edits send no events (the contract has none); fields carry `name` attributes for `proc:save`.
- "Wait for" is a text input with `inputmode="numeric"`; "minutes" is visible and linked by `aria-describedby` rather than hidden as in the affix pattern.
- `epAnswer`/`epTarget` are shown as text, not editable inputs.
- The announcement live region is visible (empty most of the time), below the publish reason.
- The saved-state band is sticky per Forma's CSS; the component description says "above 48rem", so on a phone it may scroll away.
- Whole-word wrapping at 320px/200% relies on Forma's defaults (step text is in block paragraphs and a button, not auto-sized flex items); not visually verified.
