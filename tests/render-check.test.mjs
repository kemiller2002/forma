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
