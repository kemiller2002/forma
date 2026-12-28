# Brief 9: New client registration, veterinary practice

## Purpose
New clients register themselves and one pet before their first visit, so reception does not spend ten minutes doing it at the desk. The practice uses the details to open a record, request history from the previous vet and call to arrange a first appointment. This form does not book an appointment.

## Audience
Pet owners in the local area, all ages, on phones and home computers. Many have just moved or have a new puppy or kitten. Some may arrive worried about an ill animal, so the emergency route must be obvious.

## Structure
One page with three headed sections and one submit button.

## Copy

**Title:** Register with Millbrook Vets

**Intro:** Tell us about you and your pet. It takes about 5 minutes. We'll call you within 2 working days to arrange your first visit.

**Notice, before the form:** **Is your pet ill or injured now?** Do not use this form. Call us on 01632 960 184, day or night.

**Note:** Fill in every field unless it is marked optional.

### Your details

| Label | Kind | Hint | Required |
|---|---|---|---|
| Full name | Short text | — | Yes |
| Email address | Email | — | Yes |
| Mobile number | Telephone | We'll text appointment reminders to this number | Yes |
| Address | Long text, 3 lines | Include your postcode | Yes |
| Best time to call you | One choice, all visible: Morning / Afternoon / Any time | We're open 8am to 6:30pm, Monday to Friday | Yes; "Any time" preselected |

### Your pet

Text: You can add more pets when we call you.

| Label | Kind | Hint | Required |
|---|---|---|---|
| Pet's name | Short text | — | Yes |
| Type of animal | Choice from a list | — | Yes |
| Breed (optional) | Short text | If you're not sure, put your best guess or "mixed" | No |
| Sex | One choice, all visible: Female / Male / Not sure | — | Yes |
| Age in years | Number | Your best guess is fine. For a pet under 1, enter 0. | Yes |
| Weight in kilograms (optional) | Number, one decimal place | For example, 4.5 | No |
| Has your pet been neutered? | One choice, all visible: Yes / No / Not sure | — | Yes |
| Microchip number (optional) | Short text | 15 digits. You can find it on your pet's microchip paperwork. | No |

Type of animal, after the empty prompt "Choose an animal": Dog, Cat, Rabbit, Guinea pig or hamster, Bird, Other.

### Health and history

| Label | Kind | Hint | Required |
|---|---|---|---|
| When were your pet's last vaccinations? | One choice, all visible: In the last 12 months / More than 12 months ago / Never / Not sure | — | Yes |
| Previous vet practice (optional) | Short text | Name and town. We'll ask them for your pet's records. | No |
| Health problems, medicines or allergies (optional) | Long text | Tell us about anything we should know before the first visit | No |
| How did you hear about us? (optional) | Choice from a list: Friend or family, Online search, Social media, Walked or drove past, Another vet, Other. Empty prompt: "Choose an answer" | — | No |

**Checkbox, required:** I am the owner of this pet, or have the owner's permission to register it
**Checkbox, optional, unticked:** Send me pet care tips and offers by email. You can stop these at any time.

**Privacy text:** We use your details to look after your pet and contact you about their care. Read our [privacy notice].

**Button:** Register
**Button while sending:** Registering…

## Validation and error messages
Checked when Register is pressed. After that, each error clears once its field is corrected and left.

| Field | Rule | Message |
|---|---|---|
| Full name | Not empty | Enter your full name |
| Email address | Not empty | Enter your email address |
| Email address | Plausible address | Enter an email address like name@example.com |
| Mobile number | 10 to 15 digits; spaces, + and brackets accepted | Enter a mobile number like 07700 900456 |
| Address | Not empty | Enter your address, including postcode |
| Pet's name | Not empty | Enter your pet's name |
| Type of animal | One chosen | Choose the type of animal |
| Sex | One chosen | Select your pet's sex, or "Not sure" |
| Age in years | Whole number, 0 to 100 | Enter your pet's age as a whole number, like 3 |
| Weight | Blank, or above 0 and up to 150 | Enter a weight in kilograms, like 4.5 |
| Neutered | One chosen | Select whether your pet has been neutered, or "Not sure" |
| Microchip number | Blank, or 15 digits, spaces ignored | Microchip number must be 15 digits |
| Last vaccinations | One chosen | Select when your pet was last vaccinated, or "Not sure" |
| Owner checkbox | Ticked | Confirm that you own this pet or have the owner's permission |

**Error summary heading:** Please check your answers
**Error summary text:** {n} answers need your attention (for one: "1 answer needs your attention")

## Refusal, saving and success
- **Refused by validation:** nothing is sent, the summary appears above the form, all answers stay.
- **Email already registered:** message above the form: "We already have a client with this email address. To add another pet or change your details, call us on 01632 960 184." Answers stay, so a mistyped email can be corrected and sent again.
- **Sending fails:** message above the form: "We couldn't send your registration. Your answers are still here. Try again, or call us on 01632 960 184."
- **Saving:** no drafts and no accounts. Answers survive a failed attempt but not closing the page.
- **Success:** a confirmation replaces the form.

**Confirmation title:** Thank you, you're registered
**Text:** We've added {pet name} to our records and emailed a copy to {email}.
**Heading:** What happens next
- We'll call you on {mobile number} within 2 working days to arrange your first visit.
- If you gave a previous vet, we'll ask them for {pet name}'s records.
- Bring any vaccination or microchip paperwork to your first visit.

**Link:** Back to the Millbrook Vets home page

## Requirements
1. The emergency notice appears before the first field, without scrolling on a typical phone, and its number can be tapped to call.
2. Copy, order of sections, order of fields and options match this brief.
3. Every field has a visible label that stays when text is entered; hints are visible at all times and read out with their field.
4. Optional fields are marked "(optional)", and submitting with all of them empty succeeds.
5. "Any time" is preselected for the call; no other choice and neither checkbox is preset.
6. Sex, neutered, vaccinations and best time to call are each announced as a group with their question.
7. Age accepts 0 and refuses decimals and negatives; weight accepts one decimal place and may be blank.
8. A microchip number typed with spaces is accepted if it has 15 digits; any other length is refused with its message.
9. Pressing Register with errors moves focus to the summary, which states the right count and links to each field in error.
10. Every error is shown in text beside its field, uses the message given here, and disappears once corrected.
11. An already registered email shows its own message, distinct from a sending failure, and keeps all answers.
12. While sending, the button shows "Registering…" and repeated presses send one registration only.
13. The confirmation receives focus and shows the pet's name, email and mobile number that were entered.
14. At 320 px wide the form is a single column with no sideways scrolling and suitable keyboards for email, phone and numbers; name, email and phone support browser autofill.
