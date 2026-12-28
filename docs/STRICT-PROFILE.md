# The strict component-first profile

FCR-R125 to R130 of `RQ-FORMA-2026-A005`; decision `DF-FORMA-2026-0006` (accepted 2026-12-22). Rules FORMA-S001 to S007. Status, 2026-12-28: implemented in the presentation tool, with two families: the editorial narrative (`compositions/editorial-narrative.forma`) and the sectioned form (`compositions/form-sectioned.forma`). Nothing is certified, and no consumer uses it.

## Two profiles

| | Compatibility | Strict (`forma-strict-source/1`) |
| --- | --- | --- |
| What is judged | Finished HTML | Page source, then the HTML compiled from it |
| Command | `check` | `compile`, then `verify --profile strict` |
| What a pass says | Registered classes and attributes, live actions, valid references, policy assets | All of that, and: every governed structure came from an approved, pinned composition |
| Raw `div`, `button`, `table`, `nav` | Accepted | Refused outside a slot that admits them |

Every result names its profile, on the first line of text output and in the `profile` field of JSON output. `check --profile strict` always fails (FORMA-S007): a checker of finished HTML cannot know where the HTML came from.

## Claiming it

A consumer's policy claims the profile and pins its libraries:

```json
{
  "schema": "forma.presentation-policy/1",
  "profile": "forma-strict-source/1",
  "registry": { "forma": "2.0.0", "sha256": "…" },
  "libraries": [ { "href": "compositions/editorial-narrative.forma", "sha256": "…" } ],
  "images": [ { "href": "source/lock.svg", "sha256": "…" } ]
}
```

A strict page is a `.forma` source made of compositions:

```html
<editorial-narrative lang="en" title="How the canal was drained" summary="An account in three parts.">
  <narrative-section heading="The survey">
    <p>The first survey ran for <em>six weeks</em>.</p>
  </narrative-section>
  <narrative-figure src="lock.svg" alt="The lower lock, empty" caption="The lower lock after draining."></narrative-figure>
  <narrative-closing><p>Sources: the 1894 survey.</p></narrative-closing>
</editorial-narrative>
```

## Building a page, from an installed package

`forma-presentation` is the package's command (it needs the .NET SDK 10.0). In what follows, `FORMA` is `node_modules/@echelon-foundry/design-system`. The registry is `FORMA/dist/presentation/registry.json`, the libraries are in `FORMA/compositions`, the stylesheets in `FORMA/dist`.

```sh
# What is there. Both use the package's own registry unless --registry names another.
npx forma-presentation find date                 # components and strict compositions; says so when there is nothing
npx forma-presentation describe form-field       # a composition: its parameters, what each takes, its slots
npx forma-presentation describe forma-field      # a component: its classes, attributes and patterns

# Write the digests of every file policy.json names, after an upgrade or a change.
npx forma-presentation pin policy.json --registry FORMA/dist/presentation/registry.json

npx forma-presentation compile source/index.forma --out out \
  --registry FORMA/dist/presentation/registry.json --policy policy.json
npx forma-presentation verify --manifest out/forma.build.json --profile strict \
  --registry FORMA/dist/presentation/registry.json --policy policy.json
```

`find` says under each component which compositions write it, or that a strict page cannot have it. A gap is recorded, not imitated.

A page that is styled and run names its files in the policy, beside what is shown above:

```json
{
  "stylesheets": [ { "href": "forma/all.css", "sha256": "…" } ],
  "scripts": [ { "href": "app/main.js", "sha256": "…" } ],
  "viewContract": "form.view.json"
}
```

A stylesheet's and a script's `href` is written into the page as it stands. The build does not copy the file: put it where the page will ask for it. `check`, `compile` and `verify` take `--asset-root DIR` to find such files and compare their digests.

### The view contract

A page with bindings needs one: Limen's JSON, which lists what the application projects and which events it hears. `viewContract` names it, relative to the policy.

```json
{
  "view": {
    "refused": "boolean",
    "message": "string",
    "total": "number",
    "journeys": { "list": { "id": "string", "title": "string", "milesId": "string" } }
  },
  "events": {
    "claim:send": {},
    "claim:month": { "value": true },
    "claim:miles": { "item": "journeys", "value": true }
  }
}
```

