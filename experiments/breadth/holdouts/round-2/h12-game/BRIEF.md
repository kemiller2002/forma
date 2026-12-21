# Task: card encounter

One turn of a single-player card game: an opponent, the player's resources, a hand
of cards, a dice roll and its result. This is an original game; do not imitate any
existing game's look. The engine drives it (see Behaviour).

## Design intent

It should feel like a game table, not a form: the opponent at the top, the hand at
the bottom, the result of a roll as the dramatic moment in between. Cards look like
cards: a name, a cost in a corner, a type, and rules text, all the same size, in a
row that scrolls sideways inside itself on a phone without widening the page. The
selected card is obvious without colour. A card that cannot be played says why.
Dice show their numbers as text, not only as pips, and which dice were kept. Nothing
depends on hover or on animation.

## What the screen has

- Page heading from `encounterTitle`, the paragraph `encounterText`, and the
  sentence `roundLabel`.
- The opponent: `foeName`, `foeHealth`, `foeIntent`.
- "Your resources": one entry per item of `resources`: `rsLabel`, `rsValue` "of"
  `rsMax`; while `rsLow` is true the entry says "Low" as well.
- Exactly one of `playing`, `ended` is true.
- While `playing`:
  - "Your hand": one card per item of `hand`: `cdName`, `cdCost` (labelled as a
    cost, in focus), `cdType`, `cdText`. Choosing a card selects it (`game:select`);
    the card with `cdSelected` true is exposed as selected. While `cdUnplayable` is
    true the card shows `cdReason` and cannot be chosen.
  - The sentence `playHint`; "Play card" (`game:play`), unavailable while
    `cannotPlay`; "Roll dice" (`game:roll`), unavailable while `cannotRoll`; "End
    turn" (`game:end-turn`).
  - While `rolling`: say "Rolling".
  - While `rolled`: the roll, headed by `rollLabel`: one die per item of `dice`
    showing `dcValue`, and saying "kept" while `dcKept` or "dropped" while
    `dcDropped`; then "Total" `rollTotal` and the sentence `rollOutcome`.
- While `ended`: `endMessage` as a heading and "Play again" (`game:restart`). `won`
  or `lost` says which; the two must differ in more than colour.
- "What happened": one entry per item of `log`, newest first (`lgText`).
- A polite live region with `announcement`.
