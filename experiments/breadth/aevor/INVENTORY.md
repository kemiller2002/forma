# Aevor Virtual: presentation inventory for the mixed-presentation pilot

2026-12-22. FCR-R113 of `RQ-FORMA-2026-A005` (source intake, not canonical). An inventory only: no Aevor file was changed, no pilot was run, and nothing here claims Forma supports a game interface.

## What was read

`kemiller2002/aevor-virtual` at `4807a287f923ba420feaac218ff229814f601b99`, read-only: `src/kernel/index.html` (1,117 lines), `src/kernel/aevor.css` (300 lines), `package.json`, `docs/acceptance/FIRST-PLAYABLE.md`.

Pins in `package.json`: Forma 1.0.1, Limen 0.9.1, Folio print components 0.4.1, Echelon theme 1.1.0.

## The main finding

**Aevor Virtual uses no Forma component.** Its markup has 75 distinct classes and all 75 are its own (`aevor-*`), used 557 times; not one `forma-*` class appears. It loads Forma's `all.css` for tokens and base styles, and styles every control from `aevor.css`.

So the pilot is not an upgrade from Forma 1.0.1 components to 2.0.0 components. It is a first adoption: replacing Aevor's own buttons, fields and lists with Forma's, on the screens where that is appropriate. The counts below are counted from the file; the Forma equivalents are my proposal and are not tested. Every Forma class named exists in the 2.0.0 registry. Aevor uses 33 plain lists and Forma has no general list component, which is a gap to settle before the table screen.

## Screens

| Screen | Lines | Distinct events | Conditions | Lists | Inputs | Buttons |
| --- | --- | --- | --- | --- | --- | --- |
| Landing | 29 | 2 | 7 | 0 | 1 | 1 |
| Create a room (M1) | 31 | 4 | 5 | 1 | 3 | 1 |
| Join (M2) | 22 | 2 | 7 | 0 | 1 | 1 |
| Not found | 7 | 0 | 1 | 0 | 0 | 0 |
| The table | 831 | 125 | 112 | 56 | 48 | 86 |
| Print view | 128 | 25 | 5 | 4 | 11 | 19 |

The table screen is three quarters of the file. Landing, create, join and not-found together are 89 lines with 8 events, which is the bounded first slice the source document proposes (M1 and M2).

## Classes by kind

34 generic classes (445 uses), 28 game classes (78 uses), 9 brand classes (29 uses), 4 print classes (5 uses).

### Generic controls and layout: candidates for Forma components

| Aevor class | Uses | Proposed Forma equivalent |
| --- | --- | --- |
| `aevor-button` | 105 | `forma-button` |
| `aevor-hint` | 51 | `forma-field hint` |
| `aevor-input` | 39 | native `input` inside `forma-field` |
| `aevor-section` | 34 | `forma-section / forma-card` |
| `aevor-field` | 34 | `forma-field` |
| `aevor-list` | 33 | `forma-task-list` or a plain list (no general list component) |
| `aevor-choice` | 25 | `forma-choice` |
| `aevor-button--primary` | 21 | `button data-forma-variant="primary"` |
| `aevor-actions` | 21 | `forma-cluster` |
| `aevor-choices` | 14 | `forma-choice-group` |
| `aevor-column` | 13 | `forma-container / forma-stack` |
| `aevor-empty` | 8 | `forma-empty-state` |
| `aevor-window` | 7 | `forma-card` |
| `aevor-error` | 5 | `forma-field error / forma-alert` |
| `aevor-points` | 4 | `forma-key-value-list` |
| `aevor-audience` | 4 | `forma-status-lozenge` |
| `aevor-status` | 3 | `forma-status-lozenge / forma-operation-status` |
| `aevor-button--danger` | 3 | `button data-forma-variant="destructive"` |
| `aevor-loading` | 2 | `forma-startup` |
| `aevor-header` | 2 | `forma-record-header` |
| `aevor-header__title` | 2 | `forma-record-header` |
| `aevor-reason` | 2 | `forma-field hint` |
| `aevor-prefs` | 2 | `forma-form` |
| `aevor-app` | 1 | `forma-app-shell` |
| `aevor-banner` | 1 | `forma-alert` |
| `aevor-banner--mock` | 1 | `forma-alert` |
| `aevor-visually-hidden` | 1 | `forma-visually-hidden` |
| `aevor-loading__bar` | 1 | `forma-startup` |
| `aevor-lead` | 1 | `forma-lead` |
| `aevor-connection` | 1 | `forma-operation-status` |
| `aevor-facts` | 1 | `forma-key-value-list` |
| `aevor-history` | 1 | `forma-task-list` or a plain list (no general list component) |
| `aevor-groups` | 1 | `forma-task-list` or a plain list (no general list component) |
| `aevor-rehearsal` | 1 | `forma-alert` |

