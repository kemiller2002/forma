// WI-0014: CSS contract of the P0 requirement-defined components
// (breadcrumbs, data table, chip, icon button, keyboard shortcut, separator,
// inline message). Parses the real source and asserts the conventions that
// every Forma component follows: CSS layer, forma- namespace, semantic tokens
// only, logical properties, no motion, real 44px minimum sizes and a
// forced-colors branch.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { flattenCss, parseCss } from "../tools/motion-css.mjs";

const NEW_ROOTS = ["forma-breadcrumbs", "forma-table", "forma-table-region", "forma-chip", "forma-chip-list", "forma-icon-button", "forma-shortcut", "forma-separator", "forma-inline-message"];
const source = fs.readFileSync("src/styles/components.css", "utf8");
const { rules } = flattenCss(parseCss(source));
const mentionsNew = rule => NEW_ROOTS.some(root => new RegExp(`\\.${root}(?![a-z0-9-])`).test(rule.selector));
const mine = rules.filter(mentionsNew);
const declarationsOf = rule => Object.fromEntries(rule.declarations.map(item => [item.property, item.value]));
const rulesFor = selector => mine.filter(rule => rule.selector === selector);

test("every new component rule is in the forma.components layer under the forma- namespace", () => {
  assert.ok(mine.length > 40, "the new components have rules");
  for (const rule of mine) {
    assert.ok(rule.context.some(item => item.name === "layer" && item.prelude === "forma.components"), `${rule.selector} must be in @layer forma.components`);
    assert.doesNotMatch(rule.selector, /\.ef-/, `${rule.selector} must use the forma- namespace`);
  }
});

test("new components use semantic tokens only: no colour literals", () => {
  for (const rule of mine) {
    for (const { property, value } of rule.declarations) {
      assert.doesNotMatch(value, /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i, `${rule.selector} { ${property}: ${value} } uses a colour literal`);
    }
  }
});

test("new components use logical properties for direction-sensitive layout", () => {
  const physical = /^(margin|padding)-(left|right)$|^(left|right)$|^border-(left|right)(-|$)|^text-align$/;
  for (const rule of mine) {
    for (const { property, value } of rule.declarations) {
      if (property === "text-align") assert.doesNotMatch(value, /^(left|right)$/, `${rule.selector} aligns text physically`);
      else assert.doesNotMatch(property, physical, `${rule.selector} uses physical property ${property}`);
    }
  }
});

test("new components define no transition or animation of their own", () => {
  for (const rule of mine) {
    for (const { property } of rule.declarations) {
      assert.doesNotMatch(property, /^(transition|animation)/, `${rule.selector} must not animate; shared button motion is inherited`);
    }
  }
});

test("interactive parts use real 44px minimum sizes, not computed ones", () => {
  const minimum = (selector, property) => rulesFor(selector).map(declarationsOf).find(declarations => property in declarations)?.[property];
  for (const [selector, properties] of [
    [".forma-breadcrumbs a", ["min-block-size"]],
    [".forma-chip__remove", ["min-block-size", "min-inline-size"]],
    [".forma-icon-button", ["min-block-size", "min-inline-size"]],
    ["label.forma-chip", ["min-block-size"]],
    ["a.forma-chip", ["min-block-size"]]
  ]) {
    for (const property of properties) assert.equal(minimum(selector, property), "2.75rem", `${selector} ${property}`);
  }
});

test("selectable chips cover the whole chip with a native input and mark checked state beyond colour", () => {
  const input = declarationsOf(rulesFor(".forma-chip__input")[0]);
  assert.equal(input.position, "absolute");
  assert.equal(input.inset, "0");
  const checked = rulesFor(".forma-chip:has(> .forma-chip__input:checked)");
  assert.equal(declarationsOf(checked[0])["border-width"], "2px");
  const mark = rulesFor(".forma-chip:has(> .forma-chip__input:checked)::before");
  assert.match(declarationsOf(mark[0]).content, /\\2713/);
});

test("secondary-surface paints re-pair their foreground (contrast-pairs rule)", () => {
  for (const rule of mine) {
    const declarations = declarationsOf(rule);
    if (!/surface-secondary/.test(declarations.background ?? "")) continue;
    for (const property of ["--forma-color-text-secondary", "--forma-color-text-muted", "--forma-surface-accent-text-color"]) {
      assert.ok(property in declarations, `${rule.selector} must set ${property}`);
    }
  }
});

test("a forced-colors branch keeps the borders and states of the new components", () => {
  const forced = mine.filter(rule => rule.context.some(item => item.name === "media" && item.prelude === "(forced-colors: active)"));
  const selectors = forced.map(rule => rule.selector).join("\n");
  for (const needle of [".forma-table-region", ".forma-chip", ".forma-separator", ".forma-inline-message::before", ".forma-icon-button[aria-pressed=\"true\"]", "[aria-selected=\"true\"]"]) {
    assert.ok(selectors.includes(needle), `forced-colors rule for ${needle}`);
  }
  for (const rule of forced) {
    for (const { value } of rule.declarations) assert.match(value, /^(CanvasText|Highlight|Canvas)$/, `${rule.selector} uses system colours only`);
  }
});

test("the data table region contains horizontal overflow and the table never sets a fixed width", () => {
  const region = declarationsOf(rulesFor(".forma-table-region")[0]);
  assert.equal(region["overflow-x"], "auto");
  assert.equal(region["max-inline-size"], "100%");
  const table = declarationsOf(rulesFor(".forma-table")[0]);
  assert.equal(table["inline-size"], "100%");
  assert.equal(table["border-collapse"], "collapse");
});
