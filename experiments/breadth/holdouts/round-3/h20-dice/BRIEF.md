# Task: dice turn

One turn of a dice game for two to four players: roll five dice up to three times,
hold the ones you want, then score a row of the sheet. This is an original game; do
not imitate any existing game's look. The engine drives it (see Behaviour).

## Design intent

It should feel like playing, not filling in a form. The five dice are the centre of
the screen: big, square, each showing its number as a numeral. A held die looks
set aside and says "Held" in words; the difference must not be colour alone. The
score sheet reads as a sheet: rows of the same height, scores in a right-hand
column, taken rows visibly finished. Whose turn it is can be seen at a glance.
Nothing depends on hover or animation. On a phone the dice stay in one row if they
fit at a comfortable size, and nothing widens the page.

## What the screen has

- Page heading from `gameTitle`; the sentences `turnLabel` and `rollLabel`.
- "Players": one entry per item of `rivals`: `rvName`, `rvScore`; the one with
  `rvTurn` true is exposed as the current player and says "Playing now".
- Exactly one of `inPlay`, `over` is true.
- While `inPlay`:
  - While `notRolledYet`: "Roll to start your turn."
  - While `hasDice`: the dice, one per item of `dice`: its number `dieValue`, named
    by `dieName`; each die can be held or released (`game:hold`), and is exposed as
    pressed while `dieHeld` and says "Held". The sentence `heldSummary`.
  - While `tumbling`: say "Rolling".
  - "Roll dice" (`game:roll`), unavailable while `rollBlocked`, with `rollReason`.
    While `mustScore`: "Choose a row to score."
  - "Score sheet": one row per item of `sheet`: `scName`, `scHow`. While `scTaken`:
    its score `scValue` and the word "Scored". While `scOpen`: `scOffer` and "Score
    here" (`game:score`), named so each is distinguishable. Then "Total" `total`.
- While `over`: `overMessage` as a heading and "Play again" (`game:again`). `youWon`
  or `youLost` says which; they must differ in more than colour.
- "This turn": one entry per item of `story`, newest first (`evText`).
- A polite live region with `announcement`.
