// The differential corpus (tests/differential/corpus.json) is what the generator makes with this tool, so the
// browser comparison (tests/browser/strict-differential.spec.mjs) is run against the compiler as it is now.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { candidate, generate } from "./differential/generate.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("the generator is deterministic", () => {
  assert.equal(candidate(17), candidate(17));
  assert.notEqual(candidate(17), candidate(18));
});

test("the committed corpus is what the generator makes with the current compiler", () => {
  const made = JSON.stringify(generate(), null, 1) + "\n";
  assert.equal(readFileSync(path.join(root, "tests/differential/corpus.json"), "utf8") === made, true, "tests/differential/corpus.json is out of date. Run node tests/differential/generate.mjs.");
});

test("the corpus exercises the structure a browser rebuilds, and the awkward tokens the trials used", () => {
  const { cases, accepted, candidates } = JSON.parse(readFileSync(path.join(root, "tests/differential/corpus.json"), "utf8"));
  const count = (field, pattern) => cases.filter(entry => pattern.test(entry[field])).length;
  assert.ok(accepted < candidates / 2, "most candidates should be refused: the generator is meant to be hostile");
  const coverage = {
    tables: count("tree", /<table/), cells: count("tree", /<td/), items: count("tree", /<li>/), nestedLists: count("tree", /<li>.*<(ul|ol)>/), links: count("tree", /<a /),
    quotations: count("tree", /<blockquote/), descriptions: count("tree", /<dd>/), code: count("tree", /<pre/), figures: count("tree", /<figure/),
    bareLessThan: count("source", /<[ <>3]|<<|<$/m), strayEndTags: count("source", /<\/(x|3|>|p x| p)/), droppedComments: count("source", /<!-- a--b -->|<!-- x --!>|<!--<p>-->/), references: count("source", /&#x3c;|&eacute;|&nbsp;/)
  };
  Object.entries(coverage).forEach(([name, cases]) => assert.ok(cases >= 10, `only ${cases} cases with ${name}`));
});
