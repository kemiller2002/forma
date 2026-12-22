import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { VARIANTS, applyTextScale, scaleMismatch, summarise } from "../tools/render-check/render-check.mjs";

const playwright = (() => { try { return createRequire(import.meta.url)("playwright"); } catch { return null; } })();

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
  assert.deepEqual(VARIANTS.map(variant => [variant.width, variant.scale]), [[320, 1], [768, 1], [1280, 1], [320, 2], [1280, 2]]);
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

test("in a browser: 200% text is verified, and a page that makes it unachievable is blocked, not measured", { skip: !playwright }, async () => {
  const browser = await playwright.chromium.launch();
  const scaled = async html => {
    const context = await browser.newContext({ viewport: { width: 320, height: 400 } });
    const page = await context.newPage();
    await page.setContent(html);
    const result = await applyTextScale(context, page, 2);
    await context.close();
    return result;
  };
  const follows = await scaled("<!doctype html><html><body><p>Text</p></body></html>");
  const pinned = await scaled("<!doctype html><html style=\"font-size:16px\"><body><p>Text</p></body></html>");
  await browser.close();
  assert.equal(follows.blocked, null);
  assert.equal(follows.measured, 32);
  assert.equal(pinned.blocked.kind, "blocked");
  assert.match(pinned.blocked.detail, /16px, expected 32px/);
});
