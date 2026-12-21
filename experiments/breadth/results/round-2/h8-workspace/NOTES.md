# NOTES: incident queue

`./forma-check` exits 0 with 0 errors and 0 warnings.

## Forma components used

| Part | Forma |
| --- | --- |
| Page frame, skip link | `forma-app-shell` (`__alerts`, `__main`), `forma-skip-link`; `data-forma-type="dense"` on the root |
| Service-wide alert | `forma-alert` (`role="alert"`) inside `forma-app-shell__alerts`, so it sits above the work and takes no space when absent |
| Queue beside inspector | `forma-split-pane` (`__primary` = queue, `__secondary` = inspector `aside`); stacks below 48rem |
| Open / Mine / Resolved | `forma-tabs` (`__list`, one `__panel` holding the queue). The current view is bound to both `aria-selected` (what the tab styling reads) and `aria-current` (what the brief asks for) |
| Queue | `forma-table-region` + `forma-table`, `data-forma-density="compact"`; one row per incident, `aria-current` on the row (Forma gives the current row a start edge and a tint); `forma-identifier` for the reference; `forma-badge` for "New" |
| Selecting an entry | a link in the row header (`href="#inspector"`, `ops:select`), so activation also moves to the inspector |
| Inspector | `forma-stack`, `forma-record-header` (reference as `__type`, title as `h2`), `forma-key-value-list`, `forma-status-lozenge` for severity, `forma-timeline`, `forma-actions` |
| Back to queue | `a.forma-button` (`href="#queue"`, `ops:back`) |
| Resolve confirmation | in place, directly under the actions: `forma-surface` (sunken) holding a `forma-form` with `forma-field`, native `textarea`, `forma-validation-message`, `forma-actions` |
| Live region | `p role="status"` with `forma-visually-hidden` |

## Left out, and why

- **One pane at a time on a phone.** Forma 1.6.0 has no way to show or hide a region by viewport, and the contract's `hasSelection` / `noSelection` keys are not viewport-aware, so hiding the queue with them would also hide it on wide screens. Below 48rem the queue and the inspector are stacked instead, queue first. Choosing an entry jumps to the inspector and "Back to queue" jumps back, through ordinary fragment links. For the same reason "Select an incident to see its details." and "Back to queue" appear at every width.
- **Severity-specific treatment.** Severity is shown as its word (bold in the queue, a neutral lozenge in the inspector). The lozenge's tones and symbols need a `data-state` value from Forma's own vocabulary, and the view only supplies the word, so no per-level colour or symbol is used.
- **Primary emphasis on "Resolve incident".** The checker refuses `data-forma-variant` on a plain `button` and warns about `forma-button` on a `button`, so the confirm button has the default button look.
- **Column headers in the queue.** The brief gives no column labels, and a header row holding only hidden text left an empty band, so the table has no header row. Each row has a row header (reference and title).
- **A modal dialog for the confirmation.** Not used: the brief asks for confirmation in place, and opening `forma-dialog` as a modal needs script.

## Text added for assistive technology only

- "Skip to main content" (skip link)
- "Service alerts" (alerts region)
- "Incident workspace" (split-pane group)
- "Incident queue" (tabs section, and the table's visually hidden caption)
- "Queue views" (tab list)
- "Incidents in this view" (tab panel)
- "Incident details" (inspector `aside`)
- "Incident actions" (action group)
- Page `<title>` "Incidents"

Decorative, not content: the "!" marks in the alert and the validation message (both `aria-hidden`, from the Forma patterns) and the "·" between service and owner in a queue row.

## Unsure about

- **Boolean bindings to ARIA attributes.** I assumed `data-bind-aria-current`, `data-bind-aria-selected` and `data-bind-aria-invalid` write "true" / "false". If the engine writes something else for false, the styling still keys on "true" only.
- **Tabs with one panel.** The three tabs all control the same panel, and there is no arrow-key roving (no script); each tab is reachable with Tab.
- **Links as the select and back controls.** They rely on the engine not cancelling the fragment navigation; if it does, the events still fire and only the jump is lost.
- **`required` with `novalidate`** on the note field, so the engine's `resolveNoteInvalid` / `resolveNoteError` drive the error rather than the browser's own message. No event is sent as the note changes (the contract has none); I assumed the engine reads the field on submit.
- **Service and owner** sit on a second line inside the row header cell to keep the queue to three columns (severity, incident, age) at 320px; this makes the row header's accessible text longer.
- I checked rendering by expanding the five state files into static copies and taking screenshots at 1280 and 320px wide. Not tested: 200% text, a real keyboard pass, a screen reader, or the page under the real engine.
