# Eighth round of independent adversarial trials, 2026-12-23

FCR-R130 of `RQ-FORMA-2026-A005`. WI-0095. Fifth round on a **frozen tool**: a read-only copy of the build at commit `16a3030` (binary SHA-256 beginning `ba4e13fc7cf67a9e`), with the seventh round's fixes. Every fix below was made afterwards, in the repository.

**What was done.** Four agents on fresh workspaces with the frozen binary, its source, the earlier reports and three browsers. Each attacked the seventh round's fixes from one side: the compiler-written SVG, text meaning, the address grammar and logic rules, and the pipeline. The container restarted once during the round; the address trial was resumed from its saved state and finished.

**Result. Not clean. All four trials found defects.** Twenty-seven of twenty-nine trials across eight rounds have now found one.

The seventh round removed three "second readings". This round shows what was left of them: each of the new single readings still leaned on a judgement the compiler was not equipped to make.

- The SVG writer judged CSS after removing comments with a pattern. Text between `'/*'` in one string and `'*/'` in another was hidden from the rule and from no browser.
- The address grammar took a host to be "letters". Browsers map, delete or reject thousands of letters in a host.
- The markup rule checked end tags on a stack of its own, while the reader beneath it still closed list items by implication.
- Verify listed the output with a call that silently skips what it cannot open.

## What was found, and what changed

### Carried SVG (`Svg.fs`)

| Found | Evidence | Change |
| --- | --- | --- |
| A style sheet `svg{font-family:'/*';background:url(http://other/x);font-variant:'*/'}` was accepted and written out unchanged | All three browsers fetched the other origin when the image was opened directly | Comments are no longer removed before judging; a sheet holding one is refused |
| `url(/*/../../../uncarried.png*/#a)` | All three browsers requested an uncarried same-origin file | As above |
| Small accepted files that stall a browser: 40 convolutions over 600 shapes (all three), `numOctaves="100000000"` (WebKit, 233 bytes), markers nested through a style sheet (Chromium, Firefox), one marker on 3,000 vertices (Chromium, Firefox) | 20–40 s watchdog timeouts against a control under 1 s | A filter costs by primitive and convolution size; a marker counts once per vertex; references made from style sheets are followed; more than eight octaves is refused |
| Attributes left out changed the drawing: `systemLanguage`, `media` on `<style>`, `mask-type`, `xml:space`, `transform-origin`, `transform-box` and others | A hidden shape covered the image in all three browsers | These are kept. `requiredExtensions` and `requiredFeatures` are refused, since the compiler cannot judge them |
| A long run of letters in one attribute took quadratic time (80 KB, 20 s) | Timed | The checks run in time proportional to the text |
| `font-family` in a non-Latin script refused | Reported with the message | Letters of any script are allowed in values |

### Text meaning (`Html.fs`, `Files.fs`)

| Found | Evidence | Change |
| --- | --- | --- |
| `<ul><li>a<ul><li>b<li>c</li></li><li>d</li></ul></li></ul>` was accepted; `d` is in the inner list in a browser and the outer list in the page | 63 of 20,029 accepted pages, the same in three browsers | An element that opens while one it would end by implication is open is refused |
| A Latin-1 source lost its accented letters; invalid UTF-8 became U+FFFD; UTF-32 was read as text no browser sees | Real navigation, three browsers | Text inputs are UTF-8 or refused |
| `<narrative-code …/>text` accepted; the text fell out of the composition | Three browsers | No element may be written self-closing, a composition included |

### Addresses and ids (`Strict.fs`)

| Found | Evidence | Change |
| --- | --- | --- |
| `https://ㅤ192.ㅤ168.ㅤ1.ㅤ1/admin` (Hangul fillers) accepted; Chromium and Firefox go to `192.168.1.1`. An image `src` of the same shape was fetched from `127.0.0.1` on load | Demonstrator page, built and verified | A host is ASCII letters, digits and hyphens |
| Fullwidth `ｘｎ--…` passed the encoded-form ban; `ſex.com` became `sex.com` | Three browsers | As above |
| Of 98,028 accepted single-letter hosts, 2,726 were read as another host and 1,263 could not be parsed, in all three browsers | Sweep of 292,760 addresses | As above |
| Ids such as `दिल्ली` or `a|b` were accepted and no accepted link could name them | 15 of 15 | An id must be one a link may hold |
| An `http:` image accepted though Firefox does not load it from an https page | 4 of 4 sample pages | An image address is relative or https |
| Each address finding printed twice | Reported | Printed once |

### Pipeline (`Program.fs`, `Cli.fs`, `Files.fs`)

