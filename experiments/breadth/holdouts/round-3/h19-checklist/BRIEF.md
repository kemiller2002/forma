# Task: checklist builder

An editor for an onboarding checklist: the steps and how they connect, editing
commands, and settings for the chosen step. The engine drives it (see Behaviour).

## Design intent

The checklist reads as one connected path with a fork, not a pile of boxes: order
is visible, and at the decision the two ways forward are visible as two ways. Every
connection is also written on the step in words. The kind of each step is told
apart without colour. The chosen step is obvious to the eye, not only to assistive
technology. The editing commands are one toolbar. It must stay readable at 200%
text size on a phone: step text wraps as words, never one letter per line.

## What the screen has

- Page heading from `flowName`; the sentence `savedState`; the sentence
  `issueSummary`, which needs attention in more than colour while `hasIssues`.
- "Publish checklist" (`list:publish`), unavailable while `publishBlocked`, with
  `publishReason`.
- A toolbar named "Edit steps": "Add step" (`list:add`), "Move up" (`list:up`,
  unavailable while `upBlocked`), "Move down" (`list:down`, `downBlocked`), "Remove
  step" (`list:remove`, `removeBlocked`), "Undo" (`list:undo`, `undoBlocked`), "Redo"
  (`list:redo`, `redoBlocked`).
- While `hasSteps`: one step per item of `tasks`, in order: `tNumber`, `tKind`,
  `tTitle`, `tDetail`; then `tThen`, or, while `tBranches`, both `tYes` and `tNo`.
  Choosing a step sends `list:choose`; the one with `tSelected` true is exposed as
  current and looks chosen. While `tBroken` it shows `tProblem`.
- While `noSteps`: "This checklist has no steps yet." and "Add the first step"
  (`list:add`).
- While `nothingChosen`: "Choose a step to change it."
- While `stepChosen`: "Step settings", a form (`list:save`): "Title (required)"
  (`eTitle`; invalid while `eTitleInvalid`, message `eTitleError`); "Kind", a choice
  from the list `eKinds` (`ekLabel`, current one has `ekSelected` true); "Owner", a
  choice from the list `eOwners` (`eoLabel`, `eoSelected`); "Due" (`eDue`), a number
  followed by the words "days before the start date"; a checkbox "Send a reminder
  the day before" (`eRemind`); "Save step" and "Discard changes" (`list:discard`),
  both unavailable while `unchanged`.
- A polite live region with `announcement`.
