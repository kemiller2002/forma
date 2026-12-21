# Notes: Apply for a market pitch

`./forma-check` exits 0 with 0 errors and 0 warnings (run 3 times). Not viewed in a browser:
there was none here, so layout at 320px and 200% text is taken from the component
documentation, not observed.

## Forma components used

- Page frame: `app-shell` (only its main region; the brief gives no header, nav or footer),
  `skip-link`, `stack` for vertical rhythm.
- Progress: `wizard` (`forma-wizard`, `__header`, `__position` for `stepLabel`, `__steps`
  with `data-forma-narrow="list"` so all steps stay visible on a phone, `__body`). Each step
  item binds `data-forma-done` to `sDone` and `aria-current` to `sCurrent`; the state word is
  a `status-lozenge` (plain variant) with `data-state` bound to `sTone`.
- Error summary: `validation-summary`; per-field messages: `validation-message`.
- Forms: `form`, text fields in the `forma-field` structure (`text-field`, `textarea`),
  `forma-field__affix` for the "watts" suffix, `choice-group` for what you sell,
  `binary-choice` for the two Yes/No questions, `select` inside a `forma-field`,
  `checkbox` for the declaration, `forma-actions` and `button` (primary variant on the
  forward action).
- Check step: `key-value-list` for the three answer groups (two columns wide, stacked on a
  phone, long values wrap); `surface` to set "Our first look" and the fee apart;
  `status-lozenge` for `checkWord`/`checkTone`; `price` (large) for the fee, whose amount
  does not break.
- Sent: `key-value-list` for the reference, `button`.
- Live region: `visually-hidden` paragraph with `role="status"`.

## Text added only for assistive technology

- "Skip to main content" (skip link)
- "Your application" (name of the wizard section)
- "Application steps" (name of the step list)
- "!" marks in the error summary and messages are decorative and `aria-hidden`.

## Left out

- The wizard's `<progress>` bar: the contract has no numeric step value or maximum to
  bind, so the bar is omitted. Progress is given by `stepLabel` and the step list.
- The wizard header's step-title heading: each step's heading ("About you" and so on) is
  the `h2` of its form in the body instead, so the header holds only `stepLabel`.
- `sTodo` is not bound: Forma's step rail treats "neither done nor current" as to do, and
  the state word says it.
- `forma-wizard__actions` footer: the buttons must be inside each step's form, so they use
  `forma-actions` there.

## Unsure

- `aria-invalid` on the `goods`, `power` and `vehicle` fieldsets: this is what "exposed as
  invalid" asks for, but assistive technology support for `aria-invalid` on a group is
  uneven, and Forma draws no invalid cue on a fieldset. The group's message
  (`validation-message`, referenced by `aria-describedby`) carries it visibly.
- Same for the declaration checkbox: Forma has no invalid style for a checkbox; the message
  below it is the visible cue.
- Fields point at their error with `aria-describedby` even while the message is not
  rendered (the id is then absent, which browsers ignore).
- Forms carry `novalidate` because the engine supplies the summary and messages; controls
  keep `required` so the requirement is exposed.
- The select has its label in a `forma-field` (label above, error below) rather than the
  wrapping `forma-select-field` label of the pattern, so the error is not part of the label.
- The "watts" suffix is `aria-hidden` as the pattern requires but is referenced by the
  input's `aria-describedby`, because the given label does not name the unit.
- The fee label "Fee for the season" uses `forma-price__unit` placed before the amount; the
  pattern shows the unit after it.
- The step list puts label and state word in a `div` beside the number marker; with four
  steps and long state words the desktop columns may be tight.
- `sendFailedMessage` uses `validation-message` with `role="alert"`; `alert` needs a title
  and `inline-message` a lead word, and the brief gives neither.
- The live region is visually hidden; its text repeats what is visible on the page.
- The select and checkbox have no change event in the contract; their values go with the
  form's submit event.
