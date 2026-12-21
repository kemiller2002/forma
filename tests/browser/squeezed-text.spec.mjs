import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Two Forma defects the round-4 holdout pages exposed
// (experiments/breadth/results/round-4/REPORT.md): short text in a squeezed
// table column broke one letter per line, and a select took the width of its
// longest option.
const fixture = "/tests/browser/fixture/squeezed-text.html";
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const phone = { width: 320, height: 800 };
const tablet = { width: 768, height: 900 };
const wide = { width: 1280, height: 800 };
const box = (page, id) => page.locator(`#${id}`).boundingBox();
const open = async (page, viewport) => { await page.setViewportSize(viewport); await page.goto(fixture); };
const doubleText = page => page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
// Lines of text an element's content occupies, from its client rects.
const lineCount = (page, id) => page.locator(`#${id}`).evaluate(el => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return new Set(Array.from(range.getClientRects(), rect => Math.round(rect.top))).size;
});
const pageOverflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const cases = [[phone, false], [phone, true], [tablet, false], [tablet, true], [wide, false]];

for (const [viewport, enlarge] of cases) {
  const label = `${viewport.width}px${enlarge ? " at 200% text" : ""}`;

  test(`a status label, a figure, a reference, a heading and a caption in a squeezed table stay whole at ${label}`, async ({ page }) => {
    await open(page, viewport);
    if (enlarge) await doubleText(page);
    const ids = ["squeeze-lozenge", "squeeze-figure", "squeeze-ref", "squeeze-caption", "squeeze-head"];
    expect(await Promise.all(ids.map(id => lineCount(page, id)))).toEqual(ids.map(() => 1));
    expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
  });

  test(`a figure and a status label in a stacked record stay whole at ${label}`, async ({ page }) => {
    await open(page, viewport);
    if (enlarge) await doubleText(page);
    expect(await Promise.all(["stack-figure", "stack-lozenge"].map(id => lineCount(page, id)))).toEqual([1, 1]);
  });

  test(`a select with a long option stays inside its container at ${label}`, async ({ page }) => {
    await open(page, viewport);
    if (enlarge) await doubleText(page);
    const edges = await Promise.all([["toolbar-select", "toolbar-controls"], ["plain-select", "plain-holder"]].map(async ([inner, outer]) => {
      const [control, holder] = [await box(page, inner), await box(page, outer)];
      return control.x + control.width <= holder.x + holder.width + 0.5;
    }));
    expect(edges).toEqual([true, true]);
    expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
  });
}

for (const viewport of [phone, wide]) {
  test(`the squeezed-text fixture has no axe violations at ${viewport.width}px`, async ({ page }) => {
    await open(page, viewport);
    const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
    expect(results.violations.map(violation => violation.id)).toEqual([]);
  });
}
