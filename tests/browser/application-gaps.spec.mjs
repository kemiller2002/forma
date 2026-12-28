import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const open = async (page, { width = 1280, theme = "light", height = 900 } = {}) => {
  await page.setViewportSize({ width, height });
  await page.goto("/tests/browser/fixture/application-gaps.html");
  await page.evaluate(theme => document.documentElement.setAttribute("data-forma-theme", theme), theme);
};
const style = (page, selector, name) => page.locator(selector).evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), name);
const box = (page, selector) => page.locator(selector).boundingBox();
const setExpanded = (page, value) => page.locator("#toggle").evaluate((el, value) => (value === null ? el.removeAttribute("aria-expanded") : el.setAttribute("aria-expanded", value)), value);

test("the application folds the navigation only while the shell is narrow", async ({ page }) => {
  await open(page, { width: 390 });
  await expect(page.locator("#toggle")).toBeVisible();
  await expect(page.locator("#sections")).toBeHidden();
  await setExpanded(page, "true");
  await expect(page.locator("#sections")).toBeVisible();
  await setExpanded(page, null);
  await expect(page.locator("#sections"), "no aria-expanded shows the navigation").toBeVisible();
  await setExpanded(page, "false");
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.locator("#toggle")).toBeHidden();
  await expect(page.locator("#sections")).toBeVisible();
});

test("the shell's own width decides, not the window's", async ({ page }) => {
  await open(page);
  await page.locator("#root").evaluate(el => { el.style.inlineSize = "40rem"; });
  await expect(page.locator("#toggle")).toBeVisible();
  await expect(page.locator("#sections")).toBeHidden();
});

test("outside a shell the navigation shows and there is no control", async ({ page }) => {
  await open(page, { width: 390 });
  await page.locator("#shell").evaluate(el => el.classList.remove("forma-app-shell"));
  await expect(page.locator("#toggle")).toBeHidden();
  await expect(page.locator("#sections")).toBeVisible();
});

test("details fold with no script, and a wide shell always gives a way to the navigation", async ({ page }) => {
  await open(page, { width: 390 });
  await expect(page.getByRole("link", { name: "People" })).toBeHidden();
  await page.locator("#fold > summary").click();
  await expect(page.getByRole("link", { name: "People" })).toBeVisible();
  await page.locator("#fold > summary").click();
  await page.setViewportSize({ width: 1280, height: 900 });
  const always = await page.evaluate(() => CSS.supports("selector(::details-content)"));
  if (always) {
    await expect(page.locator("#fold > summary")).toBeHidden();
    await expect.poll(async () => (await box(page, "#more"))?.height ?? 0).toBeGreaterThan(40);
    // By selector: Playwright's role lookup in WebKit treats everything in closed details as hidden.
    await page.locator("#more a").focus();
    await expect(page.locator("#more a")).toBeFocused();
  } else await expect(page.locator("#fold > summary")).toBeVisible();
});

