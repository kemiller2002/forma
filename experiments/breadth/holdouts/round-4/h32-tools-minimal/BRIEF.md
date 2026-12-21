# Task: tool library catalogue

The public catalogue page of a community tool library, where members see what can
be borrowed and reserve it. The engine drives it (see Behaviour).

## Design intent

The page carries as little chrome as it can. Hierarchy: a small type scale, with
no more than three text sizes on the whole page and the page title only modestly
larger than body text (at 1280 px no more than about twice its size); order,
weight and space show importance, not size. Composition: a single calm column, or
a column with one narrow aside, with wide empty margins at 1280 px; the tool of
the month is not a hero: its image is small or secondary (at 1280 px no more
than about a third of the content width, and never above the page title), and its
facts are a plain short list. Surfaces: no boxes, cards, panels, drop shadows or
tinted backgrounds anywhere, including the featured tool, the list, the empty
state and the form; the only lines are hairline rules where rows need telling
apart. Colour: one accent only, used for the main action and for links or the
current category; status tone is shown by its word and a small mark, with no
filled coloured labels. Density: quiet rather than tight, with clear space around
every group. Organisation: the tools are plain rows, each with the name first and
the fields as small labelled text on one or two lines, with the per-tool action a
text-weight control at the end of the row rather than a heavy button; the list is
not a table with a header band. The category choice is the lightest control that
still shows the current choice. Imagery: one small image and no decoration.
Phone (320 px): the same plain rows stack their fields under the name, the image
stays small or moves below the featured text, margins stay visible, and nothing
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
