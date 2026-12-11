// forma#229 (WI-0078): the collapsible site navigation is opt-in. Every rule
// that styles it is scoped to data-forma-nav="disclosure" on the site header,
// so a header without the attribute renders exactly as in 1.5.0, and it uses
// no script. Browser behavior is covered by tests/browser/nav-disclosure.spec.mjs.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const source = fs.readFileSync("src/marketing/components.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const scope = '.forma-site-header[data-forma-nav="disclosure"]';

// Selector lists of style rules (not at-rules), with their nesting context.
function rules(css) {
  const found = [];
  const stack = [];
  let buffer = "";
  for (const char of css) {
    if (char === "{") {
      const prelude = buffer.trim();
      stack.push(prelude);
      if (!prelude.startsWith("@")) found.push({ selectors: prelude.split(",").map(part => part.trim()), context: stack.slice(0, -1) });
      buffer = "";
    } else if (char === "}") {
      stack.pop();
      buffer = "";
    } else if (char === ";") {
      buffer = "";
    } else {
      buffer += char;
    }
  }
  return found;
}

const all = rules(source);
const touchesDisclosure = selector => /data-forma-nav|forma-site-nav__(toggle|disclosure)|::details-content/.test(selector);

test("every collapsible-navigation selector is scoped to the opt-in attribute", () => {
  const offenders = all.flatMap(rule => rule.selectors).filter(touchesDisclosure).filter(selector => !selector.startsWith(scope));
  assert.deepEqual(offenders, []);
  assert.ok(all.some(rule => rule.selectors.some(selector => selector.startsWith(scope))), "the opt-in rules exist");
});

test("the opt-in is the only value of data-forma-nav", () => {
  const values = new Set([...source.matchAll(/data-forma-nav="([^"]*)"/g)].map(match => match[1]));
  assert.deepEqual([...values], ["disclosure"]);
});

test("the collapsed and expanded layouts are a 48rem container query on the header, behind ::details-content support", () => {
  const narrow = all.filter(rule => rule.context.some(item => item === "@container forma-site-header (inline-size < 48rem)"));
  const wide = all.filter(rule => rule.context.some(item => item === "@container forma-site-header (inline-size >= 48rem)"));
  assert.ok(narrow.length > 0 && wide.length > 0);
  for (const rule of [...narrow, ...wide]) {
    assert.ok(rule.context.includes("@supports selector(::details-content)"), `${rule.selectors[0]} must sit behind @supports selector(::details-content)`);
  }
  const shown = wide.find(rule => rule.selectors.some(selector => selector.endsWith(".forma-site-nav__disclosure::details-content")));
  assert.ok(shown, "from 48rem the disclosure content is forced visible");
  const block = source.slice(source.indexOf("@container forma-site-header (inline-size >= 48rem)"));
  assert.match(block, /content-visibility:\s*visible/);
  assert.ok(wide.some(rule => rule.selectors.some(selector => selector.endsWith(".forma-site-nav__toggle"))), "from 48rem the toggle is hidden");
  assert.ok(narrow.some(rule => rule.selectors.some(selector => selector.endsWith(".forma-site-nav__disclosure:not([open]) > .forma-site-nav__list"))), "below 48rem a closed list is visibility: hidden, so no engine lets Tab reach it");
});

test("browsers without ::details-content keep the toggle at every width", () => {
  const fallback = all.filter(rule => rule.context.includes("@supports not selector(::details-content)"));
  assert.ok(fallback.length > 0, "a fallback exists");
  for (const rule of fallback) {
    for (const selector of rule.selectors) assert.doesNotMatch(selector, /__toggle$/, "the fallback must not hide the toggle");
  }
});

test("print and forced colors cover the opt-in", () => {
  const print = all.filter(rule => rule.context.includes("@media print"));
  assert.ok(print.some(rule => rule.selectors.includes(`${scope} .forma-site-nav`)), "print hides the opted-in navigation");
  const forced = all.filter(rule => rule.context.includes("@media (forced-colors: active)"));
  assert.ok(forced.some(rule => rule.selectors.includes(`${scope} .forma-site-nav__toggle`)), "forced colors keep the toggle bordered");
});

test("the fixtures and the documented markup carry no script", () => {
  for (const file of ["tests/browser/fixture/nav-disclosure.html", "tests/browser/fixture/nav-disclosure-editorial.html"]) {
    const html = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(html, /<script|\son[a-z]+=/i, file);
    assert.match(html, /<nav class="forma-site-nav" aria-label="Primary">\s*<details class="forma-site-nav__disclosure">\s*<summary class="forma-site-nav__toggle">[^<]+<\/summary>\s*<ul class="forma-site-nav__list">/, file);
  }
});
