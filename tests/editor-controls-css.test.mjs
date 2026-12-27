// CSS contract of the toolbar, the item list, the selected state of ordinary buttons, and the two layout fixes that
// came with them (workspace shell parts, key-value rows).
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { flattenCss, parseCss } from "../tools/motion-css.mjs";

const { rules } = flattenCss(parseCss(fs.readFileSync("src/styles/components.css", "utf8")));
const using = pattern => rules.filter(rule => pattern.test(rule.selector));
const within = (rule, name, prelude) => rule.context.some(item => item.name === name && prelude.test(item.prelude));
const value = (rule, property) => rule.declarations.find(item => item.property === property)?.value;
const added = using(/\.forma-(toolbar|item-list|secondary-text)(?![a-z0-9-])/);
const selected = using(/aria-pressed="true"\], \[aria-current\]/);

test("the new rules are in the component layer, use tokens or system colours and logical properties, and do not animate", () => {
  assert.ok(added.length > 25);
  added.forEach(rule => {
    assert.ok(within(rule, "layer", /^forma\.components$/), rule.selector);
    rule.declarations.forEach(({ property, value: text }) => {
      assert.doesNotMatch(property, /^(margin|padding|border)-(left|right)|^(left|right|width|height)$|^(transition|animation)/, `${rule.selector} { ${property} }`);
      assert.doesNotMatch(text.replace(/var\(--forma-color[^)]*\)/g, ""), /#[0-9a-f]{3,8}\b|\b(rgb|hsl)a?\(/i, `${rule.selector} { ${property}: ${text} }`);
    });
  });
});

test("the selected state is a border as well as a colour, survives forced colors and never uses the focus outline", () => {
  const plain = selected.find(rule => value(rule, "border"));
  const forced = selected.filter(rule => within(rule, "media", /forced-colors: active/));
  assert.match(value(plain, "border"), /^3px solid/);
  assert.equal(forced.length, 1);
  assert.equal(value(forced[0], "border-color"), "Highlight");
  selected.forEach(rule => assert.equal(rule.declarations.some(item => /^(outline|box-shadow)/.test(item.property)), false, rule.selector));
  selected.forEach(rule => assert.match(rule.selector, /\[aria-current\]:not\(\[aria-current="false"\]/));
});

test("a workspace shell drops the row, column and gap of a part that is absent or hidden", () => {
  const absent = using(/^\.forma-workspace-shell:where\(:not\(:has\(/);
  assert.equal(absent.length, 4);
  absent.forEach(rule => assert.match(rule.selector, /:not\(\[hidden\]\)/));
});

test("a key-value row reads its own width", () => {
  assert.ok(using(/\.forma-key-value-list/).some(rule => /100%/.test(value(rule, "--forma-key-value-stack") ?? "") && !within(rule, "media", /width/)));
});

test("the catalog no longer lists the two fixed defects, and still says what the toolbar lacks", () => {
  const known = JSON.parse(fs.readFileSync("catalog/known-issues.json", "utf8")).issues.map(item => item.component);
  assert.deepEqual(known.filter(name => name === "workspace-shell" || name === "key-value-list"), []);
  const planned = JSON.parse(fs.readFileSync("catalog/planned.json", "utf8")).planned.find(item => /^Toolbar/.test(item.name));
  assert.match(planned.note, /roving focus.*overflow menu.*not provided/);
});
