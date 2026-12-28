# Changelog

Forma follows semantic versioning for its public HTML, class, and token
contracts (`requirements/QUALITY-AND-DISTRIBUTION.md`, QD-004). Releases are
published as GitHub release tarballs
(`https://github.com/kemiller2002/forma/releases/download/vX.Y.Z/echelon-foundry-design-system-X.Y.Z.tgz`)
and to npm. Earlier releases are described in `docs/CONSUMING-FORMA.md` and
`HANDOFF.md`.

## 2.2.1

Fixes to the workflow editor, the conformance helpers and the site CSS action. No class, attribute, token or style changes. In this package only the documentation changes.

- **`@echelon-foundry/forma-workflow` 2.1.1**
  - Fixed: a half-filled form, the cursor and open sections were lost when the editor refused an entry, zoomed or took an update from the host.
  - Fixed: moving the editor on the page lost the document and the undo history. Taking it out and putting it back now keeps the edited document, without its history.
  - Fixed: an instance id with unsafe characters is now replaced, and two editors given the same id no longer share a document.
- **`@echelon-foundry/forma-conformance` 0.4.0**
  - **The overflow check can fail where it passed before.** A page that answers with an HTTP error, or that shows nothing, is now `UNKNOWN`, not a pass. Pass `{ errorPage: true }` to `measureOverflow` or `expectNoOverflow` to test a site's own error page.
- **The `check-site-css` action**
  - **It may report `PALETTE-COPY` for the first time.** Its default named a file that Forma no longer ships, so copied palette values were not found. It now reads `assets/forma/forma-marketing.css` and fails if that file is missing. An empty `forma` input skips the palette check.

In the Forma repository, `render-check` fails on a page or style sheet that does not load and on a page that shows nothing, and the design validator refuses a `rows` value that is not a whole number from 2 to 20.

## 2.2.0

What the Forma Studio editor and HelixNote pilots found missing (FCR-003, FCR-002). Additive: no class, attribute or token is removed or renamed.

- **Side navigation (`forma-side-nav`).** A vertical list of destinations with groups, folding levels, counts and unavailable entries. The current destination has a bar and heavier text, not color alone.
- **Toolbar (`forma-toolbar`)**: a wrapping row of commands with a title, named groups and separators. Native tab order.
- **Item list (`forma-item-list`)**: rows that are full-width buttons or links, or are only read, with optional trailing controls and a second line of supporting text; `data-forma-arrange="grid"` makes an icon picker.
- **A selected state for ordinary buttons.** A button with `aria-pressed="true"` or `aria-current` in `forma-actions`, a command group, a toolbar or an item list has a 3px border and a tint. **Changed look** for such buttons in `forma-actions` and command groups.
- **`forma-secondary-text`**: supporting text on any element.
- **Fixed: the workspace shell kept space for a part that is absent or hidden**, and stacked by the window's width, not its own.
- **Fixed: a key-value row did not stack in a narrow column** that is not a layout region. It now stacks below 16rem anywhere.
- **Diagram editing affordances**, off unless the figure has `data-forma-editing`: selection, connection source, dragging, resize and endpoint handles with a 44px target at any zoom, alignment guides and zoom. Forma paints them; the application owns the behavior (ADR-0004, addendum M3). Print never shows them. Also a node icon slot and a wire layer for each connector. Diagram contract 2.2.0.
- **Diagram geometry and colors as attributes** (`data-forma-diagram-x` and the rest), for renderers that may not write inline styles. An inline custom property still wins.
- **The page frame works without the marketing layer.** `.forma-container` is now in `components.css` too. Before, a page that loaded only `components.css` passed FORMA-P026 with a frame that no stylesheet defined.
- **Workflow documents have a page frame**, so their content no longer touches the edge of the screen. **Exported markup changes:** the figure sits inside a `forma-container`.
- **Fixed: exported workflows named Forma 0.4.0** as the release they need, whatever release made them, and `forma-workflow` 1.2.0. They now name the real ones. `@echelon-foundry/forma-workflow` is 2.1.0.
- **The strict form library** takes radio groups, checkbox groups, text areas and a validation summary whose links go to the fields it names. The compiler is unchanged; `LAY-FORM-SECTIONED` admits a third message above the sections.
- **The strict form library after an independent attack.** New: `form-consent`, `form-note`, `form-link`; time, month and date-time fields; `inputmode`; more `autocomplete` tokens; `dir`; a name for a submit button. **`form-sectioned` 3.0.0 requires `lang`.**
- **Required controls can be marked**: `data-forma-required="marked"` on a `forma-form` draws an asterisk beside each required label. Screen readers are not told twice.
- **Fixed: right-to-left pages.** The mark of a choice card covered its words, and the arrows of a select and of the folding site header menu pointed sideways.
- **Fixed: a long word in a link button** (`a.forma-button` in `forma-actions` or `forma-cluster`) ran off a narrow screen.
- **Side navigation folds** in a `forma-app-shell` narrower than 48rem: with `forma-side-nav__toggle`, where the application sets `aria-expanded`, or with `forma-side-nav__fold`, a `details` that needs no script. Its links may be buttons and its labels paragraphs. Elsewhere it always shows.
- **`forma-preserved-text`** keeps the line breaks of a text, wraps it, and sets it in the reading font.
- **Item lists**: `data-forma-rows="separated"` draws a line between rows, and `forma-item-list__body` holds a main line of text below the title. A status in the trailing part keeps its own height beside buttons.
- **`forma-metric-card` works on buttons and links**, with pressed and current states.
- **App shell**: `forma-app-shell__header-end` puts controls at the end of the bar, and `data-forma-fill="viewport"` fills the window when the shell is not directly in `body`.
- **Smaller**: `data-forma-grow` lets an input take the rest of its row; `data-forma-arrange="grid"` sets a key-value list in columns; a `forma-turn` needs no visible speaker.
- **A toolbar title keeps the size of its heading level**; one that is not a heading is 1.25rem.
- **Fixed: page margins and button padding took the room of words** in a narrow column and with enlarged text. The page container's side margin is now at most 8% of its width, and a button's side padding at most 5% of the window's. Nothing changes at ordinary sizes.
- **Strict form library 3.1.0**: conditional questions, repeated rows, choices from the application, totals, character counts, notices, live messages, side-by-side fields, field sizes, saving for later and a confirmation. Forms can ask for files, show stored answers, run in steps and put counts or names in titles. Files need Limen's files and transfer capabilities. Forms sit in a centered column with more space between questions. Known: a half-typed optional date still blocks sending, because Limen validates the whole form. The library is not qualified yet: see `experiments/FCR-004/REPORT.md`.
- **New rules for strict forms**: FORMA-P056 reports files that never reach the application. FORMA-P057 refuses a field that the application overwrites while someone types.
- **`find` and `describe`** need no `--registry` and cover the strict compositions.
- **Documentation pages**: `forma-doc__nav-fold` folds the navigation on a phone, `data-forma-fit="document"` shows a whole page in `forma-frame`, and prose is accepted on `div`, `section` and `header`. 17 documented custom properties are now in the registry.
- **Fixed:** a documentation page with no outline kept an empty third column; framed pages kept the browser's border; breadcrumbs shifted inside a site; an eyebrow stood too far from its heading.
- **Fixed:** inside `forma-site`, component lists (grid, item list, timeline, pagination and others) keep their own indent, gaps and width. Plain lists are unchanged.
- **Fixed:** in Firefox a click aimed at the radio or checkbox inside a choice card, as test tools and agents make, could miss it. The unseen control now has the size and place of its mark.
- **Checker:** a policy's asset address is matched by the file it reaches, so one policy serves pages at any depth. A nested page whose address matches the policy's text but reaches another file now fails when a digest is pinned.
- **Vertical tabs**: `aria-orientation="vertical"` on `forma-tabs__list`. The application still handles the arrow keys.
- **A menu the application opens**: `forma-menu` without `popover`, inside `forma-menu__host`, is open while it is present and not `hidden`.
- **`forma-print-only`**: content that is not on the screen and is the whole document on paper.
- **Fixed:** notice text broke inside words at 200% text on a phone; header controls did not share their edges; the folded navigation button had no space after it. Known: in Firefox an open menu that opens upward keeps its old surface color when the theme changes.
- **`img.forma-icon`** shows an icon from its file, for a page that chooses the icon while it runs.
- **Fixed: a choice card's supporting text was read as part of the option's name.** The patterns now name each option by its label alone. A `--when-invalid` message now works inside a choice group. A link to a field keeps its label, or the group's question, in view.
- **`forma-presentation check --known FILE`** holds a page that still has old findings to having no new ones. The list must match exactly and give a reason for each; it cannot excuse a pin or an approval. **`forma-presentation pin`** records the digests of the files a policy names after an upgrade.
- **Checker.** New: FORMA-P029 refuses a radio group whose radios have different names, or none, since a browser then takes two answers; a name shared by two groups; and two radios marked as chosen. FORMA-P039 finds answers the engine cannot tell apart, P050 messages that can never be read, P051 summary links to the wrong field, and P052 questions that cannot be answered as asked. P039, P050 to P052, P054 and P055 are errors in a strict page and warnings elsewhere. FORMA-P053 refuses a control named after a form part Limen uses. FORMA-P054 finds a right-to-left language with no `dir`, and P055 a number field that asks for a code. FORMA-P028 also reads times, months and date-times. FORMA-P004 accepts every custom property a component's own rules read. It used to credit a property only to the class it is named after, so it refused `--forma-diagram-h` on Forma's own workflow output. FORMA-P021 accepts a bound `aria-label` on a form control, and asks for no label on a control that is both `aria-hidden` and out of the tab order. FORMA-P026 also warns when `<main>` has only a class that arranges its content, such as `forma-stack`: the content still touches the edge of the screen. FORMA-P012 accepts any flow container for the classes that only arrange content (stack, cluster, grid, container, surface).

## 2.1.1

- `forma-presentation` reports when it cannot start (no `dotnet` on PATH) and exits 6. It used to exit 1 and print nothing, which a build script could not tell from findings in a page. Exit codes: 0 clean, 2 invalid arguments, 3 findings, 6 the tool did not run. Found by the Forma Studio pilot (FCR-003).

## 2.1.0

The presentation tool is now in the package, so a consumer can check and compile pages with the release it installs. Additive; nothing in 2.0.0 changes.

- **`forma-presentation`** is a package command. The F# source ships (`tools/Presentation`) and the command builds it on first use; it needs the .NET SDK 10.0.
- **The presentation registry ships** as `dist/presentation/registry.json` (export `./presentation/registry.json`), built by `npm run presentation:build` as part of `npm run build`. A consumer's policy pins its SHA-256.
- **Layout contracts ship** (`contracts/layouts`, export `./contracts/layouts/*`), with `docs/STRICT-PROFILE.md` and `docs/LAYOUT-CONTRACTS.md`.
- **The marketing composition library ships** as `compositions/marketing.forma` (moved from the FCR-001 experiment; export `./compositions/*`). It is a library for the compatibility profile: it has no layout contract and no strict qualification.
- Found by the Forma Studio pilot (FCR-003): 2.0.0 shipped the strict libraries but not the tool, registry or contracts needed to use them.

## 2.0.0

Major release (QD-004), by owner decision of 2026-12-22 (FCR-R114). Not yet released: the version is set on the branch, and publication follows the release workflow after merge. No class, attribute or token is removed or renamed, and the checker accepts every page it accepted in 1.6.0 except where a rule below says otherwise. It is a major version because layout changes for existing markup:

