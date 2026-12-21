import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WI-0081 (FCR-001): opt-in full-bleed band. `data-forma-bleed="full"` on a toned
// section inside `.forma-site` paints the tone background to both viewport edges while
// the content keeps the page column. Paint only: no wrapper and no page overflow.
const fixture = "/tests/browser/fixture/section-bleed.html";
const widths = [320, 768, 1280];
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const open = async (page, width) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(fixture);
};

const overflow = page => page.evaluate(() =>
  Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth);

const facts = (page, id) => page.locator(`#${id}`).evaluate(el => {
  const rect = el.getBoundingClientRect();
  const heading = el.querySelector("h2").getBoundingClientRect();
  const style = getComputedStyle(el);
  return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, headingLeft: heading.left, paddingInline: style.paddingInlineStart, background: style.backgroundColor, shadow: style.boxShadow };
});

// The colour actually painted at a point, read from a screenshot of one pixel.
const pixel = async (page, x, y) => {
  const buffer = await page.screenshot({ clip: { x, y, width: 1, height: 1 } });
  return page.evaluate(async base64 => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob());
    const canvas = new OffscreenCanvas(1, 1);
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).join(",");
  }, buffer.toString("base64"));
};

const rgb = color => color.match(/\d+/g).slice(0, 3).join(",");

for (const width of widths) {
  test(`full-bleed band paints both viewport edges at ${width}px and keeps content in the page column`, async ({ page }) => {
    await open(page, width);
    const [plain, bleed] = [await facts(page, "plain"), await facts(page, "bleed")];
    const middle = Math.round((bleed.top + bleed.bottom) / 2);
    expect(await pixel(page, 0, middle)).toBe(rgb(bleed.background));
    expect(await pixel(page, width - 1, middle)).toBe(rgb(bleed.background));
    expect(Math.abs(bleed.headingLeft - plain.headingLeft)).toBeLessThanOrEqual(1);
    expect(bleed.paddingInline).toBe("0px");
    expect(await overflow(page)).toBe(0);
  });

  test(`the band does not paint over its neighbours at ${width}px`, async ({ page }) => {
    await open(page, width);
    const [plain, bleed] = [await facts(page, "plain"), await facts(page, "bleed")];
    const page_ = rgb(await page.locator("body").evaluate(el => getComputedStyle(el).backgroundColor));
    expect(await pixel(page, 0, Math.round(plain.top + 4))).toBe(page_);
    expect(await pixel(page, 0, Math.round(bleed.bottom + 2))).toBe(page_);
  });
}

test("a toned section without the attribute is inset, and the attribute needs a tone", async ({ page }) => {
  await open(page, 1280);
  const [plain, inset, untoned] = [await facts(page, "plain"), await facts(page, "inset"), await facts(page, "untoned")];
  expect(inset.paddingInline).not.toBe("0px");
  expect(inset.shadow).toBe("none");
  expect(inset.headingLeft).toBeGreaterThan(plain.headingLeft);
  expect(untoned.shadow).toBe("none");
  expect(untoned.headingLeft).toBe(plain.headingLeft);
});

test("forced colors: the band is an inset bordered box again", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await open(page, 1280);
  const bleed = await facts(page, "bleed");
  expect(bleed.shadow).toBe("none");
  expect(bleed.paddingInline).not.toBe("0px");
  expect(await overflow(page)).toBe(0);
});

test("axe: no WCAG 2.2 AA violations", async ({ page }) => {
  await open(page, 1280);
  const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(results.violations).toEqual([]);
});
