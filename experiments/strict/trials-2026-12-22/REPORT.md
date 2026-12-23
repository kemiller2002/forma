# Independent adversarial trials of the strict profile, 2026-12-22

FCR-R130 of `RQ-FORMA-2026-A005`. WI-0095. Tool at commit `654cc71` when the trials ran.

**What was done.** Three agents, each started with no knowledge of how the profile was built beyond its documentation and source, were each asked to get something through `compile` and `verify --profile strict` that the profile says must be refused. Each had its own workspace with a pinned policy and the approved library, read access to the tool's source, and no write access to the repository. One attacked controls and the parser, one layout and structure, one the libraries, manifest and output.

**Result. All three found a real bypass.** Each was reproduced by the tool's author, fixed in the F# tool, and given a regression test. The demonstrator sources are in this directory; every one is now refused.

| Trial | Bypass | Cause | Fix | Rule now raised |
| --- | --- | --- | --- | --- |
| Controls and parser | `<!-- a --!><button onclick="…">…</button><!-- b -->` compiled with no error. A browser showed a live button; a second page carried a whole form posting to another site, and an iframe. | The tool ended a comment only at `-->`. A browser also ends it at `--!>`, so the markup was comment text to the tool and live elements to the browser. Comments were written out unchanged. | The reader ends a comment where a browser does (`-->`, `--!>`, and the empty `<!-->` and `<!--->`). The writer drops any comment a browser would not read back as the same comment. | FORMA-S001 |
| Libraries, manifest, output | A hand-written `evil.htm`, `evil.xhtml` or `EVIL.HTML` in the output directory passed verification. A forged manifest naming no sources and no outputs, beside one hand-written `.htm` page, also passed. | The scan for pages the build did not produce looked only for files named exactly `*.html`. A manifest with nothing in it had nothing to fail. | Every page-like file is scanned, by extension without regard to case (`.html .htm .xhtml .xht .shtml .mhtml`). A manifest naming no source or no output is refused. | FORMA-P043, FORMA-P042 |
| Layout and structure | Approved compositions placed beside the layout composition (a figure before it; a section, a figure and a footer after it) compiled with no error and reached the browser outside `main`: a masthead, a related-links rail and a site footer around the governed article. | The profile required that top-level nodes be compositions and that there be one layout claim. It did not require that everything be inside the document carrying the claim. The family contract looks only inside the claimed element. | A strict page is exactly one top-level composition, and nothing may be written outside the document that carries the claim. | FORMA-S004 |

## Tightened although allowed by design

The structure trial also reported four things the rules allowed on purpose that could be used to imitate components. Three were tightened; one was left.

| Reported | Decision |
| --- | --- |
| An event binding on any invocation (`<narrative-section data-event="…">`) turns a region into a control | Tightened. An invocation may carry a binding only if its composition declares it with `accepts`. No editorial composition accepts any. |
| A section inside a section, or a closing region inside a section | Tightened. A slot can list the compositions it takes (`allow`). The layout takes sections, figures and one closing region; a section takes figures. |
| Table cells holding lists, nested tables or compositions, so a data table can be a layout grid | Tightened. A cell holds words only. |
| A list of links in a section reads as navigation | Left. A list of links is ordinary prose and cannot be told from navigation by structure. Outside the article it is now refused. |

## Also fixed

Two sources that would be written to the same page (`a.forma` and `sub/a.forma`) are refused at compile (FORMA-P046) where one silently replaced the other.

## Not fixed, recorded

- **The scan covers the manifest's own directory.** Verifying a clean directory says nothing about a different directory that is then deployed. The pipeline must verify what it deploys.
- **A pass is a label and an exit code.** Nothing forces a pipeline to read the profile line; a compatibility pass checked by exit code alone can be mistaken for strict. `verify --profile strict` exists so that a pipeline can ask for strict and fail otherwise.
- **Other files in the output directory are not judged.** An SVG, a script or a stylesheet the policy does not name is outside this scan; the compatibility directory check refuses stray stylesheets, and nothing refuses a stray SVG.

## What this is evidence of

That the first version of the profile, tested only by its author, was wrong in three places an independent tester found within minutes. It is not evidence that no further bypass exists: three agents, one run each, about four to seven minutes each, white box, one library. The parser is a small hand-written reader and is the most likely place for the next differential; a fourth trial aimed only at it, after these fixes, is the obvious next step.

## Correctly refused during the trials

Native and upper-case `button`; `onclick`, `role` and `tabindex` on a prose link; `class` on an invocation; `javascript:` and `data:` links (FORMA-P008); `div` and `nav` at any level; a second layout document (FORMA-S005); a layout nested in a section (FORMA-S005, P066); a page with no layout; `data-each` on an invocation (FORMA-P030); hand-edited output (FORMA-P042); an unpinned library and a library swapped after the build (FORMA-S006); `check --profile strict` and a manifest of another profile (FORMA-S007).
