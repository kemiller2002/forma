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
| **Forma's select pattern names the control with its description and value** | `patterns/select.html` wraps label, select and description in one `<label>`; the accessible name of "Region" was the label, the chosen option and the description together | **Not fixed in the pattern.** The library uses the field shape (`<label for>`, description, `forma-select`) instead. The pattern is used in 20 or more files; changing it is an owner decision |
| **Forma's checkbox pattern does the same** | The description is inside the `<label>` and is also the `aria-describedby` target, so it is read twice | **Not fixed in the pattern.** The library names the checkbox by its label text with `aria-labelledby` |
| A select's description sits below it and a field's above | Seen in the first render | Gone with the field shape above |
| `forma-measure` on `<div>` and `forma-stack` on `<form>` warn (FORMA-P012) | Canonical patterns show them on other elements only | Warnings left; the catalog specimen itself puts `forma-stack` on a form |

## Not covered

- Validation messages and the outcome of a submission. Forma has both (`forma-validation-message`, `forma-form__outcome`); the library has no composition for them and the contract no region.
- Radio groups, text areas, switches, sliders, dates, file upload.
- Binding the form to an application through Limen. The form is sent by the browser.
- The primary action's distinction without colour (FS-R4) is not measured.
- No adversarial trial has been run against the form library or the new parameter kinds.
