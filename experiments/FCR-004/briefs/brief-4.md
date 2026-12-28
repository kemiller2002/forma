# Brief 4: Resident parking permit application (French)

**Sector:** local government (a mid-sized French town, "Ville de Montclairval").
**Language:** the page is entirely in French. Copy below is final; do not translate or reword it. This brief is in English for the development team only.

## Purpose

Let residents of a controlled parking zone apply online for an annual resident permit for one vehicle. It replaces a paper form handed in at the town hall. Applications are checked by the parking office; the page does not issue the permit and takes no payment.

## Audience

Residents of all ages, many applying soon after moving house, often on a phone with documents photographed on the same phone. Some are not confident online. Most apply once and renew by post, so nobody will learn the form.

## Page copy and fields

**Page title:** Demander une carte de stationnement résident

**Intro:**
> Cette carte vous permet de stationner dans votre zone de résidence pendant un an. Elle coûte 45 € par an pour un véhicule. Vous ne payez rien aujourd'hui : nous vous enverrons un lien de paiement si votre demande est acceptée.
>
> Préparez votre certificat d'immatriculation (carte grise) et un justificatif de domicile de moins de trois mois. Comptez environ 5 minutes.

**Note under intro:** Tous les champs sont obligatoires, sauf ceux marqués « facultatif ».

### Section 1: Vos coordonnées

| Label | Kind | Hint | Required |
|---|---|---|---|
| Civilité (facultatif) | Choose one: Madame / Monsieur / Je préfère ne pas répondre | none | No |
| Prénom | Text | none | Yes |
| Nom | Text | Tel qu'il figure sur votre certificat d'immatriculation. | Yes |
| Adresse e-mail | Email | Nous vous enverrons la réponse à cette adresse. | Yes |
| Téléphone (facultatif) | Phone | Pour vous joindre si un document est illisible. Exemple : 06 12 34 56 78 | No |

### Section 2: Votre domicile

| Label | Kind | Hint | Required |
|---|---|---|---|
| Numéro et rue | Text | Exemple : 12 bis, rue des Tanneurs | Yes |
| Complément d'adresse (facultatif) | Text | Bâtiment, étage, appartement | No |
| Code postal | Text, 5 digits | none | Yes |
| Commune | Text, prefilled "Montclairval", not editable | none | n/a |
| Zone de stationnement | Choose one from a list | La zone est indiquée sur les panneaux de votre rue. | Yes |
| Date d'emménagement | Date | Exemple : 15/09/2025 | Yes |

Zone options, in this order, with initial prompt "Choisissez une zone":
- Zone A : Centre historique
- Zone B : Gare
- Zone C : Les Halles
- Zone D : Quai Nord
- Zone E : Faubourg Saint-Luc
- Zone F : Hôpital

### Section 3: Votre véhicule

| Label | Kind | Hint | Required |
|---|---|---|---|
| Numéro d'immatriculation | Text | Exemple : AB-123-CD | Yes |
| Marque et modèle | Text | Exemple : Renault Clio | Yes |
| À qui appartient ce véhicule ? | Choose one: À moi / À mon employeur (véhicule de fonction) / À une société de location (location longue durée) | none | Yes |

If "À mon employeur" is chosen, show this information message immediately below the question:
> Joignez aussi une attestation de votre employeur indiquant que vous utilisez ce véhicule à titre personnel. Vous pouvez l'ajouter avec votre certificat d'immatriculation.

### Section 4: Vos justificatifs

| Label | Kind | Hint | Required |
|---|---|---|---|
| Certificat d'immatriculation | File upload, up to 2 files | PDF, JPG ou PNG, 5 Mo maximum par fichier. Une photo nette suffit. | Yes |
| Justificatif de domicile | File upload, 1 file | Facture d'énergie, d'eau ou d'internet, ou quittance de loyer, de moins de trois mois. PDF, JPG ou PNG, 5 Mo maximum. | Yes |

Upload button: **Choisir un fichier**. Each added file shows its name, its size and a button **Supprimer** (accessible name "Supprimer [nom du fichier]").
While uploading: "Envoi du fichier en cours…" When done: "Fichier ajouté."

### Section 5: Déclaration

Checkbox (required): Je certifie que les informations fournies sont exactes et que ce véhicule stationne habituellement à mon domicile.

Text below the checkbox:
> Vos données sont utilisées uniquement par le service Stationnement pour traiter votre demande. Elles sont conservées pendant deux ans.

Link after that text: **En savoir plus sur vos droits**

**Main button:** Envoyer ma demande
**While sending:** Envoi en cours…

## Validation rules and error messages

Check on submit. After a failed submit, an error clears once its field has been corrected and left.

