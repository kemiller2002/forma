# Notes: Apply for a community grant

`./forma-check` exits 0 (0 errors, 0 warnings). The page was not rendered in a browser; layout claims below rest on reading Forma's CSS, not on screenshots.

## Forma components used

| Part | Component |
| --- | --- |
| Page frame | `skip-link`, `container` (narrow), `stack` |
| Progress | `readiness-checklist` (`__items` list: number, label, state word per step; `aria-current` bound to `sCurrent`); `stepLabel` in its header |
| Error summary | `validation-summary`, one instance directly above whichever step is showing |
| Step forms | `form`, `field` (label above, description, control, message), `form-row` (amount + start date), `actions` |
| Type of organisation | `select` inside a `field` |
| Match funding | `binary-choice`; follow-up `field` directly below it |
| Field messages | `validation-message`, mounted while the field's `…Invalid` key is true; fields carry `aria-invalid` from the same key |
| Check answers | `key-value-list` in two `stack` sections |
| Declaration | `checkbox` |
| Main action | `button` with `data-forma-variant="primary"` (Continue, Send application, Start another application) |
| Sending | `spinner` with the word "Sending" beside the disabled button; button also gets `aria-busy` |
| Sent | `stack`, `key-value-list` |
| Live region | plain `<p role="status" aria-live="polite">`, visible |

## Left out, and why

- **Pounds adornment on "Amount requested".** Forma 1.6.0 ships no input prefix/suffix (currency affix) component, so the field has no "£" marker. The currency is carried only by the help text "Between £500 and £10,000.".
- **`wizard` component.** Its step list hides every step without `data-state="current"` below phone width and marks done steps via `data-state="complete"`. The contract has no key carrying those values (`sStateWord` is display text), so on a phone the list would be empty. `readiness-checklist` is used instead; it keeps all three steps and their state words visible at 320px.
- **Visual distinction between done / current / not-started steps.** Same cause: no bindable state value. State is given in words only (as the brief requires), plus `aria-current`.
- **Moving focus to the error summary.** No script on the page; that is the engine's job. The summary has `role="alert"` and `tabindex="-1"` ready for it.

## Text added only for assistive technology

- "Skip to main content" (skip link)
- "Progress" (`aria-label` of the progress section)
- "!" marks in the error summary and field messages are `aria-hidden` decoration from the Forma patterns.

## Unsure about

- `readiness-checklist` is a `ul`, and I used it without its pattern's status lozenge and `h3`; step order is conveyed by the visible numbers, not by an `ol`.
- `data-bind-aria-current` / `data-bind-aria-invalid` with booleans: assumed Limen writes "true"/"false".
- Forms carry `novalidate` so the engine's messages, not the browser's bubbles, report problems; controls still carry `required`.
- `aria-describedby` on fields names the error message id even while that message is unmounted.
- The spinner's `role="status"` from the pattern was removed so "Sending" is not announced twice alongside the `announcement` live region.
- The error summary sits above the step's `h2`, not inside the form.
- In the `sent` state `stepLabel` is empty, leaving an empty checklist header strip.
- The "I confirm…" checkbox label has no "(required)" in words, because the brief gives its copy exactly.
