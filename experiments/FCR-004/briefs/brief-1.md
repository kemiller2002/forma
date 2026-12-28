# Brief 1: Home insurance claim for water damage

**Sector:** private, home insurance. **Language:** English (UK). **Company:** Harbourline Home Insurance (fictional).

## Purpose
Let a policyholder report water damage (leak, burst pipe, overflow) so a claims handler can decide the next step without phoning back for basics. Target: 80% of claims need no follow-up call for missing facts.

## Audience
Homeowners and tenants with a policy, often stressed, often on a phone while standing in the damaged room. Many claim once in a decade. Some report on behalf of an elderly relative.

## Structure
One web page with five titled sections in this order, then the submit area. It is a single form, not a series of steps.

## Page copy

**Title:** Report water damage to your home

**Intro:** Tell us what happened and what was damaged. It takes about 10 minutes. You do not need every detail or receipt now: you can send more later.

**Notice, before section 1:** *If water is still coming in* - Turn off your stopcock if it is safe to. If water is near electrics, do not touch them. Call our 24-hour emergency line on 0800 555 0142.

**Note on required answers:** Answer every question unless it is marked "optional".

### Section 1: Your policy
| Label | Kind | Hint / options | Required |
|---|---|---|---|
| Policy number | Text | "It starts with HH and has 8 digits, for example HH20481736. It is on your policy letter and emails from us." | Yes |
| Are you the policyholder? | One choice | Yes / No, I am reporting for someone else | Yes |
| Your full name | Text | none | Only if "No" |
| Your relationship to the policyholder | Drop-down | Choose one / Husband, wife or partner / Son or daughter / Other relative / Friend or carer / Letting agent / Solicitor or attorney | Only if "No" |
| Policyholder's full name | Text | "As it appears on the policy" | Yes |
| Policyholder's date of birth | Date | "For example, 27 3 1974" | Yes |

### Section 2: What happened
| Label | Kind | Hint / options | Required |
|---|---|---|---|
| When did you first notice the damage? | Date | "If you are not sure, give your best estimate." | Yes |
| Where did the water come from? | One choice | A burst or leaking pipe / A washing machine, dishwasher or other appliance / A bath, shower, sink or toilet / The roof, a window or a door / A neighbour's property / I do not know | Yes |
| Neighbour's address | Multi-line text | "We will not contact them without telling you first." | Only if "A neighbour's property" |
| Has the water stopped? | One choice | Yes / No / I am not sure | Yes |
| Describe what happened | Multi-line text, up to 1,500 characters, remaining count shown | "For example, what you saw first and anything you did to stop the water." | Yes |

If "Has the water stopped?" is "No", show beneath it: *Call our emergency line now on 0800 555 0142. You can finish this form afterwards.* This does not block the form.

### Section 3: What was damaged
| Label | Kind | Hint / options | Required |
|---|---|---|---|
| Which rooms are affected? | Several choices | "Select all that apply." Kitchen / Bathroom or toilet / Living room / Bedroom / Hallway or stairs / Loft / Garage or outbuilding | Yes, at least one |
| What is damaged? | Several choices | "Select all that apply." The building, such as walls, floors or ceilings / Fitted units, such as a kitchen or bathroom / Belongings, such as furniture or electronics | Yes, at least one |
| Damaged belongings | Repeating list, 1 to 10 entries. Each: "Item" (text), "Rough age in years" (whole number), "Rough cost to replace" (pounds) | "List the most valuable items first. Estimates are fine." Button: "Add another item". Each entry after the first has "Remove item 2" (its own number). | Only if "Belongings" is selected; all three parts of each entry |
| Photos of the damage (optional) | File upload | "Up to 6 photos, JPG, PNG or HEIC, 10 MB each. Do not go back into an unsafe room to take photos." | No |

### Section 4: Living in the home
| Label | Kind | Hint / options | Required |
|---|---|---|---|
| Can people still live in the home safely? | One choice | Yes / Yes, but without a working kitchen or bathroom / No | Yes |
| Where is everyone staying? | Multi-line text | "For example, with family or in a hotel. Tell us if you need help finding somewhere." | Only if "No" |
| Is there anything we should know to support you or someone in the home? (optional) | Multi-line text, up to 500 characters | "For example, a health condition, a young baby, or a need for information in large print." | No |

### Section 5: How to reach you
| Label | Kind | Hint / options | Required |
|---|---|---|---|
| Email address | Email | "We will send your claim number here." | Yes |
| Phone number | Phone | "Include the country code if it is not a UK number." | Yes |
| Best time to call | One choice | Morning, 8am to 12pm / Afternoon, 12pm to 5pm / Evening, 5pm to 8pm / Any time | Yes |
| The information I have given is true as far as I know | Single tick box | "Giving false information on purpose could mean we do not pay your claim." | Yes |

**Buttons:** Main: "Send claim". Secondary: "Save and finish later".

## Error messages
Summary heading: **There is a problem.** Each listed message links to its question and is repeated beside it.

