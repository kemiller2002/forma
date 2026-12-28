# Brief 6: Request a quote for office cleaning

**Sector:** business services (a regional commercial cleaning company, "Brightwell Cleaning", Ireland).
**Language:** English, with prices in euro.

## Purpose

Turn website visitors into quote requests the sales team can act on without a first phone call to gather basics. The current page has one "Message" box, and staff ring back to ask about size, frequency and location. Success is more requests that can be priced or booked for a site visit straight away.

## Audience

Office managers, practice managers and small business owners comparing two or three suppliers, usually on a desktop at work and sometimes on a phone. They are busy, know their building but not cleaning terms, and will leave if the form feels long.

## Page copy and fields

**Title:** Get a quote for office cleaning

**Intro:**
> Tell us about your workplace and we will send you a price within one working day. It takes about 3 minutes and there is no obligation.

**Beside the form on wide screens, below it on small ones:**
> **Prefer to talk?**
> Call 01 555 0148, Monday to Friday, 8am to 6pm.

**Note above the first field:** Fields are required unless marked "optional".

### Your workplace

| Label | Kind | Hint | Required |
|---|---|---|---|
| Type of workplace | Choose one from a list, prompt "Select a type": Office / Medical or dental practice / Shop or showroom / School or childcare / Warehouse or light industrial / Other | none | Yes |
| Eircode | Text | For example, D02 X285. We use this to check we cover your area | Yes |
| Approximate size | Choose one: Up to 100 m² / 101 to 300 m² / 301 to 1,000 m² / Over 1,000 m² / I'm not sure | A typical two-bedroom apartment is about 75 m² | Yes |
| Number of toilets | Whole number, 0 to 50 | none | Yes |

### What you need

| Label | Kind | Hint | Required |
|---|---|---|---|
| Which services do you need? | Choose any: Regular cleaning / One-off deep clean / Window cleaning / Carpet cleaning / Washroom supplies | Select all that apply | Yes, at least one |
| How often do you need cleaning? | Choose one: Every weekday / 2 or 3 times a week / Once a week / Once every two weeks | none | Yes, shown only if Regular cleaning is selected |
| Best time for cleaning | Choose one: Before 8am / During the day / After 6pm / No preference | none | Yes, "No preference" preselected |
| Ideal start date (optional) | Date | none | No |
| Anything else we should know? (optional) | Multi-line text, 500 characters maximum, with a count of characters left | For example parking, alarms or areas that need special care | No |

### Your details

| Label | Kind | Hint | Required |
|---|---|---|---|
| Your name | Text | none | Yes |
| Company name | Text | none | Yes |
| Work email | Email | We will send your quote here | Yes |
| Phone number (optional) | Phone | Only if you are happy for us to call | No |
| Email me cleaning tips and offers, about once a month (optional) | Checkbox, unticked | none | No |

**Privacy text above the button:** We use your details to prepare your quote. Read our [privacy notice].

**Main button:** Get my quote
**While sending:** Sending…

## Validation rules and error messages

Required and format checks run on submit. Once a field has shown an error, re-check it when the person leaves it.

| Field | Rule | Message |
|---|---|---|
| Type of workplace | One chosen | Select the type of workplace |
| Eircode | Not empty | Enter your Eircode |
| Eircode | 7 letters and numbers in Eircode format; ignore case and spaces | Enter a full Eircode, like D02 X285 |
| Approximate size | One chosen | Select an approximate size, or "I'm not sure" |
| Number of toilets | Whole number, 0 to 50 | Enter a number from 0 to 50 |
| Services | At least one | Select at least one service |
| How often | One chosen, if shown | Select how often you need cleaning |
| Start date | If filled, a real date, today or later | Enter a date that is today or later |
| Anything else | 500 characters or fewer | Shorten your message to 500 characters or fewer |
| Your name | Not empty | Enter your name |
| Company name | Not empty | Enter your company name |
| Work email | Not empty | Enter your work email |
| Work email | Valid format | Enter an email address like name@company.ie |
| Phone number | If filled, 7 to 15 digits; spaces, +, brackets and hyphens allowed | Enter a phone number like 087 555 0123 |

Personal email providers such as Gmail are accepted.

## What happens on refusal

**Errors on submit:** the request is not sent. Above the form, show "Check your answers. [3] fields need your attention." with links to those fields ("1 field needs your attention." when there is one). Show each message at its field. Keep every answer.

**Area not covered:** checked on submit, after all other checks pass. Show above the form:
> **We don't cover your area yet**
> We currently work in Dublin, Kildare, Meath and Wicklow. If your Eircode is wrong, correct it and send the form again.

**Sending fails:**
> **We couldn't send your request**
> Your answers are still here. Try again, or call us on 01 555 0148.

The main button becomes available again and keeps its text.

## Saving

There is no draft feature or account. Answers stay in place while the page is open. While sending, a second press of the button does nothing.

## Success

The form is replaced by a confirmation in the same page:

**Heading:** Thanks, [first word of name]. We've got your request
> We will email your quote to [work email] within one working day.

Then a short summary headed **What you asked for**, listing: type of workplace, approximate size, services, how often (if asked), ideal start date (if given).

If size is "Over 1,000 m²" or "I'm not sure", replace the first sentence with:
> We will email [work email] within one working day to arrange a free site visit, so we can give you an accurate price.

Link: **Send another request** (opens a fresh, empty form)

## Requirements

1. The form is a single page with three headed groups in the order given, using the exact copy above.
2. Optional fields are marked "(optional)", and the form can be sent with all of them empty.
3. "How often do you need cleaning?" appears only while Regular cleaning is selected, and is neither checked nor sent when hidden.
4. "No preference" is the only answer preselected in the form.
5. "d02x285" and "D02 X285" are both accepted as the same Eircode.
6. The message box shows how many characters are left, does not cut off pasted text, and gives an error on submit if it is over 500.
7. A failed submit shows the count of fields with errors and links to each, moves focus to that message, and keeps all answers.
8. Each error appears in text at its field, is linked to the field for screen readers, and goes once the field is corrected and left.
9. An Eircode outside the four counties shows the area message, keeps all answers, and lets the person correct and resend.
10. Pressing the button twice, or pressing Enter and then the button, sends one request only, and the sending state is announced to screen readers.
11. The confirmation uses the site-visit wording for "Over 1,000 m²" and "I'm not sure", and the standard wording for every other size.
12. On success, focus moves to the confirmation heading and the summary lists only questions that were asked and answered.
13. Every field has a permanently visible label, no placeholder replaces a label or hint, text contrast is at least 4.5:1, and the whole form works with a keyboard alone.
14. Below 600 px wide the "Prefer to talk?" panel moves below the form, the phone number can be tapped to call, and nothing scrolls sideways at 320 px.
