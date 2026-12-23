# Task: tool library catalogue

The public catalogue page of a community tool library, where members see what can
be borrowed and reserve it. The engine drives it (see Behaviour).

## Design intent

The page reads like a magazine page, not like a catalogue screen. Hierarchy: the
library title is set in large display type, clearly the largest text on the page
and at 1280 px at least three times the size of body text; `intro` follows as a
lead paragraph visibly larger than body text; there are at least four distinct
text sizes from title down to field labels. Composition: the tool of the month is
the dominant thing on the first screen at 1280 px, its image at least half the
content width and its name the second largest text on the page, with its summary
set as a standfirst and its facts as a short quiet line or list beside or under
it; the single main action is the only strongly filled control in that area.
Density: generous, with noticeably more space between sections than a default
page and a text column narrow enough to read comfortably (not full width at
1280 px). Organisation: the tools are a reading list of entries in one main
column, each led by its name as a heading with the fields as running or lightly
labelled text beneath, separated from the next only by a thin rule; no entry sits
in a box, card or tinted panel, and the list is not a table. Typography does the
work: status is a word in the text with a small mark, not a large coloured block.
Imagery: one large image, uncropped in meaning, with nothing laid over it. The
category choice and the request form are quiet and unboxed, and the form sits at
the end like a closing note. Phone (320 px): one column; the title still clearly
the largest text and still wrapping without overflow; the image runs the full
content width above the featured text; rules between entries remain; nothing
scrolls sideways.

You choose the components, layout, tones, density and type treatment that carry
out this intent, using only what the design system ships. You may set
`data-forma-theme` and `data-forma-type` on the root element and `data-forma-density`
where a component supports it, using only values Forma ships. The content and functions
below are the same in every direction and must all be present.

## What the screen has

- Page heading from `libraryTitle` and the paragraph `intro`.
- The tool of the month, featured: `fName`, `fSummary`, the image (`fImage`,
  alternative text `fAlt`, 1200 by 800), the facts "Make" `fMake`, "Loan" `fLoan`,
  "Deposit" `fDeposit`, "Kept at" `fKeptAt`, the status `fStatus` (its tone is
  `fTone`: one of ok, attention, blocked, unknown) and the main action "Reserve
  this tool" (`tools:reserve-featured`).
- "Category": one choice from the list `categories` (`catLabel`; the current one
  has `catSelected` true and must be exposed as the current choice; changing it
  sends `tools:category`); the sentence `listSummary`.
- "Tools to borrow": one entry per item of `tools`, with the name `tlName` and the
  labelled fields "Make" `tlMake`, "Category" `tlCategory`, "Kept at" `tlKeptAt`,
  "Loan" `tlLoan`, "Deposit" `tlDeposit`, "Condition" `tlCondition`, "Status"
  `tlStatus` and "Next free" `tlNextFree`. `tlStatus` is the word to show; the
  separate key `tlTone` carries its tone as one of ok, attention, blocked, unknown
  and is not shown as text. The status must not depend on colour alone. While
  `tlCanReserve`: "Reserve" (`tools:reserve`). While `tlCanQueue`: "Join the
  queue" (`tools:queue`). An item may have neither. Each action is named so that
  it is distinguishable from the same action on the other tools.
- While `noTools`: "No tools in this category." and "Show all tools"
  (`tools:all`).
- "Ask for a tool we do not have": a form (`tools:request`) with "Tool you need"
  (`reqTool`), "Email address" (`reqEmail`; invalid while `reqInvalid`, message
  `reqError`) and "Send request". While `requested`, `requestedMessage` replaces
  the form.
- A polite live region with `announcement`.
