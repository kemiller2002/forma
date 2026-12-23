import { expect, test } from "@playwright/test";

// WI-0094: five defects that holdout round 3 found in existing Forma rules.
// Each test fails against 1.6.0.
const fixture = "/tests/browser/fixture/round-3-defects.html";
const style = (page, id, property) => page.locator(`#${id}`).evaluate((el, name) => getComputedStyle(el)[name], property);
const lines = (page, id) => page.locator(`#${id}`).evaluate(el => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
const phone = { width: 320, height: 800 };

test("the hidden attribute hides a form, an index, a stack and a grid", async ({ page }) => {
  await page.goto(fixture);
  const shown = await Promise.all(["hidden-form", "hidden-index", "hidden-stack", "hidden-grid"].map(id => style(page, id, "display")));
  expect(shown).toEqual(["none", "none", "none", "none"]);
  expect(await style(page, "until-found", "display")).not.toBe("none");
});

test("a layout list with role=list shows no markers and no indent", async ({ page }) => {
  await page.goto(fixture);
  expect(await style(page, "totals", "listStyleType")).toBe("none");
  expect(await style(page, "totals", "paddingInlineStart")).toBe("0px");
  expect(await style(page, "plain-list", "listStyleType")).toBe("disc");
});

test("visually hidden text inside a scrolling table does not widen the page", async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto(fixture);
  const widths = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, region: document.getElementById("region").scrollWidth, view: innerWidth }));
  expect(widths.region).toBeGreaterThan(widths.view);
  expect(widths.page).toBe(widths.view);
});

test("a container directly under main keeps a gutter on a phone", async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto(fixture);
  const box = await page.locator("#heading").boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(12);
  expect(box.x + box.width).toBeLessThanOrEqual(phone.width - 12);
  expect(box.y).toBeGreaterThanOrEqual(12);
});

for (const viewport of [phone, { width: 1280, height: 800 }]) {
  test(`figures stay whole at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(fixture);
    // The metric value may wrap between the number and its unit, never inside the number.
    expect(await lines(page, "figure")).toBeLessThanOrEqual(2);
    const card = await page.locator("#total-item").boundingBox();
    const figure = await page.locator("#figure").evaluate(el => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect().right; });
    expect(figure).toBeLessThanOrEqual(card.x + card.width);
    expect(await lines(page, "amount")).toBe(1);
  });
}
