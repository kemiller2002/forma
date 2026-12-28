# Notes: brief 4, resident parking permit, Forma strict profile

**Outcome: the page compiles and verifies, but cannot be released.** Section 4 needs two mandatory file uploads and the strict library has none.

## Compile attempts (UTC, 2026-12-28)

| # | Time | Result |
|---|---|---|
| 1 | 02:51:54 | `pin` wrote 3 digests; `compile` 0 errors, 0 warnings, exit 0; `verify` 0 errors, exit 0 |

There was only one attempt; the images showed nothing I could fix in my own source. Work began 02:50. Rebuild with `bash build.sh`.

A clean compile says nothing about the brief: the missing uploads, the missing summary line and the flat success page all pass.

## What the documentation cost me

- `docs/STRICT-PROFILE.md` sends the reader to `experiments/strict/form/source/trip.forma`, `experiments/strict/form/app/trip.js` and `catalog/planned.json`. None is in the package, so there is no full worked form example.
- It also relies on Limen (`@echelon-foundry/limen`), which is neither installed nor a stated step. Nothing could be run against a real engine.
- The sample policy says registry `2.0.0`; the package is 2.2.0. I wrote 2.2.0.
- The docs do not say where `--asset-root` should point for a stylesheet that comes from the package. I copied `dist/all.css` to `assets/forma/all.css`; the page asks for `forma/all.css`, so deployment must put it there.
- `find readonly` leads to components a strict page cannot have, not to `form-facts`.
- Source read: `compositions/form-sectioned.forma`, whole, as instructed. I needed it for slot `allow` lists and to see what `form-message`, `form-confirmation` and `form-summary` really write. In the package's code I ran the CLI only; I did not read the tool's source. I searched `dist/all.css` for `url()` and `@import`.

## Departures from the brief

Missing from the library:

1. **File upload.** No control, file list, progress, remove button or upload errors. Section 4 shows a notice instead. Its title "L'ajout de fichiers n'est pas encore disponible sur cette page." and the words "Documents à fournir :" are **my French, not the brief's copy**; each document's label and hint are run together in a list item. No upload events or states are declared.
2. **"Corrigez les points suivants :"** is left out: `form-summary` takes a title and items only.
3. **Refusal and failure titles are plain text**, not bold or headings. `form-alert` has a title, but stands only above section 1, several phone screens from the button, and cannot take focus. I used `form-message` beside the button.
4. **"Réessayer"** is the submit button renamed by the application (`envoyerLibelle`), not a second button; no message can hold a button.
5. **Success page.** "Et maintenant ?" is a paragraph, not a subheading. The three steps are bulleted, not numbered. The case number is not bold, and the two sentences share one paragraph.
6. **Success does not replace the introduction.** `done-from` hides only the form, so "Préparez votre certificat…" and "Tous les champs…" stay above the confirmation.
7. **Employer message** uses the `attention` tone; there is no information tone.
8. **Asterisks** appear on every required label. The brief has none, and no copy to explain them. They cannot be turned off with `app-required`.

My choices:

- Commune is a `form-fact` (term and value), as there is no read-only field. It is empty until the application supplies "Montclairval".
- E-mail and date are `type="text"`, so the browser's own checks do not block the submit and hide the brief's messages. The date has no calendar and brings up the ordinary keyboard, because numeric keyboards may lack "/".
- `accueil.html` and `vos-droits.html` are placeholder addresses; the brief gives none.

## What the application must do

`view.json` holds the names. The application owns: every validation rule, clearing an error on leaving a corrected field, normalising the registration, storing the date, focus to `resume` after a refusal and to `confirmation` after success, ignoring a second submit while `envoiEnCours`, the leave warning, and the texts ending in `Erreur` or `Texte`.

## How it was looked at

`preview.cjs` serves `out/` on port 4974 and applies made-up state to the compiled bindings in Chromium. **It is a drawing aid, not an engine**: it proves appearance and markup, not behaviour. `shot-390.png` and `shot-1280.png` show a refused submit with the employer message; `shots/` has six states at 320, 390 and 1280 px. I looked at the refused state at 390 and 1280, and success, duplicate, failure and sending at 390 only. The 320 px images were measured, not looked at. No screen reader and no real phone was used.

## Requirements

"Partly" includes anything that depends on the application and so was not seen working.

| # | Result | Reason |
|---|---|---|
| 1 | Partly | `lang="fr"`, copy taken from the brief. But one line missing (2), invented words in section 4 (1), and asterisks added (8) |
| 2 | Done | One h1, five h2 in order. The refusal summary adds an h2 before them while shown |
| 3 | Done | Civilité, Téléphone, Complément d'adresse only |
| 4 | Done | Six zones in order; the prompt is what shows first |
| 5 | Partly | Not editable and in the page as text; the value comes from the application, and no screen reader was tried |
| 6 | Partly | Day/month/year text field and a place for the message; the check is the application's |
| 7 | Partly | The field accepts any spelling; accepting and storing AB-123-CD is the application's |
| 8 | Partly | Bound to one state, `role="status"`, directly below the question; switching and announcement not tested |
| 9 | Cannot | No upload |
| 10 | Cannot | No upload |
| 11 | Partly | Summary can take focus; the zone link was clicked and moved focus to its field, the others not tried. Moving focus to the summary is the application's. Upload errors cannot be listed |
| 12 | Partly | Text, mark and `aria-describedby` for every field that exists; none for uploads |
| 13 | Partly | The page never resets answers, but no engine was run; files cannot be kept |
| 14 | Partly | Tab reached the controls in order with an outline each time (refused state, 390 px); uploads do not exist |
| 15 | Partly | At 320 px, no sideways scroll in the refused and success states; fields, choices and buttons at least 44 px; e-mail, phone and postcode have `inputmode` (not tried on a phone). Standalone links are 26 px high, and uploads are missing |

3 done, 10 partly, 2 cannot.
