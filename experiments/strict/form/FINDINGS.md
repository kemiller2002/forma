# Sectioned form under the strict profile: what it showed about Forma, 2026-12-23

WI-0095. The second strict family, built to test whether Forma has the right components for a form authored from compositions alone.

## Held

Forma's field, select, checkbox and action components carry a two-brand form at 320, 390, 768 and 1280 px in Chromium, Firefox and WebKit with no sideways scroll, one column, labels above their controls and focus in source order (`tests/browser/strict-form.spec.mjs`, 30 checks).

## Gaps found in Forma, and what was done

| Gap | How it showed | Done |
| --- | --- | --- |
| A composition could not restrict a parameter's values | `type="hidden"` or `type="file"` would be written as typed | Fixed in the compiler: `name:a\|b\|c` |
| No way to write a boolean attribute | `required="no"` would make a field required | Fixed: `name:flag` |
| An attribute could not depend on an optional parameter | `aria-describedby` pointed at a description that was left out | Fixed: `when-<attribute>` |
| No grammar for a select's choices | `<option>` was refused everywhere | Fixed: `options` grammar |
| A layout contract could only describe the claimed element's children | A form's sections and actions are inside the form | Fixed: regions inside a region |
| Where a form is sent was not an address the profile judged | `action="javascript:…"` reached the page | Fixed: FORMA-P008 on `action` |
| **Forma's select, checkbox and switch patterns named the control with its description** | Each wraps the control and its description in one `<label>`; "Region" was announced as its label, its description and its value together | **Fixed in Forma on the owner's instruction.** The patterns, catalog entries and fixtures now name the control with `aria-labelledby` on the label's words. The checker refuses the old shape (FORMA-P027). Verified in three browsers by `tests/browser/control-names.spec.mjs` |
| A written value could be one the browser throws away | All eight field types render alike in three browsers, but `value="23/12/2026"` on a date and `value="1,5"` on a number showed an empty field, and a password could be written into the page | Fixed in the checker: FORMA-P028 |
| A select's description sits below it and a field's above | Seen in the first render | Gone with the field shape above |
| `forma-measure` on `<div>` and `forma-stack` on `<form>` warn (FORMA-P012) | Canonical patterns show them on other elements only | Warnings left; the catalog specimen itself puts `forma-stack` on a form |

## Bound to the application through Limen (2026-12-23)

The compiled page runs with the real Limen kernel (0.9.1) and a test engine in Chromium, Firefox and WebKit (`tests/browser/strict-form-limen.spec.mjs`, 12 checks): the kernel starts on it, typed values reach the engine, the browser does not send the form itself, a refusal projected by the engine appears and clears, and the browser's own required-field check still stands in front. Limen's own view-contract tool passes both compiled pages.

| Found | Done |
| --- | --- |
| Limen does not send a form's fields with its submit event; each control fires its own event. A form library with an event on the form alone would have submitted nothing | Every control composition requires an `event`. FORMA-P038 refuses a named control without one in a bound form |
| **The earlier sign-in fixture had this fault.** `email-field` in `experiments/FCR-001/compositions/application.forma` had no event, so the address typed there would never reach the engine | **Fixed** on the owner's instruction: the composition requires an `event`, and the fixture's source, canonical page and view contract carry `signin:email` |
| HelixNote's real application | **Checked, read-only, at commit b43b14e: clean.** All 52 controls in its 16 bound forms carry their own event. The HelixNote pilot here has no form |
| That fixture's view contract, and the pilot's, used kinds (`"text"`, `"url"`, `"value": "form"`) that Limen's own parser does not define | **Fixed**: both are written in Limen's vocabulary and pass Limen's own check |
| To an engine that does not answer the kernel's handshake, a ticked and a cleared checkbox look the same (`checked` is sent from protocol 1.2) | The test engine accepts the handshake. This is Limen's rule, noted for whoever writes the F# engine |
| A strict page could carry bindings with no view contract and only be warned | An error under the strict profile |

## Not covered

- The engine is JavaScript test code. The initiative's rule is F# compiled to WebAssembly for application authority; none has driven this form.
- Effects (saving over HTTP), a pending state that lasts, and focus moving to the alert.

- A field's `type` and `autocomplete` can disagree (`type="email"` with `autocomplete="current-password"`), and a field that collects personal data may omit `autocomplete`. Neither is checked.
- `min`, `max`, `step`, `pattern`, `maxlength` and `placeholder` are not offered (see the 2026-12-27 section for why).
- Switches, sliders, file upload.
- The primary action's distinction without colour (FS-R4) is not measured.
- No adversarial trial has been run against the form library or the new parameter kinds.

