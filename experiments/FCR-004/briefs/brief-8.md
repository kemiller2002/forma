# Brief 8: Student and apprentice travel pass application (public transport)

## Purpose
Let young people apply online for a photo travel pass that gives a third off bus and tram fares across the region. It replaces a paper form with a stapled photo. The operator needs enough to check eligibility, print the card and post it. The pass is free.

## Audience
People aged 16 to 25 in full-time study or on an apprenticeship, mostly on phones, often applying in the weeks before term. Some applicants aged 16 or 17 will have help from a parent. Reading ages vary; keep the wording plain.

## Structure
Five steps, one page each, with Continue and Back, then a confirmation:
1. About you
2. Study or training
3. Your photo
4. Delivery
5. Check your answers

Each step shows "Step {n} of 5" and its name.

## Copy

**Service title:** Apply for a student travel pass

**Intro (step 1 only):** Get a third off bus and tram fares if you are 16 to 25 and studying full time or doing an apprenticeship. The pass is free. It takes about 10 minutes to apply.

**You will need:**
- a photo of your face, taken in the last 6 months
- proof of your course or apprenticeship, such as an enrolment letter

### Step 1: About you

| Label | Kind | Hint | Required |
|---|---|---|---|
| First name | Short text | As you want it printed on your pass | Yes |
| Last name | Short text | — | Yes |
| Date of birth | Day, month and year typed separately | For example, 27 3 2008 | Yes |
| Email address | Email | We'll send updates about your application here | Yes |
| Have you had a student travel pass before? | Yes / No | — | Yes |
| Previous pass number *(only if Yes)* | Short text | 8 digits, on the front of the pass. Leave blank if you no longer have it. | No |

### Step 2: Study or training

**What are you doing?** One choice, required:
- Studying at school or sixth form
- Studying at college or university
- Doing an apprenticeship

What follows depends on that answer.

*School or sixth form:*
- School name: short text, required
- Year group: one choice, required. Year 11 / Year 12 / Year 13

*College or university:*
- College or university name: short text, required
- Course end date: month and year, required. Hint: For example, 6 2028. Your pass will last until then, or until you turn 26 if that is sooner.
- Student ID number: short text, optional

*Apprenticeship:*
- Employer name: short text, required
- Training provider: short text, required
- Apprenticeship end date: month and year, required. Same hint as course end date.

**Proof** (shown once the first question is answered). File, required, one or two files. PDF, JPG or PNG, up to 10 MB each. Accepts a photo taken with the phone.

| Answer | Label | Hint |
|---|---|---|
| School | Proof that you attend this school | A letter from the school dated in the last 3 months |
| College or university | Proof of enrolment | An enrolment letter or a photo of your current student card |
| Apprenticeship | Proof of apprenticeship | Your apprenticeship agreement or a letter from your employer |

Button: Choose files. Extra text: PDF, JPG or PNG, up to 10 MB each. You can add 2 files.
Each added file shows its name, size, state (Uploading / Uploaded / Failed) and a Remove button.

### Step 3: Your photo

**Heading:** Add your photo
**Text:** This photo will be printed on your pass. It should:
- show your whole face, looking straight at the camera
- have a plain, light background
- have no hat or sunglasses, unless you wear a head covering for religious or medical reasons

**Label:** Photo of your face. **Hint:** JPG or PNG, up to 10 MB
**Button:** Take or choose a photo. After adding: a preview of the photo, with the buttons "Change photo" and "Remove photo".
**Checkbox, required:** This is a photo of me, taken in the last 6 months

### Step 4: Delivery

**Where should we send your pass?** One choice, required:
- To my home address
- To a travel centre, for me to collect

*Home address:* Address line 1 (required), Address line 2 (optional), Town or city (required), Postcode (required).
*Travel centre:* "Choose a travel centre" from a list, required: Central Station / Harbour Street / Northgate Interchange / University Quarter. Hint: Bring photo ID when you collect your pass.

**Parent or guardian** (only when the applicant is under 18 today): Text: Because you are under 18, we need the details of a parent or guardian.
- Parent or guardian's full name: short text, required
- Parent or guardian's phone number: telephone, required

### Step 5: Check your answers
**Heading:** Check your answers before you apply
A list of every question asked and its answer, grouped by step, each group with "Change" (naming the group for screen readers, e.g. "Change About you"). The photo appears as a small preview, proof files by name. Unanswered optional questions show "Not provided". Questions that did not apply are left out.

**Declaration checkbox, required:** The information I have given is correct. I understand my pass can be cancelled if it is not.

**Buttons:** Continue (steps 1 to 4), Back (steps 2 to 5), Save and finish later (steps 2 to 5), Submit application (step 5; while sending, "Submitting…").

