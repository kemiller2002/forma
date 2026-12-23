# Sixth round of independent adversarial trials, 2026-12-22

FCR-R130 of `RQ-FORMA-2026-A005`. WI-0095. Third round on a **frozen tool**: a read-only copy of the build at commit `8a53116` (binary SHA-256 beginning `a74cb8ffb789a0ed`), with the fifth round's fixes. Nothing changed under the testers; every fix below was made afterwards, in the repository.

**What was done.** Four agents on fresh workspaces with the frozen binary, its source, the earlier reports and three browsers (Chromium, Firefox, WebKit). Each attacked the fifth round's fixes from one side: the pipeline, links and logic, text meaning, and carried images.

**Result. Not clean. All four trials found defects, and one fifth-round fix (the SVG rule) did not survive at all.**

What held: the fourth and fifth rounds' manifest, stray-file, symlink and exit-code fixes; hash routes; the visibility rule against 4,174 default-ignorable characters; named character references (282,525 accepted cases, no difference); and the judged tree against the browsers' (685,211 accepted pages compared with each of three browsers, no tree difference). A contract sweep of 1,217 accepted pages failed only where listed below.

| Trial | Finding | Cause | Fix | Rule now raised |
| --- | --- | --- | --- | --- |
| Pipeline | **Bypass.** A planted file named `sub\a.svg` (a literal backslash) passed strict verification as the carried `sub/a.svg`. | Every backslash in a file name was turned into a slash; on Linux it is an ordinary character. | Only the platform's own separator is normalised. | FORMA-P043 |
| Pipeline | Naming a pipe or device as an image made compile wait for ever. | The file was read before it was looked at. | An empty, non-regular or over-32 MB file is refused before it is read. | FORMA-P047 |
| Images | **The SVG rule was passed ten ways**: a namespace prefix (`<s:script>`), attribute defaults in a DTD, UTF-16 and ISO-2022-JP, a root that is not SVG (a page with a form, named `.svg`), URL attributes other than `href`/`src`, CSS escapes and `image-set`, and more. 91 of 92 attack files were carried. Opened directly, they ran script, fetched from another origin, navigated or showed forms in all three browsers. Nothing fired through the page's `<img>`. | The rule searched the file's text for a list of active things. | The file is parsed as XML and only static drawing is admitted: UTF-8, no entity or attribute declarations, root `<svg>` in the SVG namespace, an allowlist of drawing elements, nothing from XHTML or MathML, no processing instruction, `href`/`src` only to `#…` or an embedded raster, no CSS escape or fetching function. 86 of the 91 are now refused; the other five (an external DTD reference, raster files with text after the image) were inert in every browser and mode tested. | FORMA-P047 |
| Images | An `.avif` beginning `<h1>ftyp…` was carried; a server sending no type lets a browser read it as a page. A JPEG was known by two bytes. | Loose signatures. | The AVIF box length and brand are checked; JPEG by three bytes. | FORMA-P047 |
| Images | A 1.7 KB SVG of nested `<use>` (10^8 shapes) stopped the accepted page from loading in all three browsers. | No bound. | An SVG whose `<use>` elements multiply past 100,000 shapes, or nested deeper than 64 levels, is refused. | FORMA-P047 |
| Links | `href="http:#nowhere"`, `href="https:"`, `src="http:../secret.svg"` were accepted. A browser on a page of that scheme reads the rest as relative: a dangling fragment, an empty link, and an image loaded from outside the output directory, uncarried. `https://` with no host and hosts no parser accepts also passed. | A scheme was recognised by its name alone. | `http:`/`https:` must be followed by `//` and a host a parser accepts. | FORMA-P008 |
| Links | `href="#x "` and `#x&#1;` reached `x` in Chromium and WebKit and nothing in Firefox. The trailing controls were newly accepted by the fifth round's fix. | The address was trimmed at both ends. | A fragment keeps what follows it and must match an id exactly. | FORMA-P023 |
| Links | An id holding `%` with a character a URL encodes (`é%41`) could not be reached by its own link; with two ids (`é`, `%C3%A9`) the link reached the other one. A lone zero-width space was a "plain" id. | Ids were compared as typed. | An id may not hold `%`, a quote, an angle bracket or a backtick, and must hold something visible. | FORMA-P022 |
| Links | `aria-label` on the table composition was written and never read (the table names itself by its caption). The fifth round's fix compared attribute names only. | — | Refused, with the reason. | FORMA-C003 |
| Text | `&# 65;`, `&#<tab>66;`, `&#+000000000065;` were written as `A`, `B`, `A`; a browser shows the characters typed. 112,468 accepted cases. `&#13;` was written as a line feed (a second line in a code sample); a raw carriage return followed by `&#10;` lost a line; a raw NUL in text became U+FFFD where a browser drops it. | The runtime's decoder accepts white space, signs and carriage returns in numbers, and the rule that guarded it matched too little. | The compiler decodes references itself, by an exact rule (`References.fs`): the standard's names, digits only, line ends normalised first. `&#13;` and a NUL in text are refused. | FORMA-S001 |
| Text | `<p>one</br>two</p>`, `<em/>x</em>`, `<b>bold</p><p>next</p>`: the page did not mean what the source means as HTML (a lost line break, lost emphasis, bold that a browser carries on). 567 of 28,357 fuzz pages. | The reader and a browser repair malformed markup differently. | Malformed markup is refused under the strict profile: a stray end tag, a native element written as self-closing, an end tag across an open element, an element never closed. | FORMA-S001 |

