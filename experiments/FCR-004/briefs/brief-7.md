# Brief 7: School group visit request, science museum (Spanish)

## Purpose
Teachers currently book school visits by phone and email, and staff retype everything. This page lets a teacher request a guided visit for one group. It is a request: the museum's education team confirms the place by email within 3 working days. No payment is taken.

## Audience
Primary and secondary teachers and school administrators in Spain. Many fill it in at a school computer between lessons, others on a phone. They know their group size and preferred dates but may not have every pupil's needs to hand. All user-facing copy is in Spanish, formal address ("usted"). The page language must be declared as Spanish.

## Structure
One page, four headed sections, one submit button. No account needed.

## Copy

**Title:** Solicitar una visita escolar

**Intro:** Rellene este formulario para solicitar una visita guiada al Museo de la Ciencia para un grupo de su centro. Tardará unos 5 minutos. Le confirmaremos la reserva por correo electrónico en un plazo de 3 días laborables.

**Note under intro:** Todos los campos son obligatorios, salvo los marcados como «opcional».

### Section 1: Su centro

| Label | Kind | Hint | Required |
|---|---|---|---|
| Nombre del centro | Short text | — | Yes |
| Localidad | Short text | — | Yes |
| Tipo de centro | One choice, all visible: Público / Concertado / Privado | — | Yes |

### Section 2: El grupo

| Label | Kind | Hint | Required |
|---|---|---|---|
| Nivel educativo | Choice from a list | — | Yes |
| Número de alumnos | Whole number | Entre 10 y 30. Si su grupo es mayor, envíe una solicitud por cada grupo. | Yes |
| Número de acompañantes adultos | Whole number | Se necesita al menos un adulto por cada 15 alumnos. | Yes |

Options for Nivel educativo, preceded by the empty prompt "Seleccione un nivel":
- 1.º y 2.º de Primaria
- 3.º y 4.º de Primaria
- 5.º y 6.º de Primaria
- 1.º y 2.º de ESO
- 3.º y 4.º de ESO
- Bachillerato
- Formación Profesional

### Section 3: La visita

| Label | Kind | Hint | Required |
|---|---|---|---|
| Actividad | One choice, each with a short description | — | Yes |
| Fecha preferida | Date | De martes a viernes, con un mínimo de 14 días de antelación. | Yes |
| Fecha alternativa (opcional) | Date | Por si la primera fecha no está disponible. | No |
| Hora de inicio | One choice, all visible: 9:30 / 11:00 / 12:30 | La visita dura 90 minutos. | Yes |
| Idioma de la visita | One choice, all visible: Castellano / Inglés / Francés | — | Yes; Castellano preselected |

Options for Actividad:
- **El cuerpo humano**: Recorrido por la sala de anatomía con modelos interactivos.
- **Energía en movimiento**: Experimentos sencillos sobre electricidad y magnetismo.
- **Un viaje por el sistema solar**: Sesión en el planetario y visita a la sala del espacio.

**Necesidades del grupo (opcional)**. Several may be chosen. Hint: Marque todas las que correspondan.
- Acceso en silla de ruedas
- Intérprete de lengua de signos
- Bucle magnético para audífonos
- Espacio tranquilo para descansar
- Zona para comer el almuerzo

**Comentarios (opcional)**. Long text, up to 500 characters. Hint: Cuéntenos cualquier otra cosa que debamos saber. No incluya nombres ni datos médicos de los alumnos.
Remaining count: "Le quedan {n} caracteres"

### Section 4: Persona de contacto

| Label | Kind | Hint | Required |
|---|---|---|---|
| Nombre y apellidos | Short text | — | Yes |
| Correo electrónico | Email | Le enviaremos aquí la confirmación. | Yes |
| Teléfono | Telephone | Por ejemplo, 612 345 678. | Yes |

**Checkbox (optional, unticked):** Quiero recibir por correo electrónico el programa educativo del museo

**Privacy text above button:** Usaremos sus datos solo para gestionar esta solicitud. Consulte nuestra [política de privacidad].

**Button:** Enviar solicitud
**Button while sending:** Enviando…

## Validation and error messages
Checked on submit. After a failed submit, a corrected field clears its error when the user leaves it.

