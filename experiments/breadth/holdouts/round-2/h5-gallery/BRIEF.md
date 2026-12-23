# Task: studio portfolio

A gallery of a design studio's projects, with a detail view. The engine drives it (see Behaviour).

## Design intent

The pictures are the content. Images have different shapes (landscape, portrait,
square) and must keep their own proportions: no cropping, no stretching. The grid
feels composed, not like a table. Titles and clients are secondary to the images but
always readable. On a phone the gallery is one column. The detail view gives the
image as much room as the screen allows.

## What the screen has

- Page heading "Selected work" and the sentence from `intro`.
- A discipline filter with four choices: "All", "Identity", "Interiors", "Print"
  (`gallery:filter-all`, `gallery:filter-identity`, `gallery:filter-interiors`,
  `gallery:filter-print`). The current one comes from `filterAll`, `filterIdentity`,
  `filterInteriors`, `filterPrint` and is exposed as current. The sentence from
  `resultSummary` follows the filter.
- Exactly one of `loading`, `browsing`, `detailOpen` is true.
- While `loading`: say that the work is loading.
- While `browsing`: the gallery, one entry per item of `works`: the image
  (`wImage`, alternative text `wAlt`; `wShape` is the word "landscape", "portrait"
  or "square": landscape images are 1200 by 800, portrait 800 by 1200, square 1000 by
  1000), `wTitle`, `wClient`, `wYear`, `wDiscipline`. Each entry opens its detail
  (`gallery:open`); the whole entry is one clear target with one accessible name.
  While `noWorks` is true there are no entries: say "No work in this discipline yet."
  and offer "Show all work" (`gallery:filter-all`).
- While `detailOpen`: heading from `dTitle`; the image (`dImage`, `dAlt`); the facts
  "Client" `dClient`, "Year" `dYear`, "Discipline" `dDiscipline`; the paragraph
  `dSummary`; "Credits", from the list `credits` (`crRole`, `crName`); the sentence
  `dPosition`; "Previous project" (`gallery:previous`, unavailable while `dFirst`),
  "Next project" (`gallery:next`, unavailable while `dLast`) and "Back to all work"
  (`gallery:close`).
- A polite live region with `announcement`.