## False refusals found and removed

- Every character newer than the runtime's Unicode tables (all of Unicode 17) was "not visible"; so were drawn format characters (Arabic number signs, Egyptian controls) and the Ogham space mark.
- `href="https://example.org/?a=1&copy=2"` and 392 like it: a browser leaves a legacy name alone in an attribute value when `=` or a letter follows. Refused in text still, where a browser does decode it.
- `int *p = &x;`, `R&D;`, `Q&A;`: names no browser knows.
- `href="R&amp;D.html"` and `mailto:r&amp;d@…`: an ampersand after the scheme, or with none.
- `aria-labelledby="a1&#9;b2"`: the list was split before it was decoded.
- SVG: `url("#g")` with quotes, text that only mentions `<script>` or `javascript:`, metadata elements named `<settings>` or `<objects>`, `the only = sign`. Of 55 harmless files, 29 were carried before and 44 now.

## Recorded, not changed

- **Verification can be raced.** If an output file is rewritten while verify runs, verify can exit 0 with the tampered bytes left on disk (14 of 150 runs under a tight swap loop). Verify reads each file once. The defence is procedural: verify an immutable copy and deploy that copy.
- SVG refused by design although common: a link out of the image, `<foreignObject>` labels (draw.io, Mermaid), animation, embedded fonts, an internal DTD subset (older Illustrator), UTF-16, and any attribute beginning `on` (`one="1"`).
- `x.php.svg` and `x.shtml.svg` are carried. A server that acts on inner extensions was not tested.
- A link with a `title` and no text is accepted: zero width, still a tab stop.
- `aria-labelledby` may point at an empty element.
- `?#nowhere`, `.`, `./#nowhere` pass, the class of the own-page-name item recorded in round five.
- `&am<!--x-->p;` is refused by the re-read check (FORMA-P048), a poor message for a correct refusal.
- Not run: the forged two-source manifest naming different originals for one asset (reasoned from the code only); other source encodings and a byte-order mark against the source's meaning.

## Evidence

Demonstrators are in `round-6/` (SVG files carry a `.txt` suffix so nothing serves them as images). Regression tests: `tests/strict-profile-pipeline.test.mjs` (five sixth-round tests). After the fixes: `npm run test:presentation` 93 pass, 0 fail; the strict browser specs 41 passed and 4 skipped in Chromium, Firefox and WebKit; the fixture rebuild reports no errors. The fuzz corpus now draws on 24,000 candidates, because malformed markup is refused and fewer are accepted.
