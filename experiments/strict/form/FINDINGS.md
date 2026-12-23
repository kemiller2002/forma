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
- `min`, `max`, `step`, `pattern`, `maxlength` and `placeholder` are not offered by `form-field`.

- Validation messages and the outcome of a submission. Forma has both (`forma-validation-message`, `forma-form__outcome`); the library has no composition for them and the contract no region.
- Radio groups, text areas, switches, sliders, dates, file upload.
- The primary action's distinction without colour (FS-R4) is not measured.
- No adversarial trial has been run against the form library or the new parameter kinds.
