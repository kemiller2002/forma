# Brief 2: Booking a bulky waste collection

**Sector:** public, municipal waste service. **Language of the page:** German; use the German copy exactly. **Service:** Entsorgungsbetriebe Auental (fictional).

## Purpose
Residents book a free kerbside collection of bulky household waste. It replaces a phone line and a paper card. The service must know what will be there, so it sends the right vehicle, and residents must learn before the day what will not be taken.

## Audience
Residents of Auental aged 18 to 90, tenants and owners, plus property managers. Many use a phone; some read German as a second language, so the copy is plain and uses the formal "Sie".

## Page copy

**Page language:** German. **Title:** Sperrmüll abholen lassen

**Intro:** Melden Sie hier Ihren Sperrmüll an. Wir holen ihn kostenlos an der Straße ab. Pro Haushalt sind zwei Abholungen im Jahr möglich.

**Information box:** heading *Das nehmen wir nicht mit*; list: Bauschutt und Renovierungsabfälle / Farben, Lacke und andere Schadstoffe / Autoreifen und Autoteile / Müllsäcke und Kartons mit Kleinteilen; closing line: "Diese Abfälle können Sie am Wertstoffhof in der Industriestraße 12 abgeben."

**Note on required answers:** Alle Angaben sind erforderlich, außer sie sind mit „freiwillig“ gekennzeichnet.

### Abholadresse
| Label | Kind | Hint / options | Required |
|---|---|---|---|
| Straße | Text | none | Yes |
| Hausnummer | Text, short | "Zum Beispiel 14 oder 14 a" | Yes |
| Postleitzahl | Text, short | "Fünf Ziffern, zum Beispiel 48231" | Yes |
| Sie melden den Sperrmüll an als | One choice | Mieterin oder Mieter / Eigentümerin oder Eigentümer / Hausverwaltung | Yes |

The town is always Auental and is shown as plain text: "Ort: Auental".

### Ihr Sperrmüll
| Label | Kind | Hint / options | Required |
|---|---|---|---|
| Was sollen wir abholen? | Number for each kind, starting at 0 | "Geben Sie für jede Art die Anzahl der Stücke an. Insgesamt sind höchstens 12 Stücke möglich." Kinds: Sofas und Sessel / Matratzen und Bettgestelle / Schränke und Regale / Tische und Stühle / Teppiche / Große Elektrogeräte, zum Beispiel Waschmaschinen / Andere Möbel | Total of at least 1 |
| Running total | Displayed text | "Insgesamt: 3 von 12 Stücken" | n/a |
| Bemerkung (freiwillig) | Multi-line text, up to 300 characters | "Zum Beispiel: Das Sofa ist länger als zwei Meter." | No |

### Termin
| Label | Kind | Hint / options | Required |
|---|---|---|---|
| Wählen Sie einen Abholtag | One choice from the next five available dates supplied by the service | "Wir kommen zwischen 6 und 15 Uhr." Format: "Dienstag, 12. Januar 2027" | Yes |
| Wo stellen Sie den Sperrmüll hin? | One choice | Am Gehweg direkt vor dem Haus / An der nächsten befahrbaren Straße | Yes |

Under the second question, always visible: "Stellen Sie den Sperrmüll frühestens am Vorabend ab 18 Uhr hinaus. Der Gehweg muss frei bleiben."

If no date is available, replace the date question with: "Zurzeit sind keine Termine frei. Neue Termine erscheinen jeden Montag. Telefonisch erreichen Sie uns unter 02555 0170." and do not offer the submit button.

### Kontakt
| Label | Kind | Hint / options | Required |
|---|---|---|---|
| Vor- und Nachname | Text | none | Yes |
| E-Mail-Adresse | Email | "An diese Adresse senden wir die Bestätigung." | Yes |
| Telefonnummer (freiwillig) | Phone | "Nur für Rückfragen am Abholtag" | No |
| Erinnern Sie mich am Tag vor der Abholung per E-Mail | Single tick box, ticked by the resident | none | No |
| Ich habe gelesen, was nicht mitgenommen wird | Single tick box | none | Yes |

**Privacy line above the button:** "Wir nutzen Ihre Angaben nur für diese Abholung und löschen sie nach 12 Monaten." followed by the link "Datenschutzerklärung".

**Button:** Abholung verbindlich anmelden. While sending: "Wird gesendet".

## Error messages
Summary heading: **Bitte prüfen Sie Ihre Angaben**

