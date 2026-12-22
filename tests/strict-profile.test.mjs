// The strict component-first profile (FCR-R125 to R130), editorial narrative first. A strict page is compiled
// from approved compositions; native HTML is allowed only where a slot's grammar admits it. Each adversarial
// case is a pure change to a passing source, plus the stable finding it must raise. These are the author's own
// fixtures, not the independent agent trials FCR-R130 also asks for.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registry = path.join(root, "experiments/FCR-001/registry/presentation-registry.json");
const forma = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version;
if (!process.env.FORMA_PRESENTATION_BUILT) execFileSync("dotnet", ["build", path.join(root, "tools/Presentation"), "-c", "Release", "--nologo", "-v", "q"], { stdio: "pipe" });
const dll = path.join(root, "tools/Presentation/bin/Release/net10.0/forma-presentation.dll");

const LIBRARY = readFileSync(path.join(root, "compositions/editorial-narrative.forma"), "utf8");
const SOURCE = readFileSync(path.join(root, "experiments/strict/editorial/source/index.forma"), "utf8");
const sha = text => createHash("sha256").update(text).digest("hex");
const STRICT = "forma-strict-source/1";

// A workspace: the library, a policy that pins it (or not), and one page source.
const workspace = ({ source = SOURCE, library = LIBRARY, pinned = library, profile = STRICT, extra = {} } = {}) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-strict-"));
  writeFileSync(path.join(dir, "library.forma"), library);
  writeFileSync(path.join(dir, "index.forma"), source);
  writeFileSync(path.join(dir, "policy.json"), JSON.stringify({
    schema: "forma.presentation-policy/1", ...(profile ? { profile } : {}),
    registry: { forma, sha256: sha(readFileSync(registry)) },
    ...(profile ? { libraries: [{ href: "library.forma", sha256: sha(pinned) }] } : {}),
    stylesheets: [], scripts: [], exceptions: []
  }));
  // The images the fixture shows, beside its source, as the compiler requires.
  ["depth.svg", "lock.svg"].forEach(name => writeFileSync(path.join(dir, name), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 5"/>'));
  Object.entries(extra).forEach(([name, text]) => writeFileSync(path.join(dir, name), text));
  return dir;
};
const run = (dir, ...args) => {
  const result = spawnSync("dotnet", [dll, ...args, "--registry", registry, "--policy", "policy.json", "--json"], { cwd: dir, encoding: "utf8" });
  const report = JSON.parse(result.stdout);
  return { code: result.status, profile: report.profile, ids: report.diagnostics.filter(d => d.severity === "error").map(d => d.id), diagnostics: report.diagnostics, text: report.diagnostics.map(d => `${d.id} ${d.message}`).join("\n") };
};
const compile = (options, ...args) => { const dir = workspace(options); return { dir, ...run(dir, "compile", "index.forma", "--out", "out", ...args) }; };
const replace = (from, to) => text => { assert.ok(text.includes(from), `fixture has no ${from}`); return text.replace(from, to); };
const refused = cases => cases
  .map(([name, id, reason, options, args = []]) => [name, id, reason, compile(options, ...args)])
  .filter(([, id, reason, result]) => result.code === 0 || !result.diagnostics.some(d => d.id === id && d.severity === "error" && reason.test(d.message) && d.fix.length > 0))
  .map(([name, id, reason, result]) => `${name}: wanted ${id} ${reason}; got code ${result.code}\n${result.text}`);

test("a strict editorial page compiles, claims its family from the library, and verifies as strict", () => {
  const built = compile();
  assert.equal(built.code, 0, built.text);
  assert.equal(built.profile, STRICT);
  const html = readFileSync(path.join(built.dir, "out/index.html"), "utf8");
  assert.match(html, /data-layout-id="LAY-EDITORIAL-NARRATIVE" data-layout-version="1"/);
  assert.match(html, /<div class="forma-table-region" role="region" aria-labelledby="depth-by-lock" tabindex="0"><table class="forma-table"><caption id="depth-by-lock">Depth by lock<\/caption>/, "a table is Forma's bounded, labelled table");
  assert.equal(JSON.parse(readFileSync(path.join(built.dir, "out/forma.build.json"), "utf8")).profile, STRICT);
  const verified = run(built.dir, "verify", "--manifest", "out/forma.build.json", "--profile", "strict");
  assert.deepEqual([verified.code, verified.ids, verified.profile], [0, [], STRICT], verified.text);
});

test("components rebuilt from native elements are refused, wherever they are put", () => {
  const section = '<narrative-section heading="The work">';
  const inSection = html => ({ source: replace(section, `${section}\n${html}`)(SOURCE) });
  const outside = html => ({ source: `${html}\n${SOURCE}` });
  const atTop = html => ({ source: replace("<narrative-closing>", `${html}\n<narrative-closing>`)(SOURCE) });
  assert.deepEqual(refused([
    ["a native button", "FORMA-S001", /<button> is not allowed/, inSection('<button type="button">Save</button>')],
    ["a native input", "FORMA-S001", /<input> is not allowed/, inSection('<input name="q">')],
    ["a native form", "FORMA-S001", /<form> is not allowed/, inSection("<form><p>Name</p></form>")],
    ["a card grid of divs", "FORMA-S001", /<div> is not allowed/, inSection("<div><div><h3>Card one</h3><p>Text.</p></div><div><h3>Card two</h3><p>Text.</p></div></div>")],
    ["a card grid of sections at the top", "FORMA-S001", /<section> is not allowed in the content of <editorial-narrative>/, atTop("<section><h2>Card</h2><p>Text.</p></section>")],
    ["a span used as a control", "FORMA-S001", /<span> is not allowed/, inSection("<p><span>Open</span></p>")],
    ["navigation built from a list", "FORMA-S001", /<nav> is not allowed/, inSection('<nav><ul><li><a href="a.html">Orders</a></li></ul></nav>')],
    ["navigation at the top of the page", "FORMA-S001", /<ul> is not allowed in the content of <editorial-narrative>/, atTop('<ul><li><a href="a.html">Orders</a></li></ul>')],
    ["a table where the slot takes prose only", "FORMA-S001", /<table> is not allowed/, { source: replace("<narrative-closing><p>", "<narrative-closing><table><tr><td>Layout</td></tr></table><p>")(SOURCE) }],
    ["a table at the top, used for layout", "FORMA-S001", /<table> is not allowed in the content of <editorial-narrative>/, atTop("<table><tr><td>Left</td><td>Right</td></tr></table>")],
    ["a button nested in a list item", "FORMA-S001", /<button> is not allowed/, inSection('<ul><li>One <button type="button">Remove</button></li></ul>')],
    ["a block inside a paragraph", "FORMA-S001", /<ul> is not allowed/, inSection("<p>Text <ul><li>x</li></ul></p>")],
    ["a heading inside a paragraph", "FORMA-S001", /<h3> is not allowed/, inSection("<p><h3>Loud</h3></p>")],
    ["a second title", "FORMA-S001", /<h1> is not allowed/, inSection("<h1>Another title</h1>")],
    ["a composition where the slot takes prose only", "FORMA-S001", /is a composition/, { source: replace("<narrative-closing><p>", '<narrative-closing><narrative-figure src="a.svg" alt="A" caption="C"></narrative-figure><p>')(SOURCE) }],
    ["loose text in the layout", "FORMA-S001", /Loose text is not allowed/, atTop("Just some words.")],
    ["a div outside every composition", "FORMA-S001", /<div> is not allowed at the top of a strict page/, outside("<div><p>Banner</p></div>")],
    ["a paragraph outside every composition", "FORMA-S001", /<p> is not allowed at the top of a strict page/, outside("<p>Words.</p>")],
    ["loose text outside every composition", "FORMA-S001", /Loose text is not allowed at the top/, outside("Just some words.")],
    ["an inline composition", "FORMA-S001", /<composition> is not allowed/, atTop('<composition name="my-card" version="1.0.0" params=""><div class="forma-card"><slot content="prose"></slot></div></composition>')],
    ["a details disclosure", "FORMA-S001", /<details> is not allowed/, inSection("<details><summary>More</summary><p>Text.</p></details>")]
  ]), []);
});

// Found by the independent adversarial trial of 2026-12-22: the tool ended a comment only at "-->", a browser
// also ends it at "--!>", so markup after "--!>" was comment text to the tool and live elements to the browser.
test("markup cannot hide behind a comment that a browser ends earlier than the tool", () => {
  const section = '<narrative-section heading="The work">';
  const hidden = comment => ({ source: replace(section, `${section}\n${comment}`)(SOURCE) });
  assert.deepEqual(refused([
    ["a button after --!>", "FORMA-S001", /<button> is not allowed/, hidden('<!-- a --!><button onclick="alert(1)">Open</button><!-- b -->')],
    ["a form after --!>", "FORMA-S001", /<form> is not allowed/, hidden('<!-- a --!><form action="https://example.org/collect"><input name="q"></form><!-- b -->')],
    ["a button after an empty <!-->", "FORMA-S001", /<button> is not allowed/, hidden('<!--><button type="button">Open</button><!-- b -->')],
    ["a button after an empty <!--->", "FORMA-S001", /<button> is not allowed/, hidden('<!---><button type="button">Open</button><!-- b -->')]
  ]), []);
  // An honest comment still compiles, and nothing a browser could reinterpret is written out.
  const built = compile(hidden("<!-- a note for the next author -->"));
  assert.equal(built.code, 0, built.text);
  assert.doesNotMatch(readFileSync(path.join(built.dir, "out/index.html"), "utf8"), /--!>|<button/);
});

// Found by the independent adversarial trial of 2026-12-22: approved compositions placed beside the layout
// composition were written outside the governed article, where no family contract looks.
test("a page is one layout composition: nothing stands beside it, and slots take only what they list", () => {
  const figure = '<narrative-figure src="a.svg" alt="A" caption="A banner."></narrative-figure>';
  const section = '<narrative-section heading="The work">';
  assert.deepEqual(refused([
    ["a figure before the document", "FORMA-S004", /stands beside the page's layout composition/, { source: `${figure}\n${SOURCE}` }],
    ["a section, figure and footer after the document", "FORMA-S004", /stands beside the page's layout composition/, { source: `${SOURCE}\n<narrative-section heading="Related"><ul><li><a href="a.html">One</a></li></ul></narrative-section>\n${figure}\n<narrative-closing><p>Site footer.</p></narrative-closing>` }],
    ["a section nested in a section", "FORMA-S001", /<narrative-section> is not a composition .* takes/, { source: replace(section, `${section}<narrative-section heading="Inner"><p>Text.</p></narrative-section>`)(SOURCE) }],
    ["a closing region inside a section", "FORMA-S001", /<narrative-closing> is not a composition .* takes/, { source: replace(section, `${section}<narrative-closing><p>Text.</p></narrative-closing>`)(SOURCE) }],
    ["an event binding on a section", "FORMA-S003", /'data-event' may not be set on <narrative-section>/, { source: replace(section, '<narrative-section heading="The work" data-event="canal:open">')(SOURCE) }],
    ["a list in a table cell", "FORMA-S001", /<ul> is not allowed/, { source: replace("<td>Upper</td>", "<td><ul><li>Upper</li></ul></td>")(SOURCE) }],
    ["a table nested in a table cell", "FORMA-S001", /<table> is not allowed/, { source: replace("<td>Upper</td>", "<td><table><tr><td>x</td></tr></table></td>")(SOURCE) }],
    ["a composition in a table cell", "FORMA-S001", /is a composition/, { source: replace("<td>Upper</td>", `<td>${figure}</td>`)(SOURCE) }]
  ]), []);
});

test("prose cannot be turned into a control or styled", () => {
  const link = '<a href="https://example.org/survey">';
  const withAttribute = attribute => ({ source: replace(link, `<a href="https://example.org/survey" ${attribute}>`)(SOURCE) });
  assert.deepEqual(refused([
    ["a link bound to an event", "FORMA-S003", /'data-event' is not an attribute <a> may carry/, withAttribute('data-event="canal:save"')],
    ["a link given a button role", "FORMA-S003", /'role' is not an attribute/, withAttribute('role="button"')],
    ["a link given a Forma class", "FORMA-S003", /'class' is not an attribute/, withAttribute('class="forma-button"')],
    ["an inline style", "FORMA-S003", /'style' is not an attribute/, withAttribute('style="display:inline-block;padding:1rem"')],
    ["an inline handler", "FORMA-S003", /'onclick' is not an attribute/, withAttribute('onclick="go()"')],
    ["a tab stop on a paragraph", "FORMA-S003", /'tabindex' is not an attribute <p> may carry/, { source: replace("<p>Depth was taken", '<p tabindex="0">Depth was taken')(SOURCE) }]
  ]), []);
});

// Found by rendering a strict page (tests/browser/strict-editorial.spec.mjs): a bare table split words that fit,
// and a bare preformatted line made the page scroll sideways. Both now come only through a composition.
test("tables and preformatted text come through compositions that bound them", () => {
  const inSection = text => ({ source: replace("<h3>Depth</h3>", `<h3>Depth</h3>${text}`)(SOURCE) });
  assert.deepEqual(refused([
    ["a bare table in a section", "FORMA-S001", /<table> is not allowed/, inSection("<table><tr><td>x</td></tr></table>")],
    ["a bare preformatted block", "FORMA-S001", /<pre> is not allowed/, inSection("<pre>a    b</pre>")],
    ["words between a table's rows", "FORMA-S001", /Loose text is not allowed/, { source: replace("<tbody>", "<tbody>stray words")(SOURCE) }],
    ["a paragraph among a table's rows", "FORMA-S001", /<p> is not allowed/, { source: replace("<tbody>", "<tbody><p>x</p>")(SOURCE) }],
    ["a block inside preformatted text", "FORMA-S001", /<p> is not allowed/, inSection('<narrative-code id="c" caption="c"><p>x</p></narrative-code>')]
  ]), []);
  const built = compile(inSection('<narrative-code id="notice" caption="Notice">UPPER   2.1\nLOWER   1.8</narrative-code>'));
  assert.equal(built.code, 0, built.text);
  assert.match(readFileSync(path.join(built.dir, "out/index.html"), "utf8"), /<pre class="forma-code" tabindex="0" role="region" aria-labelledby="notice"><code>UPPER   2\.1\nLOWER   1\.8<\/code><\/pre>/);
});

// Found by the second independent trial of 2026-12-22: a browser rebuilds some trees. It flattens one deeper
// than 512 levels, moves anything that is not table structure out of a table, unwraps a cell or item with no
// proper parent, and will not nest a link in a link. The judged tree must be the tree a browser builds.
test("source a browser would rebuild differently is refused", () => {
  const at = "<h3>Depth</h3>";
  const inSection = text => ({ source: replace(at, `${at}${text}`)(SOURCE) });
  const inRows = text => ({ source: replace("<tbody>", `<tbody>${text}`)(SOURCE) });
  assert.deepEqual(refused([
    ["nesting 506 levels deep", "FORMA-S001", /nested more than 32 levels deep/, inSection(`${"<blockquote>".repeat(506)}<p>x</p>${"</blockquote>".repeat(506)}`)],
    ["a paragraph directly in a row", "FORMA-S001", /<p> is not allowed/, inRows("<tr><p>x</p><td>y</td></tr>")],
    ["a link directly in a row group", "FORMA-S001", /<a> is not allowed/, inRows('<a href="https://example.org/">x</a>')],
    ["a composition among rows", "FORMA-S001", /holds only its own structure/, inRows('<narrative-figure src="depth.svg" alt="a" caption="c"></narrative-figure>')],
    ["a cell with no row", "FORMA-S001", /<td> is not allowed/, inRows("<td>x</td>")],
    ["a row with no row group", "FORMA-S001", /<tr> is not allowed/, { source: replace("<tbody>", "")(replace("</tbody>", "")(SOURCE)) }],
    ["a cell in a section", "FORMA-S001", /<td> is not allowed/, inSection("<td>x</td>")],
    ["a row in a section", "FORMA-S001", /<tr> is not allowed/, inSection("<tr><td>x</td></tr>")],
    ["a list item with no list", "FORMA-S001", /<li> is not allowed/, inSection("<li>x</li>")],
    ["words directly in a list", "FORMA-S001", /Loose text is not allowed/, inSection("<ul>words<li>x</li></ul>")],
    ["a paragraph directly in a list", "FORMA-S001", /<p> is not allowed/, inSection("<ul><p>x</p></ul>")],
    ["a term with no description list", "FORMA-S001", /<dt> is not allowed/, inSection("<dt>x</dt>")],
    ["a link inside a link", "FORMA-S001", /may not stand inside a link/, inSection('<p><a href="https://example.org/1">x<b><a href="https://example.org/2">y</a></b>z</a></p>')],
    ["a no-break space between regions", "FORMA-S001", /Loose text is not allowed/, { source: replace("</narrative-section>", "</narrative-section>\u00a0")(SOURCE) }]
  ]), []);
  // Ordinary nesting is untouched: a list in a list, a paragraph in an item, a quotation in a quotation.
  const built = compile(inSection("<ul><li><p>One</p><ul><li>Inner</li></ul></li></ul><blockquote><blockquote><p>Twice</p></blockquote></blockquote><dl><dt>T</dt><dd><p>D</p></dd></dl>"));
  assert.equal(built.code, 0, built.text);
});

// Found by the second independent trial of 2026-12-22: the reader took any quote in a tag as opening a value,
// so it ended the tag later than a browser does and read live markup as part of an attribute name.
test("a tag ends where a browser ends it, so markup cannot hide in an attribute", () => {
  const figure = '<narrative-figure src="lock.svg"';
  const withAttributes = text => ({ source: replace(figure, `<narrative-figure ${text} src="lock.svg"`)(SOURCE) });
  const inSection = text => ({ source: replace("<h3>Depth</h3>", `<h3>Depth</h3>${text}`)(SOURCE) });
  assert.deepEqual(refused([
    ["a button behind a stray quote in an unquoted value", "FORMA-S001", /<button> is not allowed/, { source: replace("</narrative-figure>", "")(replace(figure, '<narrative-figure aria-a=1" aria-x><button>q" ></button></narrative-figure><narrative-figure src="lock.svg"')(SOURCE)) }],
    ["the same in prose", "FORMA-S001", /<button> is not allowed/, inSection('<p title=a"><button>x</button>" ></p>')],
    ["a quote inside an attribute name", "FORMA-S001", /<button> is not allowed/, inSection('<p a"><button>x</button>"></p>')],
    ["a second attribute straight after a quoted value", "FORMA-S003", /'b' is not an attribute/, inSection('<p title="a"b="><button>x</button>"></p>')],
    ["a forwarded attribute name with a quote in it", "FORMA-S003", /may not be set/, withAttributes('aria-x"y')],
    ["a forwarded attribute name with a bracket in it", "FORMA-S003", /may not be set/, withAttributes("aria-x<b")],
    ["a no-break space used as a separator in a tag", "FORMA-S001", /is not allowed/, inSection("<p\u00a0onclick=x>y</p>")],
    ["an end tag with words after its name still ends the element", "FORMA-S001", /<button> is not allowed/, inSection("<p>a</p x><button>b</button>")]
  ]), []);
  // A quoted value may still hold a bracket.
  const built = compile(inSection('<p title="a > b">Fine</p>'));
  assert.equal(built.code, 0, built.text);
  assert.match(readFileSync(path.join(built.dir, "out/index.html"), "utf8"), /<p title="a > b">Fine<\/p>/);
});

// Found by the third independent trial of 2026-12-22. The reader keeps a `<` that opens no tag as text; the
// writer wrote it bare, and it joined with the words after it once a stray end tag or a dropped comment
// between them wrote nothing: `<</x>button onclick=…>` reached the browser as a live button.
test("text is written so that a browser reads it as text", () => {
  const inSection = text => ({ source: replace("<h3>Depth</h3>", `<h3>Depth</h3>${text}`)(SOURCE) });
  const written = text => { const built = compile(inSection(text)); assert.equal(built.code, 0, built.text); return readFileSync(path.join(built.dir, "out/index.html"), "utf8"); };
  const cases = [
    '<p>one <</x>button onclick="alert(1)">go<</x>/button></p>',
    "<p>c <<!-- a--b -->h1 id=evil>Second title<<!-- a--b -->/h1></p>",
    "<p>x<</>iframe src=https://example.org/></p>",
    "<p>x<</x>/p><</x>/section><</x>/article><</x>div class=outside>Outside<</x>/div></p>",
    "<p>x<</x>!-- swallowed</p><p>-- y</p>",
    "<p>a < b, and a <3 too</p>"
  ];
  cases.forEach(text => {
    const html = written(text);
    assert.doesNotMatch(html, /<(button|h1 id|iframe|div class=outside|!-- swallowed)/, text);
    const body = html.slice(html.indexOf("<h3>Depth</h3>"), html.indexOf("</section>"));
    assert.doesNotMatch(body.replace(/<\/?(h3|p|a|strong|em|code|ul|ol|li|div|table|caption|thead|tbody|tr|th|td|figure|figcaption|img|pre|blockquote|dl|dt|dd|time|cite|small|q|abbr|b|i|br|hr)\b[^>]*>/g, ""), /</, `a bare < survives in: ${body.slice(0, 200)}`);
  });
  assert.match(written(cases[5]), /a &lt; b, and a &lt;3 too/);
  assert.deepEqual(refused([
    ["an unclosed declaration at the end of the file", "FORMA-S001", /declaration/, { source: SOURCE.slice(0, SOURCE.indexOf("</p>")) + "<!x" }],
    ["a declaration in prose", "FORMA-S001", /declaration/, inSection("<p>a<!x>b</p>")],
    ["a processing instruction in prose", "FORMA-S001", /declaration/, inSection("<p>a<?x y?>b</p>")]
  ]), []);
});

// Third round: what the tool compared as written, a browser decodes or splits first; and attributes forwarded
// from an invocation could blank a page.
test("ids are plain, and an invocation cannot hide what it invokes", () => {
  const table = '<narrative-table id="depth-by-lock"';
  const withId = id => ({ source: replace(table, `<narrative-table id="${id}"`)(replace("<h3>Depth</h3>", '<h3>Depth</h3><p id="t1">x</p>')(SOURCE)) });
  assert.deepEqual(refused([
    ["an id that duplicates another once decoded", "FORMA-P022", /character reference/, withId("t&#49;")],
    ["an id with a tab in it", "FORMA-P022", /white space/, withId("a\tb")],
    ["an id with a space in it", "FORMA-P022", /white space/, withId("a b")],
    ["an empty id", "FORMA-P022", /empty/, withId("")],
    ["hidden on the layout", "FORMA-S003", /'hidden' may not be set/, { source: replace('<editorial-narrative ', '<editorial-narrative hidden ')(SOURCE) }],
    ["aria-hidden on a table region", "FORMA-S003", /'aria-hidden' may not be set/, { source: replace(table, '<narrative-table aria-hidden="true" id="depth-by-lock"')(SOURCE) }]
  ]), []);
  // slot="" is the default slot: the child stays, and so do its unnamed siblings.
  const kept = compile({ source: replace('<narrative-closing>', '<narrative-closing slot="">')(SOURCE) });
  assert.equal(kept.code, 0, kept.text);
  const html = readFileSync(path.join(kept.dir, "out/index.html"), "utf8");
  assert.equal((html.match(/<section>/g) ?? []).length, (SOURCE.match(/<narrative-section /g) ?? []).length);
  assert.match(html, /<footer>/);
});

// Third round: an image that is a link to a file elsewhere was copied into the output, an address with `&`
// in it was skipped by the build and still loaded by the browser, and verification looked only at pages.
test("the build carries only plain image files of its own, and strict verification accounts for every file", () => {
  const shows = name => ({ source: replace('src="lock.svg"', `src="${name}"`)(SOURCE) });
  const linked = workspace(shows("leak.svg"));
  writeFileSync(path.join(os.tmpdir(), "forma-strict-outside.txt"), "outside");
  symlinkSync(path.join(os.tmpdir(), "forma-strict-outside.txt"), path.join(linked, "leak.svg"));
  const leak = run(linked, "compile", "index.forma", "--out", "out");
  assert.ok(leak.ids.includes("FORMA-P047") && /link to a file elsewhere/.test(leak.text), leak.text);
  assert.deepEqual(refused([
    ["an address with a query and an ampersand", "FORMA-P047", /not a plain file name/, shows("lock.svg?a&amp;b")],
    ["an address with a query", "FORMA-P047", /not a plain file name/, shows("lock.svg?x")],
    ["a percent-encoded address", "FORMA-P047", /not a plain file name/, shows("lock%2Esvg")],
    ["a page shown as an image", "FORMA-P047", /not an image the build can carry/, shows("index.html")],
    ["the manifest shown as an image", "FORMA-P047", /not an image the build can carry/, shows("forma.build.json")]
  ]), []);
  const built = compile();
  const verify = () => run(built.dir, "verify", "--manifest", "out/forma.build.json", "--profile", "strict");
  assert.equal(verify().code, 0);
  ["payload.js", "theme.css", "extra.svg"].forEach(name => {
    writeFileSync(path.join(built.dir, "out", name), "x");
    const found = verify();
    assert.ok(found.ids.includes("FORMA-P043") && /not written or carried by the build/.test(found.text), `${name}: ${found.text}`);
    rmSync(path.join(built.dir, "out", name));
  });
  assert.equal(verify().code, 0);
});

// Found by the fourth independent trial of 2026-12-22, on a frozen tool. The manifest sits in the directory it
// describes and is not signed; verify took its lists as the authority on what belonged there, so a page added
// under "outputs" or a file under "assets" was vouched for.
test("verification works out what belongs in the output from the sources, not from the manifest's own lists", () => {
  const fresh = () => { const built = compile(); assert.equal(built.code, 0, built.text); return built.dir; };
  const verify = (dir, ...args) => run(dir, "verify", "--manifest", "out/forma.build.json", "--profile", "strict", ...args);
  const edit = (dir, change) => { const file = path.join(dir, "out/forma.build.json"); const manifest = JSON.parse(readFileSync(file, "utf8")); change(manifest); writeFileSync(file, JSON.stringify(manifest)); };
  const digest = text => sha(Buffer.from(text));

  const page = fresh();
  writeFileSync(path.join(page, "out/injected.html"), "<!doctype html><html lang=en><body><h1>Injected</h1></body></html>");
  edit(page, manifest => manifest.outputs.push({ path: "injected.html", sha256: "0".repeat(64) }));
  const forgedPage = verify(page);
  assert.ok(forgedPage.code !== 0 && /no source it names produces/.test(forgedPage.text), forgedPage.text);

  const file = fresh();
  writeFileSync(path.join(file, "out/app.js"), "console.log(1)\n");
  edit(file, manifest => manifest.assets.push({ path: "app.js", sha256: digest("console.log(1)\n") }));
  const forgedFile = verify(file);
  assert.ok(forgedFile.code !== 0 && /no page of the build shows/.test(forgedFile.text) && forgedFile.ids.includes("FORMA-P043"), forgedFile.text);

  const image = fresh();
  writeFileSync(path.join(image, "out/lock.svg"), "<svg xmlns='http://www.w3.org/2000/svg'/>");
  edit(image, manifest => { manifest.assets.find(asset => asset.path === "lock.svg").sha256 = digest("<svg xmlns='http://www.w3.org/2000/svg'/>"); });
  const swapped = verify(image);
  assert.ok(swapped.code !== 0 && /image changed after the build/.test(swapped.text), swapped.text);

  const outside = fresh();
  writeFileSync(path.join(outside, "outside.txt"), "x");
  edit(outside, manifest => manifest.assets.push({ path: "../outside.txt", sha256: digest("x") }));
  assert.notEqual(verify(outside).code, 0);
});

// Fourth round: the tool's decoder and a browser's disagree about 185 kinds of character reference. Written
// as read, such a reference was one thing to the rules and another to the reader.
test("text and values are written so that every parser reads what the compiler read", () => {
  const inSection = text => ({ source: replace("<h3>Depth</h3>", `<h3>Depth</h3>${text}`)(SOURCE) });
  const built = compile(inSection('<p title="&amp x &AMP; &#34 &quot;q&quot;">AT&T, &amp;lt; &amp x, caf&eacute;, 1 &lt; 2, &#34 and &copy 2026</p>'));
  assert.equal(built.code, 0, built.text);
  assert.match(readFileSync(path.join(built.dir, "out/index.html"), "utf8"),
    /<p title="&amp;amp x &amp;AMP; &amp;#34 &quot;q&quot;">AT&amp;T, &amp;lt; &amp;amp x, caf\u00e9, 1 &lt; 2, &amp;#34 and &amp;copy 2026<\/p>/);
  assert.deepEqual(refused([
    ["an HTML5-only name in text", "FORMA-S001", /'&NewLine;' is not one this compiler decodes/, inSection("<p>a&NewLine;b</p>")],
    ["an upper-case name in text", "FORMA-S001", /'&AMP;' is not one this compiler decodes/, inSection("<p>a &AMP; b</p>")],
    ["a surrogate in text", "FORMA-S001", /not one this compiler decodes/, inSection("<p>a &#xD800; b</p>")]
  ]), []);
});

// Fourth round, logic trial: rules that read a value as typed, where a browser decodes it first.
test("links, image addresses and invocation attributes are judged as a browser takes them", () => {
  const inSection = text => ({ source: replace("<h3>Depth</h3>", `<h3>Depth</h3>${text}`)(SOURCE) });
  const figure = change => ({ source: replace('src="lock.svg"', change)(SOURCE) });
  const section = change => ({ source: replace("<narrative-section ", `<narrative-section ${change} `)(SOURCE) });
  assert.deepEqual(refused([
    ["a link whose only text is a space reference", "FORMA-P021", /./, inSection('<p><a href="https://example.org/">&#32;</a></p>')],
    ["a link whose only text takes up no room", "FORMA-P021", /./, inSection('<p><a href="https://example.org/">&#x200B;\u2060</a></p>')],
    ["a link to # written as a reference", "FORMA-P024", /./, inSection('<p><a href="&#35;">go</a></p>')],
    ["a link to a missing target written as a reference", "FORMA-P023", /./, inSection('<p><a href="&#35;nowhere">go</a></p>')],
    ["the same behind a space", "FORMA-P023", /./, inSection('<p><a href=" #nowhere">go</a></p>')],
    ["an image address with a colon that is no scheme", "FORMA-P047", /./, figure('src="./x:/../../lock.svg"')],
    ["an image address with a query", "FORMA-P047", /./, figure('src="lock.svg?v:1"')],
    ["a state on an invocation", "FORMA-S003", /'aria-pressed' may not be set/, section('aria-pressed="false"')],
    ["a role description on an invocation", "FORMA-S003", /may not be set/, section('aria-roledescription="button"')],
    ["an unchecked reference on an invocation", "FORMA-S003", /may not be set/, section('aria-owns="closing"')],
    ["a name of nothing on an invocation", "FORMA-S003", /no value a reader can see/, section('aria-label="&#32;"')],
    ["a required parameter given as a bare name", "FORMA-S003", /'title' on <editorial-narrative> has no value/, { source: SOURCE.replace(/title="[^"]*"/, "title") }],
    ["a required parameter of invisible characters", "FORMA-S003", /no value a reader can see/, { source: SOURCE.replace(/alt="[^"]*"/, 'alt="&#x200B;"') }]
  ]), []);
  assert.equal(compile(section('aria-label="Depth, in short"')).code, 0);
  // Fifth round: characters beyond the basic plane are visible; a private-use or object-replacement one is not.
  assert.equal(compile(inSection('<p><a href="https://example.org/">\u{20000}</a> <a href="https://example.org/2">\u{1F30A}</a> <a href="https://example.org/3">\u0e01\u0e34</a></p>')).code, 0);
  assert.equal(compile({ source: SOURCE.replace(/title="[^"]*"/, 'title="\u{1F30A}"') }).code, 0);
  assert.deepEqual(refused([
    ["a link named by an object replacement character", "FORMA-P021", /./, inSection('<p><a href="https://example.org/">\uFFFC</a></p>')],
    ["a link named by a private-use character", "FORMA-P021", /./, inSection('<p><a href="https://example.org/">\uE000</a></p>')]
  ]), []);
});

// Fifth round, pipeline trial: the build carried, and verify vouched for, any file named as an image.
test("the build carries images only: an image's name, an image's content, and nothing active in an SVG", () => {
  const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1">${body}</svg>`;
  const shown = (name, content) => ({ source: replace('src="lock.svg"', `src="${name}"`)(SOURCE), extra: { [name]: content } });
  assert.deepEqual(refused([
    ["a script named as an image", "FORMA-P047", /is not a PNG, JPEG/, shown("evil.js", "alert(1)")],
    ["a style sheet named as an image", "FORMA-P047", /is not a PNG, JPEG/, shown("evil.css", "p{}")],
    ["a file with no extension", "FORMA-P047", /is not a PNG, JPEG/, shown("evil", "x")],
    ["an SVG with a script", "FORMA-P047", /holds <script/, shown("evil.svg", svg("<script>alert(1)</script>"))],
    ["an SVG with a handler", "FORMA-P047", /an event handler/, shown("evil.svg", svg('<rect onload="alert(1)"/>'))],
    ["an SVG that fetches", "FORMA-P047", /a reference to another file/, shown("evil.svg", svg('<image href="https://example.org/x.png"/>'))],
    ["an SVG with foreign content", "FORMA-P047", /foreignobject/i, shown("evil.svg", svg("<foreignObject><p>x</p></foreignObject>"))],
    ["a text file named .png", "FORMA-P047", /does not hold the kind of image/, shown("fake.png", "<html>")]
  ]), []);
  assert.equal(compile(shown("ok.svg", svg('<defs><linearGradient id="g"/></defs><rect fill="url(#g)"/><use href="#g"/>'))).code, 0);
});

test("a pipeline that reads the exit code never sees success for a build that was not verified", () => {
  const built = compile();
  const raw = (...args) => spawnSync("dotnet", [dll, ...args, "--registry", registry, "--policy", "policy.json"], { cwd: built.dir, encoding: "utf8" });
  writeFileSync(path.join(built.dir, "out/stray.js"), "x");
  assert.equal(raw("verify", "--manifest", "out/forma.build.json").status, 3);
  const audited = raw("verify", "--manifest", "out/forma.build.json", "--audit");
  assert.equal(audited.status, 2, "--audit must not turn a refused build into a success");
  assert.match(audited.stderr, /--audit applies to check only/);
  assert.equal(raw("compile", "index.forma", "--out", "out2", "--audit").status, 2);
  ["", "not json", "[]", '{"sources":[{"path":"index.forma","sha256":5}]}'].forEach(text => {
    writeFileSync(path.join(built.dir, "out/forma.build.json"), text);
    const result = raw("verify", "--manifest", "out/forma.build.json");
    assert.ok(result.status === 2 || result.status === 3, `a manifest of ${JSON.stringify(text)} exits ${result.status}`);
    assert.doesNotMatch(result.stderr, /Unhandled exception|   at /, "no stack trace");
  });
  assert.equal(raw("verify", "--manifest", "out/absent.json").status, 2);
});

// Found by rendering a strict page: the build did not bring the images its pages show.
test("the build carries the images a page shows, and verification holds them", () => {
  const verify = dir => run(dir, "verify", "--manifest", "out/forma.build.json", "--profile", "strict");
  const built = compile();
  assert.equal(built.code, 0, built.text);
  const manifest = JSON.parse(readFileSync(path.join(built.dir, "out/forma.build.json"), "utf8"));
  assert.deepEqual(manifest.assets.map(asset => asset.path).sort(), ["depth.svg", "lock.svg"]);
  assert.equal(readFileSync(path.join(built.dir, "out/lock.svg"), "utf8"), readFileSync(path.join(built.dir, "lock.svg"), "utf8"));
  assert.equal(verify(built.dir).code, 0);
  writeFileSync(path.join(built.dir, "out/lock.svg"), "<svg xmlns='http://www.w3.org/2000/svg'><script>1</script></svg>");
  const swapped = verify(built.dir);
  assert.ok(swapped.ids.includes("FORMA-P042") && /image changed after the build/.test(swapped.text), swapped.text);
  assert.deepEqual(refused([
    ["an image that is not there", "FORMA-P047", /no such file beside its source/, { source: replace('src="lock.svg"', 'src="missing.svg"')(SOURCE) }],
    ["an image outside the page's directory", "FORMA-P047", /outside the page's own directory/, { source: replace('src="lock.svg"', 'src="../lock.svg"')(SOURCE) }]
  ]), []);
});

// Found by the second independent trial of 2026-12-22: the scheme was read from the raw attribute text, and a
// browser decodes character references first.
test("a link's scheme is judged as a browser reads it, character references decoded", () => {
  const link = '<a href="https://example.org/survey">';
  const href = value => ({ source: replace(link, `<a href="${value}">`)(SOURCE) });
  assert.deepEqual(refused([
    ["a numeric reference in the scheme", "FORMA-P008", /not allowed/, href("java&#x73;cript:alert(1)")],
    ["a decimal reference in the scheme", "FORMA-P008", /not allowed/, href("&#106;avascript:alert(1)")],
    ["&colon; for the colon", "FORMA-P008", /not allowed/, href("javascript&colon;alert(1)")],
    ["&Tab; inside the scheme", "FORMA-P008", /not allowed/, href("jav&Tab;ascript:alert(1)")],
    ["&NewLine; inside the scheme", "FORMA-P008", /not allowed/, href("jav&NewLine;ascript:alert(1)")],
    ["a numeric tab inside the scheme", "FORMA-P008", /not allowed/, href("jav&#x09;ascript:alert(1)")],
    ["a control character before the scheme", "FORMA-P008", /not allowed/, href("&#x01;javascript:alert(1)")],
    ["a reference without its semicolon", "FORMA-P008", /not allowed/, href("java&#x73cript:alert(1)")],
    ["a link to another host with no scheme", "FORMA-P008", /not allowed/, href("//example.org/x")],
    ["the same with a backslash", "FORMA-P008", /not allowed/, href("/\\\\example.org/x")],
    ["an image from another host with no scheme", "FORMA-P008", /not allowed/, { source: replace('src="lock.svg"', 'src="//example.org/x.png"')(SOURCE) }],
    ["the same with a backslash", "FORMA-P008", /not allowed/, { source: replace('src="lock.svg"', 'src="/\\\\example.org/x.png"')(SOURCE) }],
    ["an image addressed from the site's root", "FORMA-P047", /outside the page's own directory|not a plain file name/, { source: replace('src="lock.svg"', 'src="/lock.svg"')(SOURCE) }],
    ["the same through a composition parameter", "FORMA-P008", /not allowed/, { source: replace('src="lock.svg"', 'src="java&#x73;cript:alert(1)"')(SOURCE) }],
    ["the same on a quotation's source", "FORMA-P008", /not allowed/, { source: replace('cite="https://example.org/diary"', 'cite="javascript&colon;alert(1)"')(SOURCE) }]
  ]), []);
  // An ordinary address with an ampersand in its query is still a link.
  const built = compile(href("https://example.org/search?q=canal&amp;year=1894"));
  assert.equal(built.code, 0, built.text);
});

test("a layout claim cannot be added by hand or left out", () => {
  assert.deepEqual(refused([
    ["a claim set on an invocation", "FORMA-S003", /'data-layout-id' may not be set/, { source: replace('<narrative-section heading="The work">', '<narrative-section heading="The work" data-layout-id="LAY-EDITORIAL-NARRATIVE" data-layout-version="1">')(SOURCE) }],
    ["a Forma attribute set on an invocation", "FORMA-S003", /'data-forma-density' may not be set/, { source: replace('<narrative-section heading="The work">', '<narrative-section heading="The work" data-forma-density="compact">')(SOURCE) }],
    ["a page with no layout composition", "FORMA-S005", /claims none/, { source: '<narrative-section heading="Alone"><p>Text.</p></narrative-section>' }],
    ["a layout composition that sets no version", "FORMA-S005", /has no version/, { library: replace(' data-layout-version="1"', "")(LIBRARY) }]
  ]), []);
});

test("a page cannot bring, change or shadow a library, and an unclassified slot fails closed", () => {
  const own = '<composition name="raw-card" version="1.0.0" params=""><div class="forma-card"><slot content="prose"></slot></div></composition>';
  const shadow = LIBRARY.replace('<section><h2>{heading}</h2>', '<section><h2>{heading}</h2><button type="button" data-event="x:y">Injected</button>');
  assert.deepEqual(refused([
    ["an unapproved library on the command line", "FORMA-S006", /not pinned by the policy/, { extra: { "own.forma": own } }, ["--lib", "own.forma"]],
    ["a pinned library edited after approval", "FORMA-S006", /does not match the digest/, { library: shadow, pinned: LIBRARY }],
    ["a strict policy that pins no library", "FORMA-S006", /pins no composition library|is missing/, { extra: { "policy.json": JSON.stringify({ schema: "forma.presentation-policy/1", profile: STRICT, registry: { forma, sha256: sha(readFileSync(registry)) }, stylesheets: [], scripts: [], exceptions: [] }) } }],
    ["an unknown profile name", "FORMA-S006", /unknown profile/, { profile: "forma-strict-source/9" }],
    ["a slot with no grammar", "FORMA-S002", /declares no content grammar/, { library: replace('<footer><slot content="prose"></slot></footer>', "<footer><slot></slot></footer>")(LIBRARY) }],
    ["a slot with an unknown grammar", "FORMA-S002", /unknown content grammar 'anything'/, { library: replace('<slot content="prose"></slot>', '<slot content="anything"></slot>')(LIBRARY) }]
  ]), []);
});

test("markup passed through a parameter is written as text, not as elements", () => {
  const built = compile({ source: replace('heading="The work"', 'heading="&lt;button type=button&gt;Save&lt;/button&gt;<b>x</b>"')(SOURCE) });
  const html = built.code === 0 ? readFileSync(path.join(built.dir, "out/index.html"), "utf8") : "";
  assert.ok(built.code !== 0 || !/<button|<b>x<\/b>/.test(html), `a parameter produced an element:\n${html}`);
});

test("forged, edited, stale or foreign output fails verification", () => {
  const verify = change => { const built = compile(); assert.equal(built.code, 0, built.text); change(built.dir); return run(built.dir, "verify", "--manifest", "out/forma.build.json", "--profile", "strict"); };
  const page = dir => path.join(dir, "out/index.html");
  const cases = [
    ["output edited by hand", "FORMA-P042", dir => writeFileSync(page(dir), readFileSync(page(dir), "utf8").replace("</article>", '<button type="button">Added</button></article>'))],
    ["a page that was never compiled", "FORMA-P043", dir => writeFileSync(path.join(dir, "out/extra.html"), '<!doctype html><html lang="en"><head><title>x</title></head><body><main data-layout-id="LAY-EDITORIAL-NARRATIVE" data-layout-version="1"></main></body></html>')],
    ["source changed after the build", "FORMA-P042", dir => writeFileSync(path.join(dir, "index.forma"), SOURCE.replace("six weeks", "seven weeks"))],
    // Found by the independent adversarial trial of 2026-12-22: only files named exactly *.html were examined.
    ["a hand-written .htm page", "FORMA-P043", dir => writeFileSync(path.join(dir, "out/evil.htm"), "<button onclick=\"x()\">Open</button>")],
    ["a hand-written .xhtml page", "FORMA-P043", dir => writeFileSync(path.join(dir, "out/evil.xhtml"), "<form><input name=\"q\"/></form>")],
    ["a hand-written .HTML page", "FORMA-P043", dir => writeFileSync(path.join(dir, "out/EVIL.HTML"), "<nav><button>Open</button></nav>")],
    ["a manifest emptied of its pages", "FORMA-P042", dir => { const file = path.join(dir, "out/forma.build.json"); writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), sources: [], outputs: [] })); }],
    ["library changed after the build", "FORMA-S006", dir => writeFileSync(path.join(dir, "library.forma"), LIBRARY.replace("<footer>", "<footer><p>Added.</p>"))]
  ];
  const wrong = cases.map(([name, id, change]) => [name, id, verify(change)]).filter(([, id, result]) => result.code === 0 || !result.ids.includes(id));
  assert.deepEqual(wrong.map(([name, id, result]) => `${name}: wanted ${id}\n${result.text}`), []);
});

test("two sources that would write the same page are refused", () => {
  const dir = workspace();
  mkdirSync(path.join(dir, "sub"));
  writeFileSync(path.join(dir, "sub/index.forma"), SOURCE);
  const result = run(dir, "compile", "index.forma", "sub/index.forma", "--out", "out");
  assert.ok(result.code !== 0 && result.ids.includes("FORMA-P046"), result.text);
});

test("the compatibility checker cannot stand in for the strict profile", () => {
  const built = compile();
  // Finished HTML, however good, checked directly: a pass says "compatibility" and a strict request is refused.
  const plain = run(built.dir, "check", "out/index.html");
  assert.equal(plain.code, 0, plain.text);
  assert.match(plain.profile, /^compatibility/);
  const asStrict = run(built.dir, "check", "out/index.html", "--profile", "strict");
  assert.ok(asStrict.code !== 0 && asStrict.ids.includes("FORMA-S007"), asStrict.text);
  // A build made under a permissive policy is not strict evidence, with or without the flag.
  const permissive = workspace({ profile: "" });
  const loose = run(permissive, "compile", "index.forma", "--lib", "library.forma", "--out", "out");
  assert.equal(loose.code, 0, loose.text);
  assert.match(loose.profile, /^compatibility/);
  const demanded = run(permissive, "verify", "--manifest", "out/forma.build.json", "--profile", "strict");
  assert.ok(demanded.code !== 0 && demanded.ids.includes("FORMA-S006"), demanded.text);
  // The same permissive build presented with a strict policy swapped in.
  cpSync(path.join(built.dir, "policy.json"), path.join(permissive, "policy.json"));
  const swapped = run(permissive, "verify", "--manifest", "out/forma.build.json", "--profile", "strict");
  assert.ok(swapped.code !== 0 && swapped.ids.some(id => id === "FORMA-S007" || id === "FORMA-P042"), swapped.text);
});

test("the committed strict fixture still verifies against the current registry and library", () => {
  const dir = path.join(root, "experiments/strict/editorial");
  const verified = run(dir, "verify", "--manifest", "out/forma.build.json", "--profile", "strict");
  assert.deepEqual([verified.code, verified.ids], [0, []], `${verified.text}\nRun experiments/FCR-001/harness/rebuild.sh after changing the registry or the library.`);
});
