# Ninth round of independent adversarial trials, 2026-12-23

FCR-R130 of `RQ-FORMA-2026-A005`. WI-0095. Sixth round on a **frozen tool**: a read-only copy of the build at commit `9c51e79` (binary SHA-256 beginning `6c64089ecefe7aca`), with the eighth round's fixes. Every fix below was made afterwards, in the repository.

**What was done.** Four agents on fresh workspaces with the frozen binary, its source, the earlier reports and three browsers. Each attacked the eighth round's fixes from one side. The worker restarted twice during the fixing; no trial result was lost.

**Result. Not clean. All four trials found defects**, but unevenly. Thirty-one of thirty-three trials across nine rounds have found one.

| Trial | Outcome |
| --- | --- |
| Addresses and ids | One accepted page broke a promise (an image whose address was a fragment). The host, address and id grammars held over 843,600 addresses and 1,512 real clicks. |
| Text meaning | Held against the supplied library over about 180,000 candidates. With a second library, eight accepted pages were re-nested by every browser. |
| Pipeline | One verify bypass (policy-pinned files never read), signal handling that destroyed output, and expansion unbounded from the source side. |
| Carried SVG | No script or fetch. The weight estimate was passed nine ways; two accepted files of about 1 KB exhausted Chromium's memory. |

The parts that held are the ones rebuilt as grammars in rounds seven and eight. The parts that failed were still estimates of what a browser will do: the SVG weight, and slot grammars that did not know where a library placed the slot.

## What was found, and what changed

### Carried SVG (`Svg.fs`)

| Found | Evidence | Change |
| --- | --- | --- |
| `d="M0 0h.1.1.1…"` counted as one vertex; a marker on a parent group or on the marker itself counted once; `:last-child{marker-mid:url(#m)}` named no element; a quoted `}` made the compiler and browser read different rules; `class="z&#13;c1"` split differently | Stalls of 25 s or more in two or three browsers from files of 1–7 KB. Two files of 1,188 and 1,448 bytes grew Chromium past 12 GB | A style sheet may name a gradient and nothing else. A marker is named on the path or line that carries it. A middle marker counts once per character of its path |
| A 16-step filter on each of 60 nested groups; one filter of 990 blurs; `order="9e1"` | Stalls in one to three browsers | A filtered group may not hold another; a filter has at most 32 parts; a convolution order is one or two digits |
| `<feIMAGE>` passed the name test and became a real feImage when the file was read as a page | All three browsers | Filter primitives are matched by exact name |
| 13,000 chained references overflowed the compiler's stack | Exit 134 with a stack trace | Chains longer than 64 are refused |
| 5,000 rules over 50,000 elements took 52 s; a 5 MB `order` took 5.4 GB | Timed | References from sheets are no longer matched; attribute values over 4,096 characters (other than path data) and sheets over 262,144 are refused |
| `<!DOCTYPE svg [<!ATTLIST rect fill CDATA "#00aa00">]>` accepted and the default dropped; `<style title="night">` applied; `<?xml-stylesheet?>` dropped | Every compared pixel differed, three browsers | Each is refused |
| Font names with combining marks refused | Reported | Allowed |

### Text meaning (`Shape.fs` new, `Expand.fs`, `Files.fs`)

| Found | Evidence | Change |
| --- | --- | --- |
| A composition `<p><a href="{href}"><slot></slot></a></p>` given a link: judged link-in-link, browsers split it and the tail lost its link. The same for a block in a paragraph, a heading in a heading, a row group in a row group, emphasis inside inline `<svg>` | Real navigation, three browsers, second library | The whole expanded page is checked for what a browser's tree builder re-nests, whoever wrote each part. Inline `<svg>` and `<math>` are refused |
| A line feed first in a `<pre>` slot dropped by every browser | Three browsers | Refused |
| Compositions 19 deep nested 29 times made a page 551 deep; browsers rebuild at 512 | Three browsers | The expanded page is at most 256 deep |
| `a="&" b="lt;b&gt;"` joined into `<b>` | Three browsers | Each parameter value is settled before it is placed |
| Two byte-order marks: both stripped, a browser keeps the second | Three browsers | One is stripped |

### Addresses (`Strict.fs`)

| Found | Evidence | Change |
| --- | --- | --- |
| `src="#x"` accepted; nothing carried; broken image | Three browsers | An image address names a file or is https |
| The same fault on two lines reported once | Reported | Reported at each line |
| The fix text for an image offered `mailto:` and `#id` | Reported | Says to name a file or write https |

