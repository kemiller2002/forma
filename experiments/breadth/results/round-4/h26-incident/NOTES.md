# Notes: Report an incident

## Forma components used

| Part | Forma |
| --- | --- |
| Page frame | `forma-skip-link`, `main`, `forma-container` (narrow), `forma-stack` |
| Progress | `forma-timeline` (ordered list; `aria-current` bound to `sCurrent`), one `forma-status-lozenge` per step with `data-state` bound to `sTone` and text `sStateWord`; `stepLabel` as a sentence above |
| Steps | `forma-form` (one per step, each in a `data-if` template), `forma-actions`, button `data-forma-variant="primary"` |
| Error summary | `forma-validation-summary` (`role="alert"`), first thing in each step form |
| Field messages | `forma-validation-message`, each in a `data-if` template on the field's `…Invalid` key; controls get `aria-invalid` bound to the same key |
| Text fields, textarea | `forma-field` (`forma-field__label`, `forma-field__description` for `accountCount`) |
| Where it happened | `forma-field` + `forma-select`; options from `places` with `data-bind-selected` |
| Type of incident | `forma-choice-group` / `forma-choice` (radio cards, label plus hint) |
| Was anyone hurt? | `forma-binary-choice` |
| The injured person | `fieldset.forma-field` with a legend, containing a `forma-form-row` of two fields |
| Answers on the check step | `forma-key-value-list` (two columns wide, stacked on a phone) |
| Assessment | `forma-surface` (`sunken`) with a `forma-status-lozenge` (sentence variant, `data-state` bound to `ratingTone`) |
| Confirmation | `forma-checkbox` inside a `forma-field` |
| Send failure | `forma-alert` with `role="alert"` |
| Sent | `forma-stack`, `forma-key-value-list`, `forma-identifier` for the reference |
| Live region | `p role="status" aria-live="polite"` with `forma-visually-hidden` |

## Text added only for assistive technology

- Skip link: "Skip to main content"
- Progress section label: "Progress"
- Step list label: "Steps"
- The "!" marks in the error summary, validation messages and alert are decorative (`aria-hidden`).
- `<title>`: "Report an incident" (same as the page heading).

## Left out

- `sDone` is not bound. No Forma step component can take a boolean "done" flag: the wizard rail wants `data-state="complete"` (a string the contract does not provide), and the timeline has no done state. Finished steps are shown by `sStateWord` and the tone glyph only.
- `forma-wizard` was not used for progress: its rail is fixed at four columns, hides every step but the current one below 48rem, and its states cannot be bound from booleans. That conflicts with "always knows which are done and which are left".
- No native date picker: `when` arrives as text such as "12 January 2027" or "32/01/2027", which `input type="date"` cannot hold, so the date is a plain text field.

## Unsure

- The current step is exposed as `aria-current="true"` (bound boolean), not `aria-current="step"`.
- Step titles in the progress list are bold paragraphs, not headings (the timeline pattern uses `h3`), to keep the heading order h1 > h2 > h3.
- "Send report … also says Sending": the word "Sending" is appended inside the button while `sending`, so it reads "Send report Sending". Limen has no negation, so the label cannot be swapped.
- The radio groups (`kind`, `hurt`) are `fieldset role="radiogroup"` so that `aria-invalid` and `aria-required` are valid on them; they have `tabindex="-1"` so the summary links can move focus there. The patterns show a plain fieldset.
- Forms carry `novalidate` so the engine's messages are the ones shown; the `required` attributes remain for assistive technology.
- `aria-describedby` on each control names its error message, which only exists while the field is invalid.
- The announcement live region is visually hidden; it repeats what the page already shows.
- The error summary markup is repeated in each step form (one is rendered at a time), with its own heading id per step.
- The docs recommend inert `<forma-*>` wrapper tags; the checker warned about them, so they were removed.
- Checked visually by projecting each `states/*.json` into the page at 320px and 1100px; not tested with a screen reader or at 200% text size.
