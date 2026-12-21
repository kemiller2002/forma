# Task: animal rehoming centre

The public page of an animal rehoming centre, where people see which animals are
waiting for a home and book a visit to meet one. The engine drives it (see
Behaviour).

## Design intent

The page reads like a magazine spread about one animal, with a listing behind
it, and is deliberately not a symmetrical stack of equal blocks. Hierarchy: the
centre title is set in large display type, clearly the largest text on the page
and at 1280 px at least three times the size of body text; `intro` follows as a
strong lead paragraph visibly larger than body text and no wider than about two
thirds of the content width; there are at least four distinct text sizes from
title down to field labels. Composition: at 1280 px the featured animal is the
dominant thing on the first screen and is set off-centre: its image and its text
sit side by side in two columns of clearly unequal width (the image column at
least half as wide again as the text column), and the pair is not centred as a
block, so that one side of the page keeps a wide empty margin. The figure
`fFigure` is a pull figure: set in display type at least as large as the
featured name, with `fFigureLabel` as a small caption beside or under it, and
placed apart from the body text, either out in the side margin or overlapping
an edge of the image, never in line with the facts. The "Longest stay" label is
small and sits above the name like a kicker. `fName` is the second largest
heading on the page, `fSummary` is a standfirst, the four facts are one quiet
short list, and the main action is the only strongly filled control in that
area. Density: generous negative space, with noticeably more room between
sections than a default page, and at 768 px the image and text may still sit
side by side or stack, but the pull figure stays visibly set apart. Organisation:
the animals are a text-led reading list in one column narrower than the full
content width at 1280 px; each entry is led by its name as a heading with the
fields as running or lightly labelled text beneath, and entries are separated
only by thin rules; no entry sits in a box, card or tinted panel, there are no
pictures in the list, and it is not a table. Status is a word in the text with a
small mark, not a filled block. Imagery: one large image with nothing covering
the animal itself. The kind-of-animal choice and the alert form are quiet and
unboxed, and the form sits at the end like a closing note. Phone (320 px): one
column in the order heading, lead, featured animal, kind of animal, list, form,
which is also the order a screen reader meets them at every width; the title is
still clearly the largest text and wraps without overflow; the image runs the
full content width with the pull figure directly beside, over the edge of or
under it; rules between entries remain; nothing scrolls sideways.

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