### Pipeline (`Output.fs` new, `Program.fs`, `Cli.fs`)

| Found | Evidence | Change |
| --- | --- | --- |
| Files the policy pins were counted as known by name and never read: `site.css` replaced with a tracking rule verified | Exit 0 | A pinned file in the output must match its pin |
| A signal was answered on its own thread while the build went on: previous output half removed, or no output at all | About 60 signal trials on 3,000-page builds | A signal is answered before anything is written, or after staging and before the output is touched; never between |
| One file named `forma.build.json` was enough for a strict compile to wipe a directory; inputs reached through links were deleted | Reproduced twice | A strict build replaces a directory only if every entry in it is listed by its own manifest; a link is refused |
| A compatibility compile deleted every top-level page and any directory whose name it wanted | Exit 0 | It puts its files into the directory and removes only pages its previous manifest lists |
| A library with any cycle skipped the depth rule: 3,000 chained compositions overflowed the stack | Exit 134 | Depth is refused where a composition is used, sixteen deep |
| A composition placing its slot 30 times, nested five deep, from a 186-byte source: out of memory | About 2 GB | A slot is placed once; what a page would become is counted before it is built (200,000 elements); a source is at most 4 MB |
| `--out --json` created a directory named `--json` | Exit 0 | A value that begins `--` or is empty is refused |

## Checks after the fixes

- Checker suite: 103 pass, 0 fail. Package tests: 29 pass.
- Strict pages in Chromium, Firefox and WebKit: 41 passed, 4 skipped.
- Fixtures rebuild with no errors; component inventory current; structure check clean.
- Replay on the fixed tool: all eight second-library pages, the fragment image, and 34 of the SVG trial's stall, fidelity and filter files are refused. `L7` (joined parameters) is accepted and now says what was written.
- 297 real SVG files sampled from this machine: 297 carried. (The first version of the marker rule refused 11 of them, because Inkscape writes `marker:none` on every shape; that was corrected before this count.)
- **Not re-run:** the pipeline trial's scripts (bound to the frozen binary); its findings are covered by tests. No stall file was opened in a browser after the fixes, because the fixed tool refuses them. Signal handling was changed and is covered by reasoning and a build, not by a repeat of the 60 signal trials.

## Recorded, not changed

- **The stall promise is narrowed.** The compiler bounds the multipliers it knows. It does not prove a carried drawing is quick: two accepted files still stall a browser. One has forty dash patterns of 0.0001 on a path 1e8 long (Chromium, over 25 s); the other has 30,000 glyphs with a rotate list (Firefox). Bounding these needs geometry the compiler does not do. `docs/STRICT-PROFILE.md` now says so.
- Read as a page (`text/html`), a written SVG is in quirks mode and its class selectors match without regard to case. With references gone from style sheets this no longer changes what is weighed.
- A fragment link inside a carried SVG changes the drawing when clicked. It stays in the document.
- CSS arrows and fills written in a style sheet (`path{marker-end:url(#arrow)}`) are refused; the reference must be on the element. Mermaid, draw.io and current Figma exports are commonly refused (`@font-face`, `@keyframes`, `drop-shadow()`, `foreignObject`).
- More than about 100 drop shadows of eight parts each are refused as too heavy.
- Letters newer than the runtime's Unicode tables (4,648 code points) are refused in addresses and ids.
- `12:30.html` must be written `./12:30.html`; the message now says so.
- Inline `<svg>` and `<math>` in a library are refused outright.
- With stderr closed or full, the tool exits 134. It never exits 0 that way.
- `probe` ignores a wrong `--policy-sha256`; compile and verify refuse it.
- A source whose name holds a real U+FFFD compiles and then fails verify.
- An SVG declared `encoding="US-ASCII"` that holds UTF-8 bytes is written with `?` for each non-ASCII character.
- `&lang;` and `&rang;` are refused with a fix text that names them as allowed.
- No way to write a lettered or renumbered list; `del`, `ins`, `mark` and similar are refused in prose.
- The compatibility profile has no rule that a slot is placed once.
- Earlier recorded items stand.

## Not tested

Real exporter programs; Firefox and WebKit fidelity on the real-file sample; a signal during verify; 100,000 sources in one compile; libraries with `select`, `ruby` or `template` bodies; compositions named like raw-text elements (`title`, `style`); mail and phone hand-off to a real handler; browser-blocked ports other than 0.
