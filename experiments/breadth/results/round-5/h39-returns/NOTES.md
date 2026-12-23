# NOTES: returned parcel procedure

`./forma-check` exits 0 with no errors and no warnings (run twice; the first run passed with one
warning, `forma-visually-hidden` on an `<h2>`, fixed by moving the class to a `<span>` inside it).

## Forma components used

| Part | Component |
| --- | --- |
| Page frame | `forma-skip-link`, `forma-workspace-shell` (`__landmark` header, `__primary` procedure, `__inspector` step settings), `forma-stack` |
| Saved state, always in view | `forma-landmark-region` (sticky band) with `__status` (`role="status"`) holding a `forma-status-lozenge` (`sentence` variant, `data-state` bound to `savedTone`) |
| Heading, summary | native `h1`, `p` in the shell header |
| Progress | `forma-progress` (native `progress`, value bound to `progressShare`, max 100, labelled by `progressLabel`) |
| Mark step as done | native button in `forma-actions`, `disabled` bound to `doneBlocked`, described by the `doneReason` paragraph |
| Steps (`lead`, three branch lists, `tail`) | `forma-timeline`; per item `data-forma-kind` bound to `stKindKey` (marker shape), `data-forma-done` bound to `stDone` (tick), `aria-current` bound to `stCurrent`; `__meta` carries number, kind word and a `forma-status-lozenge` (state word, tone); title `h3`; detail, who and connection as paragraphs; a native button named by `stChooseLabel` with `aria-pressed` bound to `stSelected` |
| Ways forward (`paths`) | plain list, each item a `forma-cluster` of answer, `forma-status-lozenge` and, while `deciding`, the "Take this path" button (accessible name from `paChooseLabel`) |
| Branches and rejoin | `forma-fork`: `__branches`, three `__branch` items each with `__condition` (label plus state lozenge) and its own `forma-timeline`; `__join` carries `joinLabel` |
| Step form | `forma-form`, `forma-field` (title, instructions, wait with `__affix` "hours"), `forma-select` (kind, who), `forma-checkbox`, `forma-validation-message`, `forma-inline-message` (locked reason), `forma-alert` `data-state="blocked"` `role="alert"` (save failed), `forma-actions` |
| Live region | `forma-visually-hidden` paragraph, `role="status"`, `aria-live="polite"`, text from `announcement` |

## Text added only for assistive technology or the document

- Skip link: "Skip to main content"
- Landmark labels: "Saved state", "Step settings"
- Visually hidden section heading: "Procedure"
- List and group labels: "Steps up to the decision", "Ways forward", "Branches",
  "Steps after the branches rejoin" (each branch's step list is labelled from `pathXLabel`)
- Document `<title>`: "Returned parcel procedure"
- Decorative, hidden from assistive technology: "!" validation marks and "×" in the save-failed alert
  (both taken from the Forma patterns)

## Left out, because Forma 1.6.0 has no way to do it

1. **A chosen step that looks chosen.** `forma-timeline__item` has done and current states but no
   selected one, and a plain Forma button draws nothing for `aria-pressed` (only `forma-icon-button`
   and `forma-tile` do; the icon registry has only search and close, neither fits). The chosen step
   is exposed as pressed (`aria-pressed`) and its settings heading names it, but it has no distinct
   look. Missing: a selected state on a timeline item (distinct from the current-step look) or a
   pressed look on a text button.
2. **Paths not taken read as set aside in more than colour; the taken path made plain.**
   `forma-fork__branch` has no taken / not-taken state (no heavier or dashed rail, no dimmed box), so
   `pathXTaken` / `pathXNotTaken` and `paTaken` / `paNotTaken` are not bound to anything. The
   difference is carried only by the state words ("Path taken", "Not taken") in the lozenges and by
   each step's "Not needed". Missing: a branch state on `forma-fork`.
3. **A look for skipped steps.** `forma-timeline__item` has no skipped state; `stSkipped` is not
   bound. Skipped steps look like steps to come, and differ only by state word and lozenge tone.
   `stTodo` is likewise unbound (to do is the timeline's default look).
4. **Marker shapes for Action and Message.** `data-forma-kind` draws start, check, decision, wait and
   end (and milestone). Action and message both fall back to the plain circle, so those two kinds
   are told apart only by the kind word on the step, not by shape.
5. **The fork's "from" box.** The decision is the last step of `lead`, which is rendered by one
   `data-each`, so it cannot be lifted into `forma-fork__from` without repeating its text. I left
   `__from` out rather than duplicate content: the fork's stem starts directly under the
   ways-forward list. A fork whose origin can be a timeline item would close this.
6. **Saved state in view on a phone.** `forma-landmark-region` is documented as sticky above 48rem
   only; below that the saved state is at the top of the page and scrolls away. Not approximated.

## Unsure about

- `<template data-if="deciding">` sits inside the `paths` `data-each`; `deciding` is a top-level
  key, not an item field. The checker accepts it, but I could not confirm the engine resolves outer
  keys inside an item.
- `aria-current` is bound to the boolean `stCurrent`, so the current step is exposed as
  `aria-current="true"` rather than the more exact `"step"`.
- "No field can be changed" while `eLocked` is done by binding `disabled` on every control;
  `saveBlocked` and `unchanged` keep the two buttons unavailable in the locked example states.
- "Wait for" follows the affix pattern (the "hours" text is `aria-hidden`), with `aria-describedby`
  pointing at it so the unit is still announced; the Forma pattern instead puts the unit in the label.
- The step number is shown bare ("1"), as given, with no added word "Step".
- The announcement live region is visually hidden; `savedState` is visible and also `role="status"`.
- Three branches side by side depend on the fork's own width (30rem and up); in a narrow main column
  they stack as a nested list, which is the fork's documented behaviour.
- I did not render the page in a browser; layout at 320px and 200% text is taken from the component
  documentation, not observed.