| Case | Message |
|---|---|
| Straße empty | Geben Sie die Straße an |
| Hausnummer empty | Geben Sie die Hausnummer an |
| Hausnummer without a digit | Die Hausnummer muss mit einer Ziffer beginnen, zum Beispiel 14 a |
| Postleitzahl empty | Geben Sie die Postleitzahl an |
| Postleitzahl not five digits | Die Postleitzahl muss aus fünf Ziffern bestehen |
| Role not chosen | Wählen Sie aus, in welcher Rolle Sie den Sperrmüll anmelden |
| Total is 0 | Geben Sie mindestens ein Stück an |
| Total over 12 | Sie haben mehr als 12 Stücke angegeben. Verringern Sie die Anzahl. |
| A quantity is not a whole number from 0 to 12 | Geben Sie bei „[Art]“ eine ganze Zahl von 0 bis 12 ein |
| Remark too long | Die Bemerkung darf höchstens 300 Zeichen lang sein |
| Date not chosen | Wählen Sie einen Abholtag |
| Placement not chosen | Wählen Sie, wo Sie den Sperrmüll hinstellen |
| Name empty | Geben Sie Ihren Vor- und Nachnamen an |
| Email empty | Geben Sie Ihre E-Mail-Adresse an |
| Email invalid | Geben Sie eine gültige E-Mail-Adresse ein, zum Beispiel name@beispiel.de |
| Phone invalid | Geben Sie eine gültige Telefonnummer ein, zum Beispiel 0170 1234567 |
| Confirmation not ticked | Bestätigen Sie, dass Sie gelesen haben, was nicht mitgenommen wird |

## Validation rules
- Trim spaces at both ends of text answers. Hausnummer: starts with a digit, at most 8 characters.
- Quantities: an empty box counts as 0. The total updates as numbers change.
- Phone, if given: 6 to 15 digits; spaces, hyphens, slashes and a leading plus allowed.
- Validate on submit.

## Refusal
After a valid submit the service may refuse. All answers stay in place.
- **Address outside the area:** heading "Diese Adresse gehört nicht zu unserem Gebiet", text "Wir holen Sperrmüll nur in Auental ab. Prüfen Sie Straße und Postleitzahl oder fragen Sie Ihre Gemeinde."
- **Two collections already used:** heading "Für diesen Haushalt sind in diesem Jahr keine Abholungen mehr möglich", text "Sie können Ihren Sperrmüll kostenlos zum Wertstoffhof in der Industriestraße 12 bringen."
- **Date taken meanwhile:** "Dieser Termin ist inzwischen vergeben. Wählen Sie bitte einen anderen Abholtag." Refresh the dates and clear only the chosen date.
- **Technical fault:** heading "Ihre Anmeldung wurde nicht gesendet", text "Es gab ein technisches Problem. Ihre Angaben sind noch da. Versuchen Sie es bitte noch einmal."

## Saving
There is no save-for-later: the form takes about three minutes. Do not offer or imply one. A booking exists only after success.

## Success
The form is replaced by:
**Ihre Abholung ist angemeldet.** "Wir kommen am **[Dienstag, 12. Januar 2027]** zwischen 6 und 15 Uhr. Ihre Auftragsnummer ist **[SP-00000]**. Die Bestätigung haben wir an [E-Mail] gesendet."
Summary rows: Adresse / Sperrmüll (kinds with quantity above 0) / Stellplatz.
**Termin absagen:** "Bis zwei Tage vorher können Sie über den Link in der E-Mail absagen."
Link: "Weitere Abholung anmelden".

## Requirements
1. All visible text is the German copy given, including errors, button states and any text only screen readers receive, and the page declares German as its language.
2. The list of items not taken is visible before the first question without opening anything.
3. The four question groups appear in the order Abholadresse, Ihr Sperrmüll, Termin, Kontakt, each with a heading.
4. Each of the seven kinds has its own labelled quantity from 0 to 12, starting at 0, which can be typed as well as changed any other way offered.
5. The total updates when a quantity changes and is announced politely to screen readers.
6. A total of 0 or above 12 prevents submission with the message given.
7. Up to five dates are shown with weekday, day, month name and year in German, and only one can be chosen.
8. With no dates available, the replacement message appears and the submit button is absent.
9. Invalid submission shows the summary, moves focus to it, links each message to its field, and repeats the message beside the field.
10. A date taken in the meantime clears only the date, offers refreshed dates, and keeps every other answer.
11. The other three refusals show the exact heading and text, distinct from field errors, with answers kept.
12. Neither tick box is ticked in advance; only the reading confirmation is required.
13. The confirmation shows date, order number, email, address, only the kinds booked with their quantities, and placement; focus moves to its heading.
14. At 320 px wide the long German words and labels wrap without being cut off or causing sideways scrolling, and quantities stay beside or directly beneath their labels.
15. All text meets a contrast ratio of at least 4.5:1, and the form is fully usable by keyboard with a visible focus indicator.
