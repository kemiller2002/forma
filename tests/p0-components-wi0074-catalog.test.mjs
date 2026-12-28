// WI-0074: catalog, pattern, Figma and release-record contract for avatar,
// application shell and progress circle. `npm run catalog:check` enforces the
// general rules; this suite pins the facts specific to this work item.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { loadCatalog } from "../tools/catalog/load.mjs";
import { MIN_MOBILE_EXAMPLES, MIN_SCENARIO_EXAMPLES, validateComponent } from "../tools/catalog/validate.mjs";

const NEW = {
  avatar: { category: "data", roots: ["forma-avatar", "forma-avatar-group"] },
  "app-shell": { category: "workspaces", roots: ["forma-app-shell"] },
  "progress-circle": { category: "feedback", roots: ["forma-progress-circle"] }
};
const catalog = await loadCatalog(process.cwd());
const planned = JSON.parse(fs.readFileSync("catalog/planned.json", "utf8")).planned;
const figma = JSON.parse(fs.readFileSync("figma/component-contracts.json", "utf8")).components;
const css = fs.readFileSync("dist/all.css", "utf8");
const inventory = fs.readFileSync("docs/COMPONENT-INVENTORY.md", "utf8");
const component = slug => catalog.components.find(item => item.slug === slug);
const everyHtml = slug => [component(slug).pattern, ...component(slug).examples.map(example => example.html)];

for (const [slug, expected] of Object.entries(NEW)) {
  test(`${slug}: catalog entry, pattern, Figma contract and inventory row are complete`, () => {
    const entry = component(slug);
    assert.ok(entry, `${slug} is in the catalog`);
    assert.equal(entry.category, expected.category);
    assert.deepEqual(validateComponent(catalog, entry), [], "no catalog gaps");
    assert.ok(entry.pattern?.trim(), `patterns/${slug}.html exists`);
    assert.ok(entry.examples.filter(example => !example.mobile).length >= MIN_SCENARIO_EXAMPLES);
    assert.ok(entry.examples.filter(example => example.mobile).length >= MIN_MOBILE_EXAMPLES);
    assert.deepEqual(entry.owns, expected.roots);
    for (const root of expected.roots) assert.match(css, new RegExp(`\\.${root}(?![a-z0-9-])`), `dist/all.css styles .${root}`);
    const contract = figma.find(item => item.id === slug);
    assert.equal(contract?.source, `patterns/${slug}.html`);
    assert.match(inventory, new RegExp(`\\| ${entry.name} \\| \`<forma-${slug}>\``));
  });
}

test("every avatar is named or hidden, and initials are never the name", () => {
  for (const html of everyHtml("avatar")) {
    for (const [tag] of html.matchAll(/<span class="forma-avatar"[^>]*>/g)) {
      const next = html.slice(html.indexOf(tag) + tag.length);
      const image = /^<img /.test(next);
      if (image) assert.match(next, /^<img class="forma-avatar__image" [^>]*alt="/, "image avatars carry alt");
      else assert.match(tag, /role="img" aria-label="[^"]{3,}"|aria-hidden="true"/, `${tag} needs a full-name label or aria-hidden`);
    }
  }
});

test("every application shell region is a landmark and the pattern has one main with a skip link", () => {
  const pattern = component("app-shell").pattern;
  assert.match(pattern, /<a class="forma-skip-link" href="#app-shell-main">/);
  assert.equal((pattern.match(/<main\b/g) ?? []).length, 1);
  assert.match(pattern, /<main class="forma-app-shell__main" id="app-shell-main"/);
  for (const html of everyHtml("app-shell")) {
    assert.doesNotMatch(html, /<div class="forma-app-shell__(header|nav|main|rail|footer|alerts)(?![-\w])/, "regions are landmarks, not divs");
    for (const [region] of html.matchAll(/<(nav|aside) class="forma-app-shell__[a-z]+"[^>]*>/g)) assert.match(region, /aria-label="/, `${region} is named`);
    for (const [alerts] of html.matchAll(/<section class="forma-app-shell__alerts"[^>]*>/g)) assert.match(alerts, /aria-label="Notifications" aria-live="polite"/);
  }
});

test("every progress circle pairs a labelled native progress with a hidden ring that agrees with it", () => {
  for (const html of everyHtml("progress-circle")) {
    const blocks = html.split(/(?=<(?:div|li) class="forma-progress-circle")/).filter(block => /^<(?:div|li) class="forma-progress-circle"/.test(block));
    assert.ok(blocks.length > 0);
    for (const block of blocks) {
      assert.match(block, /<svg class="forma-progress-circle__ring" viewBox="0 0 40 40" aria-hidden="true" focusable="false">/);
      const native = block.match(/<progress class="forma-progress-circle__native"([^>]*)>/)?.[1];
      assert.ok(native, "a native progress element");
      const label = native.match(/aria-labelledby="([^"]+)"/)?.[1];
      assert.ok(label && block.includes(`id="${label}"`), "named by its visible label");
      const value = native.match(/value="([\d.]+)"/)?.[1];
      const max = native.match(/max="([\d.]+)"/)?.[1] ?? "1";
      const dash = block.match(/forma-progress-circle__arc"[^>]*stroke-dasharray="([\d.]+) 100"/)?.[1];
      if (value === undefined) assert.equal(dash, undefined, "an indeterminate circle draws no arc");
      else assert.equal(Number(dash), Math.round((Number(value) / Number(max)) * 100), `ring ${dash} agrees with ${value}/${max}`);
    }
  }
});

test("catalog/planned.json no longer lists avatar, application shell or progress circle; no P0 remains", () => {
  const names = planned.map(item => item.name);
  for (const gone of ["Application shell", "Avatar", "Progress circle"]) assert.ok(!names.includes(gone), `${gone} is implemented and must leave planned.json`);
  assert.deepEqual(planned.filter(item => item.priority === "P0").map(item => item.name), []);
});

test("the release is 1.3.0 with a changelog and consumer note", () => {
  const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const [major, minor] = version.split(".").map(Number);
  assert.ok(major > 1 || (major === 1 && minor >= 3), `version ${version} is at least 1.3.0 (new classes are a minor release, QD-004)`);
  assert.match(fs.readFileSync("CHANGELOG.md", "utf8"), /^## 1\.3\.0$/m);
  assert.match(fs.readFileSync("docs/CONSUMING-FORMA.md", "utf8"), /^## 1\.3\.0$/m);
  for (const slug of Object.keys(NEW)) assert.match(fs.readFileSync("docs/AGENT-USAGE.md", "utf8"), new RegExp(`\`${slug}\``));
});