- **Layout-family contracts.** A page can claim a layout family and version (`data-layout-id`, `data-layout-version`) and the checker holds it to that family's contract (FORMA-P060 to P067). One family has a contract, `LAY-EDITORIAL-NARRATIVE` version 1, with status experimental; a claim for any other family is refused. Contracts travel inside the presentation registry. See `docs/LAYOUT-CONTRACTS.md`.
- **Judged tree against written bytes.** `compile` reads back each page it writes and refuses it if it is not the tree that was judged (FORMA-P048). A seeded corpus of 240 accepted pages (`tests/differential/`) is compared with the tree each browser's parser builds, in Chromium, Firefox and WebKit (`tests/browser/strict-differential.spec.mjs`). New command `forma-presentation probe`. Under the strict profile a table row must stand in `thead`, `tbody` or `tfoot`.
- **Field messages and a submission outcome for the sectioned form.** `form-field` and `form-select` 2.1.0 take `error`, and `error-when` with `error-from` for a refusal the engine projects; `form-outcome` 1.0.0 is a status the engine projects. The contract's `alert` region is now `message` (up to two). In a composition, `id?param` inside `aria-describedby` or `aria-labelledby` is written only when the parameter is given.
- **Fixed: `forma-validation-message--when-invalid` never hid the message where `assessment.css` was also loaded** (which includes `all.css`): the later layer's `display` always won. The rule is stated in that layer too, and now also covers a select, whose control sits inside `.forma-select`.
- **Fixed: a layout region's `first` or `last` held for one member only.** Every member of the region must now lead (or trail), in order.
- **The sectioned form is bound to the application through Limen.** `form-sectioned` 2.0.0 takes an `event` in place of an address; every control composition requires its own event; `form-submit` takes a projected pending state; `form-alert` shows what the application refuses. New rule FORMA-P038: a named control with no `data-event` inside a form that has one never reaches the engine, because Limen sends each control's value by the control's own event (an error under the strict profile, a warning otherwise). Under the strict profile bindings without a view contract are now an error (FORMA-P035). `@echelon-foundry/limen` 0.9.1 is a development dependency, used only to test compiled pages against the real kernel and Limen's own view-contract check.
- **A written field value is one the browser keeps (FORMA-P028).** A date not written `yyyy-mm-dd` or a number with a comma was shown as an empty field in every browser, with no finding. The checker now refuses a `value` its field type would change (date, number, line breaks, edge spaces on email and url) and any `value` on a password field. The rule and three browsers are held to one list (`tests/strict-form.values.mjs`).
- **Select, checkbox and switch: the description is no longer part of the control's name.** Each pattern wraps the control and its description in one `<label>`, so assistive technology read the description as part of the name and then again as the description. The patterns now give the label's words an id and name the control with `aria-labelledby`. **Breaking:** the checker refuses the old shape (FORMA-P027); add `aria-labelledby` wherever a described control sits inside its own label.
- **Strict profile: scope narrowed, SVG inspection removed.** By owner direction the strict profile is a limited first capability: governed compositions, layout contracts, supported semantic content, raster images, and approved SVG assets. The compiler no longer reads SVG files (`Svg.fs` is deleted). An SVG is carried byte for byte only if the policy lists its SHA-256 under `"images"`; any other SVG is refused (FORMA-P047). **Breaking for strict and compatibility builds that carry SVG images:** add each to the policy.
- **Second strict family: the sectioned form.** `compositions/form-sectioned.forma` (eight compositions over Forma's field, select, checkbox and action components) and `contracts/layouts/LAY-FORM-SECTIONED/1.json`. New in the compiler: parameters that take one of a list (`type:text|email?`) and flags (`required:flag`), both FORMA-C011; `when-<attribute>`; the `options` slot grammar; regions inside a region in a layout contract; a form's `action` held to a page of the site or https. Rendered in three browsers at four widths.
- **Strict profile, ninth round (frozen tool).** All four trials found defects; the address, id and markup grammars held. New `Shape` check: the expanded page is refused where a browser's tree builder would re-nest it, whoever wrote each part (a second library produced eight such pages). Carried SVG: references from style sheets are limited to gradients, markers are named on shapes, filters are bounded and may not stack, filter primitives are matched by exact name, document types with declarations are refused. Verify reads policy-pinned files. A signal can no longer leave a half-removed output. A strict build replaces only a directory whose manifest lists everything in it, and a compatibility build no longer deletes pages or directories it did not write. Pages are bounded before expansion. The claim that a carried SVG cannot stall a browser is withdrawn. Record: `experiments/strict/trials-2026-12-22/ROUND-9.md`.
- **Strict profile, eighth round (frozen tool).** All four trials found defects. A carried SVG's style sheet may hold no comment (text between two quoted comment marks reached every browser unjudged), filters and markers are weighed by what they draw, and attributes that decide whether a shape is drawn are kept. A host is ASCII (browsers read 2,726 accepted "letter" hosts as another host); an id holds only what a link may hold; image addresses are relative or https. Text inputs are UTF-8 and at most 32 MB. A list item must be closed before the next opens, and no element is written self-closing. Verify walks every entry of the output, including directories it cannot open, and no longer skips the exact-manifest check on a warning. **A strict compile no longer deletes a directory that is not a previous build or that holds its inputs.** Options are checked per command. Libraries are bounded in depth and expansion. Record: `experiments/strict/trials-2026-12-22/ROUND-8.md`.
- **Strict profile, seventh round (frozen tool).** The compiler writes a carried SVG itself from the drawing it read; the author's bytes are no longer copied. Addresses are matched against a grammar instead of repaired. Every element needs its own end tag, an end tag is its name alone, and tag names are ASCII. Verify hashes bytes, refuses links in the output, and requires the manifest to be exactly the one the build writes. Unknown, repeated or misspelt options exit 2; inputs that are pipes or empty are refused before reading; nesting is bounded before the tree is walked.
- **Strict profile, sixth round (frozen tool).** A carried SVG is parsed and must be static drawing in UTF-8 (the text search it replaces was passed ten ways). Character references are decoded by the compiler's own exact rule, not the runtime's, which took `&# 65;` and `&#13;` where no browser does. Malformed markup is refused instead of repaired. `http:`/`https:` need `//` and a host; a fragment must match an id exactly; an id may not hold a character a link would encode. A file name with a backslash no longer passes for a carried path. False refusals removed: Unicode 17 characters, `?a=1&copy=2` in an address, `&x;` in code. Recorded as a limit: verify can be raced, so verify an immutable copy.
- **Strict profile, fifth round (frozen tool).** The build carries images only: a carried file has an image's extension and content, and an SVG nothing active (FORMA-P047). Link addresses are stripped as a browser strips them; hash routes resolve under the strict profile; an attribute the composition already sets, or a name on the layout, cannot be forwarded (FORMA-C003); character references the compiler and a browser read differently are refused in attribute values and parameters as in text; visibility is judged by code point. `tools/Presentation/Program.fs` is split into `Cli`, `Guide` and `Assets`. See `experiments/strict/trials-2026-12-22/ROUND-5.md`.
- **Strict profile, fourth round (frozen tool).** `verify` derives the pages and carried images from the sources and refuses manifest entries it cannot account for; `--audit` is accepted by `check` only; unreadable manifests and registries exit 2. Addresses starting `//` or `/\` are refused (FORMA-P008), and every scheme-less image address is the build's to carry (FORMA-P047). Text and attribute values are written decoded and re-encoded as `&amp;`, `&lt;`, `&gt;`, `&quot;`; character references the compiler does not decode are refused in strict source. Link names and addresses are judged decoded. A strict invocation takes only `aria-label`, `aria-labelledby` and `aria-describedby`, and required parameters must have visible values. See `experiments/strict/trials-2026-12-22/ROUND-4.md`.
- **Strict profile, third round.** Text is written with `<` as `&lt;`; declarations are refused in strict source and only a closed doctype is written; a carried image must be a plain file name and not a link; strict `verify` refuses any output file the build did not write or carry and the policy does not pin; ids must be plain; `hidden` and `aria-hidden` cannot be set on an invocation; `slot=""` no longer discards unnamed content. **Behaviour change for the compatibility checker too:** an empty id, or one with white space or a character reference, is now FORMA-P022.
- **Strict profile, second round.** A second independent round found three more bypasses, all fixed: start tags are scanned as a browser scans them; a link's scheme is read after decoding character references (FORMA-P008); nesting stops at 32 levels. A table, row or list holds only its own structure. The editorial library gains `narrative-table` and `narrative-code`, which emit Forma's bounded table and code sample; strict prose no longer admits a bare `pre`, and the library's sections no longer admit a bare table. `compile` carries the local images a page shows, records their digests, and `verify` holds them (FORMA-P047 for a missing image). `tests/browser/strict-editorial.spec.mjs` renders two strict pages in every browser.
- **Strict component-first profile** (`forma-strict-source/1`, rules FORMA-S001 to S007). A policy can claim it and pin its composition libraries; pages are then compiled from approved compositions, and native HTML is admitted only where a slot's grammar allows it. The existing checker is unchanged and is now named the compatibility profile; every result states its profile, and a compatibility pass cannot satisfy strict. One library ships, `compositions/editorial-narrative.forma`. See `docs/STRICT-PROFILE.md`.
- **Mode banner.** New component `forma-mode-banner`: a full-width strip that says the application is in a test, practice or read-only mode. It carries a label in words and a dashed edge, so it does not rely on colour.
- **Start-up recovery when the address carries state.** A reload link with an empty `href` drops everything after `#`. An application that keeps its place there uses a button marked `data-forma-action="reload"` in the problem panel, which its start-up script performs; the checker accepts it there. Canonical markup is in `patterns/variants/startup-address-state.html`, a new directory for further declared forms of a component.
- **Regions.** Layout slots are query containers, and every narrow-screen rule also applies when its region is narrow. A component in a narrow column of a wide page now takes its narrow layout. Rules meant for the viewport only are marked and unchanged.
- **Narrow tier.** Below 20rem of region width several components stack (fault, readiness checklist, switch, validation summary, choice) or wrap (progress circle, lane board header, app identity).
- **Tile row.** Tiles keep their set size and the row wraps; in 1.6.0 they shrank onto one row.
- **Tables in a scroller** break only between words.
- **Checker.** FORMA-P037 refuses a page-level key inside a list item, which rendered blank under Limen. (First numbered P035, which clashed with an existing warning.) The checker also now accepts `src="data:,"` on an image that carries `data-bind-src`, the placeholder Limen replaces.
- **Narrow tier, more.** In a region under 20rem a surface's padding shrinks and an inline message's glyph joins the first line.

Verify each consumer against these before upgrading; Forma Studio and HelixNote have not been re-verified. The package still does not ship the Presentation or render-check tools.

Also in this release, from WI-0081 and WI-0086 (FCR-001 and FCR-002): two new opt-in attributes; markup without them is unaffected.

### Fixed
- **Presentation extensions** (FCR-R110, `docs/PRESENTATION-EXTENSIONS.md`). A policy may name extensions: a manifest that declares classes under its own prefix, a stylesheet that may style only those classes, and an approval by someone other than the owner with an expiry date. The checker reports one in force once per page (FORMA-P093), fails the page when one is not in force (FORMA-P094) or its stylesheet reaches outside its classes (FORMA-P095), and reports a declared class on the wrong element or outside its root (FORMA-P096).
- The rendered gate reports **low-contrast text** (WCAG 1.4.3). Text is judged against its ancestors' backgrounds, and each suspect is judged again against the colour really painted behind it, so a background drawn by a pseudo-element is seen. Text over an image or gradient, in a disabled control, under a translucent ancestor, or with a fully transparent colour is not measured. A survey of all 838 catalog examples at 1280 px in the default theme found none (`experiments/breadth/results/contrast-survey-2.0.0.json`).
- Capability status. `docs/CAPABILITY-STATUS.md` states, for every component and every interface class of the breadth matrix, one of six states (certified, supported, experimental, unverified, unsupported, unknown). It is generated by `npm run capability:status` from the catalog, the squeeze sweep's known failures and the breadth matrix, and a test keeps it current. Nothing is certified: no qualification record exists yet. `forma-presentation find --guide` prints each result's status and its known failures, and when nothing matches it tells the author to record a gap and not approximate.
- The rendered gate verifies the text size it reports: a viewport whose root font size is not the size named is a blocking finding that states the measured size, and is not measured. The gate also renders at 390 px.
- Tile row: tiles keep their set size and the row wraps, so a label under a tile is never split. `--forma-tile-count` is now the most tiles on one line. This changes layout for a consumer that relied on five tiles shrinking onto one row of a phone, and is one reason this release is a major version.
- **Card text contrast outside a site wrapper**: paragraphs inside `.forma-card` now take the card's own tone. Outside `.forma-site` they took the application foundation's secondary text colour, which fails WCAG AA on the card's secondary surface (3.9:1 with the Echelon theme). No markup change. WI-0093, from holdout H6.

- **The `hidden` attribute always hides**: a component's own `display` value (`.forma-form`, `.forma-index`, `.forma-stack`, `.forma-grid` and others) overrode the browser's rule, so a hidden form or list stayed on screen. `hidden="until-found"` is unchanged. WI-0094, from holdouts H21 and H22.
- **Visually hidden text no longer widens the page from inside a scrolling region**: `.forma-table-region`, `.forma-bounded-overflow`, `.forma-data-grid` and the other scrolling regions are now the containing block of their content. Before, a `.forma-visually-hidden` label in an off-screen table cell made the whole page scroll sideways (1,178 px at a 320 px viewport in the test fixture). WI-0094, from holdouts H15, H17, H20 and H23.
- **Layout lists show no markers**: a `ul` or `ol` that is a `.forma-stack`, `.forma-cluster`, `.forma-grid`, `.forma-responsive-grid`, `.forma-priority-stack`, `.forma-mosaic` or `.forma-switcher` and carries `role="list"` has no bullets, margin or indent. Without the role it is unchanged. WI-0094, from holdouts H14 and H20.
- **Figures stay whole**: `.forma-metric-card__value` and `.forma-critical-value` no longer break inside a number. A metric value wraps only between the number and its unit, and inside a grid it sizes to its card. WI-0094, from holdouts H14, H17 and H18.
- **Short text in a table is never split inside a word**: a table cell, its caption and a status lozenge now use `overflow-wrap: break-word`, so a squeezed column keeps "Emergency", "94.8%" or "Scores" whole and the table scrolls inside its region or stacks instead. They broke one letter per line. WI-0095, from round-4 holdouts H24, H25, H30 and H33.
- **A native control is never wider than its container**: `select`, `input` and `textarea` take `max-inline-size: 100%`; a select took the width of its longest option and widened the page at 200% text. From H33.
- **Narrow timeline keeps its rail**: below 20rem a timeline keeps the marker column and connecting line, with a smaller marker, a tighter gap and a top rule in place of the content box. It had dropped the rail. From H26 and H29.
- **Collection toolbar on a phone**: the result count wraps when it does not fit (it was `nowrap`) and a control no longer sets the column's minimum width. Found by re-rendering H33 on the fixed stylesheet: the first select fix alone left 28 px of overflow.
- **Stacked record cells with several children**: a figure and a bar in one cell both stay in the value column, and a `data-forma-cell="bar"` cell takes the record's width (it kept two fifths of the table's width and squeezed the figure to one character per line). Found by re-rendering H24.
- **Entry index without markers**: when no entry has marker text the marker column is removed, and an index with no entries draws no rule. From H31.
- **Components respond to the column they are in, not only the viewport.** Forma's layout slots (cells of `forma-grid`, `forma-responsive-grid`, `forma-mosaic` and `forma-dashboard-grid`; the parts of `forma-sidebar`, `forma-split-pane`, `forma-focus-stage` and `forma-rail`; the master-detail detail pane; the main regions of the three shells) are now query containers named `forma-region`. Every `@media (width < N)` block in the component styles gains a generated `@container forma-region (width < N)` twin at build time (`tools/region-queries.mjs`), so a component in a narrow cell of a wide page stacks as it does on a narrow screen. Before this, a fluid track inside such a component collapsed to 0 px and its words split letter by letter. **Behaviour change:** a component inside a slot narrower than 48rem (or 30rem) now takes its narrow layout on a wide screen. A slot's inline size no longer depends on its content, so a slot must get its width from a track or a flex basis. Overlay sizing stays viewport-based.
- **Narrow tier.** In a region under 20rem (a quarter-width card on a desktop, a phone at 200% text) the marker-and-body rows of `forma-fault`, `forma-fault-notification`, `forma-validation-summary`, the readiness checklist, `forma-switch` and `forma-choice` stack, and `forma-progress-circle`, the lane-board header and `forma-app-identity` wrap. `forma-container` is a region too, so this reaches a page's main column. It is a region rule, not a fourth viewport breakpoint.
- **Rendered gate** (`tools/render-check/render-check.mjs <page-dir> --limen <limen-dist>`): runs a page under the Limen kernel once per state file at 320, 768 and 1280 px and at 200% text, and exits non-zero on a kernel diagnostic, sideways scrolling, a split word that fits its line, or cut-off text. The holdout kit now gives authors `./forma-render` beside `./forma-check`.
- **Tables in a declared scroller keep whole words and scroll.** Cells inside `forma-bounded-overflow`, `forma-data-grid` and `forma-table-region` no longer break inside a word that fits.
- **Catalog-wide squeeze sweep** (`tests/conformance/catalog-squeeze.spec.mjs`): every catalog example is rendered in a 320 px and a 240 px grid cell on a wide viewport and at 200% text, and checked for split words, content past the column and cut-off text. Components known to fail are listed in `squeeze-baseline.json`, which can only shrink. All text is set in one font so every machine measures alike. Before the region work 81 of 191 components failed at least one pass (36 in a 320 px column, 60 in a 240 px column); 32 remain (2 and 10), 18 of them only on a 320 px screen at 200% text.
- **Three Causa-shaped regions known to overflow at iPad portrait with 200% text are now contained** (dashboard, inspector, operation); the known-limitation entry is removed.
- **Checker refuses a page-level key inside a list item** (`FORMA-P037`): Limen resolves keys inside a `data-each` template against the item only, so a text or attribute binding to a page-level key stops the page and a `data-if` on one is never true. The checker accepted both. It now reports the key by name and says to move the element out of the list or have the engine supply the value per item. From H34 and H39 (round 5), where the gate passed three pages that did not work.
- **Checker refuses a page with no frame** (`FORMA-P026`): content placed directly in `<main>`, outside every shell and with no `.forma-container`, touches the screen edge; the checker now reports it as an error and names the container. From H29.
- **Validation summary links** are at least 24 px tall and wrap inside the summary. From H26.

### Added
- **Meter target**: a second `meter.forma-meter` with `data-forma-role="target"` inside `.forma-meter-group` draws a line at the target's value over the first meter. From H24.
- **Partly selected checkbox**: `data-forma-mixed` on `.forma-checkbox__input`, or its `indeterminate` property, draws a dash in a filled box. From H25.
- **Tile variants**: `data-forma-shape="round"`, `data-forma-face="text"` for a short word or number, `data-forma-pressed="lift"` on the row, `data-forma-taken` for a place another player holds, and a hatched face for a disabled tile nobody may use. From H30.
- **Quiet variants**: `data-forma-variant="quiet"` on a button and on `.forma-segmented`, and `data-forma-variant="plain"` on a status lozenge. From H32.
- **Fork**: a branch can hold a list of steps, and `.forma-fork__join` shows where the ways come back together. From H29.
- **State from a true/false value**: `data-forma-done` (present, any value but `false`) marks a finished step on a wizard step, a timeline item and a progress bar; a wizard step also takes `aria-current` as its current state. An engine's boolean binds directly, with no state word. From H26, H27 and H29.
- **Wizard step rail**: one equal column per step for any number of steps (was four), and `data-forma-narrow="list"` keeps every step visible as a vertical list on a phone. From H26.
- **Timeline kinds**: `check`, `start` and `end` join `decision`, `wait` and `milestone`, and kind words match in any letter case. From H29.
- **Tone on an alert and a note**: `data-state="ok"`, `"attention"`, `"blocked"` or `"unknown"` on `.forma-alert`, and the same words on `.forma-inline-message`. From H25 and H28.
- **Earlier stacking**: `data-forma-narrow="stack-early"` stacks a table below 64rem of its region; a stacked record leaves out an empty cell. `data-forma-cell="keep"` holds a cell's text on one line. From H25, H30 and H33.
- **Full-bleed band**: `data-forma-bleed="full"` on a toned `section.forma-section` inside `.forma-site`. The tone background reaches both viewport edges while the content keeps the page column. Painted with a spread shadow clipped to the band's block extent, so there is no wrapper element and no scrollable overflow. In forced colors and print the band is inset as before.

