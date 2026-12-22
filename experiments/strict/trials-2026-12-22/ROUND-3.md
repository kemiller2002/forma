# Third round of independent adversarial trials, 2026-12-22

FCR-R130 of `RQ-FORMA-2026-A005`. WI-0095. Tool at commit `5c75dd5` when the round began, with the second round's fixes in place. Aim: those fixes and what was added with them (the rewritten tag scanner, the decoded link scheme, the structure rules, the two new compositions, carried images).

**What was done.** Three agents on fresh workspaces, as in round two, each comparing against the tree a real Chromium builds. One also compared in Firefox and WebKit.

**Result. Two of the three trials found bypasses; the third found none against the tool as fixed.** The fixes of rounds one and two held: sixteen decoding variants of `javascript:` were refused, the tag scanner agreed with the browser's tokenizer in every case tried, and the table, list, depth and link-in-link rules held. What was found went around them.

| Trial | Bypass | Cause | Fix | Rule now raised |
| --- | --- | --- | --- | --- |
| Structure and compositions | `<p>one <</x>button onclick="alert(1)">go<</x>/button></p>` compiled with no error and reached the browser as a live button. The same gave a script, a form, an iframe, a second `h1`, a `div` outside the article, 600 nested `div` (past Chromium's depth limit) and a comment that swallowed a judged paragraph. | The reader keeps a `<` that opens no tag as text. The writer wrote it bare. A stray end tag, an empty end tag or a dropped comment between it and the next words writes nothing, so the two joined into a tag. | Text is written with `<` as `&lt;`, outside script and style. | None: the text is now inert |
| Structure and compositions | `…<a href="https://example.org/x">link<!x` at the end of a file compiled with no error. The browser's comment ran on into the writer's `</a>`, and empty copies of the link appeared in the section, the article, the container, `main` and `body`. | An unclosed declaration was kept and written raw. | A declaration is refused in strict source, and the writer writes only a closed doctype. | FORMA-S001 |
| Links and images | An image that was a symbolic link to `/etc/hostname` was copied into the output, recorded in the manifest and verified. | The check that an image lies beside its page looked at the link's own path. | An image that is a link, or lies under a linked directory, is refused. | FORMA-P047 |
| Links and images | `src="smuggled.svg?a&b"` was not carried, recorded or checked, and the browser loaded a file of that name already in the output directory (Chromium, Firefox and WebKit). | An address with `&` in it was left out of the build's images. | Every scheme-less image address is the build's to carry, and must be a plain file name. | FORMA-P047 |
| Tag scanner and writer | None against the fixed tool. This trial identified the first two bypasses above independently, from the source as it stood when it started; the fixes were built into the tool while it ran, so it has no passing demonstration of them. | | | |

That last trial is not a clean result for the third round's fixes: it attacked them for part of its time only, and on a tool that changed under it.

## Weaknesses closed

| Weakness | Now |
| --- | --- |
| Strict verification looked only at pages: a stray `.js`, `.css` or `.svg` in the output passed | Under the strict profile every file in the output is one the build wrote or carried, or one the policy pins (FORMA-P043) |
| An image named like a page (`src="coll.html"`) overwrote the page the build had just written | A page, manifest or source name is not an image the build carries (FORMA-P047) |
| `id="t&#49;"` beside `id="t1"`: one id to the tool, a duplicate to the browser, and the table's label pointed at a paragraph. An id with a tab or space in it, or an empty id, also passed | An id is plain: not empty, no white space, no character reference (FORMA-P022) |
| `hidden` and `aria-hidden` could be set on any invocation; on the layout they gave `<html hidden>`, a blank page | Neither may be set on an invocation (FORMA-S003) |
| A child with `slot=""` made every unnamed sibling vanish from the output with no finding | `slot=""` is the default slot; nothing is dropped |
| An attribute forwarded onto an element that already had it was written twice | The first is written, as a browser keeps the first |

## Recorded, not changed

- Dangling `aria-owns`, `aria-activedescendant`, `aria-details`, `aria-errormessage` and `aria-flowto` pass; only labelledby, describedby and controls are resolved.
- Empty `title`, `heading`, `caption` and `alt` parameters pass, as do an empty section, an empty code block and a table with no rows.
- An image may be an `https` address or a `data:image/` URL. An SVG shown through `<img>` ran no script and made no request in Chromium, Firefox or WebKit.
- `compile` still keeps files a previous build left in the output directory; under the strict profile `verify` now refuses them.

## What this is evidence of

Three rounds, nine trials. Eight found a bypass. Fixes have held once attacked: nothing fixed in round one or two was reopened. But each round found something new, and the one trial that found nothing did so on a moving target. The writer, not the reader, was the weak point this time: the tool judged a tree and then wrote bytes that were not that tree. A stronger defence than more rules would be to check that, after writing, the tool reads back the same tree it judged, and to compare against a second, standard HTML parser in the tests. Both were built after this round: see "Judged tree against written bytes" in `docs/STRICT-PROFILE.md`. The comparison against browsers found one more difference on its first run (a row written straight into a table).

Cross-browser: one trial compared the example page's tree in Chromium, Firefox and WebKit and found them identical. The bypasses were demonstrated in Chromium, and the image one in all three.
