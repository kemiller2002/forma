# Notes: Last stone

`./forma-check` exits 0 (0 errors, 0 warnings).

## Forma components used

| Part | Component |
| --- | --- |
| Page frame, skip link, main landmark | `forma-app-shell` (`__alerts`, `__main`), `forma-skip-link` |
| Polite live region (`announcement`) | `forma-app-shell__alerts` section with `aria-live="polite"` |
| Vertical rhythm | `forma-stack` |
| Stones | `forma-tile-row` (`data-forma-size="large"`, default five per row, so 15 stones make three even rows at every width) and `forma-tile` with `forma-tile__face` / `forma-tile__label` |
| Stones left bar | `forma-meter` (native `meter`, value from `leftShare`, labelled by the "Stones left" sentence) |
| Take stones / Put all back / Hint / Next round / Play again | native buttons in `forma-actions`; `data-forma-variant="primary"` on the one main action of each state |
| Round over, match over | `forma-operation-status` (symbol, heading, actions) with a `forma-status-lozenge` whose `data-state` is bound to `roundTone` / `overTone` |
| Scores | `forma-table` in `forma-table-region`, `data-forma-narrow="stack"`, numbers `data-forma-align="end"`, current player row `aria-current="true"` plus a `forma-status-lozenge` "Playing now" |
| Moves | plain `ul` under an `h2` |

## How the states are told apart (not by colour alone)

- Picked stone: `aria-pressed="true"` (doubled border, tinted face) and the word "Picked".
- Taken stone: stays in its place as a disabled tile (dashed face) with "Taken" and `snTakenBy`.
- Blocked stone: disabled tile (dashed face), no state word.
- Current player: row start edge and tint from `aria-current`, plus "Playing now".
- Won / lost: different message text, a different symbol (▲ / ▼) chosen by `roundWon`/`roundLost` and `youWon`/`youLost`, and the tone lozenge glyph (✓ / × / ! / ?) from the tone.

## Text added that the brief did not give

For assistive technology only:
- Skip link: "Skip to the game".
- Live region name: "Game announcements".
- In-play section name and stone list name: "Stones".
- Document `<title>`: "Last stone" (static; the visible heading is bound to `gameTitle`).

Visible, and therefore a deviation to judge:
- Scores column headers "Player" and "Last move" (the brief names only "Rounds won" and "Points"). A table needs a header per column, and the stacked phone layout shows each cell's `data-label`.
- Decorative, `aria-hidden` symbols ▲ (won) and ▼ (lost) in the result panel, and the glyphs Forma's lozenge draws itself.

## Left out / could not be done with Forma as shipped

- **Round stones.** `forma-tile` draws a square face; Forma has no round or pill variant for a tile, so the stones are square.
- **Number on the stone's face.** The contract gives only `snName` ("Stone 7"), not a bare number, and the tile face is sized for one glyph (a whole name would overflow it). The face is therefore left empty and the name, number included, is on the label line under it with the state word.
- **"Lifted" look.** The pressed tile has a doubled border and tint; Forma has no raised/shadowed tile state.
- **A visual difference between "taken" and "blocked" faces.** Both are disabled tiles with a dashed face; they differ by the words "Taken by ..." only.
- **Pressed look on the Hint button.** `aria-pressed` is exposed, but Forma only draws a pressed state on tiles and icon buttons, not on a text button. The hint sentence appearing is the visible sign.
- **Tone on the whole result panel.** `forma-alert` / `forma-operation-status` have no tone hook in the CSS (the `data-tone` in the alert pattern is unstyled), so tone is carried only by the small lozenge marker in the heading.
- **Phone-specific stone rows.** `--forma-tile-count` is fixed per row, not responsive; I kept the default 5, so tiles shrink to about 51px at 320px (still over 44px) rather than re-wrapping.

## Unsure about

- A stone that is neither taken nor blocked needs "not taken", and the bindings have no negation. Each item renders the live button with `data-bind-hidden="snTaken"` and, in a `data-if="snTaken"` template, a separate natively disabled button. This assumes the engine sets `hidden` as a boolean property (LIMEN-API says so).
- `data-bind-aria-current="plTurn"` and `data-bind-aria-pressed` write "true"/"false" strings; I assumed that serialisation.
- `data-bind-data-state` for the tone: accepted by the checker, not listed among the brief's examples.
- The tone lozenge in the heading is empty apart from its CSS glyph; how screen readers voice that glyph varies.
- Long labels ("Stone 10 Taken by Marlow") wrap to several lines under a 51px tile on a phone. Not rendered in a browser here; nothing was visually verified.
- When there are no moves the empty list is hidden with `data-bind-hidden="noMoves"`.
- "Scores" is the table caption rather than a heading, to avoid saying it twice.
