# Fifth round of independent adversarial trials, 2026-12-22

FCR-R130 of `RQ-FORMA-2026-A005`. WI-0095. Second round on a **frozen tool**: a read-only copy of the build at commit `5dc8c07` (binary SHA-256 beginning `65d016e999e199fe`), with the fourth round's fixes. Nothing changed under the testers; every fix below was made afterwards.

**What was done.** Four agents on fresh workspaces with the frozen binary, its source, the earlier reports and three browsers. Each attacked the fourth round's fixes from one side: written bytes, addresses and behaviour, verification, and logic.

**Result. Not clean, but narrower. One trial of four found nothing; three found defects, and two of those found the same one.**

- **Written bytes: clean.** 184,675 sources, 110,151 accepted, each compared with Chromium, Firefox and WebKit: no difference in elements, attribute names, attribute values or words. This is the first trial in five rounds to find no difference on the surface every earlier round broke.
- **Verification: the fourth round's fix held.** A forged manifest could not make verify vouch for a page the compiler did not produce.
- **Addresses: the fourth round's fixes held** for `//host`, `/\host` and their variants, in links and images.
- **Structure: held.** 1,023 generated accepted pages met the family contract in all three browsers.

| Trial | Finding | Cause | Fix | Rule now raised |
| --- | --- | --- | --- | --- |
| Verification, and behaviour (independently) | The build carried, and verify vouched for, any file named as an image: `evil.js`, `evil.css`, `.htaccess`, a file with no extension, and an SVG with a script. Inside `<img>` the SVG is inert; opened directly, or through a prose link on the accepted page, its script ran in all three browsers. | A carried file was held to a plain name that was not a page, manifest or source. Nothing looked at what it was. | A carried file has an image's extension (PNG, JPEG, GIF, WebP, AVIF, SVG) and that kind of content, and an SVG holds no script, handler, foreign content, animation or reference outside itself. | FORMA-P047 |
| Logic | `href="&#1;#nowhere"`, `&#31;#` and `&#1;` passed the fragment and empty-link rules; browsers drop leading control characters. | The address was trimmed of five white-space characters only. | Addresses are stripped as a browser's URL parser strips them. | FORMA-P023, P024 |
| Logic | `#!nowhere` and `#/nowhere` passed as hash routes. | The exemption for script-routed addresses applied to a profile that has no script. | Under the strict profile they resolve or are refused. | FORMA-P023 |
| Logic | `aria-labelledby` on the table composition was dropped without a finding (the library sets its own; a browser keeps the first), so it was never checked. A name on the layout was written on `<html>`; axe: critical. | Forwarded attributes were appended after the library's own. | An attribute the composition's first element already sets cannot be given, nor a name to the layout. | FORMA-C003 |
| Logic, and bytes | Unknown references were refused in text only: `heading="done &check;"` was written as the letters typed. `&#128;` to `&#159;` became invisible controls where browsers show `€`, `–`, `“`. `&copy 2026`, `&#65`, `&#+60;`, `&lang;` read one way as HTML and were written another. The page always matched the judged tree; it did not always say what the source means as HTML. | The rule looked at text nodes and at semicolon-ended forms the decoder left alone. | The rule covers attribute values and parameters, and refuses every form the decoder and a browser read differently. An ampersand that no parser reads as a reference (`R&D`, `AT&T`) passes. | FORMA-S001 |
| Logic, and behaviour | **False refusal.** A title, link or `alt` made only of characters beyond the basic plane (an emoji, `𠮷`) was "not visible". | Visibility was judged by UTF-16 unit; each half of such a character is a surrogate. | Judged by code point. Private-use, object-replacement and enclosing-mark characters alone are not visible. | — |

## Also changed

- References in `aria-labelledby` and `aria-describedby` split on any white space (a tab between two ids was refused).
- The refusal of an unknown reference now says to write `&amp;` if an ampersand is meant.

## Recorded, not changed

- A prose link to a local file is not checked to exist or to be part of the build. With the image rule above, what it can reach in the output is a page or an inert image.
- A decorative image cannot be expressed: the figure requires `alt`, and a figure with a caption arguably should.
- `lang` is optional on the layout (axe: `html-has-lang`), and `lang`, `scope`, `colspan`, `rowspan`, `start` and `datetime` values are not validated.
- Empty tables, rows, lists and sections pass; row-group order is not checked; a description list of terms only passes.
- `href="page.html#nowhere"` (the page's own name) is not resolved. `#top` and percent-encoded fragments are refused although browsers accept them.
- An unterminated comment swallows the rest of the source, consistently in tool and browsers, without a finding.
- White space inside `<pre><code>` is not compared: the canonical form collapses it on both sides.
- The SVG rule is a list of refused constructs, not a sanitiser, and the raster check reads the first bytes only.
- Everything the fourth round recorded and did not change.

## Checked after the fixes

Each demonstrator in `round-5/` was run on the frozen binary and on the fixed tool: those accepted are now refused, and the two false refusals are now accepted. The committed corpus was regenerated (240 pages) and matches in Chromium, Firefox and WebKit.

## What this round does and does not show

On a frozen tool, with the heaviest fuzz so far, the written-bytes surface came back clean and the previous round's central fixes held. That is the first evidence of convergence. It is not a clean round: a file the build published could run script, and several of the previous round's rules were shown to be narrower than their words. This round's fixes, the SVG rule above all, have not been attacked.
