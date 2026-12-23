# Task: last stone

A turn-based game for one person against the computer: fifteen stones in a row, take
one, two or three on your turn, and whoever takes the last stone loses the round.
First to three rounds wins the match. This is an original game; do not imitate any
existing game's look. The engine drives it (see Behaviour).

## Design intent

It should feel like playing, not filling in a form. The stones are the centre of the
screen: big, round, easy to press with a thumb, each showing its number. A picked
stone looks lifted and says "Picked" in words; a stone that has gone leaves its place
visible and says "Taken" and by whom; a stone that cannot be picked right now looks
unavailable. None of these differences is colour alone. The scores read as a
scoreboard: one line per player, numbers in a right-hand column, and whose turn it is
can be seen at a glance. Winning and losing look and read differently. Nothing depends
on hover or animation. On a phone the stones wrap into even rows, and neither they nor
a long player name widens the page.

## What the screen has

- Page heading from `gameTitle`; the sentences `ruleLine`, `roundLabel` and
  `turnLabel`.
- "Scores": one entry per item of `players`: `plName`, "Rounds won" `plRounds`,
  "Points" `plPoints`, and `plLastMove`; the one with `plTurn` true is exposed as the
  current player and says "Playing now".
- Exactly one of `inPlay`, `roundOver`, `matchOver` is true.
- While `inPlay`:
  - The stones, one per item of `stones`, named by `snName`. Each can be picked or put
    back (`stones:pick`); it is exposed as pressed while `snPicked` and says "Picked".
    While `snTaken` it cannot be pressed and says "Taken" with `snTakenBy`. While
    `snBlocked` it cannot be pressed.
  - The sentence `pickSummary`. "Stones left": `leftLabel`, also drawn as a bar from
    `leftShare` (a number from 0 to 100).
  - While `yourTurn`: "Take stones" (`stones:take`), unavailable while `takeBlocked`,
    with `takeReason`; "Put all back" (`stones:clear`), unavailable while
    `nonePicked`.
  - While `waiting`: `waitingMessage`, and nothing can be taken.
  - "Hint" (`stones:hint`), a toggle exposed as pressed while `hintOn`; while
    `hintOn`, the sentence `hintText`.
- While `roundOver`: `roundMessage` as a heading, with tone `roundTone` (one of ok,
  attention, blocked, unknown), and "Next round" (`stones:next`). `roundWon` or
  `roundLost` says which; they must differ in more than colour.
- While `matchOver`: `overMessage` as a heading, with tone `overTone`, the sentence
  `finalScore`, and "Play again" (`stones:again`). `youWon` or `youLost` says which;
  they must differ in more than colour.
- "Moves": one entry per item of `moves`, newest first (`mvText`). While `noMoves`:
  "No moves yet."
- A polite live region with `announcement`.
