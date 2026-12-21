import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WI-0086 (FCR-002): opt-in single-task page. `data-forma-fill="viewport"` on
// `.forma-container` makes it at least one viewport tall and centers its content
// in the block direction. Content taller than the viewport scrolls normally.
const fixture = "/tests/browser/fixture/container-fill.html";
const widths = [320, 768, 1280];
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const open = async (page, width, height = 800) => {
  await page.setViewportSize({ width, height });
  await page.goto(fixture);
};

const box = (page, id) => page.locator(`#${id}`).evaluate(el => {
  const r = el.getBoundingClientRect();
  return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height };
});

const overflowX = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const width of widths) {
  test(`content is centered in the viewport at ${width}px`, async ({ page }) => {
    await open(page, width);
    const card = await box(page, "card");
    expect(Math.abs((card.top + card.bottom) / 2 - 400)).toBeLessThanOrEqual(1);
    expect(Math.abs((card.left + card.right) / 2 - width / 2)).toBeLessThanOrEqual(1);
    expect(card.width).toBeLessThanOrEqual(28 * 16 + 1);
    expect(card.left).toBeGreaterThanOrEqual(12);
    expect(await overflowX(page)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollHeight - document.documentElement.clientHeight)).toBe(0);
  });
}

test("without the attribute the container keeps its content height", async ({ page }) => {
  await open(page, 1280);
  const filled = await box(page, "stage");
  await page.locator("#stage").evaluate(el => el.removeAttribute("data-forma-fill"));
  const [stage, card] = [await box(page, "stage"), await box(page, "card")];
  expect(filled.height).toBe(800);
  expect(stage.height).toBeLessThan(800);
  expect(card.top).toBe(0);
});

test("content taller than the viewport scrolls and is not clipped", async ({ page }) => {
  await open(page, 320, 300);
  await page.locator("#copy").evaluate(el => { el.textContent = Array(40).fill("Use your work account to continue.").join(" "); });
  const card = await box(page, "card");
  expect(card.top).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(300);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const link = await page.locator(".forma-button").boundingBox();
  expect(link.y + link.height).toBeLessThanOrEqual(300);
  expect(await overflowX(page)).toBe(0);
});

test("axe: no WCAG 2.2 AA violations", async ({ page }) => {
  await open(page, 1280);
  const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(results.violations).toEqual([]);
});
