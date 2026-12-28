// The gaps a print library's documentation site found: a page with no outline, a document shown in a
// frame, navigation on a phone, breadcrumbs in a site and an eyebrow in prose.
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const open = async (page, width, { height = 900, rtl = false } = {}) => {
  await page.setViewportSize({ width, height });
  await page.goto("/tests/browser/fixture/documentation-site.html");
  if (rtl) await page.evaluate(() => { document.documentElement.dir = "rtl"; });
};
const box = locator => locator.evaluate(el => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; });
const columns = locator => locator.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length);
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
// Where a browser cannot show closed details, the summary stays and the reader opens it.
const showsClosedDetails = page => page.evaluate(() => CSS.supports("selector(::details-content)"));

test("a page with no outline gives its article the whole width; one with an outline keeps three columns", async ({ page }) => {
  await open(page, 1440);
  const [layout, article] = [await box(page.locator("#plain")), await box(page.locator("#plain > article"))];
  expect(Math.abs(layout.right - article.right)).toBeLessThanOrEqual(1);
  expect(await columns(page.locator("#plain"))).toBe(2);
  expect(await columns(page.locator("#outlined"))).toBe(3);
  await open(page, 900);
  expect([await columns(page.locator("#plain")), await columns(page.locator("#outlined"))]).toEqual([2, 2]);
  await open(page, 390);
  expect([await columns(page.locator("#plain")), await columns(page.locator("#outlined"))]).toEqual([1, 1]);
});

test("a framed page has no browser border", async ({ page }) => {
  await open(page, 1280);
  for (const id of ["#document", "#ratio"]) {
    const [frame, media] = [await box(page.locator(`${id} iframe`)), await box(page.locator(`${id} .forma-frame__media`))];
    expect(await page.locator(`${id} iframe`).evaluate(el => getComputedStyle(el).borderTopWidth)).toBe("0px");
    expect([Math.round(frame.width - media.width), Math.round(frame.height - media.height)]).toEqual([0, 0]);
  }
});

