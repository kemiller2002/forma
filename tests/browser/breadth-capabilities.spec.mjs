import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WI-0095: capabilities the breadth holdouts (rounds 1 to 3) found missing.
// Every one is opt-in: markup without the new attributes is unchanged.
const fixture = "/tests/browser/fixture/breadth-capabilities.html";
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const phone = { width: 320, height: 800 };
const wide = { width: 1280, height: 800 };
const box = (page, id) => page.locator(`#${id}`).boundingBox();
const style = (page, id, property) => page.locator(`#${id}`).evaluate((el, name) => getComputedStyle(el)[name], property);
const open = async (page, viewport) => { await page.setViewportSize(viewport); await page.goto(fixture); };
const top = async (page, id) => Math.round((await box(page, id)).y);

test("a table marked to stack is an ordinary table when its region is wide", async ({ page }) => {
  await open(page, wide);
  expect(await style(page, "stack-table", "display")).toBe("table");
  expect(await style(page, "cell-amount", "display")).toBe("table-cell");
  expect(await page.locator("#plain-header").isVisible()).toBe(true);
});

test("on a phone each row is a record with its labels, and nothing scrolls sideways", async ({ page }) => {
  await open(page, phone);
  const widths = await page.evaluate(() => ({ region: document.getElementById("stack-region").scrollWidth - document.getElementById("stack-region").clientWidth, page: document.documentElement.scrollWidth - innerWidth }));
  expect(widths).toEqual({ region: 0, page: 0 });
  expect(await page.locator("#cell-amount").evaluate(el => getComputedStyle(el, "::before").content)).toBe('"Amount"');
  const [invoice, amount] = [await box(page, "cell-invoice"), await box(page, "cell-amount")];
  expect(amount.y).toBeGreaterThan(invoice.y);
  expect(Math.round(amount.x)).toBe(Math.round(invoice.x));
});

test("a sort control in the header stays reachable when the table stacks", async ({ page }) => {
  await open(page, phone);
  const sort = await box(page, "sort-button");
  expect(sort.width).toBeGreaterThanOrEqual(44);
  expect(sort.x + sort.width).toBeLessThanOrEqual(phone.width);
  const plain = await box(page, "plain-header");
  expect(plain.width).toBeLessThanOrEqual(1);
});

test("the total row is the strongest line", async ({ page }) => {
  await open(page, wide);
  expect(Number(await style(page, "total-amount", "fontWeight"))).toBeGreaterThan(Number(await style(page, "cell-amount", "fontWeight")));
  expect(parseFloat(await style(page, "total-amount", "fontSize"))).toBeGreaterThan(parseFloat(await style(page, "cell-amount", "fontSize")));
  expect(await style(page, "total-amount", "borderTopWidth")).toBe("2px");
});

test("a frame takes the size asked for and fills its column without one", async ({ page }) => {
  await open(page, wide);
  const [full, small, thumbnail] = [await box(page, "frame-default"), await box(page, "frame-small"), await box(page, "frame-thumbnail")];
  expect(full.width).toBeGreaterThan(600);
  expect(Math.round(small.width)).toBe(192);
  expect(Math.round(thumbnail.width)).toBe(80);
  expect(Math.abs(small.width / small.height - 16 / 9)).toBeLessThan(0.02);
});

test("cards with aligned rows keep price and action level when one title wraps", async ({ page }) => {
  await open(page, wide);
  expect(new Set([await top(page, "price-a"), await top(page, "price-b"), await top(page, "price-c")]).size).toBe(1);
  expect(new Set([await top(page, "action-a"), await top(page, "action-b"), await top(page, "action-c")]).size).toBe(1);
  // Without the attribute the prices sit at different heights, as before.
  expect(await top(page, "plain-price-a")).not.toBe(await top(page, "plain-price-b"));
});

for (const viewport of [phone, wide]) {
  test(`no accessibility violations at ${viewport.width}px`, async ({ page }) => {
    await open(page, viewport);
    const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
    expect(results.violations.map(v => v.id)).toEqual([]);
  });

  test(`no page overflow at ${viewport.width}px with 200% text`, async ({ page }) => {
    await open(page, viewport);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}
