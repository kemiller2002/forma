import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WI-0095, second set: capabilities the round-3 holdout pages had to
// substitute, and two layouts that squeezed text into a sliver.
const fixture = "/tests/browser/fixture/breadth-capabilities-2.html";
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const phone = { width: 320, height: 800 };
const wide = { width: 1280, height: 800 };
const box = (page, id) => page.locator(`#${id}`).boundingBox();
const style = (page, id, property) => page.locator(`#${id}`).evaluate((el, name) => getComputedStyle(el)[name], property);
const open = async (page, viewport) => { await page.setViewportSize(viewport); await page.goto(fixture); };
const doubleText = page => page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
const reveal = (page, id) => page.locator(`#${id}`).evaluate(el => { el.hidden = false; });

for (const viewport of [phone, wide]) {
  test(`opening a row detail does not move the table's columns at ${viewport.width}px`, async ({ page }) => {
    await open(page, viewport);
    const before = [await box(page, "detail-head-supplier"), await box(page, "detail-amount"), await box(page, "detail-table")];
    await reveal(page, "detail-row");
    const after = [await box(page, "detail-head-supplier"), await box(page, "detail-amount"), await box(page, "detail-table")];
    expect(after.map(b => [b.x, b.width])).toEqual(before.map(b => [b.x, b.width]));
    const [cell, table, content] = [await box(page, "detail-cell"), await box(page, "detail-table"), await box(page, "detail-content")];
    expect(cell.width).toBeGreaterThanOrEqual(table.width - 2);
    expect(content.height).toBeGreaterThan(40);
    expect(await style(page, "detail-cell", "backgroundColor")).not.toBe(await style(page, "detail-amount", "backgroundColor"));
  });
}

test("master-detail marked single shows one pane at a time on a phone", async ({ page }) => {
  await open(page, phone);
  expect(await page.locator("#md-master").isVisible()).toBe(true);
  expect(await page.locator("#md-detail").isVisible()).toBe(false);
  await page.locator("#md").evaluate(el => el.setAttribute("data-forma-view", "detail"));
  expect(await page.locator("#md-master").isVisible()).toBe(false);
  expect(await page.locator("#md-detail").isVisible()).toBe(true);
  expect(await page.locator("#md-back").isVisible()).toBe(true);
});

test("master-detail marked single shows both panes on a wide screen, without the back link", async ({ page }) => {
  await open(page, wide);
  await page.locator("#md").evaluate(el => el.setAttribute("data-forma-view", "detail"));
  expect(await page.locator("#md-master").isVisible()).toBe(true);
  expect(await page.locator("#md-detail").isVisible()).toBe(true);
  expect(await page.locator("#md-back").isVisible()).toBe(false);
});

test("a button stepper is two 44px buttons around its value on one line", async ({ page }) => {
  await open(page, phone);
  const [down, value, up] = [await box(page, "stepper-down"), await box(page, "stepper-value"), await box(page, "stepper-up")];
  expect(Math.min(down.width, down.height, up.width, up.height)).toBeGreaterThanOrEqual(44);
  expect(value.x).toBeGreaterThanOrEqual(down.x + down.width - 1);
  expect(up.x).toBeGreaterThanOrEqual(value.x + value.width - 1);
  expect(Math.round(down.y)).toBe(Math.round(up.y));
  expect(Math.round(value.height)).toBe(Math.round(down.height));
});

test("a fork puts its branches side by side under the question when there is room", async ({ page }) => {
  await open(page, wide);
  const [from, a, b] = [await box(page, "fork-from"), await box(page, "fork-to-a"), await box(page, "fork-to-b")];
  expect(Math.round(a.y)).toBe(Math.round(b.y));
  expect(b.x).toBeGreaterThanOrEqual(a.x + a.width);
  expect(a.y).toBeGreaterThan(from.y + from.height);
  const middle = from.x + from.width / 2;
  expect(a.x + a.width).toBeLessThanOrEqual(middle);
  expect(b.x).toBeGreaterThanOrEqual(middle);
  expect(await page.locator("#fork-a").evaluate(el => getComputedStyle(el, "::after").borderLeftWidth)).toBe("1px");
});

