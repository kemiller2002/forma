# Task: workplace incident report

A member of staff reports an accident or near miss in three steps. The engine drives
it (see Behaviour).

## Design intent

One step at a time, and the person always knows which step they are on, which are done
and which are left; each step's state is given in words. Labels sit above their fields
and say "(required)" or "(optional)" in words. A question that depends on an earlier
answer appears directly under it. When answers are wrong, a summary at the top of the
step lists each problem as a link to its field, and each field shows its own message.
On the check step, questions and answers line up in two columns on a wide screen and
stack on a phone; the assessment stands apart.

## What the screen has

- Page heading "Report an incident".
- Progress, from the list `steps`: `sNumber`, `sLabel`, `sStateWord` (tone `sTone`,
  one of ok, attention, blocked, unknown; `sDone` marks finished steps); the one with
  `sCurrent` true is exposed as current. The sentence `stepLabel`. Exactly one of
  `stepWhat`, `stepWho`, `stepCheck`, `sent` is true.
- While `hasErrors`: an error summary headed "There is a problem", the sentence
  `errorSummaryIntro`, and one link per item of `errors` (`erMessage`, to `erHref`),
  at the top of the step. Each field or group with an `…Invalid` key is exposed as
  invalid while it is true and shows its `…Error` message. A field's id is its key
  name; the groups' ids are `place`, `kind` and `hurt`.
- "What happened" (form, `report:what`): "Date of the incident (required)" (`when`);
  "Where it happened (required)", a choice from the list `places` (`plLabel`, current
  one has `plSelected` true; changing it sends `report:place`); only while
  `placeOther`: "Describe the place (required)" (`placeDetail`); "Type of incident
  (required)", one of the list `kinds`, all visible at once (`kdLabel` with the hint
  `kdHint`; selected while `kdSelected`; `report:kind`); "What happened (required)"
  (`account`), multi-line, with the count sentence `accountCount`. "Continue".
- "Who was involved" (form, `report:who`): "Was anyone hurt? (required)": "Yes"
  (selected while `hurt`) or "No" (selected while `notHurt`), sending `report:hurt`;
  only while `hurt`, a group "The injured person": "Full name (required)"
  (`injuredName`), "The injury (required)" (`injury`). "Your name (required)"
  (`reporter`); "Work email (required)" (`email`). "Back" (`report:back`), "Continue".
- "Check and send" (form, `report:send`): "What happened", the answers from
  `whatAnswers` (`anLabel`, `anValue`), with "Change what happened"
  (`report:edit-what`); "Who was involved", from `whoAnswers`, with "Change who was
  involved" (`report:edit-who`); "Assessment": `ratingWord` (tone `ratingTone`) and
  `ratingNote`; a required checkbox "I confirm this report is accurate." (`declared`;
  invalid while `declaredInvalid`, message `declaredError`); while `sendFailed`,
  `sendFailedMessage` as an error; "Back" (`report:back`) and "Send report",
  unavailable while `sending`, when it also says "Sending".
- While `sent`: heading "Report sent", "Reference" `reference`, the sentence
  `sentMessage`, and "Report another incident" (`report:restart`).
- A polite live region with `announcement`.
