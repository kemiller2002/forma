# Task: returned parcel procedure

A team leader in a mail-order returns room follows one parcel through the returns procedure and
changes steps still to come. The engine drives it (see Behaviour).

## Design intent

The procedure reads as one connected path that forks and comes back together: order is visible,
and at the decision the ways forward are visibly separate, each carrying its answer and its own
steps, and they visibly rejoin at the step after. The path taken is plain and the others read as
set aside, in more than colour. Every connection is also written on its step. The seven kinds of
step are told apart without colour. Finished steps, the current step and steps to come are told
apart in words and by look; the step chosen for editing is obvious and not confused with the
current one. The saved state is always in view. On a phone the paths stack, step text wraps as
whole words, and nothing scrolls sideways.

## What the screen has

- Page heading from `caseTitle`; the sentence `caseSummary`; the sentence `progressLabel` with a
  bar filled to `progressShare` (a number from 0 to 100); the sentence `savedState` with tone
  `savedTone`. Every tone key on this screen is one of ok, attention, blocked, unknown.
- The procedure, in this order: the steps of the list `lead`, whose last step is the decision
  (`stBranches` true); then the ways forward, one per item of the list `paths`: the answer
  `paLabel`, the word `paStateWord` with tone `paTone` (`paTaken`, `paNotTaken`), and, only
  while `deciding`, a button "Take this path" (`ret:path`; named by `paChooseLabel`); then three
  branches, each with its own steps inside it: the first headed `pathALabel` with
  `pathAStateWord` (tone `pathATone`; `pathATaken` or `pathANotTaken` says which, neither while
  undecided) and the steps of the list `pathASteps`; the second and third the same
  (`pathBLabel`, `pathBStateWord`, `pathBTone`, `pathBTaken`, `pathBNotTaken`, `pathBSteps`;
  `pathCLabel`, `pathCStateWord`, `pathCTone`, `pathCTaken`, `pathCNotTaken`, `pathCSteps`);
  then the sentence `joinLabel` where the branches rejoin; then the steps of `tail`.
- Every step, in `lead`, the three branch lists and `tail` alike: `stNumber`; the kind `stKind`
  (`stKindKey` is the same kind in lower case: start, check, decision, action, message, wait,
  end); `stTitle`, `stDetail`, `stWho`, the connection `stThen`; the state word `stStateWord`
  with tone `stTone`; exactly one of `stDone`, `stCurrent`, `stTodo`, `stSkipped` is true, and
  the current one is exposed as the current step. Choosing a step (`ret:choose`; named by
  `stChooseLabel`) sets its `stSelected`; that step looks chosen and is exposed as pressed.
- "Mark step as done" (`ret:done`), unavailable while `doneBlocked`, with `doneReason`.
- While `nothingChosen`: "Choose a step to see or change it."
- While `stepChosen`: a form (`ret:save`) headed `eHeading`. While `eLocked`: the sentence
  `eLockedReason`, and no field can be changed. "Title (required)" (`eTitle`; invalid while
  `eTitleInvalid`, message `eTitleError`); "Kind", a choice from the list `eKinds` (`ekLabel`,
  current one has `ekSelected` true); "Instructions" (`eInstructions`), multi-line; "Who does
  it", from the list `eRoles` (`erLabel`, `erSelected`); only while `eIsWait`: "Wait for"
  (`eWait`), a number followed by "hours" (invalid while `eWaitInvalid`, message `eWaitError`);
  a checkbox "A photograph must be attached" (`ePhoto`); a button labelled from `saveLabel`,
  unavailable while `saveBlocked`, and "Discard changes" (`ret:discard`), unavailable while
  `unchanged`. While `saveFailed`: `saveFailedMessage` as an error.
- A polite live region with `announcement`.