test("on a phone the fork's branches stack on a rail", async ({ page }) => {
  await open(page, phone);
  const [from, a, b] = [await box(page, "fork-from"), await box(page, "fork-to-a"), await box(page, "fork-to-b")];
  expect(b.y).toBeGreaterThanOrEqual(a.y + a.height);
  expect(a.x).toBeGreaterThan(from.x);
});

test("a price is heavier and larger than body text and never breaks inside the number", async ({ page }) => {
  await open(page, phone);
  expect(parseFloat(await style(page, "price-amount", "fontSize"))).toBeGreaterThan(parseFloat(await style(page, "price-plain", "fontSize")));
  expect(Number(await style(page, "price-amount", "fontWeight"))).toBeGreaterThanOrEqual(700);
  const lines = await page.locator("#price-amount").evaluate(el => el.getClientRects().length);
  expect(lines).toBe(1);
  expect(await style(page, "tabular", "fontVariantNumeric")).toBe("tabular-nums");
});

test("the current feed item, a pressed thumbnail and the current timeline step are visibly marked", async ({ page }) => {
  await open(page, wide);
  expect(await style(page, "feed-current", "borderLeftWidth")).not.toBe(await style(page, "feed-plain", "borderLeftWidth"));
  expect(await style(page, "feed-current", "backgroundColor")).not.toBe(await style(page, "feed-plain", "backgroundColor"));
  expect(await style(page, "thumb-on", "outlineStyle")).toBe("solid");
  expect(await style(page, "thumb-off", "outlineStyle")).toBe("none");
  expect(await style(page, "tl-current-content", "borderLeftWidth")).not.toBe(await style(page, "tl-task-content", "borderLeftWidth"));
});

test("timeline step kinds differ by marker shape", async ({ page }) => {
  await open(page, wide);
  const shape = async id => [await style(page, id, "borderTopLeftRadius"), await style(page, id, "borderTopStyle"), await style(page, id, "rotate"), await style(page, id, "borderTopWidth")].join(" ");
  const shapes = await Promise.all(["mk-task", "mk-decision", "mk-wait", "mk-milestone"].map(shape));
  expect(new Set(shapes).size).toBe(4);
});

test("a split pane in a narrow column stacks instead of squeezing its text", async ({ page }) => {
  await open(page, wide);
  const [column, primary, secondary] = [await box(page, "narrow-column"), await box(page, "split-primary"), await box(page, "split-secondary")];
  expect(Math.round(primary.width)).toBe(Math.round(column.width));
  expect(secondary.y).toBeGreaterThanOrEqual(primary.y + primary.height);
});

// Revised after round 4: the marker column and rail stay (reviewers found the
// markers detached when they were dropped); the marker shrinks, the gap tightens and the content loses its box.
test("at 200% text on a phone the timeline gives its text all but the marker column", async ({ page }) => {
  await open(page, phone);
  await doubleText(page);
  const [list, content] = [await box(page, "timeline"), await box(page, "tl-task-content")];
  expect(content.width).toBeGreaterThanOrEqual(list.width - 37);
  expect(content.x).toBeGreaterThan(list.x);
});

test("a sticky composer stays at the bottom of its scrolling area", async ({ page }) => {
  await open(page, wide);
  const [scroller, composer] = [await box(page, "scroller"), await box(page, "composer")];
  expect(Math.round(composer.y + composer.height)).toBe(Math.round(scroller.y + scroller.height));
});

for (const viewport of [phone, wide]) {
  test(`no accessibility violations at ${viewport.width}px`, async ({ page }) => {
    await open(page, viewport);
    await reveal(page, "detail-row");
    const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
    expect(results.violations.map(v => v.id)).toEqual([]);
  });

  test(`no page overflow at ${viewport.width}px with 200% text`, async ({ page }) => {
    await open(page, viewport);
    await reveal(page, "detail-row");
    await doubleText(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}
