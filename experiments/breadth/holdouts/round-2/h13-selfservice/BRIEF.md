# Task: report a missed bin collection

A council self-service task used mostly on a phone, often outdoors, with one hand.
The engine drives it (see Behaviour).

## Design intent

Designed for a phone first; a desktop gets the same thing in a comfortable centred
column, not a different layout. One question at a time. Every control is easy to hit
with a thumb (at least 44 by 44 CSS px) and the main action of each step is full
width and comes last. Nothing depends on hover. Site navigation hides behind a
"Menu" button so the task has the whole screen. When something goes wrong the person
is told what happened, that nothing is lost, and what to do next, including a way to
phone instead.

## What the screen has

- A header with the name "Kessel Council" and a "Menu" button. `menuOpen` and
  `menuClosed` say which state it is in; the button exposes that. Closed: the button
  sends `self:menu-open`. Open: it sends `self:menu-close` and the navigation, named
  "Services", shows one link per item of `menuLinks` (`mlLabel`, `mlHref`; the one
  with `mlCurrent` true is exposed as the current page).
- While `offline`: "You are offline. Your report is saved on this phone and will be
  sent when you reconnect."
- Page heading "Report a missed bin collection".
- Exactly one of `stageFind`, `stageChoose`, `stageDone` is true. The first two show
  the sentence `stepLabel`.
- While `stageFind`: a form (`self:find`) with "Postcode" (`postcode`), the help text
  "For example KS4 7QD"; while `postcodeInvalid` it is exposed as invalid and shows
  `postcodeError`. "Find address"; while `finding` it is unavailable and says it is
  working.
- While `stageChoose`: a form (`self:report`) with the sentence `foundSummary`;
  "Which address?", one choice from the list `addresses` (`adLabel`, `adSelected`);
  "Which bin was missed?", one choice from the list `bins` (`bnLabel`,
  `bnSelected`); while `chooseInvalid`, the message `chooseError`; "Change postcode"
  (`self:back`); "Report missed collection", unavailable while `cannotReport`; while
  `sending` it says it is working.
- While `failed` (in either stage): `failureMessage`, "Try again" (`self:retry`), and
  a link to phone: "Call " followed by `phoneLabel`, going to `phoneHref`.
- While `stageDone`: heading "Report received"; "Reference" `reference`; the
  sentences `confirmation` and `nextCollection`; "Report another missed collection"
  (`self:restart`).
- A polite live region with `announcement`.
