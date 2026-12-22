import assert from "node:assert/strict";
import test from "node:test";
import { VARIANTS, scaleMismatch, summarise } from "../tools/render-check/render-check.mjs";

test("one defect seen in several states and viewports is one finding that lists them", () => {
  const raw = [
    { kind: "split word", detail: '"Choose" (119px) split in button, 320px available', state: "listing", variant: "320px at 200% text" },
    { kind: "split word", detail: '"Choose" (121px) split in button, 320px available', state: "basket", variant: "320px at 200% text" },
    { kind: "kernel", detail: "BridgeError: projection: missing key", state: "listing", variant: "320px" }
  ];
  const [split, kernel] = summarise(raw);
  assert.deepEqual(split.states, ["listing", "basket"]);
  assert.deepEqual(split.variants, ["320px at 200% text"]);
  assert.equal(kernel.kind, "kernel");
  assert.equal(summarise(raw).length, 2);
  assert.deepEqual(summarise([]), []);
});

test("the gate renders narrow, medium and wide viewports, and 200% text at both ends", () => {
  assert.deepEqual(VARIANTS.map(variant => [variant.width, variant.scale]), [[320, 1], [390, 1], [768, 1], [1280, 1], [320, 2], [1280, 2]]);
});

test("a text size that is not the one named is a blocking finding that states the measured size", () => {
  assert.equal(scaleMismatch(32, 2), null);
  assert.equal(scaleMismatch(16, 1), null);
  const mismatch = scaleMismatch(16, 2);
  assert.equal(mismatch.kind, "blocked");
  assert.match(mismatch.detail, /16px, expected 32px for 200% text/);
  assert.equal(scaleMismatch(36, 2, 18), null);
  assert.equal(scaleMismatch(18, 2, 18).kind, "blocked");
});

test("contrast is the WCAG ratio, judged against the size of the text", async () => {
  const { contrastFindings, contrastRatio, requiredRatio } = await import("../tools/render-check/measures.mjs");
  assert.equal(contrastRatio([0, 0, 0], [255, 255, 255]), 21);
  assert.equal(contrastRatio([255, 255, 255], [0, 0, 0]), 21);
  assert.equal(contrastRatio([120, 120, 120], [120, 120, 120]), 1);
  // #767676 on white is the well-known 4.54:1 boundary grey.
  assert.equal(contrastRatio([118, 118, 118], [255, 255, 255]).toFixed(2), "4.54");
  assert.deepEqual([{ size: 16, bold: false }, { size: 24, bold: false }, { size: 19, bold: true }, { size: 18, bold: true }].map(requiredRatio), [4.5, 3, 3, 4.5]);
  const sample = (text, size) => ({ where: "a.forma-button", words: "Create a room", size, bold: false, text, behind: [255, 255, 255] });
  assert.deepEqual(contrastFindings([sample([118, 118, 118], 16), sample([0, 0, 0], 16), sample([130, 130, 130], 24)]), []);
  assert.deepEqual(contrastFindings([sample([150, 150, 150], 16), sample([150, 150, 150], 16)]),
    ['a.forma-button "Create a room" is 2.96:1 against its background; text this size needs 4.5:1']);
});