### Game presentation: stays Aevor-owned (a domain extension under FCR-R110, if governed at all)

| Aevor class | Uses |
| --- | --- |
| `aevor-card__type` | 8 |
| `aevor-card__selected` | 8 |
| `aevor-card__effect` | 7 |
| `aevor-textcard` | 7 |
| `aevor-card__name` | 6 |
| `aevor-card__timing` | 5 |
| `aevor-card__cost` | 5 |
| `aevor-card` | 4 |
| `aevor-roll__note` | 4 |
| `aevor-hand` | 2 |
| `aevor-card-button` | 2 |
| `aevor-card__eligibility` | 2 |
| `aevor-card__flavor` | 2 |
| `aevor-privacy__part` | 2 |
| `aevor-section--encounter` | 1 |
| `aevor-card--encounter` | 1 |
| `aevor-section--offer` | 1 |
| `aevor-textcards` | 1 |
| `aevor-card--personal` | 1 |
| `aevor-resource` | 1 |
| `aevor-resource__value` | 1 |
| `aevor-roll` | 1 |
| `aevor-roll__line` | 1 |
| `aevor-roll__total` | 1 |
| `aevor-roll__faces` | 1 |
| `aevor-section--seats` | 1 |
| `aevor-seat` | 1 |
| `aevor-section--end` | 1 |

### Brand identity: stays Aevor-owned

| Aevor class | Uses |
| --- | --- |
| `aevor-emblem` | 10 |
| `aevor-slot` | 4 |
| `aevor-emblem--pack` | 4 |
| `aevor-wordmark__name` | 3 |
| `aevor-wordmark` | 2 |
| `aevor-rule` | 2 |
| `aevor-frame` | 2 |
| `aevor-wordmark__sub` | 1 |
| `aevor-art` | 1 |

### Print: Folio gate, not this pilot

| Aevor class | Uses |
| --- | --- |
| `aevor-printcard` | 2 |
| `aevor-handout` | 1 |
| `aevor-printview` | 1 |
| `aevor-noprint` | 1 |

## What this means for the pilot

- **First slice.** Landing, create, join and not-found use only generic and brand classes (plus the pack emblem and frame images). They can be rebuilt with Forma's field, native input, button, alert and empty-state components and checked against the unchanged screens.
- **Known obstacles in that slice.** The wordmark, emblem slot, rule and frame are brand presentation with no Forma component; they need either a brand-owned stylesheet that the checker accepts or a declared extension. The checker currently refuses any class it does not know.
- **The table screen is mixed.** Its generic parts (86 buttons, 48 inputs, lists, sections) sit inside game structures (hand, cards, rolls, seats). It should not be attempted until the extension boundary (FCR-R110) is designed and approved.
- **Each status matters.** Per `docs/CAPABILITY-STATUS.md`, the Forma components proposed above are unverified or experimental; none is certified.
- **Not done:** no baseline screenshots, no run of Aevor's engine, no matched rebuild. Those need the per-repository approval the source requires, and write access to Aevor, which this session does not have.