| Found | Evidence | Change |
| --- | --- | --- |
| A directory in the output whose name is not valid UTF-8 was invisible to verify, with everything in it; a planted page was served | Exit 0, reproduced twice | Verify walks every entry; one that cannot be read under its name is refused |
| With a library that draws a warning, the exact-manifest check was skipped and any manifest passed | Exit 0 | Only errors skip it, and those fail verify themselves |
| Empty directories, an output directory that is itself a link, and a manifest under another name all passed | Exit 0 | Each refused |
| A source listed 8,000 times in the manifest passed | Exit 0 | Each source once |
| **A strict compile deleted whatever directory `--out` named**: unrelated files, the sources, the parent directory | Reproduced twice in throwaway directories | A strict build replaces only a directory that holds a build manifest, and never one that holds an input of the build. (The first half was fixed before the trial reported, when writing its brief showed the risk.) |
| A compile ended by SIGTERM, SIGHUP or SIGINT left its staging directory | Reproduced | The build removes it on those signals |
| Library files had no nesting or size guard: a chain of 5,000 compositions overflowed the stack; 22 compositions each using the next twice took 3.9 GB | Exit 134; killed | Libraries are bounded: 512 deep, sixteen compositions deep, 100,000 elements expanded |
| Options of another command accepted and ignored; `--json --json`; a trailing option with no value read as a file name | Matrix over seven commands | Each exits 2 |
| A 200 MB input read whole | About 1 GB resident | Text inputs over 32 MB are refused |

## Checks after the fixes

- Checker suite: 100 pass, 0 fail. Package tests: 29 pass.
- Strict pages in Chromium, Firefox and WebKit: 41 passed, 4 skipped.
- Fixtures rebuild with no errors; fuzz corpus regenerated (1,315 of 24,000 candidates accepted).
- Replay on the fixed tool: every demonstrator in `round-8/` is refused. Two minor ones are still accepted and are recorded below.
- 300 real SVG files sampled from this machine: 300 carried.
- **Not re-run:** the pipeline trial's own scripts (they are bound to the frozen binary); its findings are covered by the tests in `tests/strict-profile-round8.test.mjs`. The mask and clip doubling stalls (Chromium only) were not replayed; the change that follows style-sheet references is expected to cover them and this is not confirmed.

## What held

- The tokenizer: 8,219 accepted pages from about 73,600 character-soup candidates, no difference in three browsers. The judged tree equalled the browser's on about 61,000 pages.
- The character-reference decoder, again.
- The SVG serialiser: no markup could be smuggled through text, CDATA or attribute values. 1,228 real SVG files were carried and drew identically in Chromium.
- Relative addresses: 53 hostile forms stayed on the page's origin. 474 fragment links reached their element by real click in three browsers.
- The visibility rule: of 810,895 accepted code points measured, one (U+070F, already recorded) was invisible in all three browsers.
- Links, pipes, sockets and tampered files anywhere in the output; forged manifests under the stock library; input guards; concurrent compiles.

## Recorded, not changed

- **A host in another script cannot be written.** Unicode hosts and their `xn--` forms are both refused, because whether one names a host depends on mapping and direction rules the compiler does not hold. Whole top-level domains are affected (`.भारत`, `.ไทย`).
- **Addresses with no spelling under the profile:** root-relative paths (`/about`), IP hosts, hosts with an underscore or trailing dot, `mailto:` with no or several recipients, `tel:` with extensions or letters, text-fragment links to other sites.
- **Ids are limited to what an address may hold**, so an id in Devanagari, Thai or with a combining mark is refused. A contents list on such a page needs ASCII ids.
- **Addresses needing percent-encoding** are refused with a message that now says so, but does not name the character.
- **Design-tool SVG exports are often refused:** ids with spaces or slashes (Figma, Sketch), `var()`, `calc()`, `@media`, attribute selectors, CSS comments. Icon sets pass; modern exports frequently do not.
- An SVG of more than 100,000 elements is refused whether or not it holds a reference.
- `'</'` followed by anything but a plain name is refused even inside an attribute value or a comment. The message now says to write `&lt;/`.
- `<p slot="">` in a composition is accepted and the attribute is absent from the page; a composition inside a list item gains a line feed on each side.
- A lone combining mark is refused as not visible though it draws ink.
- Meaningless but parseable `mailto:` and `tel:` forms; ports with leading zeros; labels over 63 characters.
- SIGKILL during a build still leaves a staging directory, and can leave a half-removed previous output, which then fails verify.
- Mode bits and modification times in the output are not looked at.
- Earlier recorded items stand: the verify race (verify an immutable copy), trusted manifest sources, verify where compile ran, hard links.

## Not tested

Real exporter programs (Inkscape, Illustrator, Figma); locales other than C; a full disk or read-only output; case-insensitive file systems; a non-UTF-8 directory name under nginx or Apache; legacy encodings other than Latin-1; multi-letter host combinations (moot now that hosts are ASCII); the visibility rule on link text, alt and title beyond spot checks.