| Field | Rule | Message |
|---|---|---|
| Prénom | Not empty | Saisissez votre prénom. |
| Nom | Not empty | Saisissez votre nom. |
| Adresse e-mail | Not empty | Saisissez votre adresse e-mail. |
| Adresse e-mail | Valid format | Saisissez une adresse e-mail complète, par exemple nom@exemple.fr. |
| Téléphone | If filled: 10 digits starting with 0, or +33 followed by 9 digits; spaces, dots and hyphens accepted | Saisissez un numéro de téléphone à 10 chiffres, par exemple 06 12 34 56 78. |
| Numéro et rue | Not empty | Saisissez le numéro et le nom de votre rue. |
| Code postal | Five digits | Saisissez un code postal à 5 chiffres. |
| Zone | One chosen | Choisissez votre zone de stationnement. |
| Date d'emménagement | Real date | Saisissez une date valide, par exemple 15/09/2025. |
| Date d'emménagement | Not in the future | La date d'emménagement ne peut pas être dans le futur. |
| Immatriculation | Two letters, three digits, two letters; accept lower case and with or without hyphens or spaces | Saisissez une immatriculation au format AB-123-CD. |
| Marque et modèle | Not empty | Saisissez la marque et le modèle du véhicule. |
| À qui appartient ce véhicule ? | One chosen | Indiquez à qui appartient ce véhicule. |
| Certificat d'immatriculation | At least one file | Ajoutez votre certificat d'immatriculation. |
| Certificat d'immatriculation | No more than two files | Vous pouvez ajouter 2 fichiers au maximum. |
| Justificatif de domicile | One file | Ajoutez un justificatif de domicile. |
| Either upload | Type | Ce fichier n'est pas accepté. Choisissez un fichier PDF, JPG ou PNG. |
| Either upload | Size | Ce fichier dépasse 5 Mo. Choisissez un fichier plus léger. |
| Déclaration | Ticked | Cochez la case pour certifier vos informations. |

Upload type, size and count are checked as soon as a file is picked.

## What happens on refusal

**Some answers are missing or wrong:** nothing is sent. A summary appears at the top of the form with the heading **Votre demande n'a pas été envoyée** and the line "Corrigez les points suivants :", followed by a list of the messages, each a link to its field. Each message also appears beside its field. All answers and valid files are kept.

**The town's system refuses the application** because this registration already has a permit:
> **Une carte existe déjà pour ce véhicule**
> Le véhicule [AB-123-CD] a déjà une carte de stationnement valable. Vérifiez l'immatriculation ou contactez le service Stationnement au 01 99 00 45 12.

**Technical failure:**
> **Nous n'avons pas pu envoyer votre demande**
> Vos réponses sont toujours sur cette page. Réessayez dans quelques minutes.

Button: **Réessayer**

## Saving

No saved drafts. If the person tries to leave with answers entered, the browser's own leave warning is enough. Submitting twice must not create two applications.

## Success

The form is replaced by:

**Heading:** Votre demande a bien été envoyée
> Votre numéro de dossier est **ST-2026-04817**.
> Nous avons envoyé un récapitulatif à [adresse e-mail].

**Subheading:** Et maintenant ?
1. Nous vérifions vos documents sous 5 jours ouvrés.
2. Si tout est en ordre, vous recevez un lien pour payer 45 €.
3. Votre carte est valable dès le paiement.

> En attendant, votre véhicule doit respecter les règles de stationnement payant.

Link: **Retour à l'accueil**

## Requirements

1. All visible and assistive-technology text is in French, exactly as written here, accents and « » included, and the page language is declared as French.
2. The page has one main title and five section headings in the order given.
3. Optional fields, and only those, carry "(facultatif)" in their label.
4. The zone question offers exactly the six zones in the order given, with nothing preselected.
5. Commune shows "Montclairval" and cannot be changed, and its value can still be read by a screen reader.
6. Dates are entered and displayed in day/month/year order, and a future move-in date is refused with the stated message.
7. "ab 123 cd", "AB123CD" and "AB-123-CD" are all accepted as registrations and stored in the same form, AB-123-CD.
8. The employer message appears only when "À mon employeur" is chosen, disappears if the answer changes, and is announced to screen readers when it appears.
9. An upload of the wrong type or over 5 Mo is refused as soon as it is picked, without removing files already added.
10. Each added file shows its name and size and can be removed; every remove button names the file it removes.
11. A failed submit shows the summary, moves focus to it, and lists every error as a link that moves focus to its field.
12. Every error is also shown in text beside its field, tied to that field for assistive technology, and not signalled by colour alone.
13. After any refusal or technical failure, all typed answers, choices and valid files are still there.
14. The whole form, uploads included, can be completed with a keyboard only, with a visible focus indicator throughout.
15. At 320 px wide the form is one column with no horizontal scrolling, controls are at least 44 px high, and the email, phone and postcode fields bring up suitable on-screen keyboards.