## Field messages and the outcome of a submission (2026-12-23)

Added through the library, with one small addition to the compiler and two repairs to Forma.

| What | How |
|---|---|
| A field's own message | `form-field` and `form-select` 2.1.0 take `error` (the words shown when the browser finds the field invalid) and `error-when` with `error-from` (a refusal the engine projects for that field). The control is described by whichever of description, message and refusal the field has, and is marked invalid from the same key |
| The outcome | `form-outcome` 1.0.0: a status the engine projects, in the same place as `form-alert`. The contract's `alert` region is now `message`, up to two, first |
| Compiler | One addition: in `aria-describedby` and `aria-labelledby`, `id?param` is written only when the parameter is given |

**Found by building it, and fixed in Forma:**

1. **The message was never hidden.** `forma-validation-message--when-invalid` hides the message until the browser marks the field invalid. Its rule is in the `forma.components` layer; the message's own `display: flex` is in `forma.assessment`, which comes later and so always won. Wherever both sheets are loaded, which includes `all.css` and Forma's own site, the message showed from first render. The rule is now stated in the later layer too. No existing test looked at the message before the field was invalid.
2. **A select's message could never show.** The rule looked for an invalid control that is a child of the field; a select is a child of `.forma-select`. A second selector covers it.
3. **"First" held for one member only.** A region of several members passed if its first member led, wherever the others stood: a refusal placed after the sections compiled. `first` and `last` now hold for every member (`Layout.fs`).

**Measured in Chromium, Firefox and WebKit** (`tests/browser/strict-form-limen.spec.mjs`): the refusal appears on the form and on the field, the field is announced invalid and described by the refusal, and a correction clears both; saved is announced as a status and the next change withdraws it; a field's and a select's message appear only after a submit finds them invalid.

**Not changed, and worth an owner's eye.** Forma associates the message from first render, by design. So a reader of the field hears "Enter your first name." as part of its description before anything is wrong, and while the message is hidden its decorative "!" is read too ("! Enter your first name."); once shown, the "!" is left out. This is Forma's pattern as documented, on the sign-in form as well as here.

## Choices, long text and the summary (2026-12-27)

The library grew from ten compositions to sixteen, with no change to the compiler. A third page, `source/request.forma`, uses them.

| Added | How |
|---|---|
| `form-radio-group`, `form-radio` 1.0.0 | Forma's choice group. The group takes a message for the browser's check and one for the engine's refusal, as `form-field` does |
| `form-checkbox-group` 1.0.0 | `form-checkbox`es under one question. Only the engine can refuse it: a browser has no rule for "at least one" |
| `form-textarea` 1.0.0 | Forma's text area field |
| `form-summary`, `form-summary-item` 1.0.0 | Forma's validation summary. No repeated binding was needed: each item is written for one field and mounted by that field's own refusal key, so its link is checked when the page is compiled and its words are the field's |

**Found by building it, and fixed in Forma:**

1. **A choice card's supporting text was part of the option's name**, the fault found earlier in the select, checkbox and switch. "Cloud" was announced as "Cloud Primarily hosted cloud infrastructure." The patterns and catalog now name each option by its label and describe it by its text.
2. **A group's message could never show.** The rule that reveals a message when the browser finds a field invalid did not look inside a choice group.
3. **A link to a field hid what names it.** The browser scrolls the control to the top edge, so the label above it, or a group's whole question, was out of view in all three browsers. Controls in a field and a choice group now keep a scroll margin.
4. **A group's question sat 2px to the right** of the text around it, from the browser's own legend padding.

**Behaviour to know.** Limen asks the browser's own check before it sends a submit, even on a form marked `novalidate`. A field that is `required` therefore never reaches the engine empty, and the summary names only what the engine refuses. A form that wants every problem in the summary leaves `required` off and lets the engine decide.

**Not offered, and what each would need:**

| Left out | Why |
|---|---|
| File upload | Limen 0.9.1 sends a control's `value`, which for a file is a made-up path. The engine never sees the file. It needs a file capability in Limen first |
| `min`, `max`, `step` | A limit in the wrong format is ignored by the browser with no sign. The compiler would have to judge the value, as it does for a written value (FORMA-P028) |
| `maxlength` | A browser cuts a long paste short without saying so. The engine should refuse it in words instead |
| One name for a radio group | A composition cannot hand its parameter to the ones inside it, so each `form-radio` repeats `name` and `event`. A mistyped event is refused (FORMA-P034). A mistyped name is not, and lets two answers be chosen. It needs either inherited parameters or a checker rule that the radios of one group share a name |
