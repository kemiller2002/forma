# Fourth round of independent adversarial trials, 2026-12-22

FCR-R130 of `RQ-FORMA-2026-A005`. WI-0095. The first round on a **frozen tool**: a read-only copy of the build at commit `9591633` (binary SHA-256 beginning `54f22ea46e94502d`), with the third round's fixes, the re-read check (FORMA-P048) and the differential corpus in place. Nothing changed under the testers; every fix below was made afterwards.

**What was done.** Four agents on fresh workspaces, each with the frozen binary, its source, the earlier reports, and Chromium, Firefox and WebKit. One angle each: written bytes against browsers, behaviour, the build pipeline, and the logic of the grammar, expander and contract.

**Result. The round did not come back clean. All four trials found something real.** None produced a forbidden element, a script, a control or a moved element: about 25,000 fuzzed sources (7,700 accepted, compared in three browsers) and 13,500 more grammar-shaped ones (2,119 accepted) gave no difference in structure. What was found lies in values, addresses, the manifest, and rules that read a value as typed.

| Trial | Finding | Cause | Fix | Rule now raised |
| --- | --- | --- | --- | --- |
| Pipeline | With the output directory writable between compile and verify, a hand-written page added under the manifest's `outputs` with a digest of zeros, or any file added under `assets`, was vouched for: `verify --profile strict` exited 0. | The manifest is unsigned and sits in the directory it describes. Verify read its lists as the authority on what belonged there; the third round's stray-file check built its "known" set from them. | Verify rebuilds the set of pages and carried images from the sources. A manifest entry the rebuild does not account for is refused, and each carried image is compared with the file beside its source. | FORMA-P042, FORMA-P043 |
| Behaviour | `src="//example.com/x.png"` and `src="/\example.com/x.png"` were accepted, not carried and not recorded; all three browsers fetched from the other host as the page opened. | Neither has a colon, so no scheme was read, and an address starting with `/` was left out of the images the build carries. | Two leading slashes or backslashes are a network path and are refused. An address from the site's root is the build's to carry, so it is refused as not a plain file name. | FORMA-P008, FORMA-P047 |
| Logic | `src="./x:/../../lock.svg"` loaded a file from outside the output directory; `src="lock.svg?v:1"` was not carried. | The build skipped any address containing a colon, where the scheme rule (correctly) read no scheme. The third round's `&` bypass again, with `:`. | An image address is local exactly when the scheme rule reads no scheme. | FORMA-P047 |
| Written bytes | `<p title="&amp">`, `&AMP;`, `&#34` , `&NewLine;`, `&#xD800;` and 180 more forms: one value or word to the tool, another to every browser. A paragraph of `&NewLine;` had a word for the tool and none for a reader. | The tool decodes with the .NET decoder, which knows HTML 4 names with a semicolon only. The re-read check used the same decoder on both sides, so it could not see this. | Text and values are written decoded and re-encoded as `&amp;`, `&lt;`, `&gt;`, `&quot;` only, so the bytes say what the tool read. A reference the decoder does not know is refused in strict source. Carriage returns and NUL are normalised as a browser does. | FORMA-S001 |
| Logic | `<a href="…">&#32;</a>` had no name, `href="&#35;"` was `#`, `href="&#35;nowhere"` and `href=" #nowhere"` pointed at nothing; all passed. Zero-width characters as a link's whole text passed. | The link-name, empty-link and fragment rules read the value as typed; only the scheme rule decoded. | Those rules decode first, and a name must have a character a reader can see. | FORMA-P021, P023, P024 |
| Logic | An invocation could carry any `aria-*`: a table region announced as a pressed button with a menu, `aria-busy` on the page, unchecked references. axe reported critical violations on an accepted page. | The profile allowed every `aria-*` but `aria-hidden`. | An invocation takes `aria-label`, `aria-labelledby` and `aria-describedby` only; the last two are checked to resolve. | FORMA-S003 |
| Logic | A page with no words passed: required parameters given as bare names, an image with `src=""`. | A required parameter was satisfied by its name. | A required parameter, an id or a name on an invocation must have a value a reader can see. | FORMA-S003 |

## Also closed

| Weakness | Now |
| --- | --- |
| `--audit` made `verify` and `compile` exit 0 on a refused build, though documented for `check` | Accepted by `check` only; elsewhere exit 2 |
| A manifest that was empty, not JSON, an array, or had a number for a digest, and a missing manifest or registry, ended in a stack trace and exit 134 | One line and exit 2 |
| A manifest `assets` entry could name a file outside the output directory and have it hashed | Entries the rebuild does not account for are refused |

## Recorded, not changed

- **Figure order.** The contract describes a figure as "between sections"; the checker enforces only that the title is first and the closing last, so figures may stand before the first section or after the last. Either the words or the checker should change; that is a contract decision (`round-4/figure-not-between-sections.forma` still passes).
- **Hard links.** An image that is a hard link to a file elsewhere is carried. The author controls that directory and could write the same bytes, so nothing is gained; the link check covers symbolic links only.
- **Bidirectional controls** (U+202E and others) are allowed in prose, so a link's visible text can be made to read backwards.
- **Any `https` host** may still be named by a link or an image, and an `https` image is fetched on open. The policy restricts schemes, not origins.
- Invisible characters as the whole of a paragraph or heading in prose pass (only names, links and parameters are held to visible text). An optional parameter may be empty. `brand` and `lang` values are not checked against a list. `{placeholders}` typed in page text are written as typed. A parameter given twice takes the last value without a finding. An empty directory in the output passes verify. A source file named like an option (`--out`) is read as the option.
- `compile` leaves an earlier build's files in the output; strict verify refuses them.
- File encodings (a byte-order mark, UTF-16, invalid UTF-8 in a source) were not exercised.

## Checked after the fixes

Each demonstrator in `round-4/` was built with the frozen binary (accepted) and with the fixed tool (refused), except the figure-order page. The byte trial's own 954 reference cases, 115 parameter cases and a 6,000-candidate structural seed were run through the fixed tool with that trial's harness unchanged: 793, 107 and 735 accepted pages, compared in Chromium, Firefox and WebKit, no difference. The committed generator now includes the reference forms, and its 240 pages match in the three browsers.

## What this round does and does not show

It shows the structural surface held on a frozen tool under the heaviest mechanised effort so far. It does not show the profile is sound: four of four trials found a defect, one of them a full bypass of verification for anyone who can write to the output directory. The fixes above have not been attacked. A fifth round, again on a frozen tool, is the test of them.
