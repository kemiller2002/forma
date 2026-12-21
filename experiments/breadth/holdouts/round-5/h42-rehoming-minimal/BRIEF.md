# Task: animal rehoming centre

The public page of an animal rehoming centre, where people see which animals are
waiting for a home and book a visit to meet one. The engine drives it (see
Behaviour).

## Design intent

The page carries as little chrome as it can. Hierarchy: a small type scale, with
no more than three text sizes on the whole page and the centre title only
modestly larger than body text (at 1280 px no more than about twice its size);
order, weight and space show importance, not size, and `fFigure` is set no
larger than the title. Composition: a single calm column, or a column with one
narrow aside, with wide empty margins at 1280 px and at 768 px; the featured
animal is not a hero: its image is small or secondary (at 1280 px no more than
about a third of the content width, and never above the centre title), the
figure and its caption read as one short line, and the facts are a plain short
list. Surfaces: no boxes, cards, panels, drop shadows or tinted backgrounds
anywhere, including the featured animal, the list, the empty state, the error
message and the form; the only lines are hairline rules where rows need telling
apart. Colour: one accent only, used for the main action, for links and for the
current kind of animal; nothing else is coloured. Statuses are plain words at
body size with a small mark before them that differs by tone, with no box,
outline or filled label. Density: quiet rather than tight, with clear space
around every group. Organisation: the animals are plain rows, each with the
name first and the fields as small labelled text on one or two lines; the
per-animal action is a quiet text-weight control at the end of the row, not a
filled button, and the list is not a table with a header band. The
kind-of-animal choice is a light row of choices in which the current one is
marked (for example by weight and an underline or a tick, not by a filled
shape), and it wraps onto a second line rather than being cut off. The main
action is the one control on the page allowed to be filled. Imagery: one small
image and no decoration. Phone (320 px): the same plain rows stack their fields
under the name with the action last, the image stays small or moves below the
featured text, side margins stay visible, and nothing scrolls sideways.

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
