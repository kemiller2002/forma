import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Defects the round-4 holdout pages exposed in Forma
// (experiments/breadth/results/round-4/REPORT.md).
const fixture = "/tests/browser/fixture/round-4-defects.html";
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const phone = { width: 320, height: 800 };
const tablet = { width: 768, height: 900 };
const wide = { width: 1280, height: 800 };
const box = (page, id) => page.locator(`#${id}`).boundingBox();
const style = (page, id, property, pseudo = null) =>
  page.locator(`#${id}`).evaluate((el, [name, part]) => getComputedStyle(el, part)[name], [property, pseudo]);
const open = async (page, viewport, url = fixture) => { await page.setViewportSize(viewport); await page.goto(url); };
const doubleText = page => page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
// Lines of text an element's content occupies, from its client rects.
const lineCount = (page, id) => page.locator(`#${id}`).evaluate(el => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return new Set(Array.from(range.getClientRects(), rect => Math.round(rect.top))).size;
});
const pageOverflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const [viewport, enlarge] of [[phone, false], [phone, true], [tablet, false], [wide, false]]) {
  const label = `${viewport.width}px${enlarge ? " at 200% text" : ""}`;
  test(`a status label, a figure, a reference and a caption in a squeezed table stay whole at ${label}`, async ({ page }) => {
    await open(page, viewport);
    if (enlarge) await doubleText(page);
    expect(await Promise.all(["squeeze-lozenge", "squeeze-figure", "squeeze-ref", "squeeze-caption", "squeeze-head"].map(id => lineCount(page, id)))).toEqual([1, 1, 1, 1, 1]);
    expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
  });

  test(`a select with a long option stays inside its toolbar at ${label}`, async ({ page }) => {
    await open(page, viewport);
    if (enlarge) await doubleText(page);
    const [select, controls] = [await box(page, "toolbar-select"), await box(page, "toolbar-controls")];
    expect(select.x + select.width).toBeLessThanOrEqual(controls.x + controls.width + 0.5);
    expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
  });
}

test("a figure in a stacked record stays on one line and an empty cell is left out", async ({ page }) => {
  await open(page, phone);
  expect(await style(page, "stack-figure", "display")).toBe("grid");
  expect(await lineCount(page, "stack-figure")).toBe(1);
  expect(await page.locator("#stack-empty").isVisible()).toBe(false);
});

test("a table marked stack-early is stacked at 768px and a table at 1280px", async ({ page }) => {
  await open(page, tablet);
  expect(await style(page, "early-cell", "display")).toBe("grid");
  expect(await style(page, "stack-figure", "display")).toBe("table-cell");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator("main > .forma-container").evaluate(el => el.style.setProperty("--forma-container-width", "80rem"));
  expect(await style(page, "early-cell", "display")).toBe("table-cell");
});

test("a step rail gives every step a column, however many, and takes done and current from plain attributes", async ({ page }) => {
  await open(page, wide);
  const steps = await Promise.all(["wiz-1", "wiz-2", "wiz-3", "wiz-4", "wiz-5"].map(id => box(page, id)));
  expect(new Set(steps.map(step => Math.round(step.y))).size).toBe(1);
  expect(Math.max(...steps.map(step => step.width)) - Math.min(...steps.map(step => step.width))).toBeLessThan(1);
  expect(await style(page, "wiz-1-mark", "content", "::after")).toContain("✓");
  expect(await style(page, "wiz-2-mark", "content", "::after")).toBe("none");
  expect(await style(page, "wiz-2", "fontWeight")).toBe("700");
  expect(await style(page, "wiz-2-mark", "backgroundColor")).not.toBe(await style(page, "wiz-3-mark", "backgroundColor"));
});

test("a step rail marked list keeps every step on a phone; an unmarked one shows the current step", async ({ page }) => {
  await open(page, phone);
  const steps = await Promise.all(["wiz-1", "wiz-2", "wiz-3", "wiz-4", "wiz-5"].map(id => box(page, id)));
  expect(steps.every(Boolean)).toBe(true);
  expect(new Set(steps.map(step => Math.round(step.y))).size).toBe(5);
  expect(await Promise.all(["wizd-1", "wizd-2", "wizd-3"].map(id => page.locator(`#${id}`).isVisible()))).toEqual([false, true, false]);
});

test("timeline kinds match in any letter case and a finished step is filled", async ({ page }) => {
  await open(page, wide);
  expect(await style(page, "tl-decision-mark", "rotate")).toBe("45deg");
  expect(await style(page, "tl-check-mark", "borderTopLeftRadius")).toBe("0px");
  expect(await style(page, "tl-done-mark", "content", "::before")).toContain("✓");
  expect(await style(page, "tl-done-mark", "backgroundColor")).not.toBe(await style(page, "tl-task-mark", "backgroundColor"));
});

test("a narrow timeline at 200% text keeps its rail and its markers beside the steps", async ({ page }) => {
  await open(page, phone);
  await doubleText(page);
  const [marker, content] = [await box(page, "tl-done-mark"), await box(page, "tl-done-content")];
  expect(marker.x + marker.width).toBeLessThanOrEqual(content.x);
  expect(marker.y).toBeGreaterThanOrEqual(content.y - 1);
  expect(await style(page, "tl-done", "content", "::before")).not.toBe("none");
  expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
});

test("an entry index with no markers starts at the list's edge, and an empty one draws no rule", async ({ page }) => {
  await open(page, wide);
  const [list, heading] = [await box(page, "index-plain"), await box(page, "index-plain-heading")];
  expect(heading.x - list.x).toBeLessThan(1);
  expect(await style(page, "index-empty", "borderTopWidth")).toBe("0px");
  await page.setViewportSize(tablet);
  const [narrowList, narrowHeading] = [await box(page, "index-plain"), await box(page, "index-plain-heading")];
  expect(narrowHeading.x - narrowList.x).toBeLessThan(1);
});

test("an alert and a note take a tone in the status words", async ({ page }) => {
  await open(page, wide);
  const colours = await Promise.all(["alert-ok", "alert-blocked"].map(id => style(page, id, "borderInlineStartColor")));
  expect(colours[0]).not.toBe(colours[1]);
  expect(await style(page, "alert-blocked", "borderInlineStartWidth")).not.toBe(await style(page, "alert-ok", "borderInlineStartWidth"));
  expect(await style(page, "note-attention", "content", "::before")).toContain("!");
});

test("a progress bar marked done shows a tick and a taller bar; done=false does not", async ({ page }) => {
  await open(page, wide);
  expect(await style(page, "progress-done-label", "content", "::before")).toContain("✓");
  expect(await style(page, "progress-open-label", "content", "::before")).toBe("none");
  const [done, open_] = [await box(page, "progress-done-bar"), await box(page, "progress-open-bar")];
  expect(done.height).toBeGreaterThan(open_.height);
});

test("a link in a validation summary is at least 24px tall", async ({ page }) => {
  await open(page, wide);
  expect((await box(page, "summary-link")).height).toBeGreaterThanOrEqual(24);
});

for (const viewport of [phone, wide]) {
  test(`the round-4 fixture has no axe violations at ${viewport.width}px`, async ({ page }) => {
    await open(page, viewport);
    const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
    expect(results.violations.map(violation => violation.id)).toEqual([]);
  });
}
