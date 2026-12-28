# Notes: Millbrook Vets registration, strict profile (Forma 2.2.0)

Rebuild: `bash build.sh`. Pictures: `node shoot.cjs`. It serves `out/` and `forma/all.css` (an unchanged copy of `dist/all.css`) and projects a state by hand in place of the missing engine. It proves how states look, not that the behaviour works. `shot-390.png` and `shot-1280.png` show the form refused with 5 errors.

## Compile attempts (UTC, 2026-12-28)

| # | Time | Result |
|---|---|---|
| 1 | 03:21:19 | pin, compile, verify: 0 errors, 0 warnings |
| 2 | after looking at the pictures | Confirmation fact relabelled "Your mobile number" (the first label repeated the list's first line). 0 errors, 0 warnings |

## Documentation, and what I had to find in source

- Read: `docs/STRICT-PROFILE.md`, and as source `compositions/form-sectioned.forma` (most of it), `experiments/strict/form/source/trip.forma` and its `policy.json` inside the installed package, and the head of `tools/Presentation/cli.mjs`. `find` and `describe` were not used; the library file answered the same questions.
- Not in STRICT-PROFILE.md: `form-alert` needs a title; only `form-confirmation`'s `text-from` and `heading-from` and `form-fact` can show the application's words in a confirmation. Both came from the library source.
- `form-sectioned` always writes the required note before the notice. The order is not stated in the guide.
- The advice to use `type="text"` with `inputmode` where the application checks answers was clear and was followed for email, age and weight.

## Departures from the brief

1. **Confirmation (library gap).** A list item takes fixed words only, so "We'll call you on {mobile number} within 2 working days…" and "{pet name}'s records" cannot be written. The number is a fact, "Your mobile number", above the list; the items say "We'll call you within 2 working days…" and "your pet's records".
2. **No link inside a sentence (library gap).** The emergency sentence "Call us on 01632 960 184, day or night." is a whole link on its own line. "Read our privacy notice." is a link on its own line, linked as a whole.
3. **Phone number in the two failure messages cannot be tapped (library gap).** `form-alert` takes text only. The emergency link higher up has the same number.
4. **Asterisks (library gap).** Every required question gets " *", which the brief does not have, and it cannot be turned off without dropping the required state. The brief's note does not explain the star; I added no words. I put the note in the notice slot to keep the brief's order.
5. The two failure messages are split into a title (first sentence) and text. The words are unchanged.
6. The confirmation title is an h2; the h1 "Register with Millbrook Vets" stays above it, and so does the browser tab's title.
7. Email is `type="text"` with the email keyboard: `type="email"` would let the browser hold the form with its own message. A phone may capitalise the first letter; the library has no `autocapitalize`.
8. `index.html` and `privacy.html` are placeholder addresses; the brief gives none.

## For the engine

View names and events are in `view.json`. It must: treat "Any time" as answered from the start; project every message text and "Register"/"Registering…"; count errors ("1 answer needs…"); ignore a second send while `sending`; clear a refusal on the field's change event; move focus to `problems` and `registered`; keep `emailKnown` and `sendFailed` apart and both false on a new send. Answers have no `value-from`, so the browser keeps them after a failed send.

## Requirements

| # | Status | Reason |
|---|---|---|
| 1 | Done | Link ends at 360 px (390 wide) and 426 px (320 wide); first field after it; `tel:` link |
| 2 | Partly | Order and options match. Copy departs in the confirmation list, the stars and the privacy link (1, 2, 4) |
| 3 | Done | Visible labels; hints always shown and tied with `aria-describedby` |
| 4 | Done (declared) | Marked; none is required. Acceptance is the engine's |
| 5 | Done | Only "Any time" is `checked` |
| 6 | Done | Four `radiogroup`s named by their question (seen in Chromium's accessibility tree for three; vaccinations is built the same way) |
| 7 | Done (declared) | Text fields with number keyboards; rule is the engine's |
| 8 | Done (declared) | No length limit, so spaces can be typed; rule is the engine's. The numeric keyboard may offer no space key |
| 9 | Done (declared) | Summary has a focus target, projected count and 13 items; every link shown in the 5-error state had a target. Focus is the engine's |
| 10 | Done (declared) | All 13 fields with a rule have a message beside them; words and clearing are the engine's |
| 11 | Done (declared) | Two separate alerts; fields untouched |
| 12 | Done (declared) | `pending-from` disables the button, `label-from` changes its words; one send is the engine's |
| 13 | Done (declared) | Focus target; name and email in the text, mobile as a fact, not in the brief's sentence (1) |
| 14 | Done | No sideways scroll at 320 in the idle, refused and done states; `tel`, `email`, `numeric`, `decimal` keyboards; autofill for name, email, phone, address. Keyboards not tried on a phone |

Totals: 13 done (8 of them declared), 1 partly, 0 cannot.