| Case | Message |
|---|---|
| Policy number empty | Enter your policy number |
| Policy number wrong format | Policy number must be HH followed by 8 digits, like HH20481736 |
| Policyholder question unanswered | Select whether you are the policyholder |
| Your name empty | Enter your full name |
| Relationship not chosen | Select your relationship to the policyholder |
| Policyholder name empty | Enter the policyholder's full name |
| Date of birth empty | Enter the policyholder's date of birth |
| Date of birth not a real date | Date of birth must be a real date |
| Policyholder under 18 | The policyholder must be 18 or over |
| Damage date empty | Enter the date you first noticed the damage |
| Damage date not a real date | Date you noticed the damage must be a real date |
| Damage date in future | Date you noticed the damage must be today or in the past |
| Source not chosen | Select where the water came from |
| Neighbour's address empty | Enter your neighbour's address |
| Water stopped not chosen | Select whether the water has stopped |
| Description empty | Describe what happened |
| Description too long | Description must be 1,500 characters or fewer |
| No room | Select at least one room |
| No damage type | Select what is damaged |
| Item name empty | Enter the name of item 1 |
| Item age missing or invalid | Enter the age of item 1 as a whole number, like 3 |
| Item cost missing or invalid | Enter the cost to replace item 1 in pounds, like 250 |
| File wrong type | [file name] must be a JPG, PNG or HEIC |
| File too big | [file name] must be smaller than 10 MB |
| Too many files | You can upload up to 6 photos |
| Living question unanswered | Select whether people can still live in the home |
| Where staying empty | Enter where everyone is staying |
| Support text too long | Support information must be 500 characters or fewer |
| Email empty or invalid | Enter an email address in the correct format, like name@example.com |
| Phone empty or invalid | Enter a phone number, like 07700 900123 |
| Call time not chosen | Select the best time to call |
| Declaration not ticked | Confirm that the information is true as far as you know |

Item messages use the number of the item concerned.

## Validation rules
- Policy number: ignore spaces and letter case; then HH plus exactly 8 digits.
- Dates: real calendar dates; damage date not after today; policyholder at least 18 today.
- Item age: whole number 0 to 100. Cost: 1 to 100,000, up to two decimals; accept a typed pound sign or commas.
- Phone: digits, spaces, brackets, hyphens, leading plus; 10 to 15 digits.
- Validate on submit. After a failed submit, clear a question's message once its answer is corrected.
- Answers to questions that are hidden are neither checked nor sent.

## Refusal
- **Missing or invalid answers:** nothing is sent; show the summary, move focus to it, keep all answers and uploaded photos.
- **Policy not matched** (server check after a valid submit): **We could not match this policy.** "Check the policy number, name and date of birth against your policy letter. If they are right, call us on 0800 555 0177, 8am to 8pm, and we will take your claim by phone."
- **Our service fails:** **Your claim has not been sent.** "Something went wrong on our side. Your answers are still here. Try again, or call 0800 555 0177."

## Saving
"Save and finish later" needs only a valid email address; no other question is checked. If the email is missing or invalid, use the email message above. Then show: **Your answers are saved.** "We have sent a link to [email]. Use it within 14 days to finish your claim. Your claim has not been sent yet." Photos are saved too.

## Success
The form is replaced by:
**We have your claim.** "Your claim number is **[WD-000000]**. We have emailed it to [email]."
**What happens next:** 1. A claims handler will call you within 2 working days. 2. They may arrange a visit to look at the damage. 3. Keep damaged items if it is safe to, until we tell you.
Link: "Print this page".

While sending, the main button reads "Sending your claim" and a second press does not create another claim.

## Requirements
1. The page has one main title and five titled sections in the order given, using the exact copy above.
2. The emergency notice appears before the first question, and its phone number can be tapped to call.
3. The two extra "reporting for someone else" questions appear only when "No, I am reporting for someone else" is selected, directly after that question.
4. The neighbour's address and "Where is everyone staying?" questions appear only for their triggering answers; hidden questions are never validated or sent.
5. Choosing "No" for "Has the water stopped?" shows the emergency message, announces it to screen readers, and does not block sending.
6. The belongings list appears only when "Belongings" is selected, supports 1 to 10 items, and stops offering "Add another item" at 10.
7. Adding an item moves focus to its first field; removing one moves focus to a sensible nearby place and renumbers the rest.
8. Photos can be added, listed by name, and removed individually; files breaking the type, size or number limit are refused with the message given while valid ones are kept.
9. Sending with problems shows the "There is a problem" summary, moves focus to it, and each entry leads to its question, in page order.
10. Each error also appears beside its question in text, is associated with the field for screen readers, and is not shown by colour alone.
11. No answer or uploaded photo is lost after a validation error, an unmatched policy or a service failure.
12. "Save and finish later" works with only a valid email address and shows the saved message, which states that the claim has not been sent.
13. A successful claim shows the claim number, email and three next steps, moves focus to the confirmation heading, and pressing the button twice creates one claim only.
14. Every field has a visible label, every choice group has its question as its group name, and the whole form can be completed by keyboard with a visible focus indicator.
15. At 320 px wide and at 200% text size there is no sideways scrolling, belongings fields stack, and tap targets are at least 44 px high.