for (const width of [320, 768, 1280]) {
  test(`nothing overflows at ${width}px`, async ({ page }) => {
    await open(page, { width });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(await page.locator("#preserved").evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  });
}

test("preserved text keeps its lines and reads in the text font", async ({ page }) => {
  await open(page);
  expect(await style(page, "#preserved", "white-space-collapse").then(value => value || "preserve")).toBe("preserve");
  expect(await style(page, "#preserved", "font-family")).toBe(await style(page, "body", "font-family"));
  const [height, line] = [(await box(page, "#preserved")).height, parseFloat(await style(page, "#preserved", "line-height"))];
  expect(Math.round(height / line)).toBeGreaterThanOrEqual(5);
});

test("separated rows have a rule between them and none before the first", async ({ page }) => {
  await open(page);
  expect(await style(page, "#records > li:first-child", "border-top-width")).toBe("0px");
  expect(await style(page, "#records > li:last-child", "border-top-width")).toBe("1px");
  expect(await style(page, "#plain-list > li:last-child", "border-top-width")).toBe("0px");
});

for (const theme of ["light", "dark"]) {
  test(`the rule between rows can be seen on a surface in ${theme}`, async ({ page }) => {
    await open(page, { theme });
    const luminance = await page.evaluate(() => {
      const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const surface = getComputedStyle(document.querySelector("#surface")).backgroundColor;
      const rule = getComputedStyle(document.querySelector("#surface li:last-child")).borderTopColor;
      const paint = colors => { colors.forEach(color => { context.fillStyle = color; context.fillRect(0, 0, 1, 1); }); return context.getImageData(0, 0, 1, 1).data[0]; };
      return [paint([surface]), paint([surface, rule])];
    });
    expect(Math.abs(luminance[0] - luminance[1])).toBeGreaterThan(30);
  });
}

test("a row's body has its own line, and a status in the trailing part keeps its height", async ({ page }) => {
  await open(page);
  const [title, body, meta] = [await box(page, "#records h2"), await box(page, "#records .forma-item-list__body"), await box(page, "#records .forma-item-list__meta")];
  expect(body.y).toBeGreaterThanOrEqual(title.y + title.height - 1);
  expect(meta.y).toBeGreaterThanOrEqual(body.y + body.height - 1);
  const [status, correct, remove] = [await box(page, "#status"), await box(page, "#correct"), await box(page, "#remove")];
  expect(status.height).toBeLessThan(correct.height - 8);
  expect(Math.abs(status.y + status.height / 2 - (correct.y + correct.height / 2))).toBeLessThanOrEqual(1);
  expect(remove.height).toBe(correct.height);
});

test("a metric card that is a control looks like a card, and pressed is a border and a tint", async ({ page }) => {
  await open(page);
  const names = ["#card-on", "#card-off", "#card-link", "#card-plain"];
  const boxes = await Promise.all(names.map(name => box(page, name)));
  const firstRow = boxes.filter(({ y }) => Math.abs(y - boxes[0].y) < 1);
  expect(firstRow.length).toBeGreaterThan(1);
  expect(new Set(firstRow.map(({ height }) => Math.round(height))).size, "cards in a row are equally tall").toBe(1);
  const starts = await Promise.all(names.map(name => page.locator(`${name} .forma-metric-card__value`).evaluate(el => Math.round(el.getBoundingClientRect().left - el.parentElement.getBoundingClientRect().left))));
  expect(new Set(starts).size).toBe(1);
  expect(await style(page, "#card-on", "border-top-width")).toBe("3px");
  expect(await style(page, "#card-off", "border-top-width")).toBe("1px");
  expect(await style(page, "#card-on", "background-color")).not.toBe(await style(page, "#card-off", "background-color"));
  expect(await style(page, "#card-link", "text-decoration-line")).toBe("none");
});

test("a toolbar title keeps the size of its heading level", async ({ page }) => {
  await open(page);
  expect(await style(page, "#bar-title", "font-size")).toBe(await style(page, "#plain-title", "font-size"));
  expect(await style(page, "#bar-text", "font-size")).toBe("20px");
});

test("the header's end group sits at the end and the shell fills the window inside a root element", async ({ page }) => {
  await open(page, { height: 3000 });
  const [end, header, shell] = [await box(page, "#header-end"), await box(page, "#shell > header"), await box(page, "#shell")];
  expect(Math.abs(header.x + header.width - (end.x + end.width) - 16)).toBeLessThanOrEqual(1);
  expect(shell.height).toBeGreaterThanOrEqual(2999);
});

test("a growing input fills the row, counts sit side by side, and a turn without a speaker uses the row", async ({ page }) => {
  await open(page);
  const [row, input, send] = [await box(page, "#grow-row"), await box(page, "#grow-row input"), await box(page, "#grow-row button")];
  expect(Math.abs(row.width - input.width - send.width - 12)).toBeLessThanOrEqual(1);
  const [first, second] = [await box(page, "#counts > :first-child"), await box(page, "#counts > :last-child")];
  expect(second.y).toBe(first.y);
  expect(second.x).toBeGreaterThan(first.x);
  const left = selector => box(page, selector).then(({ x }) => x);
  expect(await left("#turn-bare .forma-turn__content")).toBeLessThan(await left("#turn-named .forma-turn__content") - 50);
});

for (const theme of ["light", "dark"]) for (const width of [390, 1280]) {
  test(`axe finds nothing in ${theme} at ${width}px`, async ({ page }) => {
    await open(page, { theme, width });
    await setExpanded(page, "true");
    const { violations } = await new AxeBuilder({ page }).withTags(wcag).analyze();
    expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
  });
}

test("a folding arrow points down or up in either direction, never sideways", async ({ page }) => {
  await open(page, { width: 390 });
  const drawn = await page.evaluate(() => {
    document.querySelector("main").insertAdjacentHTML("beforeend", '<header class="forma-site-header" data-forma-nav="disclosure"><nav class="forma-site-nav" aria-label="Site"><details class="forma-site-nav__disclosure" id="site"><summary class="forma-site-nav__toggle">Menu</summary></details></nav></header>');
    return ["ltr", "rtl"].map(dir => {
      document.documentElement.dir = dir;
      return ["#toggle", "#fold > summary", "#site > summary"].map(selector => {
        const { borderLeftWidth, borderRightWidth, borderBottomWidth } = getComputedStyle(document.querySelector(selector), "::after");
        return [borderLeftWidth === "0px", borderRightWidth !== "0px", borderBottomWidth !== "0px"];
      });
    });
  });
  expect(drawn).toEqual(Array(2).fill(Array(3).fill([true, true, true])));
});
