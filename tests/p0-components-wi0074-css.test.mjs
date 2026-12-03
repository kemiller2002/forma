// WI-0074: CSS contract of the last three P0 requirement-defined components
// (avatar, application shell, progress circle). Parses the real source and
// asserts the conventions every Forma component follows: CSS layer, forma-
// namespace, semantic tokens only, logical properties, no motion, real 44px
// minimum sizes for targets, breakpoint tokens and a forced-colors branch.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { flattenCss, parseCss } from "../tools/motion-css.mjs";

const NEW_ROOTS = ["forma-avatar", "forma-avatar-group", "forma-app-shell", "forma-progress-circle"];
const source = fs.readFileSync("src/styles/components.css", "utf8");
const { rules } = flattenCss(parseCss(source));
const mentionsNew = rule => NEW_ROOTS.some(root => new RegExp(`\\.${root}(?![a-z0-9-])`).test(rule.selector));
const mine = rules.filter(mentionsNew);
const declarationsOf = rule => Object.fromEntries(rule.declarations.map(item => [item.property, item.value]));
const rulesFor = selector => mine.filter(rule => rule.selector === selector);
const first = selector => declarationsOf(rulesFor(selector)[0] ?? { declarations: [] });
const inMedia = (rule, prelude) => rule.context.some(item => item.name === "media" && item.prelude === prelude);

test("every new component rule is in the forma.components layer under the forma- namespace", () => {
  assert.ok(mine.length > 30, "the new components have rules");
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
  const physical = /^(margin|padding)-(left|right)$|^(left|right)$|^border-(left|right)(-|$)|^text-align$|^(width|height|min-width|min-height|max-width)$/;
  for (const rule of mine) {
    for (const { property, value } of rule.declarations) {
      if (property === "text-align") assert.doesNotMatch(value, /^(left|right)$/, `${rule.selector} aligns text physically`);
      else assert.doesNotMatch(property, physical, `${rule.selector} uses physical property ${property}`);
    }
  }
});

test("new components define no transition or animation", () => {
  for (const rule of mine) {
    for (const { property } of rule.declarations) {
      assert.doesNotMatch(property, /^(transition|animation)/, `${rule.selector} must not animate`);
    }
  }
});

test("application shell navigation links use a real 44px minimum size", () => {
  assert.equal(first(".forma-app-shell__nav a")["min-block-size"], "2.75rem");
});

test("the application shell responds at the breakpoint tokens and keeps source order", () => {
  const shell = rulesFor(".forma-app-shell");
  const desktop = shell.find(rule => inMedia(rule, "(width < 64rem)"));
  const tablet = shell.find(rule => inMedia(rule, "(width < 48rem)"));
  assert.ok(desktop && tablet, "the shell changes below 64rem and below 48rem");
  assert.match(declarationsOf(tablet)["grid-template-areas"], /"header"\s+"alerts"\s+"nav"\s+"main"\s+"rail"\s+"footer"/, "single column in source order");
  for (const rule of mine) {
    for (const { property } of rule.declarations) assert.notEqual(property, "order", `${rule.selector} must not reorder regions`);
  }
  assert.equal(first(".forma-app-shell__main")["grid-area"], "main");
  assert.equal(first(".forma-app-shell")["grid-template-columns"], "auto minmax(0, 1fr) auto");
});

test("the progress circle never sets the arc's dash array or a round cap", () => {
  for (const rule of mine.filter(item => /__arc/.test(item.selector))) {
    const declarations = declarationsOf(rule);
    assert.ok(!("stroke-dasharray" in declarations), `${rule.selector} must not override the application's value`);
    if ("stroke-linecap" in declarations) assert.equal(declarations["stroke-linecap"], "butt");
  }
  assert.ok(Number(first(".forma-progress-circle__arc")["stroke-width"]) >= 2 * Number(first(".forma-progress-circle__track")["stroke-width"]), "arc is at least twice the track, a cue beyond colour");
  const hidden = first(".forma-progress-circle__native");
  assert.equal(hidden.position, "absolute");
  assert.equal(hidden["clip-path"], "inset(50%)");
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
  const forced = mine.filter(rule => inMedia(rule, "(forced-colors: active)"));
  const selectors = forced.map(rule => rule.selector).join("\n");
  for (const needle of [".forma-avatar", ".forma-app-shell__nav", ".forma-app-shell__rail", "a[aria-current=\"page\"]", ".forma-progress-circle__track", ".forma-progress-circle__arc"]) {
    assert.ok(selectors.includes(needle), `forced-colors rule for ${needle}`);
  }
  for (const rule of forced) {
    for (const { value } of rule.declarations) assert.match(value, /^(CanvasText|Highlight|Canvas)$/, `${rule.selector} uses system colours only`);
  }
});