| Field | Rule | Message |
|---|---|---|
| Nombre del centro | Not empty | Escriba el nombre del centro |
| Localidad | Not empty | Escriba la localidad del centro |
| Tipo de centro | One chosen | Seleccione el tipo de centro |
| Nivel educativo | One chosen | Seleccione el nivel educativo del grupo |
| Número de alumnos | Not empty | Escriba el número de alumnos |
| Número de alumnos | Whole number, 10 to 30 | El número de alumnos debe estar entre 10 y 30 |
| Acompañantes | Not empty | Escriba el número de acompañantes adultos |
| Acompañantes | At least 1 up to 15 pupils, at least 2 from 16 to 30 | Para {n} alumnos se necesitan al menos {m} acompañantes adultos (when m is 1: "se necesita al menos 1 acompañante adulto") |
| Actividad | One chosen | Seleccione una actividad |
| Fecha preferida | Not empty | Indique la fecha preferida |
| Either date | Real date | Escriba una fecha válida, por ejemplo, 15/04/2027 |
| Either date | Tuesday to Friday | Elija un día de martes a viernes |
| Either date | At least 14 days after today | Elija una fecha a partir del {fecha} |
| Fecha alternativa | Different from preferred | La fecha alternativa debe ser distinta de la fecha preferida |
| Hora de inicio | One chosen | Seleccione la hora de inicio |
| Comentarios | 500 characters at most | Los comentarios no pueden superar los 500 caracteres |
| Nombre y apellidos | Not empty | Escriba su nombre y apellidos |
| Correo electrónico | Contains a plausible address | Escriba un correo electrónico válido, por ejemplo, nombre@centro.es |
| Teléfono | 9 digits, spaces ignored, optional +34 | Escriba un teléfono de 9 cifras |

**Error summary heading:** Hay errores en el formulario
**Error summary text:** Revise los siguientes campos:

## Refusal, saving and success
- **Refused by validation:** nothing is sent; the summary appears above the form and lists each error; every answer stays.
- **Date taken (server refuses):** beside Fecha preferida: "Esta fecha ya no está disponible a las {hora}. Elija otra fecha u otra hora." All answers stay.
- **Sending fails:** message at the top: "No hemos podido enviar su solicitud. Sus respuestas siguen aquí. Inténtelo de nuevo en unos minutos o llámenos al 900 555 014." The button works again.
- **Saving:** no draft is saved. Leaving the page with answers entered triggers the browser's normal warning.
- **Success:** the form is replaced by the confirmation.

**Confirmation title:** Hemos recibido su solicitud
**Confirmation text:** Su número de solicitud es **{referencia}**. Hemos enviado una copia a {correo}.
**Next steps heading:** Qué ocurre ahora
1. Comprobaremos la disponibilidad de la fecha que ha elegido.
2. Le escribiremos en un plazo de 3 días laborables para confirmar la visita.
3. Si la fecha no está disponible, le propondremos una alternativa.

**Note:** La visita no está confirmada hasta que reciba nuestro correo.
**Button:** Solicitar otra visita (opens an empty form)

## Requirements
1. The page and all copy, including errors and the date display, are in Spanish exactly as given, and the document language is declared as Spanish.
2. The four sections appear in order, each with a real heading.
3. Every field has a persistent visible label; optional fields carry "(opcional)", and required fields are programmatically marked as required.
4. Each activity shows its name and description, and only one can be chosen; the whole option, description included, is selectable.
5. Castellano is preselected as the visit language; no other required choice is preselected.
6. A group of 16 or more pupils with one adult is refused with the message giving the right numbers; 15 pupils with one adult is accepted.
7. Dates are entered and shown as day/month/year; Saturday, Sunday, Monday and any date under 14 days away are refused with their own messages.
8. An alternative date equal to the preferred date is refused; leaving it empty is accepted.
9. The comments field shows the characters remaining, and text over 500 is flagged rather than silently cut.
10. Submitting with errors sends nothing, moves focus to the error summary, and each summary item links to its field.
11. Each field error appears beside its field in text, not by colour alone, and is announced with the field by a screen reader.
12. While sending, the button reads "Enviando…" and a second press does not create a second request.
13. When sending fails or the date has gone, the given message is shown and announced, and no answer is lost.
14. On success the confirmation replaces the form, receives focus, and shows the reference, the email address and the three next steps.
15. At 320 px wide there is one column, no sideways scrolling, targets at least 44 px high, and numeric, email and telephone keyboards appear for the matching fields.