- **Stacked records for `forma-table`**: `data-forma-narrow="stack"` on the table, with `data-label` on each cell. When the table's region is narrower than 40rem each row becomes a record with its labels; header cells that hold a control stay reachable. Before, only `forma-data-grid` could reflow, and holdout authors who used `forma-table` let it scroll sideways. WI-0095, from holdouts H2, H15, H17, H20 and H23.
- **Total row**: `data-forma-row="total"` on a `tr` of a `forma-table`. WI-0095, from holdouts H6 and H17.
- **Frame size**: `data-forma-size="thumbnail"`, `"small"` or `"medium"` on `.forma-frame`. WI-0095, from holdouts H22 and H23.
- **Aligned card rows**: `data-forma-rows="2"` to `"6"` on `.forma-card-grid`. Cards in one row of the grid share their inner rows (subgrid), so a price or an action stays level when a title wraps. WI-0095, from holdouts H6 and H17.
- **Meter** (`.forma-meter`): the native `meter` element drawn as a track and a filled bar; its length comes from `min`, `max` and `value`, so a page needs no inline width. `data-forma-cell="bar"` on a table cell sizes a column of bars. New catalog component and pattern. The progress-bar entry now points to it instead of `measure`, which only sets line length. WI-0095, from holdouts H14 and H23.
- **Toggle tile** (`.forma-tile-row`, `.forma-tile`): large square pressed buttons with one glyph, five to a 320 px row, with `--forma-tile-count`, `--forma-tile-size` and `data-forma-size="large"`. New catalog component and pattern. WI-0095, from holdout H22.
- **Agenda** (`.forma-agenda`): a timetable with a time column, band headings and a current entry (`aria-current`). New catalog component and pattern. WI-0095, from holdout H20.
- **Input affix** (`.forma-field__affix`, `.forma-field__affix-text`): a prefix or suffix joined to a text control inside one border. WI-0095, from holdout H19.
- **Row detail** in a table: `data-forma-row="detail"` on the row after a row, with one spanning cell holding `.forma-table__detail`. Opening it does not move the columns, and in a table that scrolls sideways the detail stays as wide as the region. WI-0095, from holdout H15.
- **One pane at a time** in master-detail: `data-forma-narrow="single"` with `data-forma-view="detail"` and `.forma-master-detail__back`, below 48rem. WI-0095, from holdout H18.
- **Button stepper** (`.forma-button-stepper`): two 44 px buttons around an `output`, for a count the application changes. New catalog component and pattern. WI-0095, from holdout H17.
- **Fork** (`.forma-fork`): a decision joined by drawn lines to two or more branches, from a paragraph and a list, with no coordinates; stacks on a rail when narrower than 30rem. New catalog component and pattern. WI-0095, from holdout H19.
- **Price** (`.forma-price`, `__amount`, `__unit`, `__was`): an amount that stands out and never breaks inside the number. New catalog component and pattern. WI-0095, from holdouts H6 and H17.
- **Current or selected item** on `.forma-feed-item`, `.forma-task-list__item`, `.forma-index__item` (start border and tint) and on `.forma-frame` or the control around it (outline), from `aria-current`, `aria-selected` or `aria-pressed`. WI-0095.
- **Timeline step kinds and current step**: `data-forma-kind="decision"`, `"wait"` or `"milestone"` changes the marker's shape; `aria-current` marks the current step. WI-0095, from holdout H19.
- `.forma-tabular-figures` (equal-width figures in the text face) and `data-forma-sticky="end"` on `.forma-composer`. WI-0095.
- `forma-presentation find` takes several words and, with `--guide FILE`, searches the catalog's wording (names, summaries, when to use, states and hook descriptions) at word starts, and lists the hooks that match. `tools/presentation-registry/guide.mjs` writes the guide file. Round-3 authors substituted for seven capabilities that existed under names they did not guess. WI-0095.

- **Single-task page**: `data-forma-fill="viewport"` on `.forma-container`. The container is at least one viewport tall (`100dvh`) and centers its content in the block direction, for a page that is one task such as sign-in. Width still comes from `data-forma-width` or `--forma-container-width`. Content height in print. WI-0086, from FCR-002.

### Changed
- **`.forma-container` keeps an inline gutter when it is a direct child of `body` or of a `main` that is not `.forma-site__main` or `.forma-app-shell__main`**. Under such a `main`, the first and last container also keep the same distance from the top and bottom of the page. Before, its content touched the viewport edge on a phone. A consumer that already pads such a `main` gets both paddings and should remove its own. Inside the site shell and the application shell nothing changes. WI-0094, from holdout H16.
- **Behaviour change:** a `.forma-split-pane` that is not resizable now also stacks when its own width is under 36rem (it is a size container), not only on a screen under 48rem; its default secondary track can no longer be wider than the pane. A `.forma-timeline` narrower than 20rem drops its marker column and boxes. Both stopped text being squeezed to a few characters a line inside narrow columns and at 200% text. WI-0095, from holdouts H19 and H23.
- Catalog wording: the data-table, steps, entry-index, status-lozenge and wizard entries now use the words authors searched for (stacked records, step state, rules alone, tone).
- `catalog/components/` for stack, cluster, grid, responsive-grid, priority-stack, mosaic and switcher: the `role` hook is documented. `site/demo.js`: a rule clause is the item its Remove button removes. Before, removing the only clause beside a nested group set `hidden` on the whole example, which had no visible effect until `hidden` was fixed. WI-0094.
- `catalog/components/section.mjs`: a full-bleed example, the attribute, hook, state and guidance. `docs/MARKETING-SITES.md` names the opt-in.

### Tests
- `tests/browser/breadth-capabilities.spec.mjs` with `tests/browser/fixture/breadth-capabilities.html`: stacked table at 320 and 1280 px, sort control reachable, total row, frame sizes, aligned card rows, affix, meter bar lengths, tile row at 320 px, agenda columns, axe and 200% text. WI-0095.
- `tests/browser/breadth-capabilities-2.spec.mjs` with its fixture: 17 tests for row detail, single-pane master-detail, button stepper, fork, price, current states, step kinds, self-stacking split pane and timeline, sticky composer, axe and 200% text. Three tests in `tests/presentation.test.mjs` for `find`. WI-0095.
- `tests/browser/round-3-defects.spec.mjs` with `tests/browser/fixture/round-3-defects.html`: hidden form, index, stack and grid; a layout list with and without `role="list"`; page width with visually hidden text in a wide table at 320 px; container gutter at 320 px; figures at 320 and 1280 px. All six fail against 1.6.0. WI-0094.
- `tests/browser/container-fill.spec.mjs` with `tests/browser/fixture/container-fill.html`: content centered in the viewport at 320, 768 and 1280px; a container without the attribute unchanged; tall content scrolls with no clipping; no page overflow; axe.
- `tests/browser/section-bleed.spec.mjs` with `tests/browser/fixture/section-bleed.html`: background at both viewport edges and content in the page column at 320, 768 and 1280px; no page overflow; a section without the attribute unchanged; forced colors.

## 1.6.0

Minor release (QD-004: a new attribute and two new element classes; nothing removed or renamed). WI-0078, forma#229. Opt-in: a site header without the new attribute renders exactly as in 1.5.0. Closes GAP-MKT-10.

### Added
- **Collapsible site navigation**: `data-forma-nav="disclosure"` on `header.forma-site-header`, with the existing `ul.forma-site-nav__list` inside a native `details.forma-site-nav__disclosure` whose first child is `summary.forma-site-nav__toggle` (a visible label such as Menu), all inside the unchanged `nav.forma-site-nav` landmark. Below a 48rem header width (container query on the `forma-site-header` container) the header is one row (identity, optional utility region, toggle) and the list is collapsed until opened; open, it spans the full header width below the row, one 44px destination per row, and pushes the page down. From 48rem the toggle is hidden and the list is always shown (`details::details-content` forced visible), laid out exactly as without the attribute. No script: the browser owns the open state, the expanded state and Enter/Space. Browsers without `::details-content` keep the toggle at every width. Works on the compact header and the editorial masthead, with its utility region and the theme choice. The toggle has a 44px target, the shell focus ring, a decorative chevron in `currentColor`, a `ButtonText` border in forced colors, and is hidden in print with the rest of the navigation.

### Changed
- `catalog/components/site-header.mjs`: two examples (a phone with the panel open; an editorial masthead with a utility region), the new attribute, hooks, keyboard, states and guidance, including why site navigation uses a disclosure and not `forma-menu`. `catalog/components/marketing-shell.mjs` mentions the opt-in.
- `docs/MARKETING-SITES.md` documents the contract; `requirements/MARKETING-PRESENTATION.md` registers the 48rem header container query and marks GAP-MKT-10 closed; `requirements/COMPONENT-CATALOG.md` and `docs/AGENT-USAGE.md` name the opt-in.

### Tests
- `tests/browser/nav-disclosure.spec.mjs` with `tests/browser/fixture/nav-disclosure.html` (compact header, action link) and `tests/browser/fixture/nav-disclosure-editorial.html` (centered editorial masthead with the theme choice in the utility region): collapsed one-row masthead at 320, 390 and 767px in light and dark, opening on click into an in-flow, full-width panel; the list shown and the toggle hidden at 768, 1024, 1280 and 1920px; from 48rem the same geometry as the header without the opt-in; a header without the attribute unchanged; keyboard order, Enter and Space on the toggle, visible and unobscured focus; links out of the tab order when closed and in it when wide; accessible names, expanded state (Chromium accessibility tree) and `aria-current`; 44px targets; no page overflow; axe (WCAG 2.2 AA); forced colors; print; right-to-left; and with JavaScript disabled.
- `tests/nav-disclosure-css.test.mjs` (in `npm run test:marketing`): every rule is scoped to the opt-in, the layouts sit behind `@supports selector(::details-content)` in the 48rem container queries, the fallback keeps the toggle, and print and forced colors cover it.

## 1.5.0

Minor release (QD-004: new classes, attributes, an export and a release asset; nothing removed or renamed). WI-0077, forma#223. Opt-in: a page that loads neither the bootstrap nor the control renders as in 1.4.0, apart from the root `color-scheme` refinement below.

### Added
- **Theme choice** (`docs/THEME-CHOICE.md`, `DF-FORMA-2026-0004`): `.forma-theme-choice` with `__label` and `__input`, `patterns/theme-choice.html` and a catalog page. A labelled native `select` carrying `data-forma-theme-choice` and the `hidden` attribute, with fixed values `system`, `light` and `dark` and consumer-supplied labels. `.forma-theme-choice[hidden]` stays hidden. In `forma-marketing.css` and `all.css`; hidden in print.
- **Opt-in theme bootstrap**, published only as release assets beside the package: `forma-theme-bootstrap.js` (a self-contained classic script, under 3 KiB), `forma-theme-bootstrap.sha256` and `forma-theme-bootstrap.json` (sha256, SRI `integrity`, and the CSP `script-src` hash for the inline form). It applies the stored choice to `data-forma-theme` on `<html>` before first paint, enables and keeps every `[data-forma-theme-choice]` control (select or radio group) in step, persists to `localStorage` (`forma-theme`, or the key named by `data-forma-theme-key` on `<html>`), is harmless when storage is absent or throws, and re-applies on `storage` events and back-forward-cache restores. No network, navigation, HTML injection, inline style or code evaluation.
- `dist/theme-bootstrap.json` (export `./theme-bootstrap.json`): the same integrity manifest inside the package, so a site that pins the Forma tarball can verify the asset. The JavaScript itself never enters `dist/` or the tarball.
- `docs/THEME-CHOICE.md` ships in the package.

### Changed
- An explicit root theme fixes the used color scheme: `html[data-forma-theme="light"]` sets `color-scheme: light` and `html[data-forma-theme="dark"]` sets `color-scheme: dark` (foundations). Without the attribute the root keeps `color-scheme: light dark`.
- `docs/BRANDING.md` and `docs/MARKETING-SITES.md` point to the theme-choice contract instead of leaving selection to each application. `requirements/WHITE-LABEL-AND-SKINNING.md` adds `BRAND-SCOPE-006`.
- `release-forma.yml` builds, verifies and attaches the three bootstrap assets.

### Tests
- `tests/theme-bootstrap.test.mjs` (in `npm run test:runtime`): pre-paint application, unknown values, the storage key attribute, absent/throwing storage, control enabling and synchronization, change handling, `storage`/`pageshow` re-sync, the script's boundary, size budget, and the build and packaged manifest matching the asset byte for byte.
- `tests/browser/theme-bootstrap.spec.mjs` (Chromium, Firefox, WebKit): the stored theme is on `<html>` when `<body>` is inserted and in the first animation frame, and is what paints while the parser is stalled mid-body, on cold load, reload and navigation; persistence; throwing and refusing storage; keyboard operation of the select and a radio group; accessible name, announced selected option and axe (WCAG 2.2 AA) in both themes; inline use under a CSP allowing only the published hash; with JavaScript disabled, no control and the operating-system theme.
- `tests/zero-runtime.test.mjs`: the bootstrap stays outside `dist/` and the package; only its manifest ships.

## 1.4.0

Minor release (QD-004: new classes, attributes and custom properties; nothing removed or renamed). WI-0076, forma#224 (PR #227). Opt-in: a site header without the new attribute renders exactly as in 1.3.1.

### Added
- **Editorial masthead** for the marketing site header: `data-forma-variant="editorial"` on `header.forma-site-header` recomposes the existing markup into an identity band above a navigation band, divided by a fine `--forma-tone-rule`. Navigation is start-aligned and still wraps (no hidden menu, no script). The masthead is never sticky, so `html` gets no scroll padding for it and `.forma-doc` rails under it keep only a small top offset.
- `data-forma-align="center"` on an editorial header centers the identity on the page axis and the navigation below it (default start).
- `.forma-site-header__utility`: an optional region for a few native links or buttons, after the identity in source order. On the editorial masthead it sits at the end of the identity band on one line (the name wraps first) from a 40rem header width, and below that identity, utility and navigation stack in source order. Absent, it reserves no space; it is hidden in print.
- Masthead name custom properties, each defaulting to the name's existing value: `--forma-site-header-name-family`, `--forma-site-header-name-size`, `--forma-site-header-name-weight`, `--forma-site-header-name-tracking`, `--forma-site-header-name-transform`, `--forma-site-header-name-color`. A theme sets them at `:root` to make, for example, a large tracked uppercase display wordmark without restyling Forma classes.
- The site CSS policy (`tools/SiteCssPolicy`, MKT-LOCAL-2) allowlists the six name properties: token references only, except that tracking also takes `normal` or an `em` length and transform takes `none|uppercase|lowercase|capitalize`.

