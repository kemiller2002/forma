# NOTES — dice turn

## Forma components used

- Page frame: `forma-skip-link`, `<main>` > `forma-container` > `forma-stack`.
- Heading block: native `<header>`, `<h1>` (`gameTitle`), `forma-lead` (`turnLabel`), plain `<p>` (`rollLabel`).
- Live region: `<p role="status" aria-live="polite">` with `forma-visually-hidden` (`announcement`).
- Players: `forma-section`, `forma-grid` list, one `forma-metric-card` per rival (label = name, value = score, context = `forma-status-lozenge` "Playing now"). Current player exposed with `aria-current` bound to `rvTurn` on the list item.
- Dice: `forma-surface` section; dice in a `forma-cluster` group; each die is a `forma-icon-button` (the only Forma control with a styled `aria-pressed` state: thicker border plus tint) with `aria-pressed` bound to `dieHeld`; visible numeral, `dieName` visually hidden inside the button; the word "Held" as text under a held die (`forma-stack`).
- "Rolling": `forma-spinner` (without `role="status"`, because the live region already announces it).
- Roll: `forma-actions` + native button `data-forma-variant="primary"`, `disabled` bound to `rollBlocked`, `aria-describedby` the `rollReason` paragraph. "Choose a row to score." is a `forma-inline-message`.
- Score sheet: `forma-section`, `forma-table-region` + `forma-table`; scores in an end-aligned right-hand column; taken rows show a `forma-status-lozenge` "Scored"; open rows show `scOffer` and a "Score here" button; Total in `<tfoot>`.
- Game over: `forma-surface` with `<h2>` `overMessage`, `forma-status-lozenge`, `forma-actions` "Play again".
- This turn: `forma-section` with a plain list (engine supplies newest first).

## Text added only to name things for assistive technology (not in the brief)

- Skip link: "Skip to main content".
- Document `<title>`: "Dice turn".
- Section label: "Roll" (aria-label of the dice/roll section).
- Group label: "Dice" (aria-label of the dice group).
- Score-sheet column headers: "Row", "How it scores", "Status", "Score" (visible; a table needs header cells).
- Each "Score here" button also contains the row's `scName` visually hidden, so names are "Score here Three alike" and so on.

## Left out / not possible with Forma as shipped

- **Big dice.** Forma has no die/tile toggle and no size input on `forma-icon-button`; dice are square numeral toggles at the stock 2.75rem minimum, not large. Missing capability: a large square pressed-toggle tile (or a documented size property on icon-button).
- **"Set aside" look for held dice** beyond icon-button's pressed style (thick border + tint) plus the word "Held"; no offset/raised treatment exists.
- **Guaranteed single row of five dice on a phone.** `forma-cluster` wraps; five 2.75rem dice should fit at 320px at normal text size but there is no fixed five-column primitive, and at 200% text they will wrap.
- **Taken rows "visibly finished"** is only the "Scored" lozenge and the score; `forma-table` has no completed-row state (only selected/current).
- **Equal row heights** are not enforced: open rows hold a button and may be taller than taken rows; Forma has no fixed-row-height table option.

## Unsure

- `youWon` / `youLost`: the brief gives no copy. I rendered the words "You won" / "You lost" in lozenges with different states so they differ by text, not just colour. This is added copy; remove if `overMessage` alone is meant to carry it.
- Not rendered in a browser here (no script/engine available); layout was verified only by the checker and by reading the CSS.
- `aria-current` on a player `<li>` is bound to a boolean; assumes Limen removes or sets "false" for non-current players.
- "Rolling" appears both visibly (spinner) and in the engine's `announcement`; only the latter is a live region.