- `view`: each key is `string`, `number`, `boolean`, `scalar` (any of the three) or a list with the fields of its items. A state (`when-from`, `error-when`, `pending-from`) is a boolean.
- `events`: `value` says the event carries a control's value; `item` names the list whose rows send it, so it carries the item's key.
- Forma refuses a name that is not in it (FORMA-P034), and a page's key used inside a row (FORMA-P037). It does not judge the kinds; Limen's own `checkPage` (`@echelon-foundry/limen`, `dist/tooling/view-contract.js`) does.

## Forms

`compositions/form-sectioned.forma` says in its comments what each composition is for; `describe` prints them. `experiments/strict/form/source/trip.forma` uses most of them. Its view contract and policy are beside it (`experiments/strict/form/form.view.json`, `experiments/strict/form/policy.json`). The package carries no application code; the [test application](https://github.com/kemiller2002/forma/tree/main/experiments/strict/form/app) is in the repository. The package can compile the page as it stands. `archive.forma` asks for files, `plot.forma` is one step of several. What an author needs to decide:

**Who checks an answer.** Under Limen 0.9.1 a form is not sent, and the application hears nothing of it, until the browser finds every control valid. `novalidate` and `formnovalidate` change nothing, so the library does not offer them.

| Wanted | Use |
| --- | --- |
| The browser holds the form until the question is answered, in its own words | `required`, with `error` for Forma's words; `form-consent` for a box |
| The application answers, with its summary (`form-summary`) | `app-required` on each question; `form-agreement` for a box. Marked and announced alike |
| Keep an unfinished form | `form-save`, beside `form-submit`. It is an event, not a submit, so nothing typed holds it up |

With the application's own checks, a `type` of email, url, number, date, time or month is still checked by the browser: a half-typed date holds the form in the browser's words, also when the question is optional. Use `type="text"` with an `inputmode` where that matters.

**Answers the application already holds.** `value-from` (fields, text areas, selects), `checked-from` (radios, boxes, consents) and `chosen-from` (an item's field, for `form-select-list`) name what the question shows: a kept form, a step gone back to, an answer to change. Limen writes these at every answer of the engine. So the engine keeps what it last heard, letter for letter; a text it trims or corrects while someone types would move the caret. A field then reports at every key. A `form-textarea` needs `live` for that, and for a count that follows the typing. An empty text or a false state empties the question. Leave these parameters out where nothing is ever brought back.

**Forms of several steps.** One source for each step, compiled to a page of its own.
- `title` is the step's own: it is the page's title and its h1. `step` says the position ("Step 2 of 3: the plot").
- Next is the form's submit; the engine keeps the answers and moves to the next page's address. Back is a `form-cancel` with that page's address. The application must have kept every answer as it was heard, since a link sends nothing.
- Each question names its stored answer, as above, so that Back and Change open what was said. A step that leaves this out opens empty, and sending it again could replace good answers with none.
- After a step changes without a new page, focus the target `title`.
`experiments/strict/form/source/plot.forma` is such a step.

**What shows only sometimes.** `form-when` holds questions asked while a state is true. Each question has its own event and its own error state, false while the question is not on the page. A refusal has an item in the summary all the same.

**Lists.** `form-rows` repeats questions for each item, with buttons to add and remove. `form-radio-list` and `form-select-list` take their choices from the application. Inside a row, a `*-from` parameter names a field of the item; the application gives each control's id, and the summary's items for rows come from a list of its own (`form-summary-list`).

**Where a message stands.** Above the first section: `form-summary`, `form-alert` and `form-outcome`, one for each distinct state, at most eight. Beside a question or beside the buttons: `form-message`. On a long page say "saved" beside the button that was pressed. A person who presses Send at the end of a long page does not see a refusal at its top: move focus to it, or say it again in `form-actions`. Where nothing can be sent any more, `gone-from` on `form-submit` takes the button away. Always there: `form-notice`, also before the first section with `slot="notice"`.

**Focus** is the application's to move, through Limen's focus capability (`@echelon-foundry/limen/capabilities/focus`, given to the kernel as `focusCapability()`). The library marks what can be named: a `form-summary`, `form-confirmation`, `form-figure` or `form-radio-list` by its id; a `form-alert` or `form-outcome` by its state (`when-from`); the add button of `form-rows` by `{each}-add`; an item's questions by `{each}-item` with the item's key. After a refusal, focus the summary, or the alert when no field is at fault; when the form is over, the confirmation; after a new row, its first question (`focusFirst`); after a removed row, the add button, because focus goes with the button that was pressed. [`trip.js`](https://github.com/kemiller2002/forma/blob/main/experiments/strict/form/app/trip.js), the test application, does all four. Messages are announced as they appear, so an application that moves no focus is not silent.

**Afterwards.** `done-from` on `form-sectioned` is the state in which the form is over: the form, the summary line, the required note and the notice above it are hidden, and the `form-confirmation` in `slot="confirmation"` stands in their place. Parts that depend on an answer go in `form-confirmation-when`, `form-fact-when` and `form-list-item-when`.

**Titles with a count or a name in them.** `title-from` (summary, alert, outcome) and `heading-from` (confirmation) name a text of the application that replaces the written title.

**Files.** `form-files` is a question answered with one file, or several with `multiple`. The kernel needs Limen's `filesCapability()` and `transferCapability({ files })`; the engine hears a `Selected` fact for the input named by the question's id, with an opaque id, name, size and kind for each file. What stands in the list under the button is what the engine projects, never what the browser holds: `clear-from` names a text that is always empty, which empties the browser's own control at every answer. The engine checks kind and size (`accept` only sorts the browser's window), sends a file with the transfer capability, projects its state in words and a mark, and releases a file that is removed. A send that timed out may have arrived: say that, and offer to send again. A file is lost when the page is left; an engine that must keep one sends it first.

**Limits on length.** `maxlength` stops the browser at that many characters, also a longer text that is pasted, without a word. Where that would lose something, leave it out, count with `count-from` and refuse with `error-from`.

## Slot grammars

A composition declares what each slot takes with `<slot content="…">`. A slot with no declaration, or an unknown one, fails closed.

| Grammar | Admits | Why |
| --- | --- | --- |
| `text` | `a abbr b br cite code em i kbd q s small strong sub sup time` | Words and their emphasis |
| `prose` | `text` and `p ul ol li dl dt dd blockquote hr` | Paragraphs and lists of words. No bare `pre`: a line that cannot wrap made a page scroll sideways, so preformatted text comes through a composition that bounds it |
| `subheadings` | `h3 h4 h5 h6` | Headings below the one the composition writes |
| `table` | `table caption thead tbody tfoot tr th td` | A table of data, where the composition allows one |
| `rows` | `thead tbody tfoot tr th td` | The rows of a table whose `<table>` the composition writes, so it can bound and label it |
| `components` | Compositions only | Structure comes from the library |

Structure is judged as a browser builds it. A table holds only a caption and row groups; a row group only rows (a browser puts a `<tbody>` round a row written straight into a table); a row only cells; a list only items; a description list only terms and descriptions. A cell, row, item or term stands only inside its parent. No words and no composition stand directly in a table, row or list. A link may not stand inside a link. Nesting stops at 32 levels. White space means HTML's white space: a no-break space is content.

Never admitted as native elements, in any slot: `div`, `span`, `section`, `article`, `nav`, `header`, `footer`, `main`, `aside`, `form`, `input`, `button`, `select`, `textarea`, `label`, `details`, `dialog`, `img`, `h1`, `h2` and anything not listed above. These come from compositions.

Attributes in prose are limited to `id`, `lang`, `dir`, `title` and a few per element (`href`, `hreflang`, `rel` on a link; `datetime`; `cite`; `start`, `reversed`; `scope`, `colspan`, `rowspan`). A link in prose can therefore carry no event binding, role, class or style: it is a link and cannot be made a control. Inside a paragraph, a heading, an inline element or a table cell, only `text` is admitted, so a data table cannot be made a layout grid.

An invocation may carry its declared parameters, `id`, `aria-label`, `aria-labelledby` and `aria-describedby`, and no other `aria-*`; not one its composition already sets or that its own name would override (the table names itself by its caption), and none on the layout, which is named by its title. A required parameter, an id or a name must have a value a reader can see. It may carry a Limen `data-*` binding only if its composition declares it (`<composition accepts="data-event">`), because a binding makes an element a control. It may never carry `class`, `data-forma-*` or a layout claim.

A `components` slot can list the compositions it takes (`<slot content="components" allow="narrative-figure">`); without a list it takes any.

A strict page is exactly one top-level composition, the layout. Nothing may stand beside it.

`options` admits `<option>` (with `value` and `selected`), which holds words and no element. A composition that supplies the `<select>` declares it.

### Parameters

In `aria-describedby` and `aria-labelledby`, a token written `id?param` is kept (as `id`) only when `param` is given, so a control refers to exactly the description and messages it has.

A composition declares what each parameter may be: `name` (required), `name?` (optional), `name:a|b|c` (one of a list; add `?` for optional) and `name:flag` (there or not, written bare; an attribute that is wholly `{flag}` is written bare or left out). A value outside the list, or a value on a flag, is FORMA-C011. An attribute `when-<attribute>="param"` keeps that attribute only when the parameter is given.

## Rules

| Rule | Refuses |
| --- | --- |
| FORMA-S001 | A native element, a composition or loose text where the slot does not admit it, including anything outside every composition |
| FORMA-S002 | A library slot with no content grammar, or an unknown one |
| FORMA-S003 | An attribute prose may not carry, or a class, Forma attribute or layout claim set on an invocation |
| FORMA-S004 | A second top-level composition, or anything written outside the document that carries the layout claim |
| FORMA-S005 | A strict page with no layout claim, more than one, a claim with no version, or a claim not produced by a library |
| FORMA-S006 | A library the policy does not pin, a pinned library that is missing or changed, a strict requirement against a permissive policy, an unknown profile |
| FORMA-S007 | The compatibility checker offered as strict evidence, or a manifest built under another profile |

| FORMA-P048 | A page whose written bytes do not read back as the tree that was judged. Nothing known raises it; it is there for the next defect of that kind |
| FORMA-P047 | A page that shows an image from beside itself when the file is missing, or lies outside the page's directory |

Text is written with `<` as `&lt;`, and a declaration (`<!…>`, `<?…>`) is refused. An id is plain: not empty, with no white space or character reference (FORMA-P022).

An image address with no scheme names a file beside the page: a plain file name, not a link, a page or a manifest. The file is a PNG, JPEG, GIF, WebP or AVIF image by its name and its content, or an SVG whose exact bytes the policy approves under `"images"` (a list of `{ "href", "sha256" }`). The compiler does not read an SVG and carries an approved one as it is. A form's `action`, where a library writes one, is a page of the site or a plain `https` address (FORMA-P008). Under the strict profile `verify` refuses any file in the output that the build did not write or carry and the policy does not pin (FORMA-P043).

The build carries each local image a page shows into the output and records its digest; `verify` refuses a carried image that is missing or changed (FORMA-P042). A link's scheme is judged as a browser reads it: character references are decoded and tabs, newlines and controls dropped before the scheme is read (FORMA-P008).

The existing rules still apply to the compiled page: the family contract (FORMA-P060 to P067), the registry and policy rules, and the manifest rules that refuse edited, foreign or stale output (FORMA-P042, P043).

## Evidence

[`tests/strict-profile.test.mjs`](https://github.com/kemiller2002/forma/blob/main/tests/strict-profile.test.mjs) and [`tests/strict-profile-pipeline.test.mjs`](https://github.com/kemiller2002/forma/blob/main/tests/strict-profile-pipeline.test.mjs): one strict page compiles and verifies, and more than 90 adversarial cases are each refused by the rule written for them. Markup passed through a parameter is written as text. The compatibility tests run unchanged.

**Independent trials, 2026-12-22** ([`experiments/strict/trials-2026-12-22/REPORT.md`](https://github.com/kemiller2002/forma/blob/main/experiments/strict/trials-2026-12-22/REPORT.md)). Three independent agents attacked the first version. All three found a real bypass: markup hidden behind a comment a browser ends earlier than the tool did; hand-written pages with an extension other than lowercase `.html`; approved compositions placed outside the governed document. All three are fixed, with a regression test each, and three by-design allowances they flagged were tightened.

**Second round, 2026-12-22** ([`experiments/strict/trials-2026-12-22/ROUND-2.md`](https://github.com/kemiller2002/forma/blob/main/experiments/strict/trials-2026-12-22/ROUND-2.md)). Three more independent agents attacked the fixed tool through its HTML reader, each comparing against the tree a real Chromium builds. All three again found a bypass: a button hidden in an attribute name behind a stray quote; `javascript:` links spelled with character references; nesting past the depth at which Chromium flattens a tree. All are fixed with regression tests, along with seven differences that gave no bypass.

**Third round, 2026-12-22** ([`experiments/strict/trials-2026-12-22/ROUND-3.md`](https://github.com/kemiller2002/forma/blob/main/experiments/strict/trials-2026-12-22/ROUND-3.md)). Three more agents attacked the second round's fixes. The fixes held. Two trials found new bypasses that went around them: a `<` kept as text and written bare joined with the words after it into a live tag; an unclosed declaration swallowed the writer's next end tag; an image that was a symbolic link published a file from outside the page's directory; an image address with `&` in it was skipped by the build and still loaded. All are fixed with regression tests. The third trial found nothing against the fixed tool, but the tool changed while it ran.

**Fourth round, on a frozen tool, 2026-12-22** ([`experiments/strict/trials-2026-12-22/ROUND-4.md`](https://github.com/kemiller2002/forma/blob/main/experiments/strict/trials-2026-12-22/ROUND-4.md)). Four agents attacked a read-only copy of the build. All four found a defect; none found a forbidden element or a difference in structure across about 9,800 accepted pages compared in three browsers. Found and fixed: verification took the unsigned manifest's own lists as the authority, so a page or file added to both the output and the manifest was vouched for (verify now derives what belongs from the sources); `//host` and `/\host` image addresses fetched from another origin (refused); an image address with a colon that is no scheme escaped the carry rule; 185 kinds of character reference read one way by the tool and another by browsers (text and values are now written decoded and re-encoded in one unambiguous way, and unknown references are refused); link rules read values as typed; any ARIA state could be put on an invocation; a page with no words passed. `--audit` no longer applies to `verify` or `compile`.

**Fifth round, on a frozen tool, 2026-12-22** ([`experiments/strict/trials-2026-12-22/ROUND-5.md`](https://github.com/kemiller2002/forma/blob/main/experiments/strict/trials-2026-12-22/ROUND-5.md)). Four agents attacked the fourth round's fixes. The written-bytes trial found nothing: 110,151 accepted pages compared in three browsers with no difference. The manifest fix and the network-path fix held. Found and fixed: the build carried any file named as an image, and a carried SVG's script ran when the file was opened (a carried file is now a real image, and an SVG holds nothing active); link addresses behind a control character, and hash routes, escaped the fragment rule; a forwarded label was dropped in silence; unknown references were refused in text only; characters beyond the basic plane were wrongly judged invisible.

**Judged tree against written bytes, 2026-12-22.** Two defences answer the third round, whose bypasses were all bytes a browser read differently from the tree the rules had looked at.

- *In the compiler.* After writing a page, `compile` reads it back and refuses to write it if it is not the tree that was judged (FORMA-P048). This uses the tool's own reader, so it catches what the writer gets wrong, not what the reader gets wrong.
- *Against real browsers.* [`tests/differential/generate.mjs`](https://github.com/kemiller2002/forma/blob/main/tests/differential/generate.mjs) makes 6,000 hostile page sources from a fixed seed: joined fragments, and well-formed tables, lists and quotations with faults put in (a bare `<`, stray and empty end tags, comments the writer drops, odd quoting, character references, missing end tags). The compiler refuses about 4,300. Of those it accepts, 240 are kept with the page it wrote and the tree it judged (`forma-presentation probe`). [`tests/browser/strict-differential.spec.mjs`](https://github.com/kemiller2002/forma/blob/main/tests/browser/strict-differential.spec.mjs) gives each page to the browser's own parser and requires the same elements, attributes and words in the same places, in Chromium, Firefox and WebKit. The same test shows the comparison can fail: it must disagree with the bytes written before seven of the fixes. [`tests/differential.test.mjs`](https://github.com/kemiller2002/forma/blob/main/tests/differential.test.mjs) keeps the corpus current with the compiler and checks what it covers.

Its first run found a difference no trial had reported as a bypass: 30 of 240 accepted pages had a row written straight into a table, where every browser inserts a `<tbody>`. Rows must now stand in a row group, and all 240 pages match in all three browsers.

**Rendered, 2026-12-22** ([`tests/browser/strict-editorial.spec.mjs`](https://github.com/kemiller2002/forma/blob/main/tests/browser/strict-editorial.spec.mjs)). Two strict pages, the default brand and a second brand with long words, a long link, Greek text, a four-column table and preformatted lines, are loaded as built with Forma's stylesheets and held to the family's rendered invariants at 320, 390, 768 and 1280px: one claim, one title, no sideways scroll, a column within 65 characters, regions in source order, media inside the column with its caption below, no escaped, clipped or split text, every image loaded, focus order equal to source order, no axe violation; and at 200% text with contrast in Chromium. The first run failed on three defects, each fixed in Forma's library or compiler, not in the page.

## Scope: a deliberately limited first capability

Owner direction of 2026-12-23. The strict profile is to be a small thing that holds, not a judge of everything a browser can be given:

- governed, reusable components (compositions from an approved library);
- strict layout contracts;
- supported semantic content (the slot grammars);
- ordinary raster images;
- approved SVG assets, not unrestricted SVG authoring;
- application behaviour only through the established application interfaces.

**What changed for SVG.** Rounds five to nine tried to say which SVG files are safe and quick to draw. Each round ended with a file a browser took differently from the compiler, because the question is the browser's renderer. That inspector is removed. An SVG is now carried only if the policy lists its SHA-256, and what an approved file holds is its approver's to answer for. The trial records of the removed inspector stand as history (`ROUND-5.md` to `ROUND-9.md`); their SVG findings no longer describe the tool.

**What approval does not do.** It does not make a drawing safe. An approved SVG is carried byte for byte, script and all if it has one; a browser runs no script in an SVG shown by `<img>`, but does if the file is opened by its own address. Approve drawings the way stylesheets are approved.

## What this does not do

- It does not detect that a page looks like a component. It enforces a grammar of structure and origin.
- It is not an HTML sanitizer.
- Nine rounds of independent trials have been run. Thirty-one of thirty-three trials found a defect, and no round on a frozen tool has come back clean. The profile is not qualified. Records: `REPORT.md` and the rounds beside it in [`experiments/strict/trials-2026-12-22`](https://github.com/kemiller2002/forma/blob/main/experiments/strict/trials-2026-12-22).
- Since the ninth round: the whole expanded page is checked for what a browser would re-nest (a link in a link, a block in a paragraph, a row group in a row group), wherever a library placed a slot; inline `<svg>` and `<math>` are refused; a page is at most 256 elements deep and 200,000 elements in all; a slot is placed once in a composition. A strict build replaces a directory only if its own manifest lists every entry in it.
- Since the eighth round: a host is ASCII letters, digits and hyphens, so a host in another script cannot be written, in its own letters or as `xn--`; an id holds only what a link may hold; an image address is relative or `https`; a path from the site's root (`/about`) is refused. Sources, libraries and policies are UTF-8 and at most 32 MB. No element may be written self-closing, and a list item is closed before the next opens. A style sheet in a carried SVG may hold no comment. A strict build replaces only a directory that holds a build manifest and none of its own inputs.
- An address is a fragment, a relative path, `http(s)://` with a named host, `mailto:` or `tel:`, with no space or invisible character; an IP-address host is refused.
- Every element is closed by its own end tag, HTML's optional ones included.
- Verify must run in the directory compile ran in, and the manifest must be exactly the one the build wrote.
- Verification reads each output file once. Run it on an immutable copy of the output and deploy that copy; a file rewritten while verify runs can pass.
- Malformed markup is refused, not repaired: a stray end tag, a native element written as self-closing, or an end tag across an open element.
- The build manifest is not signed. Verification no longer trusts its lists, but it trusts the sources the manifest names: someone who can change both a source and the manifest between build and verification is rebuilding, not tampering, and is held only to the strict rules.
- The contract says figures stand between sections; the checker does not enforce that.
- The differential corpus is 240 pages from one seed and one library. It finds differences of the kinds its fragments can express; it is not a proof. It compares parsing, not what scripts, styles or user agents do afterwards.
- Two libraries: the editorial narrative (six compositions) and the sectioned form (44). Navigation and application patterns have none.
- The form library's behaviour is the application's, through Limen: the form and every control name an event, and what is pending or refused is projected by the engine. It is tested against the real kernel with a JavaScript test engine ([`experiments/strict/form/app`](https://github.com/kemiller2002/forma/blob/main/experiments/strict/form/app)); no F# engine compiled to WebAssembly has driven it.
- Under the strict profile a page with bindings and no view contract is refused (FORMA-P035), and so is a named control with no event of its own inside a bound form (FORMA-P038): Limen does not send a form's fields with its submit event.
- A strict form is also refused when two answers cannot be told apart (FORMA-P029, P039), a message can never be read, two show for one state, or the form gives way to nothing (P050), a chosen file that never reaches the application, or a page that goes on naming one the application removed (P056), or a field written over while someone types (P057), a summary leads to the wrong field (P051), a question cannot be answered as asked (P052), or a control takes the name of a form part Limen uses (P053). What the words say, and what a state means, are not judged.
- Library approval is a digest in the policy. There is no approver, expiry or revocation record for a library yet, as presentation extensions have.
- A link or image may point at any `https` host; the policy restricts schemes, not origins.
- No consumer build, CI gate or Studio export uses it (FCR-R129, R131, R132).
- An agent with write access to the compiler, registry, policy or pipeline can defeat it.
