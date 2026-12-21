# Task: workflow editor

An editor for an approval workflow: the steps and how they connect, a toolbar of
editing commands, and an inspector for the selected step. The engine drives it (see
Behaviour).

## Design intent

The workflow reads as a connected flow, not a list of unrelated cards: the order,
the connections and the two branches are visible. Because a drawing alone excludes
some people, every connection is also stated in words on the step (`ndNext`). The
kind of each step (trigger, condition, action, end) is distinguishable without
colour. The selected step is obvious. Editing commands sit together as one toolbar
and say when they are unavailable. Wide screens show the flow and the inspector
together; on a phone the inspector follows the flow.

## What the screen has

- Page heading from `workflowName`, the sentence `saveState`, and the sentence
  `problemSummary` (it needs attention while `hasProblems` is true, in more than
  colour).
- "Publish" (`flow:publish`), unavailable while `cannotPublish`, with the reason
  from `publishReason`.
- A toolbar named "Edit workflow": "Add step" (`flow:add`), "Move up" (`flow:up`,
  unavailable while `cannotMoveUp`), "Move down" (`flow:down`, `cannotMoveDown`),
  "Delete step" (`flow:delete`, `cannotDelete`), "Undo" (`flow:undo`, `cannotUndo`),
  "Redo" (`flow:redo`, `cannotRedo`).
- While `hasNodes`: the flow, one step per item of `nodes`, in order: `ndNumber`,
  `ndKind`, `ndTitle`, `ndSummary`, `ndNext`. Choosing a step selects it
  (`flow:select`). The step with `ndSelected` true is exposed as the current one.
  While `ndInvalid` is true the step shows `ndProblem`.
- While `empty`: "This workflow has no steps." and "Add the first step"
  (`flow:add`).
- While `noSelection`: "Select a step to edit it."
- While `hasSelection`, the inspector, "Step settings": a form (`flow:save`) with
  "Step name (required)" (`sName`; while `sNameInvalid` it is exposed as invalid and
  shows `sNameError`); "Kind", a choice from the list `kinds` (`kdId`, `kdLabel`;
  current value `sKind`); "Assigned to" (`sAssignee`); "Wait at most" (`sWait`), a
  number with the unit "hours"; a switch or checkbox "Notify the requester"
  (`sNotify`); "Save step", and "Discard changes" (`flow:discard`). Both are
  unavailable while `clean`.
- A polite live region with `announcement`.
