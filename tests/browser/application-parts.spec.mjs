// Parts an application needs when it owns the open state, the selected tab and the printed form.
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const open = async (page, { width = 1280, height = 900, theme = "light", dir = "ltr" } = {}) => {
  await page.setViewportSize({ width, height });
  await page.goto("/tests/browser/fixture/application-parts.html");
  // The menu is closed while the theme changes: Firefox keeps the old surface
  // on a menu that is open in a flipped position (catalog/known-issues.json).
  await page.evaluate(({ theme, dir }) => {
    const menu = document.querySelector("#account-menu");
    menu.hidden = true;
    menu.getBoundingClientRect();
    Object.assign(document.documentElement, { dir }).setAttribute("data-forma-theme", theme);
    menu.getBoundingClientRect();
    menu.hidden = false;
  }, { theme, dir });
};
const box = (page, selector) => page.locator(selector).boundingBox();
const settled = page => expect.poll(() => page.evaluate(() => document.getAnimations().filter(a => a.playState === "running").length)).toBe(0);
const inside = (inner, width) => inner.x >= 0 && inner.x + inner.width <= width + 0.5;

test("a menu with no popover shows, sits under its button and stays in the window", async ({ page }) => {
  for (const [width, dir] of [[1280, "ltr"], [390, "ltr"], [320, "rtl"]]) {
    await open(page, { width, dir });
    await settled(page);
    const menu = page.locator("#account-menu");
    await expect(menu).toBeVisible();
    await expect.poll(() => menu.evaluate(el => getComputedStyle(el).opacity)).toBe("1");
    const [button, panel] = [await box(page, "#account"), await box(page, "#account-menu")];
    expect(Math.abs(panel.y - (button.y + button.height)), `under the button at ${width}px ${dir}`).toBeLessThanOrEqual(2);
    expect(panel.x < button.x + button.width && button.x < panel.x + panel.width, "touches the button's column").toBe(true);
    expect(inside(panel, width), `in the window at ${width}px ${dir}`).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test("the open menu is over the page, moves nothing, and hidden closes it", async ({ page }) => {
  await open(page, { width: 390 });
  await settled(page);
  const before = await box(page, "#screen-title");
  const top = await page.evaluate(() => { const r = document.querySelector("#first-item").getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.id; });
  expect(top).toBe("first-item");
  await page.locator("#account").focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("#first-item")).toBeFocused();
  await page.locator("#account-menu").evaluate(el => { el.hidden = true; });
  await expect(page.locator("#account-menu")).toBeHidden();
  expect(await box(page, "#screen-title")).toEqual(before);
});

test("the menu keeps to its button when the page scrolls", async ({ page }) => {
  await open(page, { height: 400 });
  await settled(page);
  await page.evaluate(() => scrollTo(0, 60));
  await expect.poll(async () => Math.abs((await box(page, "#account-menu")).y - (await box(page, "#account")).y - (await box(page, "#account")).height)).toBeLessThanOrEqual(2);
});

for (const width of [320, 1280]) {
  test(`vertical tabs stack, wrap and hide nothing at ${width}px`, async ({ page }) => {
    await open(page, { width });
    for (const list of ["#side", "#pair-list"]) {
      const state = await page.locator(list).evaluate(el => {
        const tabs = [...el.querySelectorAll("[role=tab]")].map(tab => tab.getBoundingClientRect());
        return { stacked: tabs[1].top >= tabs[0].bottom - 1, spill: el.scrollWidth - el.clientWidth, heights: tabs.map(({ height }) => height), widths: tabs.map(({ width }) => Math.round(width)) };
      });
      expect(state.stacked).toBe(true);
      expect(state.spill).toBeLessThanOrEqual(0);
      expect(Math.min(...state.heights)).toBeGreaterThanOrEqual(44);
      expect(new Set(state.widths).size).toBe(1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("a vertical list stands beside its panel where both fit and above it where they do not", async ({ page }) => {
  await open(page);
  const wide = [await box(page, "#pair-list"), await box(page, "#pair-a"), await box(page, "#pair-title")];
  expect(wide[1].x).toBeGreaterThan(wide[0].x + wide[0].width);
  expect(Math.abs(wide[1].y - wide[0].y)).toBeLessThanOrEqual(1);
  expect(wide[2].y + wide[2].height).toBeLessThanOrEqual(wide[0].y + 1);
  expect(wide[1].width).toBeGreaterThan(wide[0].width * 2);
  await page.setViewportSize({ width: 390, height: 900 });
  const narrow = [await box(page, "#pair-list"), await box(page, "#pair-a")];
  expect(narrow[1].y).toBeGreaterThanOrEqual(narrow[0].y + narrow[0].height);
});

for (const dir of ["ltr", "rtl"]) {
  test(`the selected mark is on the start edge, ${dir}`, async ({ page }) => {
    await open(page, { dir });
    await settled(page);
    const marks = await page.evaluate(() => ["#side-a", "#side-b"].map(id => { const s = getComputedStyle(document.querySelector(id), "::after"); return { width: s.width, scale: s.scale, left: s.left, right: s.right }; }));
    expect(marks[0].width).toBe("3px");
    expect(dir === "ltr" ? marks[0].left : marks[0].right).toBe("0px");
    expect(marks.map(({ scale }) => scale.split(" ").at(-1))).toEqual(["1", "0"]);
  });
}

test("the print-only block is not on the screen, and is all there is on paper", async ({ page }) => {
  await open(page);
  await expect(page.locator("#paper")).toBeHidden();
  await expect(page.locator("#beside")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("#paper-text")).toBeVisible();
  for (const other of ["#beside", "#screen-title", "#account", "#side"]) await expect(page.locator(other)).toBeHidden();
  const [paper, body] = [await box(page, "#paper"), await box(page, "body")];
  expect(Math.round(paper.x - body.x), "the boxes around it give up their padding").toBe(0);
  expect(Math.round(paper.width - body.width)).toBe(0);
  await page.evaluate(() => document.documentElement.setAttribute("data-forma-theme", "dark"));
  await page.evaluate(() => document.documentElement.style.setProperty("--forma-color-text-heading", "#d8d6cc"));
  const ink = await page.evaluate(() => ["#paper-title", "#paper-text", "#paper-plain"].map(id => getComputedStyle(document.querySelector(id)).color));
  expect(ink, "dark text on paper from a dark screen").toEqual(["rgb(0, 0, 0)", "rgb(0, 0, 0)", "rgb(0, 0, 0)"]);
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), "no full-height shell is left behind").toBeLessThanOrEqual(0);
});

test("a hidden print-only block, or none, leaves the page to print as usual", async ({ page }) => {
  await open(page);
  await page.evaluate(() => document.querySelector("#paper-plain").parentElement.remove());
  await page.emulateMedia({ media: "print" });
  for (const change of [() => { document.querySelector("#paper").hidden = true; }, () => { document.querySelector("#paper").hidden = false; document.querySelector("#holder").hidden = true; }, () => { document.querySelector("#paper").remove(); }]) {
    await page.evaluate(change);
    await expect(page.locator("#screen-title")).toBeVisible();
    await expect(page.locator("#paper-text")).toBeHidden();
  }
});

test("controls at the end of the header share their top and bottom edges", async ({ page }) => {
  for (const width of [390, 1280]) {
    await open(page, { width });
    const [theme, account] = [await box(page, "#theme"), await box(page, "#account")];
    expect(Math.abs(theme.y - account.y), `top at ${width}px`).toBeLessThanOrEqual(1);
    expect(Math.abs(theme.height - account.height), `height at ${width}px`).toBeLessThanOrEqual(1);
  }
});

test("a notice keeps whole words with text at 200% on a phone", async ({ page }) => {
  await open(page, { width: 390 });
  const measure = () => page.evaluate(() => {
    const range = document.createRange(), text = document.querySelector("#toast-text").firstChild;
    const lines = word => { const at = text.data.indexOf(word); range.setStart(text, at); range.setEnd(text, at + word.length); return range.getClientRects().length; };
    const dismiss = document.querySelector("#toast-dismiss").getBoundingClientRect(), toast = document.querySelector("#toast").getBoundingClientRect();
    return { lines: ["Report", "generated", "successfully"].map(lines), inside: dismiss.right <= toast.right && dismiss.bottom <= toast.bottom, below: dismiss.top >= document.querySelector("#toast-text").getBoundingClientRect().bottom };
  });
  await page.locator("#toast").evaluate(el => el.showPopover());
  expect(await measure(), "one row at the normal size").toEqual({ lines: [1, 1, 1], inside: true, below: false });
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  expect(await measure()).toEqual({ lines: [1, 1, 1], inside: true, below: true });
});

test("what follows the folded navigation does not touch its button", async ({ page }) => {
  await open(page, { width: 390 });
  const [fold, next] = [await box(page, "#fold"), await box(page, "#after-fold")];
  expect(Math.round(next.y - fold.y - fold.height)).toBeGreaterThanOrEqual(8);
});

for (const theme of ["light", "dark"]) for (const width of [390, 1280]) {
  test(`axe finds nothing in ${theme} at ${width}px`, async ({ page }) => {
    await open(page, { theme, width });
    await settled(page);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
  });
}
