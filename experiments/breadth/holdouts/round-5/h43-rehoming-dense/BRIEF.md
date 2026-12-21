# Task: animal rehoming centre

The public page of an animal rehoming centre, where people see which animals are
waiting for a home and book a visit to meet one. The engine drives it (see
Behaviour).

## Design intent

The page is a board for kennel and reception staff who scan it all day.
Hierarchy: compact type throughout, with the centre title little larger than a
section heading and `intro` no bigger than body text, kept to one short block;
the list, not the featured animal, is the main thing on the screen. Density:
tight spacing between and inside sections, so that at 1280 by 800 px the first
screen shows the title, the kind-of-animal choice, `listSummary`, the featured
animal and at least five rows of the list. Organisation: at 1280 px the animals
are a table with a header row and aligned columns for name, breed, age, sex,
size, would suit, kept at, status, visits from and action; text columns align
left, the long name wraps inside its own column without pushing the others out
of line, and every row's action sits in the same column. Statuses are compact
labels of one small size, coloured by tone and always carrying the word.
Composition: the featured animal is reduced to a compact banner above the table
or a narrow side panel beside it, no taller than about a quarter of the screen
at 1280 px, with its four facts in one tight labelled group and `fFigure` with
`fFigureLabel` as a small figure no larger than a section heading. Imagery: the
image is a thumbnail inside that banner or panel (no more than about a fifth of
the content width), never full width. The kind-of-animal choice and
`listSummary` sit together directly above the table like a toolbar; the alert
form is compact, with its two fields side by side at 1280 px. Boxes and tinted
surfaces are allowed where they help group things. Tablet (768 px) and phone
(320 px): each row becomes a stacked record, name first, then each field with
its label, then status and action; at 768 px the records may sit two to a row or
show their fields in two columns, at 320 px they are one column; at neither
width does the list scroll sideways, lose a column or cut text off, and the
header row is not shown as a row. The thumbnail stays small and spacing stays
tight at every width.

You choose the components, layout, tones, density and type treatment that carry
out this intent, using only what the design system ships. You may set
`data-forma-theme` and `data-forma-type` on the root element and `data-forma-density`
where a component supports it, using only values Forma ships. The content and functions
below are the same in every direction and must all be present.

## What the screen has

- Page heading from `centreTitle` and the paragraph `intro`.
- The featured animal, under the label "Longest stay": `fName`, `fSummary`, the
  image (`fImage`, alternative text `fAlt`, 1200 by 800), the figure `fFigure`
  with its caption `fFigureLabel` (read together, for example "112 days waiting
  for a home"), the facts "Breed" `fBreed`, "Age" `fAge`, "With us since"
  `fSince`, "Kept at" `fSite`, the status `fStatus` (its tone is `fTone`: one of
  ok, attention, blocked, unknown) and the main action "Book a visit to meet
  this animal" (`animals:meet-featured`).
- "Kind of animal": one choice from the list `kinds` (`kindLabel`; the current
  one has `kindSelected` true and must be exposed as the current choice; changing
  it sends `animals:kind`); the sentence `listSummary`.
- "Animals waiting for a home": one entry per item of `animals`, with the name
  `anName` and the labelled fields "Breed" `anBreed`, "Age" `anAge`, "Sex"
  `anSex`, "Size" `anSize`, "Would suit" `anSuits`, "Kept at" `anSite`, "Status"
  `anStatus` and "Visits from" `anVisitsFrom`. `anStatus` is the word to show;
  the separate key `anTone` carries its tone as one of ok, attention, blocked,
  unknown and is not shown as text. The status must not depend on colour alone.
  While `anCanVisit`: "Book a visit" (`animals:visit`). While `anCanWait`: "Join
  the waiting list" (`animals:wait`). An item may have neither. Each action is
  named so that it is distinguishable from the same action on the other animals.
- While `noAnimals`: "No animals of this kind are waiting at the moment." and
  "Show all animals" (`animals:all`).
- "Tell me when an animal arrives": a form (`animals:alert`) with "Kind of
  animal you are looking for" (`alertKind`), "Email address" (`alertEmail`;
  invalid while `alertInvalid`, message `alertError`) and "Set up alert". While
  `alertSent`, `alertSentMessage` replaces the form.
- A polite live region with `announcement`.
