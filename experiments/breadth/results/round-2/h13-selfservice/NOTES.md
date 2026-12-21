# Notes: Report a missed bin collection

## Forma components used

| Part | Forma |
| --- | --- |
| Page frame | `forma-site`, `forma-site__main`, `forma-container` (`data-forma-width="narrow"`) for the centred column, `forma-stack` for vertical rhythm |
| Skip link | `forma-skip-link` |
| Header, "Kessel Council" | `forma-site-header` (`__inner`, `__identity`, `__brand`, `__name`) |
| "Menu" button | native `button` in `forma-site-header__utility`; two engine-mounted copies (`menuClosed` / `menuOpen`) carrying `aria-expanded="false"` / `"true"` and `self:menu-open` / `self:menu-close` |
| "Services" navigation | `forma-site-nav`, `__list`, `__link`; mounted only while `menuOpen`; `aria-current` bound to `mlCurrent` |
| Offline message | `forma-inline-message` (`data-forma-status="warning"`, `role="status"`) |
| Step label, found summary, confirmation sentences | plain `p` |
| Postcode | `forma-form`, `forma-field` (`__label`, `__description`), `forma-validation-message` (+ `__mark`); `aria-invalid` bound to `postcodeInvalid` |
| Address and bin choices | `forma-choice-group` (+ `__legend`), `forma-choice` (+ `__content`) with native radios |
| Choose error | `forma-validation-message`, `role="alert"` |
| Step actions | native `button`s in a `forma-stack`, which stretches them to the full column width; main action last |
| Working state | `aria-busy` bound to `finding` / `sending` (Forma's pending ring on a button), `disabled` bound to `finding` / `cannotReport` |
| Failure | `forma-alert` (`role="alert"`, `data-forma-severity="critical"`, `__icon`), "Try again" button, `a.forma-button` phone link |
| Done | `h2`, `forma-key-value-list` with `forma-identifier` for the reference, restart button |
| Live region | `p role="status" aria-live="polite"` with `forma-visually-hidden` |

## Text added only for assistive technology

- "Skip to main content" (skip link).
- "Find your address" (accessible name of the step 1 form).
- "Choose address and bin" (accessible name of the step 2 form).
- Document `<title>`: "Report a missed bin collection - Kessel Council" (built from the given copy).
- "!" marks in the validation messages and the alert are the components' decorative marks, `aria-hidden`.

## Left out, and why

- **Primary emphasis on the main action.** `data-forma-variant="primary"` is registered only for `forma-button`, which is allowed on `a` and `label`, not on a native `button`; the checker refuses it. The main actions are therefore full width and last, but look like the other buttons. Missing capability: a primary variant for native (submit) buttons.
- **A visible "working" label.** The brief gives no copy for it, so "says it is working" is expressed with `aria-busy` (announced as busy, shown as Forma's pending ring). No text was invented.
- **One-link-per-row menu panel.** Forma's collapsible site navigation (`data-forma-nav="disclosure"`) is a native `details` that owns its own open state, always shows the list from 48rem and cannot send two different engine events, so it does not fit an engine-driven Menu button that must hide the navigation at every width. I used the plain site navigation mounted by the engine instead: its links wrap as a row of 44px-tall targets rather than a stacked panel.
- **Brand mark.** The header pattern's monogram would be extra content; omitted.
- **Selection events for the radios.** The contract has no event for picking an address or bin, so the radios carry `name`/`value` (`address` = `adId`, `bin` = `bnId`) and are read at form submission. No `required` attributes: validation is the engine's (`postcodeInvalid`, `chooseInvalid`, `cannotReport`), and native validation bubbles would compete with it.

## Unsure

- The Menu button is two elements swapped by `data-if`, because one element cannot carry two events. If the engine does not restore focus after the swap, keyboard focus is lost when the menu toggles. No `aria-controls`, since the navigation does not exist while closed.
- `aria-current`, `aria-invalid` and `aria-busy` are bound to booleans; I assume Limen writes "true" and removes or writes "false" otherwise.
- `postcode-error` is referenced by `aria-describedby` but exists only while `postcodeInvalid`.
- The live region is visually hidden; I read `announcement` as for screen readers only. Remove the class if it should be seen.
- The failure block sits above the step, under the page heading, not beside the button that was pressed.
- "Find address" uses `disabled` while `finding` (the brief says unavailable); Forma's own pending guidance prefers `aria-disabled`, which keeps focus but relies on the application to ignore repeat activation.
- Not rendered in a browser here: 320px, 200% text and keyboard behaviour rest on Forma's documented component behaviour, not on a visual check.
