# Brief 5: Application to rent a home

**Sector:** residential lettings (a private letting agent, "Harbour & Lane Lettings", England).
**Language:** British English.

## Purpose

After a viewing, a prospective tenant applies for one specific property. The agent needs enough to decide whether to go to the landlord and start referencing. Today this is a PDF sent by email, often returned half complete. The page collects everything once, and asks each person only what applies to them.

## Audience

Adults aged 18 and over who have viewed the property: employees, self-employed people, students, retired people and people out of work. They reach the page from a link in an email, commonly on a phone in the evening, and may need to stop to find a payslip or a landlord's details. Some are applying in competition with others and are anxious about getting it wrong.

## Structure

Five sections, then a check page. One section per screen, with a **Back** link and a **Save and continue** button. A progress line at the top reads "Step 2 of 6: Where you live now". Step names: Your details; Where you live now; Your income; Who will live there; Your move; Check and send.

The property is known from the email link and shown at the top of every step:
> **You are applying for:** Flat 3, 28 Mariner Street, Portsea, PO1 3XX. £1,150 a month. Available from 1 February 2027.

## Start screen

**Title:** Apply to rent this home

**Intro:**
> This takes about 15 minutes. You can save your application and come back to it within 14 days.
>
> You will need:
> - your addresses for the last 3 years
> - your income, and your employer's details if you have one
> - contact details for your current landlord or agent, if you rent
>
> Applying is free and does not commit you to renting the home. Every adult who will live there must fill in their own application.

**Button:** Start application

## Step 1: Your details

| Label | Kind | Hint | Required |
|---|---|---|---|
| Full name | Text | As it appears on your passport or driving licence | Yes |
| Date of birth | Date (day, month, year) | For example, 27 3 1991 | Yes |
| Email address | Email | none | Yes |
| Mobile number | Phone | We may text you to arrange a call | Yes |
| How should we contact you? | Choose any: Email / Phone call / Text message | Select all that suit you | Yes, at least one |

## Step 2: Where you live now

| Label | Kind | Hint | Required |
|---|---|---|---|
| Current address | Address: Address line 1; Address line 2 (optional); Town or city; Postcode | none | Yes, except line 2 |
| When did you move in? | Month and year | For example, 6 2022 | Yes |
| What is your living situation? | Choose one: I rent from a private landlord or agent / I rent from a council or housing association / I own my home / I live with family or friends / Something else | none | Yes |

**If renting (either of the first two):**

| Label | Kind | Hint | Required |
|---|---|---|---|
| Landlord or agent's name | Text | none | Yes |
| Landlord or agent's email address | Email | We will not contact them until we have told you | Yes |
| Your current rent each month | Money, £ | none | Yes |

**If "Something else":** "Tell us about your living situation", multi-line text, 300 characters maximum, required.

**If the move-in date is less than 3 years ago:** show the heading **Previous addresses** and the text "Add your earlier addresses until they cover the last 3 years." Each entry has Address line 1, Town or city, Postcode, Moved in (month and year), Moved out (month and year), all required. Button **Add another address**, and **Remove this address** on each entry. Up to 6 entries. A running line reads "Your addresses cover 1 year 8 months of the last 3 years."

## Step 3: Your income

**What is your work situation?** Choose one, required:
Employed / Self-employed / Student / Retired / Not working at the moment

| Shown if | Label | Kind | Hint | Required |
|---|---|---|---|---|
| Employed | Employer's name | Text | none | Yes |
| Employed | Job title | Text | none | Yes |
| Employed | Type of contract | Choose one: Permanent / Fixed term / Zero hours or casual | none | Yes |
| Employed, Fixed term | When does your contract end? | Date | For example, 31 8 2027 | Yes |
| Employed | Yearly salary before tax | Money, £ | none | Yes |
| Self-employed | What does your business do? | Text | none | Yes |
| Self-employed | How long have you been self-employed? | Choose one: Less than 1 year / 1 to 2 years / More than 2 years | none | Yes |
| Self-employed | Average yearly profit before tax | Money, £ | Use your last tax return if you have one | Yes |
| Student | University or college | Text | none | Yes |
| Student | When does your course end? | Month and year | none | Yes |
| Retired | Yearly pension income before tax | Money, £ | Include state and private pensions | Yes |

**Everyone:**
"Do you have any other income?" Yes / No, required. Hint: "For example benefits, maintenance or savings interest". If Yes: "Other income each month", money, £, required; and "Where does it come from?", text, required.

**If Student, Not working at the moment, or total yearly income is below £34,500** (30 times the monthly rent), ask:
"Do you have someone who could be your guarantor?" Yes / No / Not sure yet, required. Hint: "A guarantor agrees to pay the rent if you cannot. They must live in the UK."
- Yes: "Guarantor's full name", "Guarantor's email address" and "Relationship to you", all required.
- No or Not sure yet: show the message "You can still apply. We may suggest other options, and will talk them through with you."

Total yearly income is salary, profit or pension plus 12 times other monthly income.

## Step 4: Who will live there

| Label | Kind | Hint | Required |
|---|---|---|---|
| How many adults will live there, including you? | Whole number, 1 to 4 | Adults are people aged 18 or over | Yes |
| How many children will live there? | Whole number, 0 to 6 | none | Yes |
| Will you have any pets? | Yes / No | none | Yes |
| Do you need any changes or support because of a disability or health condition? (optional) | Multi-line text, 500 characters maximum | This will not affect the decision on your application | No |

**If adults is 2 or more:** for each other adult, "Full name" and "Email address", both required, under the heading "Adult 2", "Adult 3" and so on. Text: "We will email each person a link to their own application."

**If pets is Yes:** "Tell us about your pets", multi-line text, 300 characters maximum, required. Hint: "Type, breed, age and how many".

