# Brief 3: Volunteer driver mileage claim

**Sector:** charity. **Language:** English (UK). **Organisation:** Fernhill Hospice Volunteers (fictional).

## Purpose
Volunteers who drive patients to appointments claim back fuel costs once a month. Today they email a spreadsheet and the finance officer corrects about a third of them. The form is short, but each claim holds a varying number of journeys and has to show a correct total.

## Audience
About 60 volunteer drivers, mostly aged 60 to 80, usually on a tablet or an older phone, copying from a paper notebook. They arrive from a personal link in a monthly email, so we know their name and the last four digits of their bank account.

## Page copy

**Title:** Claim your driving costs

**Intro:** Add each journey you made for us in the month. We pay 45p a mile, plus parking.

**Known details, not editable:** Name: [Margaret Ellis] / Paid to: account ending [4417]
Beneath: "Something wrong? Call Priya in the office on 01632 960188."

**Note on required answers:** Fill in everything unless it says "optional".

| Label | Kind | Hint / options | Required |
|---|---|---|---|
| Which month are you claiming for? | One choice of the last three complete months | "You can claim for up to three months back." For example: November 2026 / October 2026 / September 2026 | Yes |
| Journeys | Repeating rows, 1 to 31 | "Add one line for each day you drove. Count the miles from your home and back." | At least one |
| - Date | Date within the chosen month | none | Yes, each row |
| - Miles | Number | "To the nearest mile" | Yes, each row |
| - Parking (optional) | Money, pounds | "Leave empty if you did not pay" | No |
| Parking receipts | File upload | "A photo or PDF of each receipt, up to 10 files of 5 MB each." | Only if any parking amount is above zero |
| I made these journeys as a volunteer for Fernhill Hospice | Single tick box | none | Yes |

Row controls: "Add another journey" and, when there is more than one row, "Remove journey 2" (its own number). The page starts with one empty row.

**Running total, after the journeys:** "Miles: 84 at 45p = £37.80", "Parking: £6.50", "**Total claim: £44.30**".

**Buttons:** Main: "Send claim". While sending: "Sending". Secondary: "Save for later".

## Error messages
Summary heading: **Check your claim**

| Case | Message |
|---|---|
| Month not chosen | Choose the month you are claiming for |
| Date empty | Journey 1: enter the date |
| Date not real | Journey 1: enter a real date |
| Date outside the month | Journey 1: the date must be in November 2026 |
| Same date twice | Journey 3: you already have a journey on this date. Add the miles together on one line. |
| Miles empty | Journey 1: enter the miles |
| Miles not a whole number from 1 to 300 | Journey 1: miles must be a whole number from 1 to 300 |
| Parking not a valid amount | Journey 1: parking must be an amount in pounds, like 3.50 |
| Parking over 30 pounds | Journey 1: parking must be £30 or less. Call the office if you paid more. |
| Receipts missing | Add a receipt for the parking you are claiming |
| File wrong type | [file name] must be a photo (JPG or PNG) or a PDF |
| File too large | [file name] must be smaller than 5 MB |
| Too many files | You can add up to 10 files |
| Declaration not ticked | Confirm that you made these journeys as a volunteer |

Use the real journey number and chosen month in each message.

## Validation rules
- Check on submit. If no month is chosen, report that and do not also report dates as outside the month.
- Parking: 0 to 30, up to two decimals; accept a typed pound sign.
- Changing the month never deletes rows; dates outside the new month are reported on submit.
- The total includes only rows whose miles and parking are valid, and always shows two decimals.
- An entirely empty row is ignored if at least one other row is filled in.

## Refusal
Answers stay in place in every case.
- **Month already claimed:** heading "You have already claimed for November 2026", text "We received that claim on [3 December 2026]. To add a journey you missed, call Priya on 01632 960188."
- **Fault:** heading "Your claim was not sent", text "This was our fault, not yours. Your journeys are still here. Please try again in a few minutes."

## Saving
"Save for later" keeps the claim as it is, without checking it, for 30 days. It shows beside the button: "Saved at 4.12pm. Use the link in your email to come back to it. We have not received your claim yet." The volunteer stays on the page. If saving fails: "We could not save your claim. Keep this page open and try again."

## Success
The form is replaced by: **Thank you, Margaret. We have your claim.** "We will pay £44.30 into your account ending 4417 by 15 January 2027. Your reference is FH-2093."
Beneath, a table titled "Your journeys" with columns Date, Miles, Parking and a total line. Link: "Print a copy".

## Requirements
1. Name and account ending are shown as plain text, not as fields, with the office phone number beneath as a tappable link.
2. The month question offers exactly the last three complete months, most recent first, with none chosen in advance.
3. The page starts with one journey row and allows up to 31; "Add another journey" is not offered at 31.
4. A new row receives focus on its date; each remove button names its journey number, and the numbers stay consecutive after a removal.
5. A removal asks for confirmation or can be undone if the row contains anything.
6. The running total matches miles at 45p plus parking, updates as rows change, and is announced to screen readers without interrupting typing.
7. The receipts question appears only while at least one parking amount is above zero, and is then required.
8. Changing the month keeps all rows, and out-of-month dates are reported on submit with the month's name.
9. A failed submit shows the "Check your claim" summary, moves focus to it, links each message to the exact field in the right row, and shows the message at that field.
10. Every date, miles and parking field has a name for screen readers that includes its journey number.
11. "Save for later" accepts incomplete answers, confirms with the time, says the claim has not been received, and leaves the page in place.
12. Each refusal shows its exact text and leaves all journeys and files in place.
13. Success shows the amount, account ending, payment date, reference and journeys table, and receives focus.
14. At 320 px wide each journey is a stacked, clearly separated group with visible labels, with no sideways scrolling; miles and parking open a numeric keypad.
15. Body text is at least 18 px, tap targets are at least 44 px, and the page works at 200% text size with nothing hidden or overlapping.
