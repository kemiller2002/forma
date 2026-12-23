# Seventh round of independent adversarial trials, 2026-12-22/23

FCR-R130 of `RQ-FORMA-2026-A005`. WI-0095. Fourth round on a **frozen tool**: a read-only copy of the build at commit `b0cf53c` (binary SHA-256 beginning `620f575e303e3131`), with the sixth round's fixes. Every fix below was made afterwards, in the repository.

**What was done.** Four agents on fresh workspaces with the frozen binary, its source, the earlier reports and three browsers. Each attacked the sixth round's fixes from one side: carried images, text meaning, links and logic, and the pipeline.

**Result. Not clean. All four trials found defects. Two sixth-round fixes were passed again (the SVG rule and the malformed-markup rule), and one sixth-round claim was wrong.**

The pattern of rounds five to seven is the same each time: a rule that reads the author's bytes the way a browser would is passed wherever the two readings differ. The fixes this round change the approach in three places, so that there is no second reading to differ from:

- **A carried SVG is written by the compiler.** The image in the output is a new document holding only the drawing elements, attributes and plain CSS the compiler understood; the author's bytes are not copied. Comments, metadata, processing instructions, the DOCTYPE and other vocabularies are left out, and this is stated in the profile.
- **An address is matched against a grammar, not repaired.** Under the strict profile an address is a fragment, a relative path, `http(s)://` with a named host, `mailto:` or `tel:`, with no space, control or invisible character anywhere.
- **Every element has its own end tag,** an end tag is its name alone, and tag names are ASCII.

What held: the character-reference decoder (1,000,000 accepted cases across nine runs, no difference in three browsers); the judged tree against the browsers'; the backslash fix; the forged two-source manifest that round six left untested (refused, exit 3); scheme hiding (4,575 obfuscations, none reached a scheme outside the allowed four); the raster signature checks; a contract sweep of 1,551 accepted pages.

