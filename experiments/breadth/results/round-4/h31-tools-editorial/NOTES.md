# Notes: tool library catalogue

`./forma-check` exits 0 (0 errors, 0 warnings).

## Forma components used

| Part | Components |
| --- | --- |
| Page frame | `forma-site` (marketing shell, `data-forma-layout="marketing"`), `forma-skip-link`, `forma-site__main`, `forma-section` for the three regions. Root: `data-forma-brand="echelon"`, `data-forma-theme="light"`; no `data-forma-type`, so the default marketing type role applies (fluid display h1/h2). |
| Title and intro | plain `h1` (marketing display size) and `forma-lead`. |
| Tool of the month | `forma-split` (image first, text second; wraps to one column on a phone), `forma-frame` with its documented input `--forma-frame-ratio: 3 / 2` so the 1200 by 800 image is not cropped, `forma-stack` for the text column, `h2` for the name, `forma-lead` for the summary (standfirst), `forma-key-value-list` for Make / Loan / Deposit / Kept at, `forma-status-lozenge` (`data-forma-variant="sentence"`, `data-state` bound to `fTone`), `forma-actions` with the one `data-forma-variant="primary"` button. |
| Category and list summary | `forma-cluster` holding `forma-select-field` / `forma-select` (options from `categories`, `data-bind-selected="catSelected"`) and the `listSummary` sentence. |
| Tools to borrow | `forma-prose` (reading measure, h2 at statement size), `forma-index` / `forma-index__item` / `forma-index__heading` (entries separated by rules only), `forma-cluster` for the labelled fields as running text, `forma-status-lozenge` sentence variant (word plus glyph, `data-state` bound to `tlTone`), `forma-actions` with plain buttons, `forma-visually-hidden` for the tool name inside each button. |
| No tools | `forma-stack`, a paragraph and `forma-actions` with a plain button. |
| Request form | `forma-prose`, `forma-form`, `forma-field` / `forma-field__label`, `forma-validation-message` (+ `__mark`), `forma-actions`. The form is hidden with `data-bind-hidden="requested"`; `requestedMessage` is rendered by `data-if="requested"`. |
| Live region | `forma-visually-hidden` paragraph with `role="status"` and `aria-live="polite"`. |

## Text added only for assistive technology or structure

- Skip link: "Skip to main content".
- Document `<title>`: "Tool library catalogue".
- The tool name (`tlName`) repeated as visually hidden text inside each "Reserve" / "Join the queue" button, so each action has a distinct accessible name.
- The "!" glyph in the validation message is Forma's pattern mark and is `aria-hidden`.
- No other landmark or group names were invented: regions and the list are named by the visible headings (`aria-labelledby`).

## Left out

- Nothing from the content list was left out.
- `forma-index__marker` (the pattern's "R / 01" column) is omitted: the brief gives no content for it. The marker column stays empty, so between 28rem and 56rem of list width the entries are indented by that column.
- `forma-index__title` is not used on the tool names; they are plain `h3` (20px) so that the type scale steps down cleanly (title, featured name, section heading, lead, entry name, body, small, label).
- No site header or footer: the brief gives no content for them.

## Unsure about

- First screen at 1280 px: the marketing type role is the only shipped role where the title is at least three times body size (about 105px against 16px), but at that size the title takes two lines, so the featured tool starts roughly 430px down. The image (about 63% of the content width) is partly below the fold on a short viewport. Forma offers no way to shorten the title measure or scale without custom CSS.
- The announcement live region is visually hidden. The same information is visible in `listSummary`, the validation message and `requestedMessage`. If it should be visible, remove the class.
- `data-bind-data-state` and `data-bind-aria-invalid` are used; the brief lists bindings "for example", and the checker accepts them, but I could not test them against the real engine.
- When `noTools` is true the (empty) list element still renders its top rule, because the contract has no "has tools" key to hide it.
- The entry fields are label/value spans in a `forma-cluster` (running text), not a description list: Forma's description-list components are either ruled rows (`forma-key-value-list`) or boxed cells (`forma-facts`), which read as a table or boxes.
- "Tools to borrow" / "Ask for a tool we do not have" sit inside `article.forma-prose` to get the reading measure and the smaller h2; the `article` element is required by that component.
- I previewed the catalogue state at 1280 and 320 px with a throwaway static substitution (deleted); the other four states, 200% text and keyboard use were not rendered.
