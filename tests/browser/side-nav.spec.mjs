import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const widths = [320, 768, 1280];
const rows = ".forma-side-nav__link, .forma-side-nav__unavailable, .forma-side-nav__nested > summary";

const open = async (page, { width = 1280, theme = "light" } = {}) => {
  await page.setViewportSize({ width, height: 900 });
  // Rows are buttons, whose border color fades: without this a style can be read part-way.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/tests/browser/fixture/side-nav.html");
  await page.evaluate(theme => document.documentElement.setAttribute("data-forma-theme", theme), theme);
};
const style = (locator, ...names) => locator.evaluate((el, names) => names.map(name => getComputedStyle(el).getPropertyValue(name)), names);
const transparent = "rgba(0, 0, 0, 0)";

for (const width of widths) {
  test(`every row is a full-width 44px target and nothing overflows at ${width}px`, async ({ page }) => {
    await open(page, { width });
    const measured = await page.locator(rows).evaluateAll(elements => elements.filter(el => el.checkVisibility()).map(el => {
      const [box, item] = [el.getBoundingClientRect(), el.parentElement.getBoundingClientRect()];
      return { name: el.textContent.trim(), height: box.height, short: item.width - box.width, spill: el.scrollWidth - el.clientWidth };
    }));
    expect(measured.length).toBeGreaterThan(8);
    expect(measured.filter(row => row.height < 43.5 || row.short > 1 || row.spill > 1)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("a group's label lines up with the text of its rows", async ({ page }) => {
  await open(page);
  const textStart = locator => locator.evaluate(el => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getClientRects()[0].left;
  });
  expect(Math.abs(await textStart(page.locator("#g1")) - await textStart(page.locator("#grouped [aria-current]").first()))).toBeLessThanOrEqual(1);
});

test("the current destination has a bar, weight and a ground; a false aria-current has none", async ({ page }) => {
  await open(page);
  const current = page.locator("#buttons [aria-current=true]");
  const other = page.locator("#buttons [aria-current=false]");
  const [bar, weight, ground] = await style(current, "border-left-color", "font-weight", "background-color");
  expect(bar).not.toBe(transparent);
  expect(Number(weight)).toBeGreaterThanOrEqual(700);
  expect(ground).not.toBe(transparent);
  const [otherBar, otherWeight, otherGround] = await style(other, "border-left-color", "font-weight", "background-color");
  expect(otherBar).toBe(transparent);
  expect(Number(otherWeight)).toBeLessThan(700);
  expect(otherGround).toBe(transparent);
});

test("on a surface, where the ground is the same color, the bar still marks the current row", async ({ page }) => {
  await open(page);
  const [bar] = await style(page.locator("#surface [aria-current]"), "border-left-color");
  const [surface] = await style(page.locator(".forma-surface"), "background-color");
  expect(bar).not.toBe(transparent);
  expect(bar).not.toBe(surface);
});

test("a folded level that holds the current page carries the mark, and drops it when unfolded", async ({ page }) => {
  await open(page);
  const summary = page.locator("#folded > summary");
  expect((await style(summary, "border-left-color"))[0]).not.toBe(transparent);
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "Billing" })).toBeVisible();
  expect((await style(summary, "border-left-color"))[0]).toBe(transparent);
});

test("an unavailable destination is text and cannot take focus", async ({ page }) => {
  await open(page);
  const unavailable = page.locator(".forma-side-nav__unavailable").first();
  expect(await unavailable.evaluate(el => [el.tabIndex, el.querySelectorAll("a, button, [tabindex]").length])).toEqual([-1, 0]);
  expect(await unavailable.evaluate(el => { el.focus(); return document.activeElement === el; })).toBe(false);
});

test("forced colors keeps the mark", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "forced colors emulation is Chromium's");
  await page.emulateMedia({ forcedColors: "active" });
  await open(page);
  const [bar] = await style(page.locator("#grouped [aria-current=page]").first(), "border-left-color");
  const [other] = await style(page.locator("#grouped [href='#topics']"), "border-left-color");
  expect(bar).not.toBe(other);
});

for (const theme of ["light", "dark"]) {
  test(`axe finds nothing in ${theme}`, async ({ page }) => {
    await open(page, { theme });
    expect((await new AxeBuilder({ page }).withTags(wcag).analyze()).violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
  });
}
