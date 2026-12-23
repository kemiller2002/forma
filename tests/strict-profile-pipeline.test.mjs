// The strict profile, continued: what the fourth and fifth independent rounds of 2026-12-22 found, on frozen
// tools, in verification, addresses, character references and carried files.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { root, registry, forma, dll, LIBRARY, SOURCE, sha, STRICT, workspace, run, compile, replace, refused } from "./strict-profile.shared.mjs";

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
  const built = compile(inSection('<p title="R&D &quot;q&quot; &amp;amp;">AT&T, &amp;lt;, caf&eacute;, 1 &lt; 2, a > b, &#233;</p>'));
  assert.equal(built.code, 0, built.text);
  assert.match(readFileSync(path.join(built.dir, "out/index.html"), "utf8"),
    /<p title="R&amp;D &quot;q&quot; &amp;amp;">AT&amp;T, &amp;lt;, caf\u00e9, 1 &lt; 2, a &gt; b, \u00e9<\/p>/);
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

// Fifth round, logic trial: where the fourth round's fixes stopped short.
test("the fourth round's rules hold in values, parameters and addresses as a browser takes them", () => {
  const inSection = text => ({ source: replace("<h3>Depth</h3>", `<h3>Depth</h3>${text}`)(SOURCE) });
  const section = change => ({ source: replace("<narrative-section ", `<narrative-section ${change} `)(SOURCE) });
  const layout = change => ({ source: replace("<editorial-narrative ", `<editorial-narrative ${change} `)(SOURCE) });
  const table = change => ({ source: replace("<narrative-table ", `<narrative-table ${change} `)(SOURCE) });
  assert.deepEqual(refused([
    ["a missing target behind a control character", "FORMA-P023", /./, inSection('<p><a href="&#1;#nowhere">x</a></p>')],
    ["# behind a control character", "FORMA-P024", /./, inSection('<p><a href="&#31;#">x</a></p>')],
    ["an empty address behind a control character", "FORMA-P024", /./, inSection('<p><a href="&#1;">x</a></p>')],
    ["a hash route on a page with no script", "FORMA-P023", /./, inSection('<p><a href="#!nowhere">x</a></p>')],
    ["the same with a slash", "FORMA-P023", /./, inSection('<p><a href="#/nowhere">x</a></p>')],
    ["a label the table already sets", "FORMA-C003", /already sets 'aria-labelledby'/, table('aria-labelledby="nope"')],
    ["a name on the layout", "FORMA-C003", /would name the whole document/, layout('aria-label="Doc"')],
    ["an unknown reference in a parameter", "FORMA-S001", /'&check;' in 'heading'/, section('heading="done &check;"').source.includes("heading=\"done") ? { source: SOURCE.replace(/heading="[^"]*"/, 'heading="done &check;"') } : {}],
    ["an unknown reference in a prose attribute", "FORMA-S001", /'&NewLine;' in 'title'/, inSection('<p title="a&NewLine;b">x</p>')],
    ["a reference browsers read as Windows-1252", "FORMA-S001", /'&#128;'/, inSection("<p>&#128;</p>")],
    ["a link named by an enclosing mark alone", "FORMA-P021", /./, inSection('<p><a href="https://example.org/">\u20E3</a></p>')]
  ]), []);
  // Byte trial, fifth round: the page always matched the judged tree, but these read differently as HTML.
  assert.deepEqual(refused([
    ["a legacy name with no semicolon", "FORMA-S001", /'&copy'/, inSection("<p>&copy 2026</p>")],
    ["an ampersand name with no semicolon", "FORMA-S001", /'&amp'/, inSection('<p title="R&amp D">x</p>')],
    ["a number with no semicolon", "FORMA-S001", /'&#65'/, inSection("<p>&#65 b</p>")],
    ["brackets read differently", "FORMA-S001", /'&lang;'/, inSection("<p>&lang;x&rang;</p>")]
  ]), []);
  assert.equal(compile(inSection("<p>R&D, AT&T, Q&A, a & b, &amp;copy 2026, &eacute;, &#233;, &#xE9;, &hellip;</p>")).code, 0);
  const ampersand = compile(inSection("<p>fish &copy chips</p>"));
  assert.ok(ampersand.code !== 0 && /If an ampersand is meant, write &amp;/.test(ampersand.diagnostics.map(d => d.fix).join(" ")), ampersand.text);
  assert.equal(compile(inSection('<p id="p1">a</p><p id="p2">b</p>')).code, 0);
  assert.equal(compile({ source: replace("<h3>Depth</h3>", '<h3>Depth</h3><p id="p1">a</p><p id="p2">b</p>')(SOURCE).replace("<narrative-figure ", '<narrative-figure aria-describedby="p1\tp2" ') }).code, 0);
});

// Sixth round, pipeline trial: a backslash is a separator on one platform and a letter of a name on another.
test("a file whose name differs from a carried one by a backslash is not accounted for, and a pipe is not an image", () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"/>';
  const built = compile({ source: replace('src="lock.svg"', 'src="sub/a.svg"')(SOURCE), extra: {} });
  // The helper writes flat files; build the subdirectory case by hand.
  mkdirSync(path.join(built.dir, "sub"), { recursive: true });
  writeFileSync(path.join(built.dir, "sub/a.svg"), svg);
  const again = run(built.dir, "compile", "index.forma", "--out", "out");
  assert.equal(again.code, 0, again.text);
  const verify = () => run(built.dir, "verify", "--manifest", "out/forma.build.json", "--profile", "strict");
  assert.equal(verify().code, 0);
  if (path.sep === "/") {
    writeFileSync(path.join(built.dir, "out", "sub\\a.svg"), "<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>");
    const twin = verify();
    assert.ok(twin.code !== 0 && twin.ids.includes("FORMA-P043"), twin.text);
    const fifo = workspace({ source: replace('src="lock.svg"', 'src="pipe.svg"')(SOURCE) });
    execFileSync("mkfifo", [path.join(fifo, "pipe.svg")]);
    const piped = spawnSync("dotnet", [dll, "compile", "index.forma", "--out", "out", "--registry", registry, "--policy", "policy.json", "--json"], { cwd: fifo, encoding: "utf8", timeout: 20000 });
    assert.equal(piped.status, 3, "a pipe named as an image is refused, not waited on");
    assert.match(piped.stdout, /is empty or is not a regular file/);
  }
});

// Sixth round, logic trial.
test("an address is absolute only if a browser can read it as one, and an id only if a link can reach it", () => {
  const inSection = text => ({ source: replace("<h3>Depth</h3>", `<h3>Depth</h3>${text}`)(SOURCE) });
  const link = href => inSection(`<p id="x">a</p><p><a href="${href}">go</a></p>`);
  assert.deepEqual(refused([
    ["http: with a fragment and no host", "FORMA-P008", /./, link("http:#nowhere")],
    ["https: alone", "FORMA-P008", /./, link("https:")],
    ["https: with a relative path", "FORMA-P008", /./, link("https:page.html")],
    ["https:// with no host", "FORMA-P008", /./, link("https://")],
    ["a host no parser accepts", "FORMA-P008", /./, link("http://[")],
    ["an image by http: and a relative path", "FORMA-P008", /./, { source: replace('src="lock.svg"', 'src="http:../secret.svg"')(SOURCE) }],
    ["a fragment with a space after it", "FORMA-P023", /./, link("#x ")],
    ["a fragment with a control after it", "FORMA-P023", /./, link("#x&#1;")],
    ["an id with a percent sign", "FORMA-P022", /would have to encode/, inSection('<p id="é%41">a</p>')],
    ["an id with a backtick", "FORMA-P022", /would have to encode/, inSection('<p id="a`b">a</p>')],
    ["an id nobody can see", "FORMA-P022", /./, inSection('<p id="\u200B">a</p>')],
    ["a label the table would never read", "FORMA-C003", /would never be read/, { source: replace("<narrative-table ", '<narrative-table aria-label="Other" ')(SOURCE) }]
  ]), []);
  // Legitimate, and refused before: an ampersand in an address, characters newer than the runtime's tables,
  // drawn format characters, a reference list split by a tab written as a reference.
  [link("R&amp;D.html"), link("mailto:r&amp;d@example.org"), link("https://example.org/?a=1&amp;b=2"), link("#x"),
   inSection('<p><a href="https://example.org/">\u{1FAEA}</a> <a href="https://example.org/2">\u20C1</a> <a href="https://example.org/3">\u06DD</a></p>'),
   { source: replace("<h3>Depth</h3>", '<h3>Depth</h3><p id="p1">a</p><p id="p2">b</p>')(SOURCE).replace("<narrative-figure ", '<narrative-figure aria-describedby="p1&#9;p2" ') }
  ].forEach((options, index) => { const built = compile(options); assert.equal(built.code, 0, `case ${index}: ${built.text}`); });
});

// Sixth round, text trial: the runtime's decoder took forms no browser does, and the rule that guarded it
// refused ordinary addresses and code. References are now decoded by the compiler's own exact rule.
test("a reference is decoded only as every browser decodes it, and an ordinary ampersand is left alone", () => {
  const inSection = text => ({ source: replace("<h3>Depth</h3>", `<h3>Depth</h3>${text}`)(SOURCE) });
  const page = options => { const built = compile(options); assert.equal(built.code, 0, built.text); return readFileSync(path.join(built.dir, "out/index.html"), "utf8"); };
  const literal = page(inSection('<p title="&# 65; &#+000000000065;">&# 65; &#\t66; &#+65; &#-0; R&D; AT&T; int *p = &x; Q&A; ok</p>'));
  assert.match(literal, /<p title="&amp;# 65; &amp;#\+000000000065;">&amp;# 65; &amp;#\t66; &amp;#\+65; &amp;#-0; R&amp;D; AT&amp;T; int \*p = &amp;x; Q&amp;A; ok<\/p>/);
  const address = page(inSection('<p><a href="https://example.org/?a=1&copy=2&reg=3&section=4&not=1&lt=5">go</a></p>'));
  assert.match(address, /href="https:\/\/example.org\/\?a=1&amp;copy=2&amp;reg=3&amp;section=4&amp;not=1&amp;lt=5"/);
  assert.deepEqual(refused([
    ["a carriage return by reference", "FORMA-S001", /'&#13;'/, inSection("<p>one&#13;two</p>")],
    ["the same in hexadecimal", "FORMA-S001", /'&#xD;'/, inSection('<p title="a&#xD;b">x</p>')],
    ["a NUL in text", "FORMA-S001", /a NUL character/, inSection("<p>a\u0000b</p>")],
    ["a legacy name in text, as in an address", "FORMA-S001", /'&copy'/, inSection("<p>see example.org/?a=1&copy=2</p>")],
    ["a legacy name at the end of a value", "FORMA-S001", /'&copy'/, inSection('<p title="a &copy">x</p>')],
    ["a legacy name before a word in text", "FORMA-S001", /'&notes'/, inSection("<p>a &notes b</p>")],
    ["a name only browsers know", "FORMA-S001", /'&check;'/, inSection("<p>&check;</p>")]
  ]), []);
  // Markup a browser and this reader would each repair in their own way is refused, not repaired.
  assert.deepEqual(refused([
    ["an end tag for a line break", "FORMA-S001", /<\/br> ends nothing/, inSection("<p>one</br>two</p>")],
    ["an element written as if it closed itself", "FORMA-S001", /<em\/>/, inSection("<p><em/>x</em></p>")],
    ["an end tag across an open element", "FORMA-S001", /<b> is still open/, inSection("<p><b>bold</p><p>next</p>")],
    ["a stray paragraph end", "FORMA-S001", /<\/p> ends nothing/, inSection("<ul><li>a</p>b</li></ul>")]
  ]), []);
  assert.equal(compile(inSection("<ul><li>a</li><li>b</li></ul><p>x <br> y</p>")).code, 0);
  // Seventh round: every element has its own end tag, an end tag is its name alone, and names are ASCII.
  assert.deepEqual(refused([
    ["an item with no end tag", "FORMA-S001", /<li> is still open/, inSection("<ul><li>a<li>b</ul>")],
    ["a paragraph with no end tag", "FORMA-S001", /<p> is/, inSection("<p>one<p>two</p>")],
    ["an end tag with an attribute", "FORMA-S001", /not followed by a plain name/, inSection('<p>Terms: <em>none</em title="a>b"> apply.</p>')],
    ["a tag name with a Kelvin sign", "FORMA-S001", /outside ASCII/, inSection("<bloc\u212Aquote><p>q</p></bloc\u212Aquote>")]
  ]), []);
  assert.match(page(inSection("<p>&#000000000065;</p>")), /<p>A<\/p>/);

  // A raw carriage return and a line feed by reference stay two line ends.
  assert.match(page(inSection("<p>a\r&#10;b</p>")), /<p>a\n\nb<\/p>/);
});

// Sixth round, image trial: the SVG rule searched text for a list of active things and was passed ten ways.
// An SVG is now parsed, and only static drawing in UTF-8 is carried.
test("a carried SVG is static drawing and nothing else, however the rest is spelled", () => {
  const ns = 'xmlns="http://www.w3.org/2000/svg"';
  const withImage = (name, body) => ({ source: replace('src="lock.svg"', `src="${name}"`)(SOURCE), extra: { [name]: body } });
  const svg = body => withImage("drawn.svg", body);
  assert.deepEqual(refused([
    ["a script under a namespace prefix", "FORMA-P047", /<script>/, svg(`<svg ${ns} xmlns:s="http://www.w3.org/2000/svg"><s:script>alert(1)</s:script></svg>`)],
    ["another encoding", "FORMA-P047", /<script>/, withImage("drawn.svg", Buffer.from(`\uFEFF<svg ${ns}><script>alert(1)</script></svg>`, "utf16le"))],
    ["a page named as an SVG", "FORMA-P047", /outermost element/, svg(`<html xmlns="http://www.w3.org/1999/xhtml"><body><form action="https://example.org/"><input name="p"/></form><!-- <svg --></body></html>`)],
    ["an escaped import", "FORMA-P047", /style sheet beyond plain rules/, svg(`<svg ${ns}><style>@\\69mport "https://example.org/x.css";</style></svg>`)],
    ["an import split by a comment", "FORMA-P047", /style sheet beyond plain rules/, svg(`<svg ${ns}><style>@im<!-- -->port "https://example.org/x.css";</style></svg>`)],
    ["an import split by an element", "FORMA-P047", /./, svg(`<svg ${ns}><style>@imp<desc>x</desc>ort "https://example.org/x";</style></svg>`)],
    ["url spelled with a reference", "FORMA-P047", /./, svg(`<svg ${ns}><rect style="fill:ur&#108;(https://example.org/x)"/></svg>`)],
    ["image-set", "FORMA-P047", /./, svg(`<svg ${ns}><style>rect{background:image-set("https://example.org/x" 1x)}</style></svg>`)],
    ["animation", "FORMA-P047", /not static drawing/, svg(`<svg ${ns}><rect><set attributeName="href" to="x"/></rect></svg>`)],
    ["a link out of the image", "FORMA-P047", /reference to another file/, svg(`<svg ${ns}><a href="https://example.org/"><rect/></a></svg>`)],
    ["two addresses on one element", "FORMA-P047", /two addresses/, svg(`<svg ${ns} xmlns:xlink="http://www.w3.org/1999/xlink"><g id="a"/><use xlink:href="#a" href="#a"/></svg>`)],
    ["an id a browser would look up differently", "FORMA-P047", /not plain/, svg(`<svg ${ns}><g id="#a0"/></svg>`)],
    ["shapes that multiply", "FORMA-P047", /100,000 shapes/, svg(`<svg ${ns}><g id="a0"><rect/></g>${Array.from({ length: 9 }, (_, i) => `<g id="a${i + 1}">${`<use href="#a${i}"/>`.repeat(10)}</g>`).join("")}<use href="#a9"/></svg>`)],
    ["markers that multiply", "FORMA-P047", /100,000 shapes/, svg(`<svg ${ns}><marker id="m0"><rect/></marker>${Array.from({ length: 9 }, (_, i) => `<marker id="m${i + 1}">${`<path marker-start="url(#m${i})"/>`.repeat(10)}</marker>`).join("")}<path marker-start="url(#m9)"/></svg>`)],
    ["a marker inside a marker", "FORMA-P047", /100,000 shapes/, svg(`<svg ${ns}><marker id="m0"><rect/></marker><marker id="m1"><path d="M0 0 L1 1 L2 2" marker-mid="url(#m0)"/></marker><path d="M0 0 L1 1 L2 2" marker-mid="url(#m1)"/></svg>`)],
    // Eighth round.
    ["a fetch hidden between two strings that look like a comment", "FORMA-P047", /./, svg(`<svg ${ns}><style>svg{font-family:'/*';background:url(http://example.org/x);font-variant:'*/'}</style></svg>`)],
    ["a path hidden in a comment inside url()", "FORMA-P047", /./, svg(`<svg ${ns}><rect id="a"/><style>svg{background:url(/*/../../../x.png*/#a)}</style></svg>`)],
    ["a marker inside a marker by way of a style sheet", "FORMA-P047", /style sheet/, svg(`<svg ${ns}><style>.c1{marker-mid:url(#m1)}.c0{marker-mid:url(#m0)}</style><marker id="m0"><rect/></marker><marker id="m1"><path class="c0" d="M0 0 L1 1 L2 2"/></marker><path class="c1" d="M0 0 L1 1 L2 2"/></svg>`)],
    ["forty convolutions over six hundred shapes", "FORMA-P047", /100,000 shapes/, svg(`<svg ${ns}><filter id="f">${'<feConvolveMatrix order="9" kernelMatrix="1"/>'.repeat(40)}</filter>${'<rect filter="url(#f)"/>'.repeat(600)}</svg>`)],
    ["a hundred million octaves", "FORMA-P047", /octaves/, svg(`<svg ${ns}><filter id="f"><feTurbulence numOctaves="100000000"/></filter><rect filter="url(#f)"/></svg>`)],
    // Ninth round.
    ["a filter primitive under another letter case", "FORMA-P047", /feIMAGE/, svg(`<svg ${ns}><filter id="f"><feIMAGE href="#a"/></filter><rect id="a"/></svg>`)],
    ["a reference made from a style sheet", "FORMA-P047", /style sheet/, svg(`<svg ${ns}><style>:last-child{marker-mid:url(#m)}</style><marker id="m"><rect/></marker><path d="M0 0h1"/></svg>`)],
    ["a marker named on a group", "FORMA-P047", /marker named on <g>/, svg(`<svg ${ns}><marker id="m"><rect/></marker><g marker-mid="url(#m)"><path d="M0 0h1"/></g></svg>`)],
    ["vertices written without spaces", "FORMA-P047", /100,000 shapes/, svg(`<svg ${ns}><marker id="m">${"<rect/>".repeat(40)}</marker><path marker-mid="url(#m)" d="M0 0h${".1".repeat(3000)}"/></svg>`)],
    ["filtered groups inside filtered groups", "FORMA-P047", /filtered groups/, svg(`<svg ${ns}><filter id="f"><feGaussianBlur stdDeviation="2"/></filter><g filter="url(#f)"><g filter="url(#f)"><rect/></g></g></svg>`)],
    ["a filter of a thousand steps", "FORMA-P047", /100,000 shapes/, svg(`<svg ${ns}><filter id="f">${'<feGaussianBlur stdDeviation="2"/>'.repeat(990)}</filter><rect filter="url(#f)"/></svg>`)],
    ["a convolution order with an exponent", "FORMA-P047", /order/, svg(`<svg ${ns}><filter id="f"><feConvolveMatrix order="9e1" kernelMatrix="1"/></filter><rect filter="url(#f)"/></svg>`)],
    ["declarations before the drawing", "FORMA-P047", /declarations/, svg(`<!DOCTYPE svg [<!ATTLIST rect fill CDATA "#00aa00">]><svg ${ns}><rect/></svg>`)],
    ["a style sheet instruction", "FORMA-P047", /declarations or a style sheet instruction/, svg(`<?xml-stylesheet href="data:text/css,rect{fill:red}"?><svg ${ns}><rect/></svg>`)],
    ["a titled style sheet", "FORMA-P047", /titled style sheet/, svg(`<svg ${ns}><style title="night">rect{fill:red}</style><rect/></svg>`)],
    ["a chain of references too long to follow", "FORMA-P047", /./, svg(`<svg ${ns}>${Array.from({ length: 13000 }, (_, i) => `<g id="g${i}" fill="url(#g${i + 1})"/>`).join("")}</svg>`)],
    ["a condition the compiler cannot judge", "FORMA-P047", /condition/, svg(`<svg ${ns}><g requiredExtensions="http://example.org/x"><rect/></g></svg>`)],
    ["an AVIF that opens with markup", "FORMA-P047", /kind of image/, withImage("x.avif", "<h1>ftyp</h1><script>alert(1)</script>")],
    ["a JPEG by two bytes only", "FORMA-P047", /kind of image/, withImage("x.jpg", Buffer.from([0xff, 0xd8, 0x23, 0x21, 0x2f]))]
  ]), []);
  // What the author's file says in ways only some parser reads is not carried at all: the image in the
  // output is the compiler's own writing of the drawing.
  const carried = body => { const built = compile(svg(body)); assert.equal(built.code, 0, built.text); return readFileSync(path.join(built.dir, "out/drawn.svg"), "utf8"); };
  const hidden = carried(`<!-- note --><?xpacket begin?><!DOCTYPE svg SYSTEM "a>b"><svg ${ns} xmlns:h="http://www.w3.org/1999/xhtml" xmlns:u="urn:x" data-name="Image (1)"><u:script>alert(1)</u:script><script xmlns="urn:x">alert(1)</script><h:meta http-equiv="refresh" content="0;url=https://example.org/"/><a href="#x" ping="https://example.org/" target="_blank"><rect id="x" width="1" height="1"/></a></svg>`);
  // What decides whether and how a shape is drawn is kept, not dropped (eighth round).
  assert.equal(carried(`<svg ${ns}><g systemLanguage="zz"><rect/></g><mask id="m" mask-type="alpha"/><text xml:space="preserve">a  b</text><style media="print">rect{fill:red}</style></svg>`),
    `<svg ${ns}><g systemLanguage="zz"><rect /></g><mask id="m" mask-type="alpha" /><text xml:space="preserve">a  b</text><style media="print">rect{fill:red}</style></svg>\n`);
  assert.equal(hidden, `<svg ${ns}><a href="#x"><rect id="x" width="1" height="1" /></a></svg>\n`);
  // An ordinary export: a doctype, metadata from another vocabulary, gradients, quoted url(#…), text that
  // only mentions scripts and handlers, an embedded raster.
  const ordinary = `<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg ${ns} xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:dc="http://purl.org/dc/elements/1.1/" viewBox="0 0 10 10"><title>the only = sign; javascript: a history</title>
<metadata><dc:settings>x</dc:settings></metadata><!-- <script> --><defs><linearGradient id="g"><stop offset="0"/></linearGradient><filter id="f"><feGaussianBlur stdDeviation="1"/></filter></defs>
<style>rect{fill:url("#g") !important}</style><rect width="10" height="10" style="filter:url( #f )"/><use xlink:href="#g"/>
<image href="data:image/png;base64,iVBORw0KGgo/onAA=="/></svg>`;
  const built = compile(svg(ordinary));
  assert.equal(built.code, 0, built.text);
});

test("a pipeline that reads the exit code never sees success for a build that was not verified", () => {
  const built = compile();
  const raw = (...args) => spawnSync("dotnet", [dll, ...args, "--registry", registry, "--policy", "policy.json"], { cwd: built.dir, encoding: "utf8" });
  writeFileSync(path.join(built.dir, "out/stray.js"), "x");
  assert.equal(raw("verify", "--manifest", "out/forma.build.json").status, 3);
  const audited = raw("verify", "--manifest", "out/forma.build.json", "--audit");
  assert.equal(audited.status, 2, "--audit must not turn a refused build into a success");
  assert.match(audited.stderr, /does not take '--audit'/);
  assert.equal(raw("compile", "index.forma", "--out", "out2", "--audit").status, 2);
  ["", "not json", "[]", '{"sources":[{"path":"index.forma","sha256":5}]}'].forEach(text => {
    writeFileSync(path.join(built.dir, "out/forma.build.json"), text);
    const result = raw("verify", "--manifest", "out/forma.build.json");
    assert.ok(result.status === 2 || result.status === 3, `a manifest of ${JSON.stringify(text)} exits ${result.status}`);
    assert.doesNotMatch(result.stderr, /Unhandled exception|   at /, "no stack trace");
  });
  assert.equal(raw("verify", "--manifest", "out/absent.json").status, 2);
});
