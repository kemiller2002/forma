# Notes

`./forma-check` passes: 0 errors, 0 warnings.

## Components used
- Page: skip link, container (wide), stack.
- Progress: forma-progress. Saved state: forma-landmark-region with a status lozenge (sentence variant).
- Lead, branch and tail steps: forma-timeline (kind, done and current markers), status lozenge for the state word.
- Choosing a step: forma-tile showing the step number (pressed state is the chosen look).
- Answers and "Take this path": forma-grid of forma-surface items, buttons.
- Branches and rejoin: forma-fork (branches and join).
- Done: forma-actions, primary button.
- Form: forma-form, forma-field (with affix for "hours"), forma-select, textarea, forma-checkbox, forma-validation-message (also used for the save failure).

## Text added for assistive technology or navigation
"Skip to main content", "Saved state", "Procedure" (hidden heading), "Steps up to the decision",
"Ways forward", "Answers", "Steps after the paths rejoin". Document title: "Returned parcel procedure".

## Left out (missing Forma capability)
- No set-aside look for a fork branch or a skipped timeline step. A path not taken and its steps are
  told apart only by the words "Not taken" / "Not needed" and the lozenge glyph. A skipped step's marker
  looks the same as a to-do step. `paTaken`, `paNotTaken`, `path*Taken`, `path*NotTaken` and `stSkipped`
  are therefore not bound.
- Saved state is not always in view below 48rem: the landmark region stops being sticky there, and no
  component keeps a top-of-page status in view at every width.
- Kinds Action and Message have no marker shape of their own (both are circles); the kind word tells them apart.

## Unsure about
- The answers list sits above the fork, so each answer appears twice (card and branch heading), as the
  brief lists both. The buttons are therefore not inside the branch they choose.
- The tile is used outside a tile row, to get a pressed look for the chosen step.
- `aria-current` is bound to a boolean, so it reads "true", not "step".
- The connection from the decision step to the fork is a gap, not a drawn line.
- `stBranches` and `stKindKey`: only `stKindKey` is used (marker shape).
- Layout was looked at with a throwaway static projection of two states in headless Chrome (at 320px
  only the upper part), then deleted. 200% text, keyboard use and a real Limen run were not tested.