| Trial | Finding | Fix | Rule |
| --- | --- | --- | --- |
| Images | A DOCTYPE with `>` inside its quoted system id hid an internal subset from the rule; Firefox and WebKit applied its attribute defaults and ran script on load. | The file is no longer carried; the compiler's own writing of the drawing is. | — |
| Images | `<style>@imp<desc>x</desc>ort …` was read as one text by the rule and as `@import` by browsers (cross-origin fetch). | An element inside a style sheet is refused; CSS is an exact subset (plain rules, listed functions, `url(#id)` only). | FORMA-P047 |
| Images | A leading comment made browsers sniff the file as a page when no type is sent; `<script xmlns="urn:x">` then ran in all three. | The written image begins `<svg`, and holds nothing from another vocabulary. | — |
| Images | `<a ping=…>` sent a cross-origin request on click in Chromium. | Only listed attributes are written. | — |
| Images | The `<use>` bound was evaded four ways (an `xlink:href` decoy, percent-encoded, spaced or `#`-led ids) and did not cover markers; 2.4 KB files hung all three browsers. | Ids are plain or refused; two addresses on one element are refused; every reference is weighed, a filter costs its region, and a marker or pattern may not use another. | FORMA-P047 |
| Text | `</em title="a>b">`: the reader ended the tag at the first `>` and wrote `b">` as text; a browser reads one end tag. Content could be made to appear or vanish. | An end tag is its name and nothing else. | FORMA-S001 |
| Text | `<blocKquote>` with a Kelvin sign was a quotation to the reader and an unknown element to browsers. | Names fold ASCII only; a non-ASCII tag name is refused. | FORMA-S001 |
| Text | **False refusal.** Omitting an optional end tag (`<p>one<p>two`) was refused with a message about nesting nobody wrote. | The rule is now stated: every element is closed by its own end tag. | FORMA-S001 |
| Links | `src="&nbsp;https://x/../../../../outside.svg"`: the rule stripped the no-break space and saw a remote address; browsers saw a relative path and loaded a file from outside the output, uncarried. | The address grammar; and the scheme rule now uses the compiler's own decoder. | FORMA-P008 |
| Links | 803 of 3,062 accepted `https://` addresses were unparseable in all three browsers (`https://1.2.3.4.5/`, invisible characters in the host). `mailto:` and `tel:` with nothing after them passed; `src="tel:1"` passed. | The address grammar. | FORMA-P008 |
| Links | `href="#x:~:text=lock"` with a matching id: browsers cut the fragment at `:~:`. | Refused in an address and in an id. | FORMA-P008, P022 |
| Links | **Round six's claim was wrong.** After its change 3,769 of 4,174 default-ignorable code points were accepted as a whole heading (the unassigned ones), each 0px wide. | U+2065, U+FFF0–FFF8 and U+E0000–E0FFF are not visible. | FORMA-S003, P021 |
| Links | `aria-label` beside `aria-labelledby` on one invocation: only the reference is read. A parameter written twice took the last where HTML takes the first. | Both refused. | FORMA-C003, S003 |
| Pipeline | **Bypass.** A page re-encoded as UTF-16 or UTF-32, or given a byte-order mark, passed verify: text was compared, not bytes. The UTF-32 copy is not the page in any browser. | Bytes are hashed; registry and policy digests are taken over bytes. | FORMA-P042 |
| Pipeline | **Bypass.** Output entries replaced by symbolic links passed. | A link in the output is refused. | FORMA-P043 |
| Pipeline | **Bypass.** The manifest passed with extra keys, another schema or compiler, another library list, or a second entry for a name. | The manifest must be, byte for byte, the one this build writes. | FORMA-P042 |
| Pipeline | Stack overflow at 10,000 nested elements; no answer at 200,000; a pipe as source, policy, registry, library or manifest hung; a nested SVG took minutes. | Nesting is bounded before the tree is walked; every input is checked before it is read; SVG depth is judged before the document is built. | FORMA-P045, exit 2 |
| Pipeline | `--profile Strict`, `--profile=strict`, a repeated or unknown option were ignored; `compile` with no source exited 0. | Unknown, repeated or misspelt options exit 2. | exit 2 |
| Pipeline | `src="./lock.svg"` built and then failed its own verify; two pages' images of one name were not seen to clash; a second build into the same directory failed when an image lay in a subdirectory; a staging directory was left behind or someone else's deleted. | An image has one name (no `.` or empty segment, no directory named like a file); the staging directory is the build's own and is removed; a strict output keeps nothing from before. | FORMA-P047 |

## Recorded, not changed

- **Sources named by the manifest are trusted**, and paths in it are read from the working directory: verify must run where compile ran.
- A host must be a name: an IP address or `localhost` with a port is fine as a name, but `https://192.0.2.1/` is refused by the grammar. Punycode labels (`xn--`) are refused; write the name itself.
- A carried SVG loses what is not on the lists without a finding (metadata, comments, `data-*`, editor attributes). A link out of the image, `<foreignObject>`, animation, embedded fonts and `feImage` are refused.
- `a&<!---->amp;b` is refused by the re-read check with a message that blames the compiler.
- A link to a local file is still not checked to exist (`https&#+58;//example.org/` is such a link).
- 39 combining marks newer than the runtime's tables are accepted alone as a heading; U+0605 and U+070F are treated as drawn and measured 0px with the fonts here.
- `probe` does not apply the image rules.
- A policy digest in upper case is refused.
- Not tested: a file changed between compile's check and its copy; unreadable files (the trials ran as root); servers that act on inner extensions; `file://` loading; accessibility trees outside Chromium.

## Evidence

Demonstrators are in `round-7/`. Regression tests: `tests/strict-profile-round7.test.mjs` and additions to `tests/strict-profile-pipeline.test.mjs`. After the fixes: `npm run test:presentation` 97 pass, 0 fail; the strict browser specs 41 passed and 4 skipped in Chromium, Firefox and WebKit; fixtures rebuild with no errors. Every demonstrator kept from the four trials is refused by the fixed tool or, for the SVG files, written without its active part. A sample of 300 real SVG files from icon sets on the machine: all 300 carried.
