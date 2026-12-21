# Notes: Apply for a market pitch

`./forma-check` exits 0 (0 errors, 0 warnings). Run once.

## Forma components used

- Page frame: `forma-app-shell` (skip link + `main` only), `forma-container` (narrow), `forma-stack`.
- Progress: `forma-wizard` (`__header`, `__position` for `stepLabel`, `__steps` with
  `data-forma-narrow="list"` so every step stays visible on a phone, `__body`). Each step item binds
  `data-forma-done` to `sDone` and `aria-current` to `sCurrent`; the state word is a
  `forma-status-lozenge` (plain variant) with `data-state` bound to `sTone`.
- Error summary: `forma-validation-summary` at the top of the step body; per-field messages:
  `forma-validation-message`, rendered while the `…Invalid` key is true and referenced by
  `aria-describedby`; `aria-invalid` is bound to the same key.
- Text inputs and textarea: `forma-field`; "watts": `forma-field__affix` / `__affix-text`.
- "What will you sell?": `forma-choice-group` with `forma-choice` cards (label + hint).
- Yes/No questions: `forma-binary-choice`.
- Pitch size: `forma-select` inside a `forma-field`.
- Forms: `forma-form`, `forma-actions`, button variants `primary` and `quiet`.
- Check step: `forma-key-value-list` per answer group (two columns wide, stacked narrow, values wrap);
  `forma-surface` for "Our first look" with a `forma-status-lozenge` (sentence variant, `checkTone`);
  `forma-price` (large) for the fee, whose amount does not break; `forma-checkbox` for the declaration.
- Sent: `forma-key-value-list` + `forma-identifier` for the reference.
- Live region: `forma-visually-hidden` paragraph with `role="status"`.

## Text added only for assistive technology

- Skip link: "Skip to main content".
- Wizard section name: "Application".
- Step list name: "Application steps".
- Document `<title>`: "Apply for a market pitch" (same as the page heading).

## Left out

- The wizard pattern's `<progress>` bar: the contract has no numeric step value or maximum to bind.
- The wizard's `forma-wizard__actions` footer: each step's buttons must sit inside that step's form,
  so `forma-actions` inside the form is used instead.
- A distinct visual treatment for a dependent question (indent or connecting rule): Forma has no
  conditional-reveal component. The dependent fields are placed directly after the question they
  depend on, with no extra styling.
- No headings above the three answer groups on the check step: the brief gives none; the
  "Change …" buttons name each group.

## Unsure

- The food registration field follows the whole "What will you sell?" group, not the individual
  food option, because the options are one repeated list.
- The group ids `goods`, `power`, `vehicle` are on fieldsets given `role="radiogroup"` so that
  `aria-invalid` and `aria-required` are valid there. Error links scroll to them but a fieldset does
  not take focus; no `tabindex` was added.
- Inputs carry `required` for semantics and the forms carry `novalidate`, assuming the engine does the
  validation (the states show engine messages).
- The "watts" suffix is not `aria-hidden` as the pattern suggests, because the fixed label copy does
  not name the unit; it is tied to the input with `aria-describedby` instead.
- `sendFailedMessage` uses `forma-validation-message` with `role="alert"` (the alert component would
  need a title the brief does not give).
- The live region is visually hidden; the announcement text is not shown on screen.
- Text inputs, the select and the textarea have no `data-event` (the brief names none); their values
  are assumed to travel with the form submit.
- `aria-busy` on the send button was not bound; only `disabled` follows `sending`.
- Not visually tested in a browser (no rendering tool named in the brief); 320px and 200% text rely on
  the components' documented behaviour.
