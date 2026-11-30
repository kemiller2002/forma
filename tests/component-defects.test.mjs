// WI-0013: static markup contracts for the documentation-discovered component
// defects that live in canonical patterns and catalog examples. The rendered
// (CSS) side is covered by tests/browser/component-defects.spec.mjs.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const patterns = fs.readdirSync(path.join(root, "patterns")).filter((f) => f.endsWith(".html"))
  .map((f) => ({ name: `patterns/${f}`, html: fs.readFileSync(path.join(root, "patterns", f), "utf8") }));
const catalog = [];
for (const dir of ["components", "compositions"]) {
  for (const f of fs.readdirSync(path.join(root, "catalog", dir)).filter((n) => n.endsWith(".mjs"))) {
    const entry = (await import(path.join(root, "catalog", dir, f))).default;
    for (const example of entry.examples ?? []) catalog.push({ name: `catalog/${dir}/${f} (${example.title ?? example.id ?? "example"})`, html: example.html });
  }
}
const sources = [...patterns, ...catalog];
const tags = (html) => [...html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)].map((m) => ({ tag: m[1].toLowerCase(), attrs: m[2], text: m[0] }));

test("aside never carries role=status or role=alert (ARIA in HTML)", () => {
  const bad = sources.flatMap(({ name, html }) => tags(html)
    .filter((t) => t.tag === "aside" && /\srole="(status|alert)"/.test(t.attrs)).map(() => name));
  assert.deepEqual(bad, []);
});

test("aria-label, aria-labelledby and aria-describedby sit on elements ARIA can name", () => {
  // div, span, p and pre have no implicit role; naming them is ignored unless a role is added.
  const bad = sources.flatMap(({ name, html }) => tags(html)
    .filter((t) => ["div", "span", "p", "pre"].includes(t.tag)
      && /\saria-(label|labelledby|describedby)=/.test(t.attrs) && !/\srole=/.test(t.attrs))
    .map((t) => `${name}: ${t.text.replace(/\s+/g, " ").slice(0, 90)}`));
  assert.deepEqual(bad, []);
});

test("dismiss buttons are named by their visible label (WCAG 2.5.3)", () => {
  for (const { name, html } of sources) {
    for (const m of html.matchAll(/<button\b[^>]*\saria-label="([^"]+)"[^>]*>(Close|Dismiss)<\/button>/g)) {
      assert.ok(m[1].toLowerCase().includes(m[2].toLowerCase()), `${name}: "${m[2]}" is not in "${m[1]}"`);
    }
  }
  for (const slug of ["fault-notification", "toast"]) {
    const html = patterns.find((p) => p.name === `patterns/${slug}.html`).html;
    assert.match(html, /<button[^>]*>Dismiss<\/button>/);
    assert.doesNotMatch(html, /aria-label="Dismiss notification"/);
  }
});

test("aria-controls on a tab points at a panel in the same pattern", () => {
  const tabs = patterns.find((p) => p.name === "patterns/tabs.html").html;
  for (const m of tabs.matchAll(/aria-controls="([^"]+)"/g)) assert.ok(tabs.includes(`id="${m[1]}"`), `missing panel #${m[1]}`);
});

test("scrollable canonical regions are keyboard reachable and named", () => {
  const board = patterns.find((p) => p.name === "patterns/lane-board.html").html;
  assert.match(board, /<section class="forma-lane-board"[^>]*tabindex="0"/);
  const code = patterns.find((p) => p.name === "patterns/code-sample.html").html;
  assert.match(code, /<pre[^>]*role="region"[^>]*aria-labelledby/);
});

test("the composer's submit button lives in a form; emphasis-budget has no literal \\n", () => {
  const composer = patterns.find((p) => p.name === "patterns/composer.html").html;
  assert.match(composer, /<form class="forma-composer"[\s\S]*type="submit"[\s\S]*<\/form>/);
  assert.ok(!patterns.find((p) => p.name === "patterns/emphasis-budget.html").html.includes("\\n"));
});

test("no canonical pattern nests <main> inside a <section> landmark", () => {
  const bad = [];
  for (const { name, html } of sources) {
    const open = [];
    for (const m of html.matchAll(/<(\/?)(section|main)\b[^>]*>/g)) {
      if (m[2] === "section") { if (m[1]) open.pop(); else open.push(1); } else if (!m[1] && open.length) bad.push(name);
    }
  }
  assert.deepEqual(bad, []);
});

test("the marketing section rhythm is scoped to .forma-site", () => {
  const layouts = fs.readFileSync(path.join(root, "src", "marketing", "layouts.css"), "utf8");
  assert.ok(!/^\s*\.forma-section > \* \+ \*/m.test(layouts));
  assert.match(layouts, /\.forma-site \.forma-section > \* \+ \*/);
});
