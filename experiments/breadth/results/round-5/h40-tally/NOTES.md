# NOTES

`./forma-check` exits 0 (0 errors, 0 warnings). Not viewed in a browser; nothing here was checked visually.

## Forma components used

- Page frame: `forma-app-shell` (main only), `forma-skip-link`, `forma-stack`, `forma-section`.
- Heading, `ruleLine`, `turnLabel`: plain `h1`, `p`, `p > strong`.
- The call: `forma-metric-card` (label holds the `h2` "The call", value `callNumber`, context `callNote`).
- Tiles: `forma-tile-row` (`data-forma-size="large"`, `data-forma-pressed="lift"`) of `forma-tile` buttons with `data-forma-face="text"`. Face = `tlNumber`, label = `tlState`, `tlName` as visually hidden text at the start of the button.
  - Free / picked / blocked: one button, `data-event="call:pick"`, `aria-pressed` from `tlPicked` (doubled border, tint, lift), `disabled` from `tlBlocked` (dashed, hatched).
  - Yours, out of play: disabled tile (dashed, hatched). Held by another: disabled tile with `data-forma-taken="true"` (solid face).
  - Game over: every tile is statically `disabled`; `data-forma-taken` bound to `tlHeld`.
- `pickSummary`: `forma-status-lozenge` `data-forma-variant="sentence"`, `data-state` bound to `pickTone`.
- Tiles left: `forma-meter` (`value` from `leftShare`) labelled by the "Tiles left: `leftLabel`" paragraph.
- Actions: `forma-actions` with native buttons; "Keep tiles" is `data-forma-variant="primary"`, described by the `keepReason` paragraph.
- Hint: native button with `aria-pressed` bound to `hintOn`; `hintText` paragraph.
- Game over: `forma-alert`, `data-state` bound to `overTone`, `forma-alert__title` `h2` = `overMessage`, `finalScore`, "Play again" (primary).
- Scores: `forma-table` in `forma-table-region`; `tr aria-current` bound to `plTurn`; "Playing now" as a sentence `forma-status-lozenge`; numbers end-aligned with `data-forma-cell="keep"`.
- Moves: plain `ul`; "No moves yet." paragraph while `noMoves`.
- Live region: `forma-visually-hidden` paragraph, `role="status"` `aria-live="polite"`.

## Text added only to name things for assistive technology

- "Skip to main content" (skip link).
- "Tiles" (`aria-label` of the tile list, both in play and game over).
- "Player" (column header of the score table; visible).
- `<title>` "Make the call" (static copy of the game title).
- Decorative, `aria-hidden` alert icons: "✓" while `youWon`, "×" while `youLost`.

## Left out, and the missing capability

- **Even rows of tiles.** `forma-find` documents `--forma-tile-count` on `forma-tile-row`, but the checker rejects it (FORMA-P004 "no component in scope reads"). Left out. The row therefore uses its default of 5 columns: 18 tiles lay out 5/5/5/3, not even rows of 6 (or 3 x 6 / 2 x 9).
- **"Yours" look.** `forma-tile` has pressed, taken (solid) and disabled (hatched) only. A tile you hold looks the same as an out-of-play or blocked one; only the word ("Yours") differs.
- **"Turned over" look for out of play.** No such tile state in Forma. It is hatched/dashed with the words "Out of play", and still shows its number.
- **Pressed look on a text button.** Forma draws `aria-pressed` only on `forma-icon-button`, `forma-tile` and frames. "Hint" exposes `aria-pressed` but looks the same on and off; the visible difference is the hint sentence appearing.
- **`tlHolder`** is not bound separately: the tile label is `tlState`, which in every state file already reads "Held by <holder>". Binding both would repeat the name.

## Unsure about

- **Disabling tiles.** One element takes one `data-bind-disabled`, there is no negation, and four keys make a tile unpressable. So in play each `li` holds three `data-if` templates (yours / held / out: static disabled tile) plus the interactive tile, which is hidden by `data-bind-hidden` for those three states (two wrapper `div`s for `tlMine`, `tlHeld`; the button itself for `tlOut`). This relies on the states being mutually exclusive, as in all state files. A single "cannot press" key in the contract would remove this.
- Game-over tiles are all statically disabled, so a tile left free at game over would show hatched with its state word; the state files have none.
- Win and lose differ by heading text, icon glyph and `data-state` (from `overTone`); both use `role="status"`.
- `plLastMove` has no label in the brief; it sits as `small` text under the player name in the row header, after "Playing now".
- Long player name: relies on the table cell wrapping and `forma-table-region` scrolling inside itself; not measured at 320px.
- `aria-current` on the row receives "true"/"false" from `plTurn`.
- `h2` inside `forma-metric-card__label` passed the checker but is not in the pattern.
- Empty `ul` remains in "Moves" while there are no moves.
