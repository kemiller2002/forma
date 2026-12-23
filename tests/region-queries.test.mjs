import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { regionBlocks, withRegionQueries } from "../tools/region-queries.mjs";

const sources = ["foundations.css", "components.css", "assessment.css", "skins.css"].map(file => fs.readFileSync(`src/styles/${file}`, "utf8"));

test("a viewport-width block gains a region twin directly after it; other text is unchanged", () => {
  const css = ["a { color: red; }", "  @media (width < 48rem) {", "    .x { display: grid; }", "  }", "b { color: blue; }"].join("\n");
  assert.equal(withRegionQueries(css), ["a { color: red; }", "  @media (width < 48rem) {", "    .x { display: grid; }", "  }", "  @container forma-region (width < 48rem) {", "    .x { display: grid; }", "  }", "b { color: blue; }"].join("\n"));
});

test("a one-line block is twinned; a nested block closes at its own brace", () => {
  assert.equal(withRegionQueries("@media (width < 30rem) { .x { gap: 0; } }"), "@media (width < 30rem) { .x { gap: 0; } }\n@container forma-region (width < 30rem) { .x { gap: 0; } }");
  const nested = ["@media (width < 30rem) {", "  @supports (gap: 1px) {", "    .x { gap: 0; }", "  }", "}", ".after {}"].join("\n");
  assert.equal(regionBlocks(nested).length, 1);
  assert.ok(withRegionQueries(nested).endsWith("}\n.after {}"));
});

test("a viewport-only block, a compound query and a min-width query are left alone", () => {
  const untouched = ["@media (width < 48rem) { /* forma:viewport-only */", "  .dialog { inline-size: 100vw; }", "}", "@media (width < 48rem), (pointer: coarse) {", "  .x {}", "}", "@media (width >= 48rem) {", "  .y {}", "}"].join("\n");
  assert.equal(withRegionQueries(untouched), untouched);
});

test("an unclosed block is an error, not silent output", () => {
  assert.throws(() => withRegionQueries("@media (width < 48rem) {\n .x {"), /Unclosed/);
});

test("every viewport-width query in Forma's styles is either twinned or declared viewport-only", () => {
  // A max-width query written another way would be skipped silently, so the spelling is fixed.
  for (const css of sources) {
    const narrowing = css.split("\n").filter(line => /^\s*@media[^{]*(max-width|width\s*<)/.test(line));
    const handled = narrowing.filter(line => /^\s*@media \(width < [0-9.]+rem\) \{/.test(line) || /^\s*@media \(width < 48rem\), \(pointer: coarse\) \{/.test(line));
    assert.deepEqual(narrowing, handled);
  }
  assert.ok(sources.flatMap(regionBlocks).length >= 28);
});

test("the built stylesheet carries one region twin per block", { skip: !fs.existsSync("dist/components.css") }, () => {
  const built = ["foundations.css", "components.css", "assessment.css"].map(file => fs.readFileSync(`dist/${file}`, "utf8")).join("\n");
  // Twins, plus the region rules written by hand in the sources (the narrow tier).
  const count = text => (text.match(/@container forma-region \(width < [0-9]/g) ?? []).length;
  assert.equal(count(built), sources.flatMap(regionBlocks).length + count(sources.join("\n")));
});
