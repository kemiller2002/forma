# Task: make the call

A turn-based game for one person against two computer players. Eighteen numbered tiles lie on
the table. Each turn a number is called, and the player whose turn it is keeps one, two or three
free tiles that add up to it. When the table is cleared, whoever holds the most tiles wins. This
is an original game; do not imitate an existing one. The engine drives it (see Behaviour).

## Design intent

It should feel like playing, not filling in a form. The tiles are the centre of the screen: big,
square, easy to press with a thumb, each showing its number large. A picked tile looks lifted
and says "Picked"; a tile you hold says "Yours"; a tile another player holds keeps its place and
says who holds it; a tile that is out of play keeps its place, looks turned over and says "Out
of play"; a free tile that cannot be picked right now looks unavailable. None of these
differences is colour alone. The call is the largest thing after the tiles. The scores read as a
scoreboard: one line per player, numbers in a right-hand column, and whose turn it is can be
seen at a glance. Winning and losing look and read differently. On a phone the tiles wrap into
even rows, and neither they nor a long player name widens the page.

## What the screen has

- Page heading from `gameTitle`; the sentences `ruleLine` and `turnLabel`.
- "Scores": one entry per item of `players`: `plName`, "Tiles held" `plTiles`, "Points"
  `plPoints`, and `plLastMove`; the one with `plTurn` true is exposed as the current player and
  says "Playing now".
- Exactly one of `inPlay`, `gameOver` is true.
- While `inPlay`:
  - "The call": `callNumber`, and the sentence `callNote`.
  - The tiles, one per item of `tiles`, named by `tlName` and showing `tlNumber` and the state
    word `tlState`. A tile can be picked or put back (`call:pick`); it is exposed as pressed
    while `tlPicked`. While `tlMine` it is yours and cannot be pressed. While `tlHeld` another
    player holds it; it cannot be pressed and shows `tlHolder`. While `tlOut` it is out of play
    and cannot be pressed. While `tlBlocked` it is free but cannot be pressed.
  - The sentence `pickSummary`, whose tone is `pickTone` (every tone key here is one of ok,
    attention, blocked, unknown). "Tiles left": `leftLabel`, also drawn as a bar from
    `leftShare` (a number from 0 to 100).
  - While `yourTurn`: "Keep tiles" (`call:keep`), unavailable while `keepBlocked`, with
    `keepReason`; "Put all back" (`call:clear`), unavailable while `nonePicked`; "Pass"
    (`call:pass`).
  - While `waiting`: `waitingMessage`, and nothing can be kept.
  - "Hint" (`call:hint`), a toggle exposed as pressed while `hintOn`; while `hintOn`, the
    sentence `hintText`.
- While `gameOver`: `overMessage` as a heading, with tone `overTone`, the sentence `finalScore`,
  and "Play again" (`call:again`). `youWon` or `youLost` says which; they must differ in more
  than colour. The tiles still show, and none can be pressed.
- "Moves": one entry per item of `moves`, newest first (`mvText`). While `noMoves`: "No moves
  yet."
- A polite live region with `announcement`.
