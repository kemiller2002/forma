import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Capabilities the round-4 holdout authors declared missing
// (experiments/breadth/results/round-4/REPORT.md).
const fixture = "/tests/browser/fixture/round-4-capabilities.html";
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const phone = { width: 320, height: 800 };
const wide = { width: 1280, height: 800 };
const box = (page, id) => page.locator(`#${id}`).boundingBox();
const style = (page, id, property, pseudo = null) =>
  page.locator(`#${id}`).evaluate((el, [name, part]) => getComputedStyle(el, part)[name], [property, pseudo]);
// Buttons fade from the browser's own colours to Forma's when the page first
// draws. Measure what the page settles on, not a frame part way through: let
// one frame render, so that every fade has begun, then wait for each to end.
const settled = page => page.evaluate(async () => {
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await Promise.all(document.getAnimations().filter(animation => animation.effect.getComputedTiming().endTime !== Infinity).map(animation => animation.finished.catch(() => null)));
});
const open = async (page, viewport) => { await page.setViewportSize(viewport); await page.goto(fixture); await settled(page); };
const pageOverflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
// Pixels in a horizontal strip of an element that are darker than mid grey,
// as the fractions of the element's width where dark runs start and end.
const darkRuns = async (page, id, offsetY) => {
  const area = await box(page, id);
  const shot = await page.screenshot({ clip: { x: area.x, y: area.y + offsetY, width: area.width, height: 1 } });
  return page.evaluate(async ([data, width]) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const canvas = new OffscreenCanvas(image.width, 1);
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, 1).data;
    const dark = Array.from({ length: image.width }, (_, x) => pixels[x * 4] + pixels[x * 4 + 1] + pixels[x * 4 + 2] < 300);
    return dark.reduce((runs, isDark, x) => isDark && !dark[x - 1] ? [...runs, [x / image.width, x / image.width]] : isDark ? [...runs.slice(0, -1), [runs.at(-1)[0], x / image.width]] : runs, []);
  }, [shot.toString("base64"), area.width]);
};

for (const viewport of [phone, wide]) {
  test(`a meter's target marker is a line at the target's value at ${viewport.width}px`, async ({ page }) => {
    await open(page, viewport);
    const [value, target] = [await box(page, "meter-value"), await box(page, "meter-target")];
    expect(Math.abs(value.x - target.x)).toBeLessThan(1);
    expect(Math.abs(value.width - target.width)).toBeLessThan(1);
    expect(target.height).toBeGreaterThan(value.height);
    // Through the middle of the bar the target line is a narrow dark run ending at 75%.
    const runs = await darkRuns(page, "meter-target", target.height / 2);
    const line = runs.filter(([, end]) => end > 0.72 && end < 0.76);
    expect(line.length).toBe(1);
    expect(line[0][1] - line[0][0]).toBeLessThan(0.05);
  });

  test(`round-4 capabilities have no axe violations and no overflow at ${viewport.width}px`, async ({ page }) => {
    await open(page, viewport);
    expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
    const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
    expect(results.violations.map(violation => violation.id)).toEqual([]);
  });
}

test("a checkbox marked mixed, or set indeterminate, draws a dash in a filled box", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, wide);
  expect(await style(page, "mixed-box", "backgroundColor")).not.toBe(await style(page, "plain-box", "backgroundColor"));
  expect(await style(page, "mixed-box", "opacity", "::after")).toBe("1");
  expect(await style(page, "mixed-box", "content", "::after")).toBe('""');
  expect(await style(page, "plain-box", "opacity", "::after")).toBe("0");
  await page.locator("#plain").evaluate(el => { el.indeterminate = true; });
  await expect.poll(() => style(page, "plain-box", "backgroundColor")).toBe(await style(page, "mixed-box", "backgroundColor"));
});

test("tiles can be round, lift when pressed, and show taken and blocked differently", async ({ page }) => {
  await open(page, wide);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await style(page, "tile-open-face", "borderTopLeftRadius")).toBe("50%");
  const [openFace, pressedFace] = [await box(page, "tile-open-face"), await box(page, "tile-pressed-face")];
  expect(openFace.y - pressedFace.y).toBeGreaterThan(8);
  const [taken, blocked, open_] = await Promise.all(["tile-taken-face", "tile-blocked-face", "tile-open-face"].map(id => style(page, id, "backgroundColor")));
  expect(taken).not.toBe(open_);
  expect(taken).not.toBe(blocked);
  expect(await style(page, "tile-blocked-face", "backgroundImage")).toContain("gradient");
  expect(await style(page, "tile-taken-face", "backgroundImage")).toBe("none");
});

test("a tile face marked text holds three characters inside the face at 320px", async ({ page }) => {
  await open(page, phone);
  const face = page.locator("#tile-text-face");
  expect(await face.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  const range = await face.evaluate(el => { const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(); const f = el.getBoundingClientRect(); return [b.left >= f.left, b.right <= f.right, r.getClientRects().length]; });
  expect(range).toEqual([true, true, 1]);
});

test("quiet variants keep their target size and show the current choice", async ({ page }) => {
  await open(page, wide);
  expect(await style(page, "quiet-button", "borderTopColor")).toBe("rgba(0, 0, 0, 0)");
  expect(await style(page, "quiet-button", "textDecorationLine")).toBe("underline");
  expect((await box(page, "quiet-button")).height).toBeGreaterThanOrEqual((await box(page, "plain-button")).height - 0.5);
  expect(await style(page, "plain-lozenge", "borderTopWidth")).toBe("0px");
  expect(await style(page, "plain-lozenge", "content", "::before")).toContain("✓");
  expect(await style(page, "quiet-segmented", "borderTopWidth")).toBe("0px");
  expect(await style(page, "quiet-on", "fontWeight")).toBe("700");
  expect(await style(page, "quiet-segmented", "display", "::before")).toBe("none");
  expect(await style(page, "quiet-on", "backgroundColor")).toBe("rgba(0, 0, 0, 0)");
  expect(await style(page, "quiet-on", "borderBottomColor")).not.toBe(await style(page, "quiet-off", "borderBottomColor"));
  expect((await box(page, "quiet-on")).height).toBeGreaterThanOrEqual(44);
});

for (const viewport of [phone, wide]) {
  test(`a fork holds steps inside a way and a join under the branches at ${viewport.width}px`, async ({ page }) => {
    await open(page, viewport);
    const [branch, steps, branches, join] = [await box(page, "fork-branch"), await box(page, "fork-steps"), await box(page, "fork-branches"), await box(page, "fork-join")];
    expect(steps.width).toBeGreaterThan(branch.width * 0.8);
    expect(join.y).toBeGreaterThanOrEqual(branches.y + branches.height);
    expect(await style(page, "fork-join", "content", "::before")).toBe('""');
  });
}
