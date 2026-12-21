# Task: tool library catalogue

The public catalogue page of a community tool library, where members see what can
be borrowed and reserve it. The engine drives it (see Behaviour).

## Design intent

The page is a board for counter staff who scan it all day. Hierarchy: compact
type throughout, with the page title little larger than a section heading and
`intro` no bigger than body text, kept to one short block; the list, not the
featured tool, is the main thing on the screen. Density: tight spacing between
and inside sections, so that at 1280 by 800 px the first screen shows the title,
the category choice, `listSummary`, the featured tool and at least five rows of
the list. Organisation: at 1280 px the tools are a table with a header row and
aligned columns for name, make, category, kept at, loan, deposit, condition,
status, next free and action; text columns align left, the long name wraps inside
its own column without pushing the others out of line, and each row's action sits
in the same column. Statuses are compact labels of the same small size, coloured
by tone and always carrying the word. Composition: the tool of the month is
reduced to a compact banner above the table or a narrow side panel beside it, no
taller than about a quarter of the screen at 1280 px, with its facts in one
tight labelled group. Imagery: the image is a thumbnail inside that banner or
panel (no more than about a fifth of the content width), never full width. The
category choice and `listSummary` sit together directly above the table like a
toolbar; the request form is compact, with its fields side by side at 1280 px
where they fit. Boxes and tinted surfaces are allowed where they help group
things. Phone (320 px): each row becomes a stacked record, name first, then each
field with its label, then status and action; the table does not scroll
sideways, the header row is not shown as a row, the thumbnail stays small, and
spacing stays tight.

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
