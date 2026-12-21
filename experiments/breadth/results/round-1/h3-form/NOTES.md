# NOTES: equipment loan request

`./forma-check` exits 0 (0 errors, 0 warnings). Nothing was rendered in a browser here; layout at 320 px / 200% text is as Forma ships it, not visually verified by me.

## Forma components used

| Part | Component |
| --- | --- |
| Page frame | `forma-skip-link`, `main`, `forma-container` (`data-forma-width="narrow"`), `forma-stack` |
| Progress through steps | `ol.forma-steps` in a `nav` ("Progress"), one `li` per `steps` item, `aria-current` bound to `current`; `forma-badge` "Current step" / "Done" from `current` / `done` |
| Each step | `forma-form` wrapping `forma-wizard` (header with `forma-wizard__position` "Step n of 3", `h2`, native `progress`; `forma-wizard__body`; `forma-wizard__actions`) |
| Error summary | `forma-validation-summary` (first thing in the step's form, heading "There is a problem", links from `errors`) |
| Field messages | `forma-validation-message`, mounted by `…Invalid`, text from `…Error`; `aria-invalid` bound to `…Invalid`; `aria-describedby` points to the message |
| Name, email, phone, building, room | `forma-field` (+ `forma-field__description` for the email help) |
| Department, "What do you need?" | `forma-select` inside `forma-field` |
| Loan dates | `forma-date-range` (fieldset "Loan dates", From / Until; presets row not used) |
| "How will you get it?" | `forma-choice-group` with `forma-choice` radios |
| Delivery address | `fieldset.forma-field` + `forma-form-row`, mounted by `delivery` |
| Review answers | `forma-key-value-list` from `review` |
| Change / Make another request | `a.forma-button` in `forma-actions` |
| Confirmation | `forma-checkbox` |
| Submitting | submit button `disabled` + `aria-busy` bound to `submitting`; `forma-spinner` mounted by `submitting` |
| Submitted | `forma-stack` section, `forma-key-value-list` + `forma-identifier` for the reference |
| Live region | `p role="status" aria-live="polite"` with `forma-visually-hidden`, text from `announcement` |

Required / optional is stated in words in every label ("(required)" / "(optional)").

## Left out or not done as the brief says, and why

- **Visual current/complete state on the step list.** `forma-wizard__steps` styles steps only through `data-state="current|complete"` (and hides non-current steps on phones). The contract gives booleans (`current`, `done`), and a Limen binding can only write "true"/"false", so that enum cannot be produced. I did not use `forma-wizard__steps`; the list is a plain `forma-steps` list with `aria-current="true"` plus word badges. Missing capability: a step list whose state is driven by boolean attributes (or `aria-current`).
- **Step numbers / "Step n of 3" from data.** The view has no position or count key. "Step 1 of 3" etc. and the `progress` values are static text inside each step's template (each template is only ever one step). This is copy the brief did not give; remove it if unwanted.
- **"What do you need?" as radio buttons.** The current value is the text key `item`; Limen can bind `checked` only to a boolean, and there is no per-option boolean. A radio group could not show the saved answer after Back. I used a `forma-select` bound with `data-bind-value="item"` instead (option values are the labels, matching the state files).
- **"How will you get it?" current value.** Only `delivery` exists. "Deliver to me" is bound to it; "Collect in person" has no key, so it carries a static `checked` and is therefore preselected whenever `delivery` is false. An unanswered state cannot be shown.
- **"Change" link per section.** `review` is one flat list with no section field, and nested lists are not representable, so the answers cannot be split into two sections each with its own link. There is one list followed by two links, both visibly "Change", with visually hidden text ("your details" / "equipment") so their names differ.
- **Primary emphasis on Continue / Submit request.** `data-forma-variant="primary"` is refused by the checker on a native `button` (it is only defined for `forma-button`, which is `a`/`label`). Buttons are left unstyled-variant.
- **Confirmation checkbox state.** No view key holds it, so it is unbound and will be unticked if the review step is re-mounted.

## Unsure about

- Empty first options "Choose a department" and "Choose one" in the two selects are my wording; they are needed so a required select does not preselect its first value.
- The label "Reference" beside the reference value and the nav name "Progress" are my wording.
- Forms carry `novalidate` so that the engine's own errors (summary + messages) appear rather than the browser's bubbles; `required` is kept for semantics.
- Whether `data-bind-value` on a `select` is applied after its `data-each` options are rendered depends on the engine's binding order.
- `aria-current` is written as "true" (boolean binding), not "step".
- The "Change" and "Make another request" links use `href="#main"` plus `data-event`; they have no real destination of their own.
- The spinner's visible label reuses `announcement` ("Sending your request" in the submitting state) because there is no other key for that text; it and the validation summary (`role="alert"`, per the pattern) may be announced in addition to the polite live region.
- Date messages sit under the From/Until pair inside the date group, not directly beside each input, because `forma-date-range__fields` has no slot for them.
