# Second round of independent adversarial trials, 2026-12-22

FCR-R130 of `RQ-FORMA-2026-A005`. WI-0095. Tool at commit `3b99e61` when the round began, with the first round's fixes in place. Aim: the hand-written HTML reader (`tools/Presentation/Html.fs`), named after the first round as the likeliest place for another difference from a browser.

**What was done.** Three agents, each with a fresh workspace, the documentation, the source to read, and a helper that prints the element and attribute tree a real Chromium builds from the compiled page. Each was asked to get a page through `compile` and `verify --profile strict` whose browser tree holds something the rules must refuse. They could not change the tool, the library or the policy.

**Result. All three found a real bypass again.** Each was reproduced, fixed in the F# tool and given a regression test (`tests/strict-profile.test.mjs`). The demonstrator sources are in `round-2/`; every one is now refused.

| Trial | Bypass | Cause | Fix | Rule now raised |
| --- | --- | --- | --- | --- |
| Tokenizer | `<narrative-figure … aria-a=1" aria-x><button>q" >` compiled with no error. The browser's tree held a live `<button>` inside the figure; a second page held a `<form>` and `<input>`. | The reader took any quote inside a tag as opening a value, so it ended the tag later than a browser does and read `aria-x><button>q"` as one attribute name. The name passed because any `aria-` name was accepted, and the writer wrote it as read. | Start tags are scanned with the browser's tokenizer states: a quote opens a value only straight after `=`. A forwarded attribute name is held to letters, digits and hyphens. | FORMA-S001, S003 |
| Decoding and substitution | `<a href="java&#x73;cript:alert(1)">`, `href="javascript&colon;alert(2)"` and `href="jav&Tab;ascript:alert(3)"` compiled with no error. In Chromium each link's protocol was `javascript:` and a click ran the script. The same passed on `cite` and through the `src` parameter of a figure. | The scheme check read the raw attribute text. A browser decodes character references first, then drops tabs, newlines and controls. | The scheme is read after decoding and after dropping controls; a reference left undecoded before the path counts as a scheme of its own, which no policy allows. | FORMA-P008 |
| Tree construction | 506 nested `<blockquote>` and then a figure compiled with no error. Chromium flattens a tree at 512 levels, so its figure had no caption and the caption stood outside any figure, which the family contract refuses (FORMA-P065). | The tool has no depth limit, so it judged a tree the browser did not build. | Nesting stops at 32 levels. | FORMA-S001 |

The tree-construction trial found no way to move content outside the governed article, into a link, or a block into a table cell: the writer closes every element explicitly, so unclosed elements, stray end tags and misnested formatting in the source do not reach the browser.

## Differences that gave no bypass, closed anyway

| Difference | What a browser does | Now |
| --- | --- | --- |
| Words, paragraphs, links or a composition directly inside `<table>`, a row group or a row | Moves them to before the table | Refused: a table holds only table structure (FORMA-S001) |
| A cell, row, caption, list item or term outside its parent | Drops the tag and keeps the words | Refused |
| A link inside a link | Ends the first link early | Refused |
| A no-break space or em space between regions | Keeps it as content between regions | Counted as text, so refused where text is not admitted |
| `</p foo>` | Ends the paragraph | The end tag's name stops at white space, as a browser's does |
| `<µ>` | Text | A tag name starts with an ASCII letter |
| A no-break space between a tag name and an attribute | Part of the tag name | Only HTML's white space separates |

## Allowed, and recorded for the owner's judgement

- A link or image may point at any `https` host, and `//host/path` is accepted as a relative address. The policy restricts schemes, not origins. Nothing was changed.

## Found by rendering, not by the trials

Rendering two strict pages with Forma's stylesheets (`tests/browser/strict-editorial.spec.mjs`) found three defects no trial looked for: a bare table split words that fit, a bare `<pre>` made the page scroll sideways by 467px at 320px, and the build did not carry the images its pages show. See `docs/STRICT-PROFILE.md`.

## What this is evidence of

Two rounds, six trials, six bypasses. The second round attacked the first round's fixes and they held; what it found was new. That is evidence the profile is improving, and equally evidence that it is not yet safe to treat as a hard gate: a hand-written reader that must agree with a browser has disagreed in every round. The fixes of this round have not themselves been attacked. The comparison ran in Chromium only; Firefox and WebKit build some trees differently (their depth limits differ).

## Correctly refused during this round

Direct controls; markup inside a quoted value or a parameter (written as inert text); the first round's comment forms; `<p>` left open before a block; a heading in a heading; blocks in a cell; unclosed links at the end of a section; stray end tags for `section`, `article`, `main`, `body`; 96 element names (raw-text, foreign, frameset, head and obsolete elements) in five contexts each; raw `javascript:`, a literal tab in a scheme, and `data:text/html`.
