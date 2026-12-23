// Presentation extensions (FCR-R110): a named, versioned, separately approved set of classes with its own
// stylesheet. Each case is a pure change to one passing arrangement plus the finding it must raise.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registry = path.join(root, "experiments/FCR-001/registry/presentation-registry.json");
const forma = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version;
// The suite builds the checker once before the test files start (package.json); two files building the same
// project at the same time collide. Run alone, a file builds it itself.
if (!process.env.FORMA_PRESENTATION_BUILT) execFileSync("dotnet", ["build", path.join(root, "tools/Presentation"), "-c", "Release", "--nologo", "-v", "q"], { stdio: "pipe" });
const dll = path.join(root, "tools/Presentation/bin/Release/net10.0/forma-presentation.dll");
const sha = text => createHash("sha256").update(text).digest("hex");

const CSS = `.acme-mark { display: grid; color: var(--forma-color-text-heading); --acme-mark-size: 2rem; }
@media (width < 30rem) { .acme-mark__name { font-size: 1.5rem; } }
.acme-mark .acme-mark__name:hover { letter-spacing: 0.1em; }
`;
const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>T</title><link rel="stylesheet" href="acme.css"></head>
<body><main><div class="forma-container"><div class="acme-mark"><p class="acme-mark__name">Acme</p></div><p>Text</p></div></main></body></html>`;
const MANIFEST = {
  schema: "forma.presentation-extension/1", name: "acme-identity", version: "1.0.0", owner: "Acme", prefix: "acme-", forma,
  stylesheet: { href: "acme.css", source: "acme.css" },
  classes: { "acme-mark": { kind: "root", elements: ["div"] }, "acme-mark__name": { kind: "part", of: "acme-mark", elements: ["p", "h1"] } },
  approval: { approvedBy: "Design review board", approvedOn: "2026-12-01", expires: "2999-01-01" }
};

// Pure description of one arrangement; `arrange` writes it and runs the checker.
const arrange = ({ css = CSS, page = PAGE, manifest = m => m, pinnedCss = css, tamper = text => text } = {}) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-extension-"));
  const edited = manifest(structuredClone(MANIFEST));
  const text = `${JSON.stringify({ ...edited, stylesheet: { ...edited.stylesheet, sha256: sha(pinnedCss) } }, null, 2)}\n`;
  writeFileSync(path.join(dir, "acme.css"), css);
  writeFileSync(path.join(dir, "acme.extension.json"), tamper(text));
  writeFileSync(path.join(dir, "index.html"), page);
  writeFileSync(path.join(dir, "policy.json"), JSON.stringify({ schema: "forma.presentation-policy/1", registry: { forma, sha256: sha(readFileSync(registry)) },
    stylesheets: [], scripts: [], exceptions: [], extensions: [{ href: "acme.extension.json", sha256: sha(text) }] }));
  const result = spawnSync("dotnet", [dll, "check", "index.html", "--registry", registry, "--policy", "policy.json", "--json"], { cwd: dir, encoding: "utf8" });
  const diagnostics = JSON.parse(result.stdout).diagnostics;
  return { code: result.status, ids: diagnostics.map(d => d.id), text: diagnostics.map(d => `${d.id} ${d.message}`).join("\n") };
};

test("an approved extension allows its declared classes and its own stylesheet, and says so once", () => {
  const result = arrange();
  assert.equal(result.code, 0, result.text);
  assert.deepEqual(result.ids.filter(id => id.startsWith("FORMA-P09")), ["FORMA-P093"]);
  assert.match(result.text, /acme-identity 1\.0\.0, owned by Acme and approved by Design review board until 2999-01-01, allows 2 classes/);
});

test("an extension that is not in force fails the page and says why", () => {
  const cases = [
    [m => ({ ...m, approval: { ...m.approval, approvedBy: "" } }), /has not been approved/],
    [m => ({ ...m, approval: { ...m.approval, approvedBy: "Acme" } }), /its approver is its owner/],
    [m => ({ ...m, approval: { ...m.approval, expires: "2020-01-01" } }), /expired on 2020-01-01/],
    [m => ({ ...m, approval: { ...m.approval, expires: "" } }), /no expiry date/],
    [m => ({ ...m, forma: "1.6.0" }), /reviewed against Forma 1\.6\.0/],
    [m => ({ ...m, prefix: "forma-" }), /never Forma's/],
    [m => ({ ...m, classes: { ...m.classes, "other-thing": { kind: "root", elements: ["div"] } } }), /'other-thing' does not start with its prefix/]
  ];
  const wrong = cases.map(([manifest, reason]) => [reason, arrange({ manifest })]).filter(([reason, result]) => result.code === 0 || !result.ids.includes("FORMA-P094") || !reason.test(result.text));
  assert.deepEqual(wrong.map(([reason, result]) => `${reason}: ${result.text}`), []);
});

test("a stylesheet or manifest changed after approval is refused", () => {
  const sheet = arrange({ pinnedCss: `${CSS}/* as approved */` });
  assert.ok(sheet.ids.includes("FORMA-P094") && /does not match the digest that was approved/.test(sheet.text), sheet.text);
  const manifest = arrange({ tamper: text => text.replace("Design review board", "Someone else") });
  assert.ok(manifest.code !== 0 && /missing or does not match the digest the policy pins/.test(manifest.text), manifest.text);
  // With the manifest refused its classes are unknown again.
  assert.ok(manifest.ids.includes("FORMA-P002"), manifest.text);
});

test("an extension stylesheet may style only its own classes", () => {
  const cases = [
    ["a { color: red; }", /Selector 'a' names no class of this extension/],
    [":root { --acme-x: 1; }", /Selector ':root' names no class of this extension/],
    [".acme-mark .forma-button { color: red; }", /names a class or Forma attribute outside this extension/],
    [".acme-mark[data-forma-variant] { color: red; }", /names a class or Forma attribute outside this extension/],
    [".acme-mark { color: red !important; }", /uses !important/],
    [".acme-mark { --forma-color-text-primary: red; }", /sets --forma-color-text-primary/],
    ["@font-face { font-family: X; }", /'@font-face' is not allowed/],
    ["@keyframes spin { to { rotate: 1turn; } }", /names an animation without the prefix/],
    ["@media (width < 30rem) { p { margin: 0; } }", /Selector 'p' names no class/]
  ];
  const wrong = cases.map(([extra, reason]) => [reason, arrange({ css: `${CSS}${extra}\n` })]).filter(([reason, result]) => result.code === 0 || !result.ids.includes("FORMA-P095") || !reason.test(result.text));
  assert.deepEqual(wrong.map(([reason, result]) => `${reason}: ${result.text}`), []);
  assert.equal(arrange({ css: `${CSS}@keyframes acme-spin { to { rotate: 1turn; } }\n` }).code, 0);
});

test("extension classes are held to their declaration, and an undeclared class is still unknown", () => {
  const element = arrange({ page: PAGE.replace('<div class="acme-mark">', '<section class="acme-mark">').replace("</div><p>Text", "</section><p>Text") });
  assert.ok(element.ids.includes("FORMA-P096") && /is on <section>; the extension declares it for <div>/.test(element.text), element.text);
  const outside = arrange({ page: PAGE.replace("<p>Text</p>", '<p class="acme-mark__name">Loose</p>') });
  assert.ok(outside.ids.includes("FORMA-P096") && /used outside its component 'acme-mark'/.test(outside.text), outside.text);
  const undeclared = arrange({ page: PAGE.replace("<p>Text</p>", '<p class="acme-banner">New</p>') });
  assert.ok(undeclared.ids.includes("FORMA-P002"), undeclared.text);
  const forma = arrange({ page: PAGE.replace("<p>Text</p>", '<p class="forma-acme">New</p>') });
  assert.ok(forma.ids.includes("FORMA-P001"), forma.text);
});
