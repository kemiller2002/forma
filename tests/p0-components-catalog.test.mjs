// WI-0014: catalog, pattern, Figma and release-record contract for the P0
// components. `npm run catalog:check` enforces the general rules; this suite
// pins the facts specific to this work item so they cannot silently regress.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { loadCatalog } from "../tools/catalog/load.mjs";
import { MIN_MOBILE_EXAMPLES, MIN_SCENARIO_EXAMPLES, validateComponent } from "../tools/catalog/validate.mjs";

const NEW = {
  breadcrumbs: { category: "navigation", roots: ["forma-breadcrumbs"] },
  "data-table": { category: "data", roots: ["forma-table", "forma-table-region"] },
  chip: { category: "selection", roots: ["forma-chip", "forma-chip-list"] },
  "icon-button": { category: "actions", roots: ["forma-icon-button"] },
  "keyboard-shortcut": { category: "keyboard", roots: ["forma-shortcut"] },
  separator: { category: "layout", roots: ["forma-separator"] },
  "inline-message": { category: "feedback", roots: ["forma-inline-message"] }
};
const catalog = await loadCatalog(process.cwd());
const planned = JSON.parse(fs.readFileSync("catalog/planned.json", "utf8")).planned;
const figma = JSON.parse(fs.readFileSync("figma/component-contracts.json", "utf8")).components;
const css = fs.readFileSync("dist/all.css", "utf8");
const inventory = fs.readFileSync("docs/COMPONENT-INVENTORY.md", "utf8");

for (const [slug, expected] of Object.entries(NEW)) {
  test(`${slug}: catalog entry, pattern, Figma contract and inventory row are complete`, () => {
    const component = catalog.components.find(item => item.slug === slug);
    assert.ok(component, `${slug} is in the catalog`);
    assert.equal(component.category, expected.category);
    assert.deepEqual(validateComponent(catalog, component), [], "no catalog gaps");
    assert.ok(component.pattern?.trim(), `patterns/${slug}.html exists`);
    assert.ok(component.examples.filter(example => !example.mobile).length >= MIN_SCENARIO_EXAMPLES);
    assert.ok(component.examples.filter(example => example.mobile).length >= MIN_MOBILE_EXAMPLES);
    assert.deepEqual(component.owns, expected.roots);
    for (const root of expected.roots) assert.match(css, new RegExp(`\\.${root}(?![a-z0-9-])`), `dist/all.css styles .${root}`);
    const contract = figma.find(item => item.id === slug);
    assert.equal(contract?.source, `patterns/${slug}.html`);
    assert.match(inventory, new RegExp(`\\| ${component.name} \\| \`<forma-${slug}>\``));
  });
}

test("the markup contracts are accessible by construction", () => {
  const html = slug => catalog.components.find(item => item.slug === slug).pattern;
  assert.match(html("breadcrumbs"), /<nav class="forma-breadcrumbs" aria-label="Breadcrumb">\s*<ol>/);
  assert.equal((html("breadcrumbs").match(/aria-current="page"/g) ?? []).length, 1);
  assert.match(html("data-table"), /<caption id="data-table-caption">/);
  assert.match(html("data-table"), /role="region" aria-labelledby="data-table-caption" tabindex="0"/);
  assert.ok((html("data-table").match(/<th scope="(col|row)"/g) ?? []).length >= 7, "every header cell has a scope");
  assert.match(html("chip"), /class="forma-chip__remove" aria-label="Remove filter/);
  assert.match(html("chip"), /<label class="forma-chip"><input class="forma-chip__input" type="checkbox"/);
  assert.match(html("icon-button"), /<span class="forma-visually-hidden">[^<]+<\/span><\/button>/);
  assert.match(html("icon-button"), /aria-hidden="true"/);
  assert.match(html("keyboard-shortcut"), /<kbd>Ctrl<\/kbd>\+<kbd>K<\/kbd>/);
  assert.match(html("separator"), /<hr class="forma-separator">/);
  assert.match(html("inline-message"), /data-forma-status="warning"><span class="forma-inline-message__label">Warning:<\/span>/);
});

test("catalog/planned.json no longer lists what is implemented and keeps the follow-up work", () => {
  const names = planned.map(item => item.name);
  for (const gone of ["Breadcrumbs", "Data table styling", "Tag / chip", "Icon and icon button", "Keyboard shortcut display", "Separator / divider", "Inline message"]) {
    assert.ok(!names.includes(gone), `${gone} is implemented and must leave planned.json`);
  }
  for (const kept of ["Application shell", "Avatar", "Progress circle"]) {
    assert.ok(names.includes(kept), `${kept} is deferred and stays planned`);
  }
});

test("the release is a minor version with a changelog and consumer note", () => {
  const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const [major, minor] = version.split(".").map(Number);
  assert.ok(major > 1 || (major === 1 && minor >= 2), `version ${version} is at least 1.2.0 (new classes are a minor release, QD-004)`);
  assert.match(fs.readFileSync("CHANGELOG.md", "utf8"), /^## 1\.2\.0$/m);
  assert.match(fs.readFileSync("docs/CONSUMING-FORMA.md", "utf8"), /^## 1\.2\.0$/m);
  assert.match(fs.readFileSync("docs/AGENT-USAGE.md", "utf8"), /`breadcrumbs`/);
});
