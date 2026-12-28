# Notes: water damage claim, strict profile

## Compile attempts
| # | Time (UTC) | Exit | Errors |
|---|---|---|---|
| 1 | 01:45:12 | 0 | none (0 errors, 0 warnings) |

Start 01:43:49, first clean compile 01:45:13: about 1.5 minutes. `pin` was run once before it (exit 0). `page.forma`, `view.json` and the unpinned `policy.json` were written by a throwaway script, so the many paired event and state names matched. The clean first pass came after reading the library and the checker's form rules (`FormAnswers.fs`, `FormRules.fs`), not only the docs.

```
D=node_modules/@echelon-foundry/design-system
node $D/tools/Presentation/cli.mjs compile page.forma --lib $D/compositions/form-sectioned.forma \
  --registry $D/dist/presentation/registry.json --policy policy.json --out out --profile strict
```

## What misled me
- `find` and `describe` without `--registry` print only the general usage text, not "missing --registry". No doc I was pointed to gives the registry's path (`dist/presentation/registry.json`) or a full command line.
- `find` lists CSS classes, not compositions. `find upload` answers `forma-file-upload`, which a strict form cannot use. `describe form-field` does not work either; the library source is the only reference.
- `find` prints nothing when nothing matches (`conditional`, `character count`, `repeater`). The helpful "record it as a gap" message needs `--guide`, and I found no guide file in the package.
- The view contract's format is not described in the package. I took it from `Policy.fs`: names are checked, types are not. The types in `view.json` are my guess at Limen's.
- `form-sectioned.forma` offers `form-submit name=` for "two ways to send a form", but does not say the form has no `novalidate`. A `required` control, and `form-consent` always, stops the save button in the browser and shows the browser's bubble instead of our summary.
- STRICT-PROFILE.md's opening status still says it is implemented for one family, the editorial narrative.

## Choices that depart from the brief
- **No control is `required`; the declaration is a one-box `form-checkbox-group`, not `form-consent`.** Otherwise "Save and finish later" could not work with only an email, and the brief's messages would be pre-empted. Cost: an added group title, "Declaration", and no required state for screen readers (the page's note says it in words).
- **Email is `type="text"` with `inputmode="email"`**, for the same reason.
- **The emergency notice is a sixth headed section**; no notice composition exists. The phone sentence is the link.
- **Conditional questions are always shown**, with an "Only if ..." hint I added.
- **Damaged belongings is one text area** with an adapted hint. This is a substitute, not the repeating list.
- **Photos are left out.** No control is shown that would not work.
- **Character limits are stated in the hint.** There is no remaining count.
- **"Your claim has not been sent." is the one refusal heading**; the engine projects the words for both an unmatched policy and a service failure. The layout contract allows three messages, used for summary, refusal and saved. "We could not match this policy." must therefore come in the text, and no phone number in projected text can be tapped.
- **Both buttons look primary**: `form-submit` has one look, and `form-cancel` is only a link.

## Requirements
| # | Result | Reason |
|---|---|---|
| 1 | Partly | Title and five sections in order. The notice adds a sixth heading, some hints are changed, "Declaration" is added, and photos are missing. |
| 2 | Done | Before the first question; `tel:` link. |
| 3 | Cannot | Nothing in the library shows a question conditionally. Both are always visible, after the right question. |
| 4 | Cannot | Same. Skipping checks and not sending would be the engine's job. |
| 5 | Partly | The words are a permanent description of the "No" choice, so it is read with that choice and blocks nothing. It does not appear on choosing, is not a live announcement, and its number is not a link. |
| 6 | Cannot | No repeating list, add button or condition. |
| 7 | Cannot | No repeating list. |
| 8 | Cannot | No file upload composition. |
| 9 | Partly | Summary with 21 links in page order; choice groups lead to their first choice. Moving focus is the engine's and nothing in the source can declare it. A half-typed date is still likely to meet the browser's own message first (not tested). |
| 10 | Partly | Text, a mark and `aria-describedby` for every question present. No messages per item or per file. Checkbox groups do not get `aria-invalid`. |
| 11 | Partly | Messages mount above the form and do not replace it, so answers stay. No photos to keep. Not run with an engine. |
| 12 | Done | As declared: an empty form pressed with this button reaches the application (tested), and the saved message has its heading. Its text is the engine's. |
| 13 | Partly | Both buttons are disabled while `sending`. The form cannot be replaced by a confirmation; no numbered steps, claim-number heading or print link; the button's words cannot change to "Sending your claim". |
| 14 | Done | Labels and group names present; tabbed through in Chromium, every control shows a 3px outline. |
| 15 | Partly | No sideways scroll at 320px, or at 320px with 200% text (measured). The emergency link is 20px high at 1280 and is one line of text per tap area on a phone. There are no belongings fields to stack. |

Totals: 3 done, 7 partly, 5 cannot.

## Render check
Chromium at 390 and 1280 (`shot-390.png`, `shot-1280.png`), plus 320. I also forced every message open at 390 with placeholder words: nothing overflowed. Nothing needed changing in the page. Two things belong to the library: "There is a problem." is drawn smaller and lighter than the headings of the other two messages, and conditional questions make the page long on a phone. The dates show as mm/dd/yyyy because of the test browser's locale, which clashes with the hint "For example, 27 3 1974".
