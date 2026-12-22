// Layout-family contracts (FCR-R117 to R120): the editorial narrative, version 1. Each case is a pure change to
// a passing document plus the finding it must raise. The first passing document is the catalog's own specimen.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registry = path.join(root, "experiments/FCR-001/registry/presentation-registry.json");
const forma = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version;
// The suite builds the checker once before the test files start (package.json). Run alone, this file builds it.
if (!process.env.FORMA_PRESENTATION_BUILT) execFileSync("dotnet", ["build", path.join(root, "tools/Presentation"), "-c", "Release", "--nologo", "-v", "q"], { stdio: "pipe" });
const dll = path.join(root, "tools/Presentation/bin/Release/net10.0/forma-presentation.dll");

const page = body => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>T</title></head><body>\n${body}\n</body></html>`;
const check = body => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-layout-"));
  writeFileSync(path.join(dir, "index.html"), page(body));
  writeFileSync(path.join(dir, "policy.json"), JSON.stringify({ schema: "forma.presentation-policy/1", registry: { forma, sha256: createHash("sha256").update(readFileSync(registry)).digest("hex") }, stylesheets: [], scripts: [], exceptions: [] }));
  const result = spawnSync("dotnet", [dll, "check", "index.html", "--registry", registry, "--policy", "policy.json", "--json"], { cwd: dir, encoding: "utf8" });
  const diagnostics = JSON.parse(result.stdout).diagnostics;
  return { code: result.status, layout: diagnostics.filter(d => /^FORMA-P06/.test(d.id)), errors: diagnostics.filter(d => d.severity === "error"), text: diagnostics.map(d => `${d.id} ${d.message}`).join("\n") };
};

const SPECIMEN = readFileSync(path.join(root, "catalog/specimens/LAY-EDITORIAL-NARRATIVE.html"), "utf8").trim();
// A second document, written for this test and shaped differently: an article, subsections, two figures, a closing region.
const ARTICLE = `<main class="forma-container"><article class="forma-measure forma-stack" data-layout-id="LAY-EDITORIAL-NARRATIVE" data-layout-version="1">
<header><h1>How the canal was drained</h1><p>An account in three parts.</p></header>
<section><h2>The survey</h2><p>Text.</p><h3>Depth</h3><p>Text.</p><h3>Silt</h3><p>Text.</p><figure><img src="depth.png" alt="Depth by lock"><figcaption>Depth by lock, in metres.</figcaption></figure></section>
<figure><img src="lock.png" alt="The lower lock, empty"><figcaption>The lower lock after draining.</figcaption></figure>
<section><h2>The work</h2><p>Text.</p></section>
<footer><p>Sources: the 1894 survey.</p></footer>
</article></main>`;
const replace = (from, to) => text => { assert.ok(text.includes(from), `fixture has no ${from}`); return text.replace(from, to); };

test("the catalog's specimen and an independently shaped article both satisfy the contract", () => {
  const results = [check(SPECIMEN), check(ARTICLE)];
  assert.deepEqual(results.map(result => [result.code, result.errors.map(e => e.id)]), [[0, []], [0, []]], results.map(r => r.text).join("\n"));
  assert.deepEqual(results.flatMap(result => result.layout), []);
});

test("an unknown family, a family with no contract and an unknown version all fail closed", () => {
  const cases = [
    [replace('data-layout-id="LAY-EDITORIAL-NARRATIVE"', 'data-layout-id="LAY-NOT-A-FAMILY"'), /'LAY-NOT-A-FAMILY' has no layout-family contract/],
    [replace('data-layout-id="LAY-EDITORIAL-NARRATIVE"', 'data-layout-id="LAY-BOARD"'), /'LAY-BOARD' has no layout-family contract/],
    [replace('data-layout-version="1"', 'data-layout-version="2"'), /has no version '2'/]
  ];
  const wrong = cases.map(([change, reason]) => [reason, check(change(SPECIMEN))]).filter(([reason, result]) => result.code === 0 || !result.layout.some(d => d.id === "FORMA-P060" && reason.test(d.message)));
  assert.deepEqual(wrong.map(([reason, result]) => `${reason}: ${result.text}`), []);
});

test("a family named without a version is reported as unchecked, not as passing a contract", () => {
  const result = check(replace(' data-layout-version="1"', "")(replace("<section><h2>Context</h2>", "<div><h2>Context</h2>")(SPECIMEN).replace("</section>", "</div>")));
  assert.deepEqual(result.layout.map(d => [d.id, d.severity]), [["FORMA-P067", "info"]]);
  assert.match(result.text, /no family contract is checked/);
});

test("each structural rule of the editorial narrative refuses the document that breaks it", () => {
  const cases = [
    ["FORMA-P061", /claimed on <div>/, text => replace("<article class", "<div class")(text).replace("</article>", "</div>")],
    ["FORMA-P061", /needs class 'forma-measure'/, replace('class="forma-measure forma-stack" data-layout-id', 'class="forma-stack" data-layout-id')],
    ["FORMA-P062", /has 0 'title' region/, replace("<header><h1>How the canal was drained</h1><p>An account in three parts.</p></header>", "")],
    ["FORMA-P062", /'title' region must come first/, text => replace("<header><h1>How the canal was drained</h1><p>An account in three parts.</p></header>\n", "")(text).replace("<footer>", "<header><h1>How the canal was drained</h1></header>\n<footer>")],
    ["FORMA-P062", /'title' region holds 0 <h1>/, replace("<h1>How the canal was drained</h1>", "<p>How the canal was drained</p>")],
    ["FORMA-P062", /has 0 'section' region/, text => text.replace(/<section>[\s\S]*?<\/section>\n/g, "")],
    ["FORMA-P062", /'closing' region must come last/, text => replace("<footer><p>Sources: the 1894 survey.</p></footer>\n", "")(text).replace("<section><h2>The work</h2>", "<footer><p>Sources.</p></footer>\n<section><h2>The work</h2>")],
    ["FORMA-P063", /<nav> is not a region/, replace("<section><h2>The work</h2>", '<nav aria-label="Related"><a href="other.html">Other reading</a></nav>\n<section><h2>The work</h2>')],
    ["FORMA-P063", /<p> is not a region/, replace("<section><h2>The work</h2>", "<p>A loose paragraph.</p>\n<section><h2>The work</h2>")],
    ["FORMA-P064", /opens with <h3>/, replace("<section><h2>The work</h2>", "<section><h3>The work</h3>")],
    ["FORMA-P064", /region has no heading/, replace("<section><h2>The work</h2>", "<section>")],
    ["FORMA-P064", /allows one <h1>; this is another/, replace("<h3>Depth</h3>", "<h1>Depth</h1>")],
    ["FORMA-P064", /jumps from h2 to h4/, replace("<h3>Depth</h3>", "<h4>Depth</h4>")],
    ["FORMA-P065", /<figure> has no <figcaption>/, replace("<figcaption>The lower lock after draining.</figcaption>", "")],
    ["FORMA-P065", /<figcaption> is not inside a <figure>/, replace("<section><h2>The work</h2><p>Text.</p>", "<section><h2>The work</h2><p>Text.</p><figcaption>A caption with no figure.</figcaption>")],
    ["FORMA-P066", /<main> may not sit inside/, replace("<section><h2>The work</h2><p>Text.</p>", "<section><h2>The work</h2><main><p>Text.</p></main>")],
    ["FORMA-P066", /data-layout-id> may not sit inside/, replace("<section><h2>The work</h2>", '<section data-layout-id="LAY-EDITORIAL-NARRATIVE" data-layout-version="1"><h2>The work</h2>')]
  ];
  const wrong = cases.map(([id, reason, change]) => [id, reason, check(change(ARTICLE))]).filter(([id, reason, result]) => result.code === 0 || !result.layout.some(d => d.id === id && reason.test(d.message)));
  assert.deepEqual(wrong.map(([id, reason, result]) => `${id} ${reason}: ${result.text}`), []);
});

test("a finding names the contract, the place and a correction", () => {
  const result = check(replace("<figcaption>The lower lock after draining.</figcaption>", "")(ARTICLE));
  const report = JSON.parse(spawnSync("dotnet", [dll, "--version"], { encoding: "utf8" }).stdout || "{}");
  assert.equal(result.layout.length, 1, result.text);
  const [finding] = result.layout;
  assert.equal(finding.contract, "layout-family/LAY-EDITORIAL-NARRATIVE@1");
  assert.ok(finding.line > 1 && finding.fix.length > 0, JSON.stringify(finding));
  assert.equal(typeof report, "object");
});

test("every catalog layout specimen passes the checker as a page: real bindings, no dead action, no dangling reference", () => {
  const dir = path.join(root, "catalog/specimens");
  const failing = readdirSync(dir)
    .filter(file => /^LAY-.*\.html$/.test(file))
    .map(file => [file, check(readFileSync(path.join(dir, file), "utf8").trim())])
    .filter(([, result]) => result.code !== 0 || result.errors.length > 0)
    .map(([file, result]) => `${file}: ${result.errors.map(e => `${e.id} ${e.message}`).join("; ")}`);
  assert.deepEqual(failing, []);
});
