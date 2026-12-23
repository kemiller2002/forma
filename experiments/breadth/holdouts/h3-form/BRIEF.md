# Task: equipment loan request

A three-step request form: "Your details", "Equipment", "Review". The engine drives
it (see Behaviour).

## Design intent

One clear task per step. The person always knows which step they are on and how
many remain. Labels sit with their fields; related fields are grouped and aligned.
Errors are impossible to miss: a summary at the top of the step that links to each
field in error, and a message beside each field. Required and optional are stated in
words. The form is comfortable on a phone.

## What the screen has

- Page heading "Equipment loan request".
- Progress through the three steps, from the list `steps` (each has `label` and
  `current`, plus `done`). The current step is exposed to assistive technology.
- Exactly one of `stepDetails`, `stepEquipment`, `stepReview`, `submitted` is true.

Step "Your details" (`stepDetails`), submitted with `loan:details`:
- Full name (required), `name`.
- Work email (required), `email`; help text "We send the collection time here."
- Department (required), a choice from the list `departments` (`id`, `label`),
  current value `department`.
- Phone (optional), `phone`.
- "Continue".

Step "Equipment" (`stepEquipment`), submitted with `loan:equipment`:
- "What do you need?" (required): one of Laptop, Monitor, Camera kit. Current
  value `item`.
- Loan dates, grouped: "From" and "Until" (both required), `from`, `until`.
- "How will you get it?" (required): "Collect in person" or "Deliver to me".
  Changing it sends `loan:method`.
- Only while `delivery` is true: a delivery address group with Building (required),
  `building`, and Room (optional), `room`.
- "Back" (`loan:back`) and "Continue".

Step "Review" (`stepReview`):
- Every answer as label and value, from the list `review` (`label`, `value`),
  with a "Change" link per section (`loan:edit-details`, `loan:edit-equipment`).
- A required confirmation: "I will return the equipment by the end date."
- "Back" (`loan:back`) and "Submit request" (`loan:submit`). While `submitting` is
  true the submit action is unavailable and shows that it is working.

Errors: while `hasErrors` is true, a summary headed "There is a problem" listing
`errors` (`message`, `href`), each linking to its field. Each field's own message
comes from `nameError`, `emailError`, `departmentError`, `itemError`, `fromError`,
`untilError`, `buildingError`, `confirmError` and shows only while the matching
`…Invalid` key is true; an invalid field is exposed as invalid to assistive
technology.

Submitted (`submitted`): a confirmation with the heading "Request sent", the
reference from `reference`, the sentence from `confirmation`, and a link "Make
another request" (`loan:restart`).

A polite live region with `announcement`.
