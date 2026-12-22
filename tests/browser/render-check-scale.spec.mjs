import { expect, test } from "@playwright/test";
import { applyTextScale } from "../../tools/render-check/render-check.mjs";

// The rendered gate must not label a viewport "200% text" unless the page really scaled (owner review on #234).
// This runs in the browser suite because the unit job installs no browser.
test.skip(({ browserName }) => browserName !== "chromium", "text scaling uses the Chromium DevTools protocol");

const scaled = async (context, html) => {
  const page = await context.newPage();
  await page.setContent(html);
  const result = await applyTextScale(context, page, 2);
  await page.close();
  return result;
};

test("200% text is verified against the page's own base size", async ({ context }) => {
  const plain = await scaled(context, "<!doctype html><html><body><p>Text</p></body></html>");
  expect(plain.blocked).toBeNull();
  expect(plain.measured).toBe(32);
  const larger = await scaled(context, '<!doctype html><html style="font-size:112.5%"><body><p>Text</p></body></html>');
  expect(larger.blocked).toBeNull();
  expect(larger.measured).toBe(36);
});

test("a page that makes 200% text unachievable is blocked and reports the measured size", async ({ context }) => {
  const pinned = await scaled(context, '<!doctype html><html style="font-size:16px"><body><p>Text</p></body></html>');
  expect(pinned.blocked.kind).toBe("blocked");
  expect(pinned.blocked.detail).toMatch(/16px, expected 32px for 200% text/);
});
