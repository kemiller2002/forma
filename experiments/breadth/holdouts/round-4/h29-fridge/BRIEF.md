# Task: kitchen procedure editor

An editor for a café kitchen's food-safety procedure: the steps and how they connect,
editing commands, settings for the chosen step. The engine drives it (see Behaviour).

## Design intent

The procedure reads as one connected path that forks, not a pile of boxes: order is
visible, and at the decision the three ways forward are visible as three ways, each
carrying its answer. Steps on one of those ways look like they belong to it, and the
ways visibly rejoin. Every connection is also written on its step. The kind of each
step ("Start", "Action", "Check", "Decision", "Wait", "End") is told apart without
colour. The chosen step is obvious to the eye, and a step with a problem is plain in
more than colour. The editing commands are one toolbar. The saved state is always in
view. On a phone at 200% text size, step text still wraps as whole words.

## What the screen has

- Page heading from `procName`; the sentence `savedState` with tone `savedTone`; the
  sentence `issueSummary` with tone `issueTone`, which needs attention in more than
  colour while `hasIssues`. Tones are one of ok, attention, blocked, unknown.
- "Publish procedure" (`proc:publish`), unavailable while `publishBlocked`, with
  `publishReason`.
- A toolbar named "Edit steps": "Add step" (`proc:add`), "Move earlier"
  (`proc:earlier`; unavailable while `earlierBlocked`), "Move later" (`proc:later`,
  `laterBlocked`), "Duplicate step" (`proc:copy`, `copyBlocked`), "Delete step"
  (`proc:delete`, `deleteBlocked`), "Undo" (`proc:undo`, `undoBlocked`), "Redo"
  (`proc:redo`, `redoBlocked`).
- While `hasSteps`: one step per item of `steps`, in order: `stNumber`, `stKind`,
  `stTitle`, `stDetail`, `stWho`; while `stOnPath` it sits on a branch and shows
  `stPathLabel`; then `stThen`, or, while `stBranches`, the ways forward `stPathA`,
  `stPathB` and, while `stHasThird`, `stPathC`. Choosing a step sends `proc:choose`;
  the one with `stSelected` true is exposed as current and looks chosen. While
  `stBroken` it shows `stProblem`.
- While `noSteps`: "This procedure has no steps yet." and "Add the first step"
  (`proc:add`). While `nothingChosen`: "Choose a step to change it."
- While `stepChosen`: a form (`proc:save`) headed `eHeading`: "Title (required)"
  (`eTitle`; invalid while `eTitleInvalid`, message `eTitleError`); "Kind", a choice
  from the list `eKinds` (`ekLabel`, current one has `ekSelected` true);
  "Instructions" (`eInstructions`), multi-line; "Who does it", from the list `eRoles`
  (`erLabel`, `erSelected`); only while `eIsWait`: "Wait for" (`eWait`), a number
  followed by "minutes" (invalid while `eWaitInvalid`, message `eWaitError`); only
  while `eIsDecision`: "Answers", one line per item of `ePaths` (`epAnswer`, then
  `epTarget`) with "Remove answer" (`proc:remove-path`) named so each is
  distinguishable, and "Add answer" (`proc:add-path`), unavailable while `pathsFull`;
  a checkbox "A manager must sign this step off" (`eSignOff`); "Save step" and
  "Discard changes" (`proc:discard`), both unavailable while `unchanged`. While
  `saving`, "Save step" is unavailable and says "Saving". While `saveFailed`:
  `saveFailedMessage` as an error.
- A polite live region with `announcement`.