### Changed
- `catalog/components/site-header.mjs`: two editorial examples (utility region with a phone view; centered display wordmark), the new hooks, states and guidance. `docs/MARKETING-SITES.md` documents the masthead, and `requirements/MARKETING-PRESENTATION.md` registers the 40rem header container query and the allowlist entries.

### Tests
- `tests/browser/editorial-masthead.spec.mjs` with `tests/browser/fixture/editorial-masthead.html`: two consumer identities (example-harbor, start-aligned, default name; example-orchard, centered, display wordmark in the accent color), light and dark, at 320, 390, 768, 1280 and 1920px: band order, utility placement and reflow, 44px targets, no page overflow, axe (WCAG 2.2 AA); no reserved space without a utility region; centering; the custom properties and their defaults; keyboard order and unobscured visible focus; anchors with the non-sticky masthead; forced colors; reduced motion; print; right-to-left.
- `tests/browser/marketing.spec.mjs`: the editorial variant on the reference fixture's marketing and documentation pages at 320, 390, 768 and 1280px in both themes.
- `tests/site-css-policy.test.mjs`: the allowlisted name properties and the values they reject.

## 1.3.1

Patch release (QD-004: no class or attribute added, removed or renamed). WI-0075, recorded from Signal WI-0139 (signal#139 review).

### Fixed
- **Best-worst row at narrow widths.** Below 44rem the row was a three-column grid whose two control columns were each at least 2.75rem, so at 320px with 200% text they left the option's column almost no width and the option was set a letter or two per line. The row is now a wrapping flex line: the option takes what the two 44px controls leave but never less than 9rem, and when it would, the controls wrap onto their own end-aligned line. The page does not overflow, the option reads at full row width, the controls stay at least 2.75rem square, and a long unbroken option still wraps inside the row. At 44rem and wider the layout is unchanged.

### Tests
- `tests/browser/best-worst-narrow.spec.mjs` (Chromium, Firefox and WebKit): 320px with 200% text (no page overflow, option at least 6em wide, 44px controls inside the row, a long unbroken option), 320px at normal text (one line), and 800px (three columns).

## 1.3.0

Minor release (QD-004: new classes and attributes; nothing removed or renamed). WI-0074, the last three requirement-defined P0 components, deferred from 1.2.0. Each has CSS in `forma.components`, a canonical pattern, a catalog entry (documentation page, three scenario examples, a phone example), a Figma contract entry and tests. With these, `catalog/planned.json` lists no P0 component.

### Added
- **Avatar** (`.forma-avatar`, `.forma-avatar__image`, `.forma-avatar-group`, `data-forma-size="small|large"`, `data-forma-shape="square"`, `--forma-avatar-size`): an image or initials in a circle, or a rounded square for a team, organisation or service; sizes in rem; initials on the secondary surface with its paired text colour; a 3:1 border; an overlapping, wrapping group that can end with a count.
- **Application shell** (`.forma-app-shell` with `__header`, `__alerts`, `__nav`, `__main`, `__rail`, `__footer`; `--forma-app-shell-nav-size`, `--forma-app-shell-rail-size`, `--forma-app-shell-space`, `--forma-app-shell-min-block-size`): the page frame as real landmarks on one named grid. At 64rem and wider navigation, main and rail sit side by side; from 48 to 64rem the rail moves under the main region; below 48rem every region stacks in source order. Absent regions take no space; the alerts region is a stable polite live region that takes no space while empty; navigation links are 44px tall and the current one has a thick start edge; as the `body` or its direct child the shell fills the viewport height. Overlays use the browser's top layer.
- **Progress circle** (`.forma-progress-circle` with `__ring`, `__track`, `__arc`, `__text`, `__label`, `__value`, `__native`; `data-forma-size="large"`, `--forma-progress-circle-size`): determinate progress as a ring. A visually hidden native `progress` element is the accessible progressbar; the application writes the arc's `stroke-dasharray` against `pathLength="100"` from the same value, and Forma never overrides it or animates it. The arc is twice the track's thickness. Without a value the arc is hidden and the track is dashed; nothing spins.
- Every new component uses semantic tokens only and logical properties, draws system colours in forced-colors mode, and does not animate.

### Changed
- `catalog/planned.json` no longer lists avatar, application shell or progress circle. `docs/COMPONENT-INVENTORY.md` is regenerated: 184 components, 17 still planned, none of them P0.
- `tests/p0-components-catalog.test.mjs` (WI-0014) no longer requires the three deferred components to stay planned.

### Tests
- `tests/p0-components-wi0074-css.test.mjs`, `tests/p0-components-wi0074-catalog.test.mjs`, `tests/browser/p0-components-wi0074.spec.mjs` (Chromium, Firefox and WebKit): rendering at 320, 800 and 1280px, axe (WCAG 2.2 AA, light and dark), right-to-left, 200% text, reduced motion, forced colours, 44px navigation targets, the shell's three layouts and source order, the skip link, ring geometry against the reported value, the indeterminate ring, and non-text contrast of the arc and avatar border in four themes. The catalog-wide conformance sweep covers every new example.

## 1.2.0

Minor release (QD-004: new classes and attributes; nothing removed or renamed). WI-0014, the requirement-defined P0 components that had no Forma styling. Seven components, each with CSS in `forma.components`, a canonical pattern, a catalog entry (documentation page, three or more examples, a phone example), a Figma contract entry and tests.

### Added
- **Breadcrumbs** (`.forma-breadcrumbs`): a `nav` with an ordered list; generated slash separators with an empty text alternative, wrapping items, 44px link targets, a bold current page with `aria-current="page"`.
- **Data table** (`.forma-table`, `.forma-table-region`): styling for a semantic `table` (caption, scoped headers, tinted header, row rules, tabular numerals), `data-forma-align="end|center"`, `data-forma-striped`, `aria-sort` arrows, `aria-selected` / `aria-current` rows with a thick start edge, `data-forma-density` support, and a named, focusable scroll region so a wide table never widens the page.
- **Chip** (`.forma-chip`, `.forma-chip-list`, `.forma-chip__label`, `.forma-chip__remove`, `.forma-chip__input`): static, removable (44px remove button) and selectable (native checkbox or radio; a check mark and a 2px border mark the checked state).
- **Icon button** (`.forma-icon-button`): a square 44 by 44px button or link for one icon with a visually hidden name; `aria-pressed="true"` toggles add a 3px border and a tint; works with `data-forma-variant`.
- **Keyboard shortcut** (`.forma-shortcut`): key caps for native `kbd` elements, as a group or as a single key.
- **Separator** (`.forma-separator`): a hairline `hr`, or a vertical `role="separator"` with `aria-orientation="vertical"`.
- **Inline message** (`.forma-inline-message`, `.forma-inline-message__label`, `data-forma-status="info|success|warning|danger"`): a status sentence with a glyph and a lead word that states the status.
- Every new component keeps text status in words, uses logical properties (right-to-left safe), draws system-colour borders in forced-colors mode, and does not animate.

### Changed
- `catalog/planned.json` no longer lists these components, nor the field disabled, read-only and invalid styling that 1.1.2 had already delivered. `docs/COMPONENT-INVENTORY.md` is regenerated: 181 components, 20 still planned.
- Button variants (`data-forma-variant="primary|destructive"`) shipped in 1.1.0 and are unchanged.

### Tests
- `tests/p0-components-css.test.mjs`, `tests/p0-components-catalog.test.mjs`, `tests/browser/p0-components.spec.mjs`: rendering at 320 and 1280px with long labels, axe (WCAG 2.2 AA, light and dark), 44px targets, forced colors, right-to-left, reduced motion, keyboard operation. The catalog-wide conformance sweep (320 and 390px at 200% text) covers every new example.

### Not included
Avatar, application shell and progress circle remain in `catalog/planned.json`; captured as a follow-up work item.

## 1.1.2

Patch release (QD-004: behaviour and markup fixes; no class, attribute, token or export was added, renamed or removed). WI-0013, component defects found while documenting every component (`catalog/known-issues.json`, 41 entries before, 25 after).

### Fixed
- Disclosure: `summary` elements made `display: flex` lost their native marker, so collapsed and expanded looked the same. `.forma-overflow-commands`, `.forma-hierarchy-tree`, `.forma-hierarchy`, `.forma-navigation-shell__compact` and `.forma-fault-details` now draw a `+` / minus glyph (static, no motion).
- Popover, menu: `margin: 0` pinned them to the viewport's top-left without anchor positioning. They now stay centred (the UA placement) and, where `position-area` is supported, open beside the invoker and flip at viewport edges. The tooltip surface got the same centred fallback.
- Stack: spacing was applied twice (the foundation `gap` and a component-layer margin), 32px by default and 24px at `data-density="compact"`. It is now applied once: **16px by default and 8px compact**, and `--forma-stack-space` is honoured.
- Cluster: `--forma-cluster-gap` was overridden by the component layer; it now wins over `--forma-cluster-space`.
- `a.forma-button` is now `inline-flex`, so its 44px minimum block size applies to links as it does to buttons.
- `dd` inside `.forma-key-value-list` and `.forma-diff-viewer` no longer keeps the browser's 40px inline-start margin.
- Flyout: the slide-in/out direction is mirrored in right-to-left pages.
- Marketing: the `.forma-section > * + *` child rhythm is scoped to `.forma-site`, so application pages loading `all.css` no longer get marketing spacing.
- Canonical patterns and catalog examples: `aside` no longer carries `role="status"`/`role="alert"` (now `div`); `aria-label`/`aria-labelledby`/`aria-describedby` on role-less `div`, `span` and `pre` elements got `role="group"` or `role="region"` (or visually hidden text for the rule-builder operator and the security-posture lozenge); the fault-notification and toast dismiss buttons now read "Dismiss" (visible label equals the accessible name, WCAG 2.5.3); `main` is no longer nested in a `section` landmark (sidebar, rail, priority-stack, focus-stage, split-pane); the tabs pattern ships the panels its `aria-controls` name; the lane board is focusable; the composer is a `form`; stray literal `\n` text was removed from the emphasis-budget pattern.
- Disclosure markers wrap below a label that fills the row, so they never widen the page at 200% text (ULI-L05). `a.forma-app-identity` keeps its 44px minimum with a 0.02px margin so a fractional offset cannot paint it 43.999996px tall in Firefox.
- Removed known-issue entries that were already fixed: native field disabled/read-only/invalid styling, disabled button appearance, `.forma-actions` in the application layer, and the image-choice placeholder images.

### Tests
- `tests/component-defects.test.mjs` (markup contracts across every pattern and catalog example) and `tests/browser/component-defects.spec.mjs` (rendered behaviour) fail on the pre-fix sources.

### Left listed
Items that need a new class, attribute or a visual redesign remain in `catalog/known-issues.json` for a minor release or a later work item (for example `.forma-breakout`, toast stacking and RTL placement, wizard/semantic-differential column counts, `data-tone` state styling).

## 1.1.1

Patch release (QD-004: token value corrections, no new or removed names). WI-0012, systemic contrast on the secondary surface.

### Fixed
- Every foreground role documented for `surface.primary` (`text.secondary`, `text.muted`, `accent.primary`, `accent.secondary`, `accent.hover`, `status.success|warning|danger|info`) now reaches 4.5:1 on `surface.secondary` in all 18 themes and both example brands. The default `light` and `dark` themes already passed; the failures were in two themes: `warm-earth` (`accent.primary` 4.44:1; status success 4.26, warning 4.18, danger 4.17, info 4.36) and `muted-professional` (`accent.secondary` 4.28:1; status danger 4.46, warning 4.48).
- Token changes: `primitive.color.comp-rust` `#9a3f19` to `#963d18`, `primitive.color.muted-teal` `#356b64` to `#32665f`; new primitives `status-success-on-tint`, `status-warning-on-tint`, `status-danger-on-tint`, `status-info-on-tint` (`#1d653a`, `#804c00`, `#a42d27`, `#225b91`) used by the status roles of `warm-earth` and `muted-professional` only. Minimum ratios 4.60:1 to 4.66:1.
- Removed the stale known issue about links in `.forma-surface` at about 4.38:1; the component layer already re-pairs them (FORMA-A11Y-002).

### Tests
- `tests/contrast-pairs.test.mjs` adds the `surface-secondary` pairs to the documented pair table and checks that table against `tokens/forma.tokens.json` directly, in every semantic theme, so a regression fails before a build. It also asserts `text-secondary` and `accent-primary` on `surface-secondary` explicitly.

## 1.1.0

Minor release (QD-004: new classes, attributes, tokens and package exports; no removals). Application UI additions from a consumer audit (forma#186, #199 to #207; work item WI-0064).

### Added
- **Button variants outside `.forma-site` (forma#186).** `:where(button, .forma-button)[data-forma-variant="primary"]` (accent.primary fill, surface.primary label) and `[data-forma-variant="destructive"]` (2px status.danger outline and label, inner rule on hover). Both keep their colours with `aria-busy` and `disabled` (dashed when disabled) and use 3px solid / double ButtonText borders in forced colours. The marketing primary inside `.forma-site` is unchanged.
- **Breakpoint tokens (forma#200).** `primitive.breakpoint.compact` (30rem), `.tablet` (48rem), `.desktop` (64rem), emitted as `--forma-primitive-breakpoint-*` and, with the new `TokenCompiler --custom-media` option, as `dist/custom-media.css` (`@custom-media --forma-below-<name>` / `--forma-from-<name>`), exported as `./custom-media.css`.
- **Data density (forma#199).** `data-forma-density="comfortable|compact"` sizes rows and in-row targets of `data-grid`, `dense-ledger`, `work-queue` and `task-list`. Tokens `primitive.size.row-comfortable` (2.75rem), `row-compact` (2.25rem), `target-compact` (1.5rem).
- **Surface roles and elevation (forma#201).** Semantic `color.surface.raised|sunken|chrome`, `color.text.on-chrome` and `elevation.1|2` in all 18 themes (primitive shadows `overlay`, `raised-dark`, `overlay-dark`); optional in brand manifests (schema 1.0 stays compatible) with derived defaults; TokenCompiler and BrandCompiler check explicit text pairs on each surface. `.forma-surface[data-forma-surface="raised|sunken|chrome"]`, `[data-forma-elevation="2"]`. Forced colours project the new roles to Canvas/CanvasText and drop elevation.
- **Sentence status lozenge (forma#202).** `.forma-status-lozenge[data-forma-variant="sentence"]`.
- **Components:** `task-list` (forma#203), `period-context` (forma#206), `approval-quorum` (forma#205), `batch-outcome` (forma#207), each with a canonical pattern, catalog page and Figma contract entry.
- **Icons (forma#204):** `gift`, `bank`, `building`, `receipt`, `certificate`, `hand-coins` (original artwork; independent visual review open).

### Changed
- Every viewport media query in Forma CSS uses the breakpoint tokens as half-open ranges (`width < 48rem`, `width >= 64rem`, ...). Thresholds of 36, 40 and 44rem move to 48rem, so those components use their narrow layout up to 767px; a viewport exactly at 30rem or 48rem now belongs to the wider range. Catalog text updated to match.

### Tests
- `tests/browser/application-ui.spec.mjs` (37 tests per browser): every new component and example at 320 and 1280px (containment, axe WCAG 2.2 AA), dark theme, forced colours, keyboard focus, button contrast and non-text contrast in four themes, hover/pending/disabled variants, sentence lozenge metrics, the 48rem switch, density row and target sizes, task-list, period-context, approval-quorum and batch-outcome behaviour contracts, and surface roles in four themes and two brands.
- `tests/breakpoints.test.mjs`, token-compiler (`@custom-media`, surface pair rejection), brand-compiler (derived and declared roles, rejections, shadow validation), contrast pairs for the new roles and button variants, icon registry, icon browser and site-build tests (86 icons, finance glyphs, 1.1.0 provenance).

## 1.0.2

Patch release: re-review fixes to the namespace codemod (`tools/NamespaceMigrator`) in 1.0.1 (WI-0049, source `.praxis/inbox/documents/2026-11-09-FORMA-1.0.2-CODEMOD.md`), and the independent reviews of this patch (WI-0050 to WI-0057, `.praxis/inbox/documents/2026-11-09-FORMA-1.0.2-REVIEW-01.md` to `-REVIEW-04.md` and `2026-11-10-FORMA-1.0.2-REVIEW-05.md` to `-REVIEW-07.md`). No class, token, element, attribute or CSS output changed (QD-004 patch). Forma's own tree needed no change.

### Fixed
- **Regression from 1.0.0:** a `>` inside a JSX expression or a quoted attribute value no longer ends the tag, so `src`/`href` after `onClick={() => go()}` or `onLoad={() => x > 1}` stay locations. Tags are scanned with balanced `{...}` and quoted strings skipped; a JSX `href={"..."}` value is a location as a whole. A tag's scan ends at its `>` or at the next bare `<` outside quotes and braces; it does not stop at `(`, `)`, `;` or `&` (a review draft did, and lost the `href` after `title=a&amp;b`, `onclick=go()`, Angular `(click)="go()"`, `style=color:red;` and Razor `@(Model.Y)`; these are tests now). Every URL value found before the scan ends is kept, so a long `data-payload` value (5,000 characters), a JSX prop over 16 KiB that contains `(`, 400 attributes before `href`, or a bare `<` after `href` (`title=a<b`) no longer lets an `href`/`src` be rewritten (an earlier draft's 4,096-character limit discarded them).
- **`{...}` expressions are lexed as script.** Where each `{...}` group ends comes from one pass over the file that skips strings (an unclosed one ends at its line), template literals, `//` and `/* */` comments, regular-expression literals (valid ones only: balanced parentheses and real flags) and, in JS, JSX and TSX, the text of JSX elements. A quote in `content={<span>Don't</span>}`, `render={() => <p>It's here</p>}`, `/* don't */`, `// don't`, `/'/g`, `/"/g` or `/[{]/` no longer hides the closing brace (a review draft treated every quote inside braces as a string and rewrote the `href` after it). The pass also records where it had to guess: an unclosed string, an unclosed or over-long regular expression, or a `/` that reads both as division and as a regular expression holding a brace or quote (`if (ok) /{/.test(s)`). A tag is uncertain when a `{...}` group in it never closes, spans a guess, was resolved by the plain fallback table (a `{` the lexer skipped, as in a tag inside a string or comment: that table ignores strings, so a `}` in one would end the group early), or opens inside a JSX element or template literal the lexer never saw close; or when the tag is longer than 1 MiB. An uncertain tag is listed as `review: FILE:LINE a tag here could not be read with certainty` and `--check` exits 3 (the summary adds `N uncertain tag(s) to review`; every one is listed, since each may hide a value). A URL attribute value in the tag's unread extent that is followed by the rest of an attribute list is left unrewritten too, and the review gate looks for Forma names across that same extent. The extent is the tag's own attribute list, whose `>` cannot be found reliably. In script it runs to the next real JSX element the lexer saw start, at least 4 KiB (a value such as `footer={<b/>}` may hold one) and at most 1 MiB, the bound at which a tag is unread. In markup text (HTML, Razor, Vue, Svelte, Markdown) no `<name` can be trusted to start a new tag, since a `<b>` may sit inside the uncertain tag's own quoted value (`title="<b>x</b>"`, possibly with a quote that never closes), so the extent there is the full 1 MiB (a review draft ended it at such a `<b>` and rewrote an `href` 5,000 characters later). A value that starts inside the extent is read whole, so the scan of the next uncertain tag never skips one that runs past the extent's end (a review draft lost an `href` that way in a CRLF file). A review draft looked only 4 KiB in and missed an `href` after a 5,000-character value; the next one held back script names for up to 1 MiB in semicolon-free code (a 1.9 MB Prettier `semi:false` file now rewrites 15,991 of 16,000 lines, as before, instead of 13,797). Whether a value is followed by the rest of an attribute list is read once per run and remembered for every attribute boundary that scan passed (and only those), so a long run of URL-shaped values costs linear time (`<a x={ ` then ` href="ef-u" t=a` x100,000: 1.7 s, 59.6 s in review); and each such value that holds a Forma name gets its own line, also in `--dry-run`: `review: FILE:LINE a src/href value here holds a Forma name and was left unrewritten (it may belong to the uncertain tag on line N)` (the summary adds `M suppressed value(s) to review`). The same holds for values masked after a possible tag (a spread or `{...}` value that never closes hides the rest), and every masked value is listed once, so no Forma name is left unrewritten without a line pointing at it. Script after an uncertain tag (`let data = "ef-card";`) is migrated as usual. TSX type parameters (`<T extends U>(…)`, `<T = string>(…)`, `<const T,>`) are read as script, not as a JSX element; a JSX attribute named `extends` (`extends="x"`) is still an attribute. `//` and `/* */` comments between JSX attributes are skipped by the lexer and by the tag scan, only in a real JSX element and only at an attribute boundary: after whitespace, a `}`, a quote or the tag name, never inside an unquoted value (a review draft read the apostrophe in `// it's the link` as an attribute quote and rewrote the `href` after it; the next draft skipped `//` in every script tag, so `data-u=http://x.com` in a tag inside a string hid the `href` after it), and an attribute quote that never closes makes the tag uncertain. After a postfix `!`, `++` or `--` (`w! / 2`, `n++ / 2`) a `/` is division, and a regular expression that holds a brace or quote is a guess whichever way it is read. Review is limited to what could be rewritten wrongly: an uncertain tag, a possible tag or a suppressed value is reported (and `--check` exits 3) only when the text it would leave unrewritten holds a Forma name, so a codebase without Forma names exits 0 (shadcn-ui, excalidraw, a docs site and a RealWorld app: 0 reviews each; a review draft reported 1,944 and 38). A URL inside a spread of a possible tag (`x <a {...{href: "ef-x"}}`) is masked and reported. Within an uncertain tag the mask runs to the tag's `>` across unquoted values that hold `;`, `(`, `)` or `,` (`style=color:red;`, `onclick=go()`, `data-y=@(Model.Y)`, `data-x=f(1)`), and the review line says so: `src/href values after it that read as its attributes were left unrewritten and are listed`. A group that closes on the last character of the file is closed (a review draft reported it). The lexer is not a parser: a misreading it does not notice could still go unreported; `docs/CONSUMING-FORMA.md` says so.
- **Tags in script are found from the lexer's own state.** In JS, TS and F# files every `<name` inside a JSX element or its children, a string, a template literal, a regular expression or a comment is a tag, whatever text comes before it: JSX text after `:`, `(`, `)`, `—`, `&amp;`, `/`, `*` or `$5.`, JSX text of any length, `el.innerHTML = 'Click <a href=...>'`, i18n strings, F# strings (also triple-quoted) and multi-line Lit `html` templates keep their `href` (a review draft's prose heuristic rewrote them). A `<name` in script code after an operand is a comparison or a type argument, so `if (a <b && c) data = "ef-card";`, `while (i <n ) {...} src = "ef-sprite"`, `for (...; i <len ; ...)` and F# `let ok = a <b && c` migrate the names after them. When such a `<name` is followed through attribute syntax (also past a spread, `x <a {...p} href="ef-x">`; an unquoted value holding `;`, `(`, `)` or `,` is script) by a URL attribute (`n <a href="ef-x">`), the tool cannot tell: the value is left unrewritten and listed as `review: FILE:LINE a <name here may be a tag`, and `--check` exits 3. HTML, Razor, Vue, Svelte, Markdown, CSS and JSON read every `<name` as a tag.
- **Linear on adversarial input.** One pass builds the brace table; a `{` the lexer skipped (inside a string) falls back to a second linear table; a regular-expression literal is looked for up to 512 characters, and once a line is known to hold no closing `/` it is not scanned again; a Razor `@(...)` value ends at its line; ambiguous strings are found by an atomic match checked in code; a URL attribute selector value is read up to 512 characters; the class-selector look-behind reads at most 8 classes back and the host look-ahead at most 8 labels; masking for uncertain tags uses one cursor. Measured locally with `--check`: an unclosed `"` before `.ef-a` x20,000 in 0.9 s (52.9 s in review), `<a href="@(x` x100,000 lines in 0.7 s (55.7 s), `{"` then `<b {` x200,000 lines in 1.1 s (over 60 s), `[href=` x100,000 on one line in 0.7 s (59.1 s), `{` then `x=/[` x100,000 in HTML in 0.9 s (22.9 s), and `if (a <b && c) { x.src = s; }` x200,000 lines in 1.0 s; each is a timing test (under 2 s), measured without .NET start-up so the limit keeps its headroom on CI. Time grows linearly with the input; dense input is slower per byte (200,000 JSX lines, 11.8 MB: about 7 s; 10,000 lines of 50 chained `.ef-a` classes, 2.5 MB: about 5 s). Review lines are written through one buffered writer.
- URL-valued attributes are found in any letter case (`<A HREF>`, `<IMG SRC>`, React `srcSet`, `formAction`, `xlinkHref`) and as Vue and Angular bindings (`:src`, `v-bind:href`, `[href]`).
- A backslash escapes only inside JSX expressions and script strings, not in an HTML attribute value (`title="C:\"` ends at its quote).
- **Regression from 1.0.0:** dotfile names and dot-directories in a path are paths, not class selectors: `"/.ef-rc.json"`, `"assets/.ef-cache/x"`, `"src/.ef-rc"` are left alone. A CSS selector such as `.ef-icon.svg` and a compound class string such as `".ef-card.ef-x"` are still migrated.
- A URL-valued attribute selector keeps its value: `querySelector('img[src=ef-a.png]')`, `a[href^=ef-b]`, a value quoted in the other quote style (`querySelector("a[href='ef-c'] .ef-s")`), one after an escaped quote (`"a[title=\"x\"][href='ef-c']"`) and any letter case (`a[HREF="ef-up"]`) are left, while the classes around them migrate. This holds outside selector arguments too: a selector in a variable (`const sel = 'a[href="ef-var"]'`) and CSS (`a[href^="ef-"]`, which 1.0.1 rewrote).
- **Trade-off, ambiguous strings:** a whole quoted string that reads both as a selector and as a file name (`".ef-config.json"`, `".ef-icon.svg"`, `".ef-button.md"`, `"div.ef-card.md"`) cannot be decided from text. As the argument of `querySelector`, `querySelectorAll`, `closest`, `matches` or `webkitMatchesSelector` it is a selector and is migrated. Anywhere else it is left unrewritten and listed as `review: FILE:LINE "..." is either a class selector or a file name`, and `--check` exits 3 until you rewrite it by hand or exclude the file. 1.0.1 migrated these strings; 1.0.2's first draft silently skipped them. The extensions `rc`, `ini` and `lock` from that draft were dropped, so `".ef-map.lock"` is a class string again. A string whose prefix is a plain word that is not an HTML or SVG element name (`"logo.ef-x.png"`) is a file name: left unrewritten and not reported. A prefix that may name an element stays ambiguous and is reported: an HTML element (`"div.ef-card.md"`, `"link.ef-x.css"`; `link`, `script`, `style`, `slot`, `area`, `br`, `head`, `title`, `kbd`, `var`, `del`, `ins` and `colgroup` were added), an SVG element (`"path.ef-icon.svg"`, `"use.ef-glyph.svg"`, `g`, `symbol`, `circle`, `rect` and the rest), a name with a hyphen (a custom element, `"my-widget.ef-x.md"`) or a Forma name (`"ef-tabs.ef-active.md"`). SVG filter and animation elements (`feGaussianBlur` and the other `fe*`, `animate`, `animateMotion`, `animateTransform`, `set`, `mpath`, `metadata`) and HTML `datalist`, `hgroup`, `rp` and `rt` were added in re-review.
- `--check` and `--dry-run` report from the same whole-file rewrite as write mode, so a tag that spans lines is no longer over-reported. Masked spans are merged and searched by bisection, and report lines are mapped by bisection, so reporting is n log n (200,000 changed lines: about 3 s).
- Markdown reference definitions (`[d]: /ef-doc`, `[e]: ef-doc`) are locations in Markdown files.
- A Razor expression in an attribute value (`href="@Url.Action("ef-index")"`) is read whole, so its inner quotes no longer end the value.
- `docs/COMPONENT-INVENTORY.md` no longer lists the codemod and guard tests as dedicated component tests (their fixture strings are not component coverage).

### Tests
- `tests/namespace-migrator-review.test.mjs` (12 tests): re-review 10 adds probe b19 (a `<b>` inside the uncertain tag's own value in Svelte, HTML, Vue, Razor, Markdown and JSX; 14 cases) and four cases with unbalanced quotes inside the uncertain tag, each kept and reported; the lost CRLF fuzz case is an `f3fail` fixture; the fuzzer with new seeds over 1,000 .tsx, 1,500 CRLF .tsx, 1,000 .jsx, 1,000 CRLF .jsx, 1,000 .ts and 1,000 .js files (39,000 targets): 0 silent losses and 0 reviewed losses. Re-review 9 adds probe b18 (JSX element starts, comments with no space before them, `a=x //y`; 18 cases), a 1.9 MB semicolon-free file with one uncertain tag (at least 15,900 of 16,000 lines rewritten, at most 50 values held back) and five linear-time tests from perf8 (under 2 s each, without .NET start-up; the long-run case uses 50,000 values); the fuzzer with new seeds over 1,500 .tsx, 1,500 .jsx, 1,000 .ts and 1,000 .js files (30,000 targets, a third CRLF): 0 silent losses. Re-review 8 adds `//` in unquoted values of tags in strings and templates (probe b17, 10 cases), the token gate and mask beyond 4 KiB (b16, 8 cases, each kept and reported), and 22 more b16 cases (built tokens, comments, postfix, `<const T,>`, a URL in a spread). The fuzzer is `tools/NamespaceMigrator/fuzz/fuzz.mjs` (batched: one `--check` and one write per folder, with a single-file spot check); with the unquoted-URL string tag on and new seeds over 1,500 .tsx (500 CRLF), 1,500 .jsx (500 CRLF), 1,000 .ts and 1,000 .js files (30,000 targets): 0 silent losses, 0 reviewed losses, 0 silent unmigrated names; the round-7 build loses 44 of 1,800 targets silently in 300 .tsx files. Re-review 7 (5 tests): comments inside JSX tags and unclosed attribute quotes (probe b13), `/` after postfix `!`, `++`, `--` (b14, b15), the uncertain tag's mask up to `>` and the TSX type-parameter forms (b12, 32 cases), review only where Forma names are at stake, and the reviewer's 10 fuzz failures as fixtures (`tests/fixtures/namespace-migrator/fuzz/`, CRLF kept). The reviewer's fuzz generator with comments inside tags and `w! / 2` added, over 1,500 .tsx (500 CRLF), 1,000 .jsx (500 CRLF), 1,000 .ts and 1,000 .js files (27,000 targets, new seeds): 0 silent losses, 0 reviewed losses, 0 silent unmigrated names; the same generator finds 25 silent losses in 500 .tsx files with the round-6 build.
- `tests/namespace-migrator-lexing.test.mjs` (14 tests; timings subtract the median of three start-ups, from the re-review probes): the 12 fallback and lost-JSX cases of probe b10 (reviewed, never rewritten), the 39 mixed cases of b9 (templates holding JSX, regex or division, comments, HTML `<script>` and `<style>`, Vue and Svelte files, a spread before `href`), and the b11 suppression cases (a suppressed value listed at its own line, also by `--dry-run`; script after an uncertain tag migrated); the reviewer's fuzzer over 2,000 generated files (1,000 .tsx, 1,000 .jsx, 12,000 targets) found 0 silent rewrites; and from earlier rounds: the 40 tag positions of probe b7 (JSX, JSX text, strings, F# strings, template literals, comments) and the 24 lexer cases of b8, with the regex-after-`)` case listed for review and plain handlers not; a `<name` in script code with a URL attribute reviewed and left; a group closing on the last character; long lines of `[href=` and unclosed `/[` (under 2 s); and earlier: quotes in comments, regular expressions, template literals and JSX text inside braces (32 cases); unclosed braces listed for review; `<` after an operand in script (10 cases) and tags where JSX and markup can stand (10 cases); attribute names in any case, framework bindings and attribute selectors anywhere; the added SVG and HTML element prefixes; and five adversarial timing tests (under 2 s each). Every case is also run twice for idempotence.
- `tests/namespace-migrator.test.mjs` (35 tests; the unbalanced-brace timing test now also requires the 2,000 unclosed tags to be listed and `--check` to exit 3): every case above with fixtures (`jsx-tags.tsx`, `Razor.cshtml`, `references.md`), the restored 1.0.1 case `querySelector(".ef-icon.svg")` (migrated), ambiguous strings (left and listed, `--check` exits 3), HTML attribute backslashes, a stray `<` in script, a 20,000-line performance test (under 2 s), unbalanced braces after a stray `<` (under 2 s), every early-stop location case above, the `&`/`(`/`)`/`;`/Angular/Razor attribute cases, a JSX prop over 16 KiB containing `(`, selector attribute values with nested quotes, element-like prefixes (HTML, SVG, custom, Forma), word-prefixed file names, all 1.0.0 and 1.0.1 location and name cases, and idempotence.

## 1.0.1

Patch release: the namespace codemod (`tools/NamespaceMigrator`) left some Forma names unrewritten while `--check` reported a clean tree (WI-0048, source `.praxis/inbox/documents/2026-11-09-FORMA-1.0.1-CODEMOD.md`). No class, token, element, attribute or CSS output changed (QD-004 patch). Re-run the codemod with `--check` if you migrated with 1.0.0; Forma's own tree needed no change.

### Fixed
- A script variable or property named like a URL attribute is not a location: `const data = "ef-card"`, `const src = 'ef-button'` and `x.background = "ef-hero"` are migrated. URL-valued attributes are skipped only inside an HTML, Razor, Vue or JSX tag.
- Markdown link targets are skipped only in Markdown files and only as `[text](target)`; a call such as `handlers[0]("ef-x")` is migrated.
- `.ef-x` is always a class selector, even with a file- or host-like suffix: `.ef-shell.app`, `.ef-tabs.test`, `.ef-icon.svg`, `.ef-card.md`, `.ef-card.map` and compound `.ef-shell.ef-tabs.test` are migrated (`www.ef-cdn.example.org` and `ef-page.html` remain locations).
- Typed dataset destructuring (`const { efTone }: DOMStringMap = el.dataset`, `Record<string, string>`) is migrated, keeping the local name.
- A supported file that is not UTF-8 (for example a Latin-1 `.css`) is no longer skipped silently: it is never rewritten, and when it holds Forma names it is listed as `review: ... (not UTF-8)` and `--check` exits 3.

### Tests
- `tests/namespace-migrator.test.mjs` (16 tests): every case above, the 1.0.0 location cases (URLs, hosts, scoped packages, `url()`, `@import`, tag `src`/`href`, Markdown links), idempotence, and new fixtures (`false-negatives.ts`, `selectors.css`, `tag-attributes.html`, `links.md`, `latin1.css`).

## 1.0.0

Major release: Forma is brand-neutral (BNR-001, owner decision EDS-ADR-002) and its `ef-` namespace is renamed to `forma-` (FORMA-NS-001, owner decision 2026-11-09 "Do the major break"). Both breaks ship together so applications migrate once: run the codemod, then (Echelon applications) add `@echelon-foundry/echelon-theme`. The migration guide is "Migrating to Forma 1.0.0" in `docs/CONSUMING-FORMA.md`. Work item WI-0046; sources `.praxis/inbox/documents/2026-11-09-BNR-001-brand-neutral-forma.md` and `2026-11-09-FORMA-NS-001-namespace-rename.md`.

### Breaking: namespace (FORMA-NS-001)
- Every class `.ef-*` is now `.forma-*` (for example `.ef-button` -> `.forma-button`, `.ef-card__title` -> `.forma-card__title`, `.ef-site` -> `.forma-site`).
- Every custom property `--ef-*` is now `--forma-*`: semantic tokens (`--ef-color-*` -> `--forma-color-*`), primitives (`--ef-primitive-*` -> `--forma-primitive-*`), marketing roles (`--ef-type-*`, `--ef-layout-*`, `--ef-space-*`, `--ef-shape-*`, `--ef-effect-*`, `--ef-focus-*`) and every component input (`--ef-stack-gap`, `--ef-icon-size`, `--ef-startup-slow-after`, `--ef-site-backdrop`, `--ef-diagram-*`, `--ef-workflow-palette-*`, ...).
- Every attribute `data-ef-*` is now `data-forma-*`, including `data-ef-theme` -> `data-forma-theme`, `data-ef-brand` -> `data-forma-brand`, `data-ef-skin` -> `data-forma-skin`, `data-ef-variant`, `data-ef-tone`, `data-ef-layout`, `data-ef-state`, `data-ef-size`, `data-ef-scheme`, `data-ef-extent`, `data-ef-columns` and the character-grid `data-ef-row`/`-col`/`-len`. In script, `element.dataset.efX` is `element.dataset.formaX`.
- Authoring tags `<ef-*>` are now `<forma-*>`, and the marker class `ef-component-tag` is `forma-component-tag`.
- `BrandCompiler` emits `[data-forma-brand="<id>"]`, `[data-forma-theme=...]` and `--forma-*`; `TokenCompiler` emits `:root, [data-forma-theme="light"]`, `[data-forma-theme="<theme>"]` and `--forma-*`.
- `TokenValidator` treats `--forma-*` as the Forma namespace and reports `--ef-*` (and `--forma_`, `--forma--`, `--FORMA-`) as a `namespace` finding with a "Did you mean" suggestion and the codemod hint.
- `Forma.Workflow` (F# emitters, validator messages, static renderer, editor and embed) emits `forma-` classes, `data-forma-*` attributes and `--forma-*` properties; `contracts/diagram-presentation.json`, `contracts/color-contract.json`, the catalog, patterns, site, Figma mapping and docs use the new names. `@echelon-foundry/forma-workflow` is 2.0.0 (its editor classes are `.forma-workflow-editor*`; peer `@echelon-foundry/design-system >=1.0.0`).
- The brand-manifest schema 1.0 data fields are unchanged.

### Breaking: brand neutrality (BNR-001, EDS-ADR-002)
- Removed `brands/echelon.brand.json` and its build output `dist/brands/echelon.css` (export `./brands/echelon.css`). Echelon's brand, marketing theme and logo assets are now `@echelon-foundry/echelon-theme` (`kemiller2002/echelon-design-system`).
- Removed `themes/echelon/` (Echelon marketing theme), `bundles/echelon-marketing.bundle.json` and the release assets `dist/marketing/forma-echelon-marketing.css` and `dist/marketing/forma-marketing-theme-echelon.css`. The marketing bundle is now `bundles/forma-marketing.bundle.json` (`forma-marketing.css`, `forma-all.css`); a site loads its organization's theme after `forma-marketing.css`. The `marketing:theme` script is gone.
- Removed `examples/echelon-marketing-site`; the marketing reference is `examples/marketing-site`, a fictional organization on the neutral layer.
- The token source moved from `tokens/echelon.tokens.json` to `tokens/forma.tokens.json` (the `./tokens.json` export follows). `TokenValidator --forma DIR` now expects `tokens/forma.tokens.json`.
- New default `:root` palette, light: text `#161616` (heading `#161616`, secondary `#555555`, on-secondary-surface `#303030`, inverse `#fafafa`); surface `#fafafa` / secondary `#eeeeee` / inverse `#232323` / inverse-secondary `#303030`; accent `#2b5ea8` / secondary `#1d6b66`; status success `#1f6b3d`, warning `#8a5200`, danger `#b0302a`, info `#235f97`; border subtle `#d8d8d8` / functional `#555555`; focus ring `#161616` / gap `#fafafa`; control track `#767676`, thumb `#fafafa`, active `#2b5ea8`. Dark: text `#eeeeee` (secondary `#d8d8d8`, inverse `#161616`); surface `#161616` / secondary `#232323` / inverse `#eeeeee` / inverse-secondary `#d8d8d8`; accent `#93b6ec` / secondary `#73c2ba`; status `#82cf9c`, `#e6b85e`, `#f5a097`, `#95bdea`; border `#303030` / `#d8d8d8`; focus `#eeeeee` / `#161616`; control track `#767676`, thumb `#eeeeee`, active `#93b6ec`.
- Removed the Echelon-named primitives `foundry-charcoal`, `forged-iron`, `parchment`, `parchment-light`, `oxide-bronze`, `oxide-bronze-light`, `oxide-bronze-deep`, `oxide-bronze-pale`, `verdigris`, `verdigris-light`, `carbon`, `graphite` and `stone` (`--ef-primitive-color-*`). Added `neutral-50`, `neutral-500`, `neutral-900`, `blue-300`, `blue-600`, `teal-300` and `teal-700`. The `status-*` primitives have new values, so every theme's status colors change. Theme accents that used oxide bronze now use `split-rust` (paper-ink), `comp-rust` (warm-earth) and `navy` (neutral-editorial); `dark-restrained` and `dark-technical` use the neutral grays and `teal-300`. `--forma-primitive-shadow-raised` is tinted `rgb(22 22 22 / 0.08)`.
- All 483 Echelon-palette `var()` fallbacks in `foundations.css`, `components.css` and `assessment.css` (plus the workflow editor CSS) now fall back to the neutral light values; the modal scrim is `rgb(22 22 22 / ...)`.
- Cascade layers `@layer echelon.*` are `@layer forma.*`: `forma.tokens`, `forma.foundations`, `forma.components`, `forma.assessment`, `forma.marketing.foundations`, `forma.marketing.components`, `forma.marketing.layouts`, `forma.brand` and `forma.workflow-editor`. Code that orders or targets these layers must use the new names.
- `example-harbor` has new status colors; `Forma.Workflow` judges diagram colors against the default surfaces `#fafafa` (light) and `#161616` (dark).
- The `character-grid-reveal` pattern's sample banner reads `EXAMPLE SYSTEMS`.
- Default font stacks are neutral system stacks: `--forma-primitive-font-family-sans` is `system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`, `-display` is `ui-serif, Georgia, Cambria, "Times New Roman", serif` and `-mono` is `ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace`. Newsreader, Manrope and IBM Plex Mono were Echelon's typefaces; an organization sets its families in its brand manifest (`presentation.fontFamily`), and the Echelon theme does. Forma ships and loads no web font.
- The switch thumb (`control.thumb`) is dark in the dark themes (`dark`, the operating-system dark default, `dark-restrained`, `dark-technical`) and in both example brands' dark maps, so it reaches 3:1 against the checked track (WCAG 1.4.11; it was 1.78:1 in dark).
- The runtime registry's console messages are neutral (`Runtime registry · Forma v1.0.0`, `Runtime registry conflict: ...`). The ECHELON-RUNTIME-1 identifiers (`window.__ECHELON_RUNTIME__`, `__ECHELON_REGISTER_RUNTIME__`, `registerEchelonRuntime`) are unchanged.

### Added
- `tools/NamespaceMigrator` (F#, no package references, shipped in the package): `--check`, `--dry-run` and write modes over HTML, CSS/SCSS/Sass/Less, JS/TS/JSX/TSX, Vue, Svelte, Razor, F#, JSON and Markdown. It rewrites Forma names only (classes, element names, class strings, `--ef-*`, `data-ef-*`, `dataset.efX`, `dataset["efX"]` and dataset destructuring, keeping the local name), never words (`ref-`, `chef-`, `--ref-`) or locations (URLs, host names, paths, file names, `url()`, `@import`, `src`/`href` values, module specifiers, `@scope/` packages). It preserves the UTF-8 byte-order mark and line endings, skips vendored copies and build output by default (`--include-vendored`), and `--check` exits 3 both when a file would change and when a text file of another kind still contains Forma names (listed for review). `npm run namespace:check` runs it over Forma.
- `tools/BrandCompiler` and `tools/TokenCompiler` sources and project files ship in the package; an external manifest compiled with the packed compiler is byte-identical to Forma's own build.
- A second unrelated example brand, `example-orchard`.
- `tools/brand-neutrality.mjs`, an absolute guard (it replaces the AIS-001.4 ratchet and its baseline): zero organization identity, zero former Echelon-palette literals (hex of any length or `rgb()`) and zero `@layer echelon` in source CSS, `dist/` and the npm tarball. Publisher metadata (the `@echelon-foundry` npm scope, the `echelonfoundry.com` domain, the `EchelonFoundry.Forma.*` .NET namespace, the README licensor line) and the cross-library `ECHELON-RUNTIME-1` registry code identifiers in `dist/runtime.js` (not its console text) are the only allowed mentions. Echelon's typeface names count as identity. The release workflow runs it on the packed archive.
- `tools/namespace-guard.mjs`: zero `ef-` namespace tokens in source CSS, `dist/` and the tarball.
- `release-forma.yml` no longer publishes to npm; `publish.yml` is the only npm publisher (it publishes a version once, after checking npm), so a release cannot race two publishes.

### Tests
- `tests/brand-neutrality.test.mjs` (13 tests, adversarial fixtures including a reappearing Echelon brand manifest, renamed brand CSS with Echelon colors and a planted tarball), `tests/external-brand-compiler.test.mjs` (4), `tests/namespace-migrator.test.mjs` (13, with `tests/fixtures/namespace-migrator`: locations, dataset forms, TS/SCSS/Razor/Vue, vendored directories, BOM and CRLF), `tests/namespace-guard.test.mjs` (8), a switch-thumb check in `tests/nontext-contrast.test.mjs` (thumb against the unchecked and the checked track in every theme and brand, light and dark), and `tests/browser/brand-isolation.spec.mjs` (6: every pattern with Forma plus an example brand, light and dark, finds no Echelon value in any computed style).

## 0.14.0

Minor release: application identity, pre-runtime start-up, pending actions and a brand-neutrality guard (AIS-001, WI-0045). The source document is `.praxis/inbox/documents/2026-11-09-AIS-001-application-identity-startup-pending.md`. Everything is additive. No class, token, element or attribute was removed or renamed (QD-004). One existing markup pattern looks different: a button that already carried `aria-busy="true"` now shows the pending ring (see Pending actions).

### Added
- **Application identity (`.ef-app-identity`, AIS-001.1).** An application's own mark and name, usually the home link at the start of a shell header. The preferred mark is an inline SVG drawn with `currentColor`: it needs no request, works under `object-src 'none'`, and takes the theme accent (`.ef-app-identity__mark` sets `color` to `--ef-color-accent-primary`). An external mark is an `<object>` whose fallback content is a text monogram (`.ef-app-identity__monogram`), so a missing or CSP-blocked asset degrades to the monogram natively, with no script, instead of a broken image. A same-origin `<object>` SVG runs its own script with the page origin's access: use it only for trusted, script-free marks, and an inline SVG or `<img>` for anything customer-supplied. A plain `<img>` also works, without a fallback. Sizes are 16, 24, 32 and 64 CSS pixels (`data-ef-size`). External light and dark variants (`.ef-app-identity__variant` with `data-ef-scheme`) follow the active `data-ef-theme`, including one nested light region inside a dark page or inside a page that follows a dark operating-system preference, or that preference when no theme is set. Deeper alternation (dark, light, dark) is not resolved, and a new dark theme must be added to the CSS lists; a single-color inline mark avoids both. The mark is hidden from assistive technology and the tab order, so the visible name is the one accessible name. A link root keeps a 44px minimum height. Forma ships no organization's mark.
- **Start-up screen (`.ef-startup`, AIS-001.2).** Authored in the application's initial HTML, it renders before any WebAssembly or script runtime loads and needs only Forma CSS. It shows the application identity, the shared spinner and a status sentence in one polite status region. A "still starting" note (`.ef-startup__slow`) is revealed after `--ef-startup-slow-after` (default 8s) without script, by a zero-length animation filled forwards (a stepped 1ms animation was found to stay hidden at some delays in Chromium), in space reserved for it, or at once when the host sets `data-ef-state="slow"`. `data-ef-state="failed"` and `"timed-out"` remove the activity and show `.ef-startup__problem` (an alert with a recovery action), so nothing spins forever. With scripting off (`@media (scripting: none)`) `.ef-startup__noscript` replaces the status. Reduced motion stops the indicator but keeps the slow-start note. No progress is ever fabricated. `data-ef-extent="region"` sizes it for embedded use.
- **Pending actions (AIS-001.3).** `aria-busy="true"` on a `button` or `.ef-button` draws a busy ring before the unchanged label, sets a progress cursor and removes hover and press feedback in the application layer (inside a `.ef-site` marketing shell the marketing button keeps its hover color); the ring is static and dotted under reduced motion. Markup that already set `aria-busy="true"` on a button now gets this presentation. `.ef-form[aria-busy="true"]` sets a progress cursor; a pending form wraps its fields in `<fieldset disabled>`, which the browser enforces. Pair a pending button with `aria-disabled="true"`: Forma has no runtime and cannot block a keyboard submission, so the application must ignore repeated activation. Documented as new examples and states on the button and form pages.
- **Brand-neutrality guard (AIS-001.4).** `tests/brand-neutrality.test.mjs` measures Echelon identity references and Echelon-palette hex literals in Forma's generic stylesheets. The counts are a ratchet against `tests/fixtures/brand-neutrality-baseline.json`: they may fall, never rise. The AIS-001 rules must contain no color literal and no organization name, and the new patterns name no organization. Adversarial fixtures prove that the detectors fire. At this release the core stylesheets still carry 483 Echelon-palette `var()` fallbacks (components 331, assessment 115, foundations 37). The default palette is still Echelon's. Making the default neutral is a separate release with a migration.

### Tests
- `tests/browser/ais-001.spec.mjs` with `tests/browser/fixture/ais-001.html` and `ais-001-csp.html` (24 tests, including the slow note at the default 8s delay with and without reduced motion and a light region under a dark preference): object mark under `object-src 'none'` falls back to its monogram while an inline mark renders, inline mark takes each brand's accent, mark variant per theme, nested and operating-system scheme, one accessible name, mark not focusable, 44px link target, monogram fallback for a missing asset, the four sizes, start-up under both shipped brands in light and dark, delayed slow note without script, host-set slow, failed and timed-out states, no-script message, reduced motion, no sideways scrolling at 320px, pending button ring, hover and focus, reduced-motion ring, and pending form.
- `tests/brand-neutrality.test.mjs` (21 tests; hex in 3, 4, 6 and 8 digits, color functions and named colors are detected), run by `npm run test:css`.

## 0.13.1

Patch release with two fixes:

- marketing containment (MKT-CONTAIN, WI-0043), found by the Echelon Diagnostic Framework site migration to 0.13.0;
- the record header's type label below 24em (GH-179, WI-0044), found by Signal's upgrade to 0.13.0.

No class, token, element or attribute was removed or renamed.

### Fixed
- **Text containment in marketing components.** LRP-001 (0.13.0) passed `overflow-wrap: break-word` only to the application containers. Marketing components hold the same kind of content, so list items, spans and divs inside them could still escape: on 0.13.0 a release URL in a `span` escaped `.ef-card` by 160px at 320px, and at 200% text ordinary list words ("explanations", "propagation") escaped a card by up to 18px. `.ef-site` now passes `break-word` from `.ef-hero`, `.ef-section-heading`, `.ef-card`, `.ef-facts`, `.ef-index`, `.ef-callout`, `.ef-cta`, `.ef-split`, `.ef-doc`, `.ef-prose`, `.ef-statement` and `.ef-site-footer`. Words that fit are never split; declared values (badges, steps, code) are unchanged.
- **Record header type label below 24em (GH-179).** In 0.13.0 the header's `@container (max-width: 24em)` rule dropped the title grid's rows, but the identity block stayed `grid-template-rows: subgrid`, so the type label collapsed onto the title. It overlapped by 120–145px at 320–375px and by up to 790px at 200% text in the LRP-001 fixture, and in Signal it overlapped the page title on phones. The identity block now uses its own implicit rows below 24em, so the label sits above the title as it did in 0.6.1. Nothing changes above 24em.
- **Toned CTA at narrow widths.** `.ef-cta[data-ef-tone]` caps its inline padding at `12.5vw`, as a toned `.ef-section` already does (ULI-L05). At 320px and 200% text the uncapped padding left a 96px content box. Nothing changes at the default text size.

### Added
- **Optional requirement identity (FMO-019).** `Forma.Workflow.RequirementIdentity` (EchelonFoundry.Forma.Workflow, additive public API) puts `data-requirement-id` (and `data-requirement-instance` for repeated controls) on the element of a component's kind. It refuses wrappers, labels and unrelated elements, ambiguous markup, re-identification and invalid IDs, and it detects duplicate identities in a scope. `contracts/machine-operability.json` 1.1.0 adds `requirementIdentity` under locator tier 3. The attribute is optional and application-owned (FMO-013 unchanged), and no existing markup changes.

### Tests
- `tests/workflow/Forma.Workflow.Tests/RequirementIdentityTests.fs` (11 cases) and `tests/browser/requirement-identity.spec.mjs` with the generated `tests/browser/fixture/requirement-identity.html`: placement on the control, untouched attributes, label association and role, stability across re-render, refusal of unrelated or ambiguous elements, instance keys, duplicate detection, hidden and disabled states.
- `tests/browser/layout-reliability.spec.mjs`: the record header's type label ends at or above its title at 320, 375, 768 and 1280px with default and 200% text (GH-179). It fails on 0.13.0 at five of those eight points; containment could not see the defect because both boxes stay inside the header.
- `tests/browser/marketing-containment.spec.mjs` with `tests/browser/fixture/marketing-containment.html`: containment of every marketing container at 320, 375, 768 and 1280px with default and 200% text, the toned-CTA line length, and that fitting words in cards are not split. Nine of its ten tests fail on 0.13.0.

## 0.13.0

Minor release: layout reliability (LRP-001). The source document is `.praxis/inbox/documents/2026-10-30-LRP-001-layout-reliability.md`; the baseline and the Indy Init report are in `docs/reliability/`. `@echelon-foundry/forma-conformance` 0.3.0 ships the new geometry checks.

**Behaviour change: a token too long for its line now breaks inside Forma containers.** Before this release, a token without spaces kept its full width and escaped the card, dialog or field around it. This affected URLs, SHAs, paths and identifiers in a `span`, `strong`, `em`, `div` or `li`. Such a token now breaks at the container's edge. Words that fit are never split: containers pass on `overflow-wrap: break-word`, which leaves a word's minimum width alone, not `anywhere`. Content with an explicit `white-space` (`nowrap`, `pre`) keeps its wrapping, as do code blocks, truncating selects, character-grid runs and buttons. No class, token, element or attribute was removed or renamed (QD-004).

### Fixed
- **Text containment.** `overflow-wrap: break-word` is now inherited from these Forma containers, so arbitrary application text inside them breaks only when it would overflow:
  - `.ef-surface`, `.ef-stack`, `.ef-cluster`, `.ef-actions`, `.ef-grid`, `.ef-responsive-grid`, `.ef-rail`, `.ef-mosaic`, `.ef-priority-stack`, `.ef-focus-stage`, `.ef-sidebar`, `.ef-switcher`, `.ef-split-pane`;
  - `.ef-dialog`, `.ef-popover`, `.ef-menu`, `.ef-form`, `.ef-field`, `.ef-validation-summary`, `.ef-record-header`.

  At 320px on 0.12.0, the fixtures measured escapes of up to 716px.
- **Flex rows.** Children of `.ef-cluster` and `.ef-actions` are capped at the row's width (`max-inline-size: 100%`). This also caps their automatic flex minimum, so a long label no longer pushes the row past its container; it breaks inside the row. Items that fit keep their content size, and no control is shrunk below its label. A `dialog` or `[popover]` authored inside the row is exempt. A full-bleed child that uses negative margins is now capped at the row's width.
- **Record header.** The type label can break when it is wider than a narrow header (320px at 200% text).
- **Command palette.** A command's label is capped at its button's width, so a long label no longer overflows the palette.
- **WebKit horizontal scrolling in forms.** A `select` with a long option inside `.ef-form-row` added the option's width to the page's horizontal scroll in WebKit/Safari. It now gets layout containment, which keeps that width inside the select; the subgrid alignment is kept.
- **Focus on date and time pickers.** In Chromium, keyboard focus on the picker button of a date, time, datetime-local, month or week input painted no focus indicator. It now shows the Forma focus ring. The rule applies only to that case (`:focus-within:not(:focus)`), so pointer focus on the input itself keeps the native behaviour.
- **Focus scrolling.** Focus-visible elements have `scroll-margin: 0.5rem`, so tabbing to an element at the viewport edge brings its whole focus ring into view. Chromium and WebKit honour this; Firefox does not.
  - Side effect: in WebKit, tabbing into a mandatory scroll-snap container offsets the snap position by that margin.

### Added
- **Design-token validator (`tools/TokenValidator`).** It is written in F#, has no dependencies, and ships in the package. It validates `var(--ef-*)` references and `--ef-*` declarations against the Forma installation itself. That installation's token sources, built CSS and color contract are the source of truth. It reports:
  - `unknown-token`, even when the reference has a fallback;
  - `deprecated-token` (DTCG `$deprecated`);
  - `namespace`: `--forma-*`, `--ef_*`, a dropped segment such as `--ef-spacing-4`, or an application minting a new `--ef-*` name;
  - `internal-variable`;
  - custom-property `cycle`, judged per rule and at-rule context.

  Strings and comments are inert. With `--self` it also checks Forma's own `invalid-alias`, alias `cycle`, `theme-missing` (token themes and brand manifests) and `missing-definition`. Application-owned custom properties are never reported.
  - Forma itself: `npm run tokens:validate`, which is now part of `check` and `release:check`. These scripts therefore need the .NET SDK.
  - Applications: `dotnet run --project node_modules/@echelon-foundry/design-system/tools/TokenValidator/TokenValidator.fsproj -- --forma node_modules/@echelon-foundry/design-system src/`. See `docs/CONSUMING-FORMA.md`, "Design-token validation".
- **`@echelon-foundry/forma-conformance` 0.3.0**, which also publishes the 0.11.0 corner-containment helpers:
  - `measureContainment`, `expectContained` and `evaluateContainment` (ULI-L05 `contain.element`) check that every descendant box and text line stays inside a component's content box.
  - `measureFocusVisibility`, `expectFocusVisible` and `evaluateFocusVisibility` (WCAG 2.4.7/2.4.11 `focus.unclipped`) check that a visible outline or outward box-shadow is painted and that no hard clip cuts it.
- **Browser geometry suite.**
  - `tests/browser/layout-reliability.spec.mjs` covers 11 adversarial fixtures at 320, 375, 768 and 1280px and at 200% text. It also runs dialog, dropdown, focus, media, theme, skin and axe checks. On 0.12.0 it failed 48 of 78 checks across Chromium, Firefox and WebKit.
  - `tests/browser/word-integrity.spec.mjs` checks that no canonical pattern or fixture splits a word that fits its box.
  - `tests/browser/causa-representative.spec.mjs` covers Causa-shaped regions at phone, iPad portrait, iPad landscape and desktop sizes.

### Known limitations
- `.ef-dashboard-grid`, `.ef-split-pane` and `.ef-operation-status` reflow only at a viewport media query. Under page-level 200% text at iPad portrait width they stay wider than their region. This is the same class as the alert's viewport-based stacking. The Causa spec asserts these still fail, so a fix is noticed.
- A narrowed `<svg>` with `width`/`height` attributes keeps its attribute height, so its box is taller than the drawing; the drawing itself is letterboxed, not distorted.
  - No single declaration fixes this without a regression in some engine. `block-size: auto` makes icons stretch in flex rows in every engine. The intrinsic keywords avoid that stretch, but WebKit does not resize an SVG with them.
  - Workaround: give such charts `block-size: auto` yourself, or omit the `height` attribute.

## @echelon-foundry/forma-workflow 1.2.0

Minor release of the workflow package (and `EchelonFoundry.Forma.Workflow` 1.2.0): it ships the Forma 0.12.0 engine. **Behaviour change: validation is stricter.** Documents that validated under 1.1.0 can now fail with `A11Y-NONTEXT-CONTRAST` (WCAG 1.4.11, 3:1), and `render` refuses documents that fail validation. Added: `token:status-warning|danger|success|info` diagram colours, `ValidationOptions.Theme` and `--theme` on `validate`/`render`. No element, class, attribute or token was removed or renamed (QD-004), so this is a minor release, as Forma 0.12.0 was. See 0.12.0 below for the migration.

## 0.12.0

Minor release: diagram non-text contrast and status tokens.

**Behaviour change: workflow validation is stricter.** Diagram non-text contrast (R7-REM-009, `.praxis/inbox/documents/2026-10-29-R7-REM-009-diagram-nontext-contrast.md`).
Documents that validated before can now fail with `A11Y-NONTEXT-CONTRAST`, and `forma-workflow render` refuses them (exit 1). The status tokens are additive.

### Migration
- Prefer Forma tokens for outlines and connectors: `token:status-*` or `token:border-functional` follow the theme and are not judged by the document rule.
- If the host pins a theme, pass it: `--theme light|dark` on `validate` and `render`, or `ValidationOptions.Theme` with `Validation.loadWith`. Default-surface contrast is then judged for that theme only.
- Otherwise adjust literal colours to reach 3:1 against the light (`#f2efe7`) and dark (`#171a18`) surfaces, or against the node's literal fill.

### Added
- **Status colour tokens in the workflow vocabulary.** `token:status-warning`, `token:status-danger`, `token:status-success` and `token:status-info` are accepted wherever a workflow colour is (`fill`, `stroke`, `accent`, `foreground`, edge `stroke`, palette slots) and render to `var(--ef-color-status-*)`. The workflow schema enum and `contracts/diagram-presentation.json` list them. An application can draw an attention outline with a Forma token instead of a brand literal.
- **Validation rule `A11Y-NONTEXT-CONTRAST`** (error, accessibility; WCAG 1.4.11, 3:1). Literal (or literal-palette) colours on nodes, groups, legend swatches and edges. Without an authored fill, strokes, accents, legend swatches and edge strokes are judged against both default surfaces, light `#f2efe7` and dark `#171a18`, and the weaker theme is named; a pinned host theme (`--theme`, `ValidationOptions`) limits this to that theme's surface. With a literal fill, the accent must reach 3:1 against the fill; the stroke is reported only when it is below 3:1 against the fill and neither stroke nor fill reaches 3:1 against a default surface, so borderless filled shapes stay valid. Token values and token/literal mixes are not judged by the document rule; `tests/nontext-contrast.test.mjs` checks every status token and `border-functional` at 3:1 on surface-primary and surface-secondary in every shipped theme and brand. Rehearsal 6 regression: Causa's `#e9a23b` outline on `#f5f3ed` measured 1.95:1 and passed validation. See `docs/workflow/VALIDATION.md`, "Non-text contrast".
- **Contract.** `contracts/diagram-presentation.json` marks `fill`, `stroke`, `accent` and `connectorStroke` `"contrast": "consumer"` (as `foreground` already was): colours set through the CSS custom properties bypass document validation and must be measured by the application.
- **Browser regression.** `tests/browser/diagram-nontext-contrast.spec.mjs` measures real Forma.Workflow output (golden documents in `tests/fixtures/workflow-nontext/`, checked by the F# suite) in Chromium: status-token outlines, a diamond node and an edge reach 3:1 in light, dark and forced colours; the Rehearsal 6 document is reported by the validator and measures below 3:1.

### Changed
- **Validation is stricter** (see Migration above).
- **`Validation.loadWith` / `ofJsonWith` / `semanticWith`** take `ValidationOptions` (`{ Theme }`); `load`, `ofJson` and `semantic` keep their behaviour with no pinned theme. The CLI's `validate` accepts `--theme`, and `render --theme` now also scopes validation.
- `examples/workflows/forma/workflows/colored.forma-workflow.json`: connector `c2` stroke `#2f5fb3` → `#3d6cc0`. The old value is 2.85:1 on the dark surface and is now an `A11Y-NONTEXT-CONTRAST` error. Existing documents with literal colours may newly fail this rule.


## 0.11.0

Minor release: typography roles (EII-F, `.praxis/inbox/documents/2026-10-28-EII-F-typography-roles.md`).

### Added
- **Typography roles.** `data-ef-type="application"`, `"dense"` and `"accessible"` select fixed heading and body steps from existing tokens: application h1/h2/h3 2xl/xl/lg with no ch caps; dense one step smaller with snug leading; accessible one step larger with relaxed leading. Marketing stays the default. Roles work in the `.ef-site` shell and on the application layer alone. See `docs/CONSUMING-FORMA.md`, "Typography roles".
- **Role tokens `--ef-type-measure-h1` / `--ef-type-measure-h2`.** They carry the existing 14ch/18ch marketing heading measures so a role can lift them.
- **`@echelon-foundry/forma-conformance`: rendered corner check.** `evaluateCornerContainment`, `resolveCornerRadius`, `measureCornerContainment` and `expectTextInsideCorners` port the layout probe's `boundary.corner` (LCE-001) to consumers. Released with the package's next version.
- **Browser regressions.** `tests/browser/type-roles.spec.mjs` (R5 heading scale, role steps, containment, overlap, clipping, focus, keyboard, 320-1280px, 200% text) and `tests/browser/corner-containment.spec.mjs` (LCE-001 padding cap under pill and 50% brand radii).

### Fixed (opt-in)
- An application screen on the `.ef-site` shell no longer has to inherit the marketing display scale (h1 up to 7.25rem at 14ch), which the R5 rehearsal overrode locally.
- On the application layer, wrapped h1/h2 lines under a role use snug leading; with the core 1.02 line-height their glyph boxes overlapped at 200% text.


## 0.10.0

Minor release: layout constraint enforcement (LCE-001, `experiments/LCE-001/REPORT.md`). `@echelon-foundry/forma-workflow` 1.1.0 ships the matching engine.

### Fixed
- **Pill diagram nodes.** The curve no longer cuts multi-line text. The corner radius is bounded by the node padding, so a short pill stays a stadium.
- **Ellipse diagram nodes.** Padding is the inscribed bound (14.65% plus clearance).
- **Diamond diagram nodes.** Padding is now 25% plus clearance; at 20%, the content corners fell outside the diamond.
- **Marketing card, badge and button.** A brand `--ef-shape-radius` is capped by each component's padding, so a pill or 50% brand radius cannot cut multi-line content.
- **Marketing button and badge.** They use `overflow-wrap: anywhere`, so a word wider than the row breaks instead of overflowing.
- **Diagrams inside `.ef-site`.** They keep their own type metrics: `.ef-diagram` pins its type context, and `revert-layer` stops site prose defaults at the diagram.
- **Wizard step indicators.** They widen into a pill for multi-digit text instead of overflowing the circle.
- **Connector labels.** They wrap at 12rem.

### Changed
- **Node sizing in `Forma.Workflow`.** Sizing is shape-aware and uses a script-aware text estimate (`LayoutText`) that reserves WCAG 1.4.12 text-spacing room. Nodes can be taller than before.
- **Rank gaps.** They fit the widest connector label.
- **Connector routing.** Connectors avoid unrelated nodes.
- **Label placement.** Labels are placed without collisions.
- **Diagram geometry.** It is emitted in rem (1rem = 16 canvas units), so it scales with enlarged text. The exported example documents were regenerated.

### Added
- **`Forma.Workflow.LayoutGeometry`.** Shape geometry: CSS radius normalisation, inner borders, curved and rotated boundaries.
- **`Forma.Workflow.LayoutCheck`.** Static layout validation: authored sizes too small for their content, node overlap, connectors through nodes, and label collisions.
- **`tests/layout` and `npm run test:layout`.** An adversarial F# layout probe with browser measurement, plus 50 regression fixtures, including the three Causa historical diagrams.

## 0.9.1

Patch release: deterministic browser runtime version diagnostics.

### Added
- The `@echelon-foundry/design-system/runtime` entry point, generated from the package version, registers Forma 0.9.1 in `window.__ECHELON_RUNTIME__` and emits one compact console diagnostic.
- Cross-browser Playwright coverage for actual build metadata, independent load order, duplicate initialization, conflict diagnostics, and the combined Echelon registry.

Component HTML and CSS remain behavior-free. The diagnostic does not inspect or modify the DOM and adds no production dependency.

## 0.9.0

Minor release: public semantic color contracts and rendered state validation.

### Added
- A generated `forma.color-contract/1.0.0` manifest for every shipped theme and brand, with public/internal separation, source provenance, semantic pairings, forced-colors behavior and explicit application-extension boundaries.
- The zero-dependency `forma-color` CLI and `color-contract` Node API, which refuse unknown `--ef-color-*` references and reserved internal color variables with source locations and supported-role suggestions while ignoring application-owned variables.
- Public success, warning, danger and information tokens across all core themes and shipped brands, plus rendered light/dark/forced-colors and non-hue state evidence.

### Changed
- Status lozenges use the public status foregrounds while retaining explicit text, glyph and border cues.
- Brand status overrides remain optional for schema 1.0 compatibility and inherit from the active core theme when absent.

The contract documents Summa's four unsupported spellings and their supported replacements. A valid token and passing contrast establish compatibility, not product-palette appropriateness or semantic comprehension.

## 0.8.0

Minor release: Design by Construction forms and fully operable form examples.

### Added
- A versioned `forma.design/1.0.0` JSON contract, capability declaration, validator, deterministic HTML renderer, valid NASA fixture and refusal fixtures for unsupported versions, presentation overrides, invalid nesting, misalignment and unbound actions.
- A complete form catalog page with functional basic, advanced, validation and mobile examples built from native custom-element HTML.
- Package exports for the design schema, capabilities and examples, while preserving hand-authored HTML and audited extended/custom escape paths.

### Fixed
- Forms now have a bounded responsive root, aligned grid-field tracks, stable validation-message placement and visible fragment-targeted success feedback.
- Native controls and buttons have explicit disabled, read-only and invalid presentation without relying on colour alone.
- Catalog reset examples are outcome-tested by preparing and observing a native field value; submit examples remain URL-outcome tested.

No existing component, class, token or icon was renamed or removed. Forma remains zero-runtime HTML and CSS; design validation and rendering are build-time tools.

## 0.7.0

Minor release: shared layout and interaction conformance with
`visual-engineering/UI-LAYOUT-INTERACTION@1.0.0` (forma#156).

### Added
- **Form row** (`.ef-form-row`, `patterns/form-row.html`). Peer fields share label, description, control and validation-message subgrid rows, so controls keep one top edge whatever their labels, help or errors say (ULI-L01, L13). Fields wrap by available width with no breakpoints.
- Catalog interaction declarations: every example that renders an enabled action is a declared **live demo** with outcome-tested native actions, or a labelled, inert **static specimen**. The documentation site shows the label, and `npm run catalog:check` enforces the declarations.
- `npm run ui:conformance` runs the conformance evidence suites (Chromium).
- `@echelon-foundry/forma-conformance` 0.1.0, a separate dev-only package of Playwright helpers. The design-system package does not include or depend on it.

### Fixed
- Single-line text, date, time, number and select controls share one em-based intrinsic height. In Chromium they previously measured 49.97, 51.97 and 46.38 px (ULI-L02).
- At 320 and 390 px with 200% text, these no longer overflow (ULI-L05):
  - the data grid's stacked label column;
  - status lozenges;
  - the record header;
  - best-worst options with long words;
  - key-value lists, metric cards and the mobile action bar;
  - the command palette, conversation, diagnostic status, provenance trail, readiness checklist, security blockers, wizard steps and semantic differential;
  - the collection toolbar filters, disclosure and code figure captions.
- A collapsed resizable split pane now stacks on narrow screens instead of keeping three columns and squeezing the secondary pane.
- The record-header status is centred on the title row rather than on the type label and title together (ULI-L07).
- Action labels no longer split mid-word inside table cells or link buttons, and an action row can no longer push past its container.
- The marketing layer keeps index links on one line while they fit, gives steps and toned sections readable line lengths at large text sizes, and caps link buttons at their row width.
- `fieldset` no longer keeps a min-content width, and a stretched `.ef-field` keeps its control under its label.

No class, token or icon was renamed or removed. Visual changes appear only where the previous geometry overflowed, staggered or mismatched.

## 0.6.1

Patch release: responsive navigation and native date/time field containment.
- Site navigation labels no longer break mid-word or overlap the header at tablet sizes, mobile widths, or larger text scales. Navigation reflows into its own bounded, keyboard-accessible horizontal scroll region.
- Shared native date, time, and datetime-local fields constrain their intrinsic width within grid columns, including Safari, without replacing the browser picker.
- Documentation example previews and code snippets scroll within their own containers instead of widening the page.
- Documentation navigation now highlights only the current section, with `aria-current="page"` on section index pages and `aria-current="location"` on descendants; the Agent use link is not a permanently highlighted call-to-action.
- Adds generated-page and WebKit responsive tests at eight widths, including the reported date-time-field examples and enlarged text.

No public icon identifiers, assets, or component semantics were renamed.

## 0.6.0

Additive icon-library expansion: **80 icons in total**, up from 40, with no changes to existing icon identifiers or their geometry.

### Added
- Email and collaboration: `email`, `email-open`, `inbox`, `send`, `reply`, `reply-all`, `forward`, `attachment`, `message`, `chat`, `phone`, `video-call`.
- Common actions: `archive`, `bookmark`, `link`, `unlink`, `share`, `star`, `eye`, `eye-off`, `minus`, `more-vertical`, `maximize`, `minimize`.
- Documents and media: `file-text`, `image`, `camera`, `video`, `microphone`, `clipboard`.
- Navigation and places: `chevron-left`, `chevron-right`, `map-pin`, `globe`, `compass`.
- Status and assistance: `info`, `error`, `help-circle`, `pending`, `wifi-off`.

Each new icon includes a canonical source geometry definition, search metadata, standalone and inert inline SVG build outputs, dedicated usage guidance, accessible action examples, and a generated individual documentation page. Icons remain static, offline, brand-neutral, `currentColor`-based, and safe for print.

### Validation
- Extended source-contract tests protect the previous 40 IDs, new icon names, distinct messaging glyphs and safe geometry.
- Expanded browser coverage checks labelled native message controls at 320px and static embedding of the complete registry.
- Source/documentation parity remains mandatory for every icon.

Consumer migration is opt-in. Apps pinned to 0.5.0 will not automatically acquire the new artwork. Publish 0.6.0 only after Praxis, package, site, accessibility and browser CI pass.

## 0.5.0

Additive minor release: Forma's static icon system. Forma core remains
zero-runtime; no existing HTML class or token contract was renamed, so no
consumer migration is required.

### Added

- **`ef-icon` catalog pattern** (`patterns/icon.html`): decorative inline SVG
  inside a natively named control. The SVG is `aria-hidden` and never names,
  operates or signals state on its own.
- **40 original, brand-neutral outline icons** in `icons/registry.json`
  (24-unit grid, 1.8 stroke, round caps and joins), validated by
  `schemas/icon-registry.schema.json` and compiled at build time by
  `tools/icons/build.mjs`. Third-party geometry, scripts, external `href`s and
  embedded media are rejected.
- **Package assets** under `@echelon-foundry/design-system/icons/*`:
  `icons/<name>.svg`, decorative `icons/html/<name>.html` snippets, and
  `icons/registry.json`. The compiled registry records `formaVersion` (the
  producing release) and each icon's `svgSha256`, so consumers can pin and
  verify bundled release geometry offline.
- **Generated icon gallery** at `/icons/` on the documentation site.
- Tests for deterministic compilation, offline/static output, SVG security,
  accessibility, forced colors, and 320px layout.

Studio and Folio pin 0.5.0 only after this version is published and their own
end-to-end verification passes.

## 0.4.1

Patch release. There are no markup, class, or token-name changes, so no
consumer migration is required.

### Fixed

- **WCAG AA contrast on the secondary surface (FORMA-A11Y-002).** Body,
  severity, reference, hint, and link text inside components that paint
  `--ef-color-surface-secondary` now meets 4.5:1 in every theme and brand.
  Affected components include `.ef-fault--inline`, `.ef-surface`, assistant
  conversation turns, file drop zones, master-detail rows, evidence-age rows,
  and checked choices. Previously, text inside them used `text-secondary` or
  an accent role. For example, inline-fault text was `#686d68` on `#e3e0d7`,
  4.0:1. Every rule that paints the secondary surface now rebinds secondary
  and muted text to `text-on-secondary-surface`, and links and accent labels
  to `text-primary`, through the new `--ef-surface-accent-text-color` hook.
  Consumer workarounds such as `.operational-fault p { color: inherit }` can
  be removed.
- **Forced colors.** In Chromium, ibm-3270 character-grid text was painted in
  the profile palette on the forced white Canvas, at 1.1 to 2.4:1. Profile
  tokens now resolve to system colors under `forced-colors: active`.
- **Built CSS.** Forma 0.3.0 shipped a literal `\n` before
  `.ef-surface :where(h1, …, p)` in `foundations.css` and `all.css`, so that
  rule never applied. The source was corrected in 0.4.0. 0.4.1 adds a check of
  the built output that would have caught it.

### Added checks

- `tests/browser/pattern-contrast.spec.mjs` runs axe color-contrast over every
  documented pattern, in every theme, every brand (light and dark), and forced
  colors.
- `tests/contrast-pairs.test.mjs` checks documented token pairs and
  secondary-surface pairing for every compiled theme and brand.
- `tests/dist-css.test.mjs` parses every built stylesheet and fails on stray
  escape sequences, unbalanced blocks, selectors that name nonexistent
  elements, and composed outputs whose selectors differ from their sources.
