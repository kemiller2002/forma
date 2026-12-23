# Task: apply for a market pitch

A trader applies for a Saturday market pitch in four steps. The engine drives it (see
Behaviour).

## Design intent

One step at a time, and the person always knows which step they are on, which are done and which
are still to do, in words as well as by look. Labels sit above their fields and say "(required)"
or "(optional)" in words. A question that depends on an earlier answer appears directly under
that answer. Wrong answers give a summary at the top of the step, each problem a link to its
field, and each field shows its own message. On the check step, questions and answers line up in
two columns on a wide screen and stack on a phone; a long answer wraps; the first look and the
fee stand apart, and the fee never breaks across lines.

## What the screen has

- Page heading "Apply for a market pitch"; the sentence `marketLine`.
- Progress, from the list `steps`: `sNumber`, `sLabel` and the state word `sStateWord` (tone
  `sTone`, one of ok, attention, blocked, unknown); exactly one of `sDone`, `sCurrent`, `sTodo`
  is true for each; the current one is exposed as current. The sentence `stepLabel`. Exactly one
  of `stepYou`, `stepGoods`, `stepPitch`, `stepCheck`, `sent` is true.
- While `hasErrors`: an error summary headed "There is a problem", the sentence
  `errorSummaryIntro`, and one link per item of `errors` (`erMessage`, to `erHref`). Each field
  or group with an `…Invalid` key is exposed as invalid while it is true and shows its `…Error`
  message. A field's id is its key name; the groups' ids are `goods`, `power` and `vehicle`.
- "About you" (form, `stall:you`): "Full name (required)" (`fullName`); "Email (required)"
  (`email`); "Phone (optional)" (`phone`). "Continue".
- "What you sell" (form, `stall:goods`): "What will you sell? (required)", one of the list
  `goods`, all visible at once (`gdLabel` with the hint `gdHint`; selected while `gdSelected`;
  `stall:kind`); only while `sellsFood`: "Food business registration number (required)"
  (`hygiene`). "Do you need electricity? (required)": "Yes" (selected while `power`) or "No"
  (selected while `noPower`), sending `stall:power`; only while `power`: "Total load (required)"
  (`load`), a number followed by "watts". "Back" (`stall:back`), "Continue".
- "Your pitch" (form, `stall:pitch`): "Pitch size (required)", a choice from the list `sizes`
  (`szLabel`; current one has `szSelected` true; invalid while `sizeInvalid`, message
  `sizeError`). "Will you bring a vehicle onto the square? (required)": "Yes" (selected while
  `vehicle`) or "No" (selected while `noVehicle`), sending `stall:vehicle`; only while
  `vehicle`: "Vehicle and registration (required)" (`vehicleDetail`), multi-line. "Back",
  "Continue".
- "Check and send" (form, `stall:send`): answers from `youAnswers` (`anLabel`, `anValue`) with
  "Change about you" (`stall:edit-you`); from `goodsAnswers` with "Change what you sell"
  (`stall:edit-goods`); from `pitchAnswers` with "Change your pitch" (`stall:edit-pitch`); "Our
  first look": `checkWord` (tone `checkTone`), `checkNote`; "Fee for the season" `fee`; a
  required checkbox "These answers are true, and I hold public liability insurance."
  (`declared`); while `sendFailed`, `sendFailedMessage` as an error; "Back" and a button
  labelled from `sendLabel`, unavailable while `sending`.
- While `sent`: heading "Application sent", "Reference" `reference`, the sentence `sentMessage`,
  and "Start another application" (`stall:restart`).
- A polite live region with `announcement`.