## Validation and error messages
Each step is checked on Continue. Error summary heading: There is a problem

| Field | Rule | Message |
|---|---|---|
| First name / Last name | Not empty | Enter your first name / Enter your last name |
| Date of birth | Complete | Enter your date of birth, including a day, month and year |
| Date of birth | Real date in the past | Date of birth must be a real date in the past |
| Email address | Plausible address | Enter an email address in the correct format, like name@example.com |
| Previous pass question | Answered | Select yes if you have had a student travel pass before |
| Previous pass number | Blank or 8 digits | Pass number must be 8 digits |
| What are you doing? | One chosen | Select whether you are at school, at college or university, or doing an apprenticeship |
| School name, college or university name, employer name, training provider | Not empty | Enter the name of your school (or: college or university / employer / training provider) |
| Year group | One chosen | Select your year group |
| End date | Real month and year, not before this month | End date must be this month or later |
| Proof | At least one uploaded | Add proof of your study or training |
| Photo | Present | Add a photo of your face |
| Any file | Type | {filename} must be a PDF, JPG or PNG (photo: must be a JPG or PNG) |
| Any file | Size | {filename} is larger than 10 MB |
| Any file | Upload finished | Wait for {filename} to finish uploading |
| Photo checkbox | Ticked | Confirm that this is a recent photo of you |
| Delivery | One chosen | Select where we should send your pass |
| Address line 1 / Town or city | Not empty | Enter your address / Enter your town or city |
| Postcode | UK format, any spacing or case | Enter a full UK postcode, like LS1 4AP |
| Travel centre | One chosen | Choose a travel centre |
| Guardian name / phone | Not empty; phone 10 to 15 digits | Enter your parent or guardian's name / Enter a phone number, like 07700 900123 |
| Declaration | Ticked | Confirm that the information is correct |

## Refusal, saving and success
- **Not eligible by age:** if the applicant is under 16 or over 25 today, Continue on step 1 shows, instead of step 2: heading "You cannot get a student travel pass", text "This pass is for people aged 16 to 25. If you are under 16 you may be able to get a child pass. If you are 26 or over, see our other tickets." Links: "Child pass", "Other tickets", and "Change your date of birth", which returns with answers kept.
- **Validation failure:** the user stays on the step with all answers and uploaded files.
- **Upload failure:** on that file: "{filename} did not upload. Try again." with a "Try again" button. Other files are unaffected.
- **Changed answers:** changing the study answer removes the details and proof belonging to the old answer. Before removing an uploaded proof file, ask: "Changing this will remove the proof you added." Buttons: "Change and remove proof" / "Keep my answer".
- **Saving:** answers save at every Continue. "Save and finish later" shows: heading "Your application is saved", text "We've sent a link to {email}. Use it to continue within 14 days."
- **Submit failure:** "We could not submit your application. Your answers are saved. Try again in a few minutes."
- **Success:** heading "Application submitted"; "Your reference is **{reference}**. We've sent a confirmation to {email}." Heading "What happens next": "We'll check your photo and proof within 5 working days. If everything is in order, your pass will be posted to your home address." (or "…ready to collect from {travel centre}. We'll email you when it arrives.")

## Requirements
1. The five steps appear in order, one at a time, each showing "Step {n} of 5" and its name, with a heading that receives focus on arrival.
2. Back never loses answers or files and never triggers validation.
3. The previous pass number is asked only after Yes, and may be left blank.
4. Step 2 shows only the questions and the proof label and hint for the chosen kind of study or training.
5. Changing that choice after adding proof asks for confirmation first; keeping the answer leaves everything as it was.
6. Proof accepts up to two PDF, JPG or PNG files of up to 10 MB, each listed with name, size, state and its own Remove button that names the file for screen readers.
7. A wrong type or an oversized file is refused with a message naming that file, and valid files added with it are kept.
8. The photo is shown as a preview once added and can be changed or removed; on a phone the user can take a picture or pick an existing one.
9. An applicant under 16 or over 25 reaches the not-eligible page, not step 2, and can go back to correct the date.
10. Guardian questions appear only for applicants aged 16 or 17, and delivery shows either address or travel centre questions, never both.
11. The check page lists only questions that applied; each Change opens the right step and Continue then returns to the check page, by way of any newly required questions.
12. On a failed Continue, focus moves to a summary linking to each field in error, and each message is also shown beside its field and tied to it for assistive technology.
13. Questions that appear, upload progress and upload failures are conveyed to screen readers without moving focus.
14. Reopening the saved link within 14 days restores all answers and files at the first unfinished step.
15. Everything works at 320 px wide and at 200% text size without sideways scrolling, and by keyboard alone, including adding and removing files.
