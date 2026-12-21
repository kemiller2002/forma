# NOTES — Billing retirement conversation

`./forma-check` exits 0 with 0 errors, 0 warnings. Checked by eye at 320 px and 1100 px
using throw-away static renderings of the six state files (deleted; not delivered).
Not tested: 200% text size, a real keyboard pass, a screen reader, the real Limen engine.

## Forma components used

| Part | Component |
| --- | --- |
| Page frame, padding | `forma-app-shell` + `forma-app-shell__main`, `forma-skip-link`, `forma-container` (narrow), `forma-stack` |
| Empty conversation | `forma-empty-state`; suggestion buttons in a `forma-cluster` group |
| Conversation | `forma-conversation` / `forma-conversation__turns` / `forma-turn` (`__speaker`, `__content`) |
| Pending turn | `forma-spinner` (`role="status"`) showing `tProgress`; the body paragraph is `hidden` while `tPending` |
| Failed turn | `forma-fault forma-fault--inline` with `forma-recovery-actions` ("Try again") |
| Sources | `forma-section` with a native `ol`; `rfNumber` drives each `li`'s `value`, so the list number is the given number |
| Working | `forma-operation-status` (+ `__symbol`, `__actions`), native `ol` of steps, `forma-status-lozenge` for the state word |
| Review needed | `forma-verification-frame` (`__recognize`, `__verify`, `__facts`, `__act`) |
| Composer | `forma-composer` (`__field`, `__actions`, `__submit`, `__status`) |
| Live region | `forma-composer__status`, `role="status"` `aria-live="polite"`, bound to `announcement` (visible, small) |

## Text added only for assistive technology / decoration

- Skip links: "Skip to main content", "Skip to message".
- `aria-label`s: "Suggested questions", "Conversation", "Recovery actions" (from the fault pattern),
  "Proposed changes", "Message composer", "Send message" (the fieldset around Send).
- `<title>`: "Billing retirement".
- Decorative, `aria-hidden` glyphs required by the patterns' grids: "↻" (operation-status symbol),
  "!" (fault marker).

## Left out, and why

- **Composer pinned within reach (sticky/fixed).** Forma ships no sticky or docked composer. The
  composer is the last thing on the page, directly after the newest turn / the pending decision,
  and a second skip link jumps to it. It does scroll away on a long conversation.
- **`data-forma-speaker="user|assistant"` on turns.** The contract only gives the boolean
  `tFromUser`, and Limen cannot map a boolean to those two words, so the attribute (and the
  assistant turn's tinted background) is not set. Who spoke is carried by the visible `tAuthor`
  label on every turn, which is the non-colour, non-position cue the brief asks for.
  `tFromUser` is therefore unused.
- **Primary emphasis on "Approve".** `data-forma-variant="primary"` is refused by the checker on
  a native `<button>` (it accepts it only with `forma-button`, which is for `a`/`label`). Approve
  and Reject are plain buttons; the verification frame is what marks the block as a decision.
- **Per-state styling of step states.** The lozenge's `data-state` vocabulary
  (ok/attention/unknown/blocked) does not match done/running/waiting and cannot be mapped in
  markup, so each state is shown as its word in a neutral lozenge.
- **Extra emphasis on the newest turn.** Forma has no "latest turn" treatment; it is simply last.
- **Auto-linking the URL inside `tBody`.** Bodies are plain text; the long URL wraps
  (verified at 320 px) but is not a link.
- The fault pattern's "Error" severity line and reference line: no copy for them in the brief.

## Unsure about

- **Send unavailable while `sending` OR `working`.** Limen has no OR, so the button is bound to
  `sending` and sits in a `<fieldset>` bound to `working` (native disabling). Forma does not
  style a bare fieldset, so a thin native border shows around Send.
- A failed turn (`tBody` empty) still renders an empty body paragraph above the fault; only one
  key can drive `hidden`, and it is used for `tPending`.
- The fault group is named via `data-bind-id` / `data-bind-aria-labelledby` both set to `tId`
  (the id lands on the error text). Assumes turn ids are valid, unique HTML ids, as in the states.
- No event exists for draft changes; the textarea is only bound to `draft` and the form sends
  `chat:send`. The engine has to read the field's value on submit.
- "Ask a question to begin." is a paragraph (not a heading) to keep heading levels in order;
  `reviewTitle` is an `h3` under the "Review needed" `h2`.
- `tTime` is in a `<time>` without `datetime` (none in the contract).
- `rfHref` values in the states are fragments (`#source-1`) with no targets on this page.
