# Notes: card encounter

`./forma-check` exits 0 (0 errors, 0 warnings). The page was not rendered in a
browser or run against an engine here; layout claims below come from reading the
Forma CSS, not from looking at it.

## Forma components used

| Part | Component |
| --- | --- |
| Page frame | `forma-skip-link`, `main`, `forma-container`, `forma-stack`; `data-forma-type="application"` on `body` |
| Heading, encounter text, round | `h1`, `forma-lead`, plain paragraph |
| Table layout | `forma-switcher`: game table in `__primary`, log in `__secondary` (drops below on narrow screens) |
| Opponent | `forma-surface` (sunken) section, `h2` = `foeName` |
| Your resources | `forma-key-value-list`; "Low" is a `forma-status-lozenge` (`data-state="attention"`) |
| Rolling | `forma-spinner` with the text "Rolling" |
| Roll result | `forma-surface` (raised) headed by `rollLabel`; dice are a `forma-badge-list`, each badge holding the number as text plus the word "kept" or "dropped"; "Total" / `rollTotal` / `rollOutcome` in a `forma-metric-card` |
| Your hand | `forma-choice-group` fieldset of `forma-choice` radio cards |
| Hint and actions | paragraph, `forma-actions` with native buttons |
| Ended | `forma-surface` (raised), `forma-status-lozenge` "Won" (`ok`) or "Lost" (`blocked`), `h2` = `endMessage`, "Play again" |
| What happened | `forma-timeline` |
| Announcement | `p role="status" aria-live="polite"`, `forma-visually-hidden` |

Source order top to bottom: opponent, resources, roll, hand, actions.

## How the hand works

Each card is a native radio in one group (`name="hand-card"`): `data-event="game:select"`
fires on change, `data-bind-checked="cdSelected"` exposes the selected card,
`data-bind-disabled="cdUnplayable"` makes an unplayable card unchoosable, and the
reason is shown inside the card (so it is part of the card's accessible name).
Selection shows as the filled radio mark as well as the colour change.

## Left out (missing Forma capability)

- **Sideways-scrolling row of equal-size cards.** Forma has no horizontal card
  scroller/reel. The only horizontally scrolling grid is `forma-lane-board`, whose
  lanes are board columns of work items, not selectable cards; `forma-bounded-overflow`
  scrolls only content that is already wider than its box. The hand is therefore a
  vertical stack of equal-width cards whose heights follow their text.
- **Cost in a corner of the card.** `forma-choice` has no corner slot; the cost is a
  line under the name ("Cost: 1 focus").
- **Primary emphasis on "Play card" / "Play again".** The checker accepts
  `data-forma-variant="primary"` only on `forma-button` (`a`/`label`), not on a native
  `button`, so all buttons have the default look.
- **A die face.** No dice component; dice are badges with a text number.
- **A dramatic treatment for the roll.** Only a raised surface and the metric-card
  value size; nothing more theatrical exists in Forma for this.

## Text added that the brief did not give

- "Skip to main content" (skip link)
- "Card encounter" (document `<title>`)
- "Game table" (accessible name of the switcher section)
- "Dice" (accessible name of the dice list)
- "Won" / "Lost" (the brief says the end state "says which" but gives no words)
- "Cost:" and "focus" around `cdCost` (my reading of "labelled as a cost, in focus")

## Unsure about

- Whether the engine applies `data-bind-checked` / `data-bind-value` on radios inside
  `data-each` the way I assume, and identifies the item for `game:select` from an
  input's change event (the brief says it does for items in general).
- `forma-spinner` is used without the pattern's `role="status"`, because the page's
  own live region already announces "Rolling"; two status regions would say it twice.
- The live region is visually hidden: in the example states `announcement` repeats
  text already visible (`rollOutcome`, "Rolling"). If it can carry text shown nowhere
  else, it should be made visible.
- `rolling` / `rolled` are nested inside the `playing` block, as the brief lists them.
- A disabled radio is skipped by keyboard focus, so a keyboard user reaches an
  unplayable card's reason only by reading, not by tabbing to it.