for (const width of [320, 390, 768, 1440]) {
  test(`a framed document stays tall enough to read at ${width}px`, async ({ page }) => {
    await open(page, width);
    const [media, column] = [await box(page.locator("#document .forma-frame__media")), await box(page.locator("#document"))];
    expect(media.height).toBeGreaterThanOrEqual(383.5);
    expect(Math.abs(media.width - column.width)).toBeLessThanOrEqual(1);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
}

test("on a short screen a framed document leaves room to scroll the page around it", async ({ page }) => {
  await open(page, 640, { height: 320 });
  expect((await box(page.locator("#document .forma-frame__media"))).height).toBeLessThan(320);
  await open(page, 320, { height: 256 });
  expect((await box(page.locator("#document .forma-frame__media"))).height).toBeLessThan(256);
});

for (const rtl of [false, true]) {
  test(`the navigation folds on a phone and opens from the keyboard${rtl ? ", right to left" : ""}`, async ({ page }) => {
    await open(page, 390, { rtl });
    const summary = page.getByText("Browse components");
    const link = page.getByRole("link", { name: "Columns" });
    await expect(summary).toBeVisible();
    await expect(link).toBeHidden();
    expect((await box(summary)).height).toBeGreaterThanOrEqual(43.5);
    expect((await box(page.locator("#plain h1"))).top).toBeLessThan(260);
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(link).toBeVisible();
    const tops = await page.locator(".forma-doc__nav-fold a").evaluateAll(links => links.map(el => el.getBoundingClientRect()).map(r => ({ top: r.top, height: r.height })));
    expect(new Set(tops.map(row => Math.round(row.top))).size).toBe(5);
    expect(tops.filter(row => row.height < 43.5)).toEqual([]);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
}

for (const width of [768, 1440]) {
  test(`beside the article the navigation is always shown at ${width}px`, async ({ page }) => {
    await open(page, width + 100);
    if (await showsClosedDetails(page)) {
      await expect(page.getByText("Browse components")).toBeHidden();
      // Measured, not asked by role: Playwright calls every closed details hidden in WebKit.
      const link = await box(page.locator(".forma-doc__nav-fold a").first());
      expect(link.height).toBeGreaterThanOrEqual(43.5);
      expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest("a")?.textContent, [link.left + 30, link.top + 20])).toBe("Sheet");
    } else await expect(page.getByText("Browse components")).toBeVisible();
  });
}

test("breadcrumbs in a site stand on one line and start at the edge of the text", async ({ page }) => {
  await open(page, 1280);
  const middles = await page.locator(".forma-breadcrumbs li").evaluateAll(items => items.map(el => el.getBoundingClientRect()).map(r => (r.top + r.bottom) / 2));
  expect(Math.max(...middles) - Math.min(...middles)).toBeLessThanOrEqual(1);
  const list = page.locator(".forma-breadcrumbs ol");
  expect(Math.abs((await box(list)).left - (await box(page.locator(".forma-breadcrumbs li").first())).left)).toBeLessThanOrEqual(1);
  expect(await list.evaluate(el => getComputedStyle(el).marginBlockEnd)).toBe("0px");
});

test("an eyebrow in prose belongs to the heading under it", async ({ page }) => {
  await open(page, 1280);
  const [before, eyebrow, heading, plain, paragraph] = await page.locator("#notes").evaluate(el => ["p:nth-of-type(1)", ".forma-eyebrow", "h2", "h2:nth-of-type(2)", "p:nth-of-type(3)"].map(s => el.querySelector(s).getBoundingClientRect()).map(r => ({ top: r.top, bottom: r.bottom })));
  expect(heading.top - eyebrow.bottom).toBeLessThanOrEqual(16);
  // The section's own space moves above the eyebrow.
  expect(Math.abs((eyebrow.top - before.bottom) - (plain.top - paragraph.bottom))).toBeLessThanOrEqual(1);
});

test("a navigation longer than the screen shows where it goes on, and stops showing it at the end", async ({ page }) => {
  await open(page, 1440, { height: 600 });
  const nav = page.locator("#outlined > .forma-doc__nav");
  await nav.evaluate(el => { el.querySelector("ul").innerHTML = Array.from({ length: 30 }, (_, i) => `<li><a href="#n${i}">Place ${i + 1}</a></li>`).join(""); el.scrollIntoView({ block: "start" }); });
  // The cue is painted, so read pixels: the first and the last row of the box against the row in its middle.
  const edges = async () => {
    const shot = (await nav.screenshot({ animations: "disabled" })).toString("base64");
    return page.evaluate(async data => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      const at = y => [...context.getImageData(image.width - 6, y, 1, 1).data].slice(0, 3);
      const middle = at(Math.round(image.height / 2));
      const differs = pixel => pixel.reduce((sum, value, i) => sum + Math.abs(value - middle[i]), 0) > 30;
      return { top: differs(at(1)), bottom: differs(at(image.height - 2)) };
    }, shot);
  };
  expect(await edges()).toEqual({ top: false, bottom: true });
  await nav.evaluate(el => { el.scrollTop = 200; });
  expect(await edges()).toEqual({ top: true, bottom: true });
  await nav.evaluate(el => { el.scrollTop = el.scrollHeight; });
  expect(await edges()).toEqual({ top: true, bottom: false });
  // Short navigation has nothing more to show.
  expect(await page.locator("#outlined > .forma-doc__aside").evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(0);
});

test("the head of a page that is not prose keeps the space the prose head has", async ({ page }) => {
  await open(page, 1280);
  const gaps = await page.locator("#plain > article").evaluate(el => {
    el.querySelector("h1").insertAdjacentHTML("afterend", '<p class="forma-lead">What it is for.</p><dl class="forma-key-value-list" data-forma-arrange="grid" style="--forma-key-value-min: 14rem">' + [1, 2, 3, 4].map(n => `<div><dt>Fact ${n}</dt><dd>Value</dd></div>`).join("") + "</dl>");
    const [h1, lead, facts] = ["h1", ".forma-lead", "dl"].map(s => el.querySelector(s).getBoundingClientRect());
    return { trail: h1.top - el.querySelector(".forma-breadcrumbs").getBoundingClientRect().bottom, title: lead.top - h1.bottom, lead: facts.top - lead.bottom };
  });
  expect(gaps.trail).toBeGreaterThanOrEqual(16);
  expect(gaps.title).toBeGreaterThanOrEqual(16);
  expect(gaps.lead).toBeGreaterThanOrEqual(24);
});

test("four short facts stand in one row beside the navigation when the page has no outline", async ({ page }) => {
  await open(page, 1440);
  const tops = await page.locator("#plain > article").evaluate(el => {
    el.insertAdjacentHTML("beforeend", '<dl class="forma-key-value-list" data-forma-arrange="grid" style="--forma-key-value-min: 14rem">' + [1, 2, 3, 4].map(n => `<div><dt>Fact ${n}</dt><dd>Value</dd></div>`).join("") + "</dl>");
    return [...el.querySelectorAll("dl > div")].map(row => Math.round(row.getBoundingClientRect().top));
  });
  expect(new Set(tops).size).toBe(1);
});

test("the page passes the accessibility rules, wide, on a phone and with the navigation open", async ({ page }) => {
  const check = async () => expect((await new AxeBuilder({ page }).withTags(wcag).analyze()).violations.map(v => v.id)).toEqual([]);
  await open(page, 1280);
  await check();
  await open(page, 390);
  await check();
  await page.getByText("Browse components").click();
  await check();
});

test("the fold keeps its control and its marks in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await open(page, 390);
  const summary = page.getByText("Browse components");
  await summary.focus();
  expect(await summary.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe("none");
  expect(await summary.evaluate(el => getComputedStyle(el, "::after").borderBottomStyle)).toBe("solid");
});