## Step 5: Your move

| Label | Kind | Hint | Required |
|---|---|---|---|
| When would you like to move in? | Date | The home is available from 1 February 2027 | Yes |
| How long would you like to stay? | Choose one: 6 months / 12 months / More than 12 months / Not sure | none | Yes |
| Is there anything else you want us to know? (optional) | Multi-line text, 1,000 characters maximum | none | No |

## Step 6: Check and send

**Title:** Check your answers

All answers grouped by step, showing only questions that were asked. Each group has a **Change** link that goes back to that step; after saving, the person returns here.

Two separate checkboxes:
- (Required) The information I have given is true and complete.
- (Optional) Email me about similar homes. You can unsubscribe at any time.

Text: "We will ask for your permission before we run a credit check."

**Button:** Send application
**While sending:** Sending your application…

## Validation rules and error messages

Each step is checked when "Save and continue" is chosen. Only visible questions are checked.

| Question | Rule | Message |
|---|---|---|
| Any required text | Not empty | Enter [label in lower case], e.g. "Enter your full name", "Enter your employer's name" |
| Any required choice | One chosen | "Select your living situation", "Select your work situation", "Select your type of contract", "Select yes or no" |
| Contact methods | At least one | Select at least one way for us to contact you |
| Date of birth | Real date | Enter a real date of birth, like 27 3 1991 |
| Date of birth | 18 or over | You must be 18 or over to apply |
| Email fields | Valid format | Enter an email address in the correct format, like name@example.com |
| Mobile number | Valid UK or international number | Enter a phone number, like 07700 900123 or +33 6 12 34 56 78 |
| Postcode | Valid UK format, any case or spacing | Enter a full UK postcode, like PO1 3XX |
| Moved in | Not in the future | The date you moved in must be in the past |
| Moved out | After moved in | The date you moved out must be after the date you moved in |
| Previous addresses | Cover 3 years | Add another address. Your addresses must cover the last 3 years |
| Money | Number of 0 or more; commas and pence accepted | Enter an amount in pounds, like 1,150 |
| Contract or course end | Not in the past | The end date must be today or later |
| Adults | 1 to 4 | Enter a number of adults from 1 to 4 |
| Children | 0 to 6 | Enter a number of children from 0 to 6. Enter 0 if there are none |
| Other adult's email | Differs from the applicant's and from each other | Enter a different email address for each adult |
| Move-in date | 1 February 2027 or later | Choose a date on or after 1 February 2027 |
| Long text | Within limit | Shorten your answer to [300] characters or fewer |
| Declaration | Ticked | Confirm that your information is true and complete |

## What happens on refusal

**Errors in a step:** the person stays on the step. A summary headed **There is a problem** lists each message as a link to its question; the same message sits beside the question. Nothing entered is lost.

**The home has been let** (can happen on opening, saving or sending):
> **This home is no longer available**
> Someone else has now agreed to rent Flat 3, 28 Mariner Street. We have kept your answers for 14 days so you can use them to apply for another home.

Button: **See available homes**

**Sending fails:**
> **We could not send your application**
> Your answers are saved. Try again, or call us on 023 9400 0162, Monday to Friday, 9am to 5:30pm.

Button: **Try again**

## Saving

Each step is saved when "Save and continue" succeeds. A **Save and finish later** link on every step stores what has been entered, even if incomplete, without showing errors, then shows:
> **Your application is saved**
> We have emailed a link to [email address]. Use it before [date 14 days from now] to carry on. After that we will delete your answers.

If no valid email has been entered yet, ask for it first with the label "Email address" and the button "Email me a link".

The returning link opens the first unfinished step.

If a step's save fails, stay on the step and show "We could not save your answers. Check your connection and try again."

## Success

**Title:** Application sent
> Your reference is **HL-72 4186**. We have emailed a copy to [email address].

**What happens next**
> We will contact you within 2 working days. If the landlord would like to go ahead, we will ask for your permission to run a credit check and ask for proof of your identity and income.
>
> You do not need to pay anything now. Do not send money to anyone who contacts you about this home before you have heard from us.

If other adults were named: "We have also emailed [names] a link to their own application."

Link: **Download a copy (PDF)**

## Requirements

1. The form is split into the five steps and check page in the order given, with a progress line that names the current step and its position.
2. The property's address, rent and available date are shown on every step.
3. Choosing a rented living situation shows the three landlord questions; choosing any other hides them.
4. Previous addresses are asked for only when the current address covers less than 3 years, entries can be added and removed up to 6, and the running total updates.
5. Each work situation shows its own questions only, and the contract end date shows only for a fixed-term contract.
6. The guarantor question appears for students, people not working, and anyone whose calculated yearly income is below £34,500, and for nobody else.
7. The number of "other adult" name and email groups is always one fewer than the number of adults entered.
8. A question that is hidden is never validated, is not shown on the check page and is not sent, even if it was answered earlier.
9. A failed step shows the "There is a problem" summary, moves focus to it, links each message to its question and keeps every answer.
10. "Save and finish later" works on every step with incomplete answers, and the emailed link reopens the application at the first unfinished step with answers intact.
11. The check page shows every answer given, and "Change" returns to the right step and then back to the check page.
12. The declaration and marketing checkboxes are separate and both start unticked; the application can be sent without the marketing one.
13. When a choice reveals further questions, focus stays on the choice, the new questions come next in reading and tab order, and related choices and date parts are grouped under their question for screen readers.
14. On moving to a new step, focus goes to the step heading and the browser tab title changes to name the step.
15. At 320 px wide and at 400% zoom everything is in one column without horizontal scrolling, including the check page, and number and money questions bring up a numeric keyboard.
