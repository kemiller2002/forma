# Task: small grant application

A volunteer applies for a community grant in three steps. The engine drives it (see
Behaviour).

## Design intent

One step at a time, and the person always knows which step they are on, which are
done and which are left; each step's state is given in words (`sStateWord`). Labels
sit above their fields and say "(required)" or "(optional)" in words. Related
answers are grouped. A question that depends on an earlier answer appears directly
under it. When answers are wrong, a summary at the top of the step lists each
problem as a link to its field, and each field shows its own message. The main
action of each step is visibly the main action. Comfortable on a phone.

## What the screen has

- Page heading "Apply for a community grant".
- Progress, from the list `steps`: `sNumber`, `sLabel`, `sStateWord`; the step with
  `sCurrent` true is exposed as the current step. The sentence `stepLabel`.
- Exactly one of `stepAbout`, `stepProject`, `stepCheck`, `sent` is true.
- While `hasErrors`: an error summary headed "There is a problem", the sentence
  `errorSummaryIntro`, and one link per item of `errors` (`erMessage`, to `erHref`).
  It appears at the top of whichever step is showing.
- "About you" (form, `grant:about`): "Organisation name (required)" (`orgName`,
  field id `org-name`); "Type of organisation (required)", a choice from the list
  `orgTypes` (`otId`, `otLabel`, current one has `otSelected` true; changing it sends
  `grant:type`; field id `org-type`); only while `isCharity`: "Charity number
  (required)" (`charityNumber`, id `charity-number`) with the help text "7 digits,
  as shown on the charity register."; "Contact email (required)" (`email`, id
  `email`). "Continue".
- "Your project" (form, `grant:project`): "Project title (required)" (`title`, id
  `title`); "Amount requested (required)" (`amount`, id `amount`), in pounds, with
  the help text "Between £500 and £10,000."; "Start date (optional)" (`startDate`);
  "Do you have match funding? (required)": "Yes" (selected while `hasMatch`) or "No"
  (selected while `noMatch`), changing it sends `grant:match`; only while
  `hasMatch`: "Tell us about the match funding (required)" (`matchDetail`);
  "Project summary (required)" (`summaryText`), multi-line, with the count sentence
  `summaryCount`. "Back" (`grant:back`) and "Continue".
- Each field with an `…Invalid` key is exposed as invalid while that key is true and
  shows its `…Error` message.
- "Check and send" (form, `grant:send`): "About you", the answers from
  `aboutAnswers` (`anLabel`, `anValue`), with "Change about you" (`grant:edit-about`);
  "Your project", the answers from `projectAnswers`, with "Change your project"
  (`grant:edit-project`); a required checkbox "I confirm these details are correct."
  (`declared`, id `declared`; invalid while `declaredInvalid`, message
  `declaredError`); "Back" (`grant:back`) and "Send application", unavailable while
  `sending`, which also says "Sending" in words while `sending`.
- While `sent`: heading "Application sent", "Reference" `reference`, the sentence
  `sentMessage`, and "Start another application" (`grant:restart`).
- A polite live region with `announcement`.
