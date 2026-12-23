import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WI-0095: capabilities the breadth holdouts (rounds 1 to 3) found missing.
// Every one is opt-in: markup without the new attributes is unchanged.
const fixture = "/tests/browser/fixture/breadth-capabilities.html";
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const phone = { width: 320, height: 800 };
const wide = { width: 1280, height: 800 };
const box = (page, id) => page.locator(`#${id}`).boundingBox();
const style = (page, id, property) => page.locator(`#${id}`).evaluate((el, name) => getComputedStyle(el)[name], property);
const open = async (page, viewport) => { await page.setViewportSize(viewport); await page.goto(fixture); };
const top = async (page, id) => Math.round((await box(page, id)).y);

test("a table marked to stack is an ordinary table when its region is wide", async ({ page }) => {
  await open(page, wide);
  expect(await style(page, "stack-table", "display")).toBe("table");
  expect(await style(page, "cell-amount", "display")).toBe("table-cell");
  expect(await page.locator("#plain-header").isVisible()).toBe(true);
});

test("on a phone each row is a record with its labels, and nothing scrolls sideways", async ({ page }) => {
  await open(page, phone);
  const widths = await page.evaluate(() => ({ region: document.getElementById("stack-region").scrollWidth - document.getElementById("stack-region").clientWidth, page: document.documentElement.scrollWidth - innerWidth }));
  expect(widths).toEqual({ region: 0, page: 0 });
  expect(await page.locator("#cell-amount").evaluate(el => getComputedStyle(el, "::before").content)).toBe('"Amount"');
  const [invoice, amount] = [await box(page, "cell-invoice"), await box(page, "cell-amount")];
  expect(amount.y).toBeGreaterThan(invoice.y);
  expect(Math.round(amount.x)).toBe(Math.round(invoice.x));
});

test("a sort control in the header stays reachable when the table stacks", async ({ page }) => {
  await open(page, phone);
  const sort = await box(page, "sort-button");
  expect(sort.width).toBeGreaterThanOrEqual(44);
  expect(sort.x + sort.width).toBeLessThanOrEqual(phone.width);
  const plain = await box(page, "plain-header");
  expect(plain.width).toBeLessThanOrEqual(1);
});

test("the total row is the strongest line", async ({ page }) => {
  await open(page, wide);
  expect(Number(await style(page, "total-amount", "fontWeight"))).toBeGreaterThan(Number(await style(page, "cell-amount", "fontWeight")));
  expect(parseFloat(await style(page, "total-amount", "fontSize"))).toBeGreaterThan(parseFloat(await style(page, "cell-amount", "fontSize")));
  expect(await style(page, "total-amount", "borderTopWidth")).toBe("2px");
});

test("a frame takes the size asked for and fills its column without one", async ({ page }) => {
  await open(page, wide);
  const [full, small, thumbnail] = [await box(page, "frame-default"), await box(page, "frame-small"), await box(page, "frame-thumbnail")];
  expect(full.width).toBeGreaterThan(600);
  expect(Math.round(small.width)).toBe(192);
  expect(Math.round(thumbnail.width)).toBe(80);
  expect(Math.abs(small.width / small.height - 16 / 9)).toBeLessThan(0.02);
});

test("cards with aligned rows keep price and action level when one title wraps", async ({ page }) => {
  await open(page, wide);
  expect(new Set([await top(page, "price-a"), await top(page, "price-b"), await top(page, "price-c")]).size).toBe(1);
  expect(new Set([await top(page, "action-a"), await top(page, "action-b"), await top(page, "action-c")]).size).toBe(1);
  // Without the attribute the prices sit at different heights, as before.
  expect(await top(page, "plain-price-a")).not.toBe(await top(page, "plain-price-b"));
});

test("an affix is joined to its control and the pair fits the field", async ({ page }) => {
  await open(page, phone);
  const [field, text, input, suffix, lead] = [await box(page, "affix-field"), await box(page, "affix-text"), await box(page, "amount"), await box(page, "suffix-text"), await box(page, "lead")];
  expect(Math.abs(text.x + text.width - input.x)).toBeLessThanOrEqual(1);
  expect(Math.round(text.height)).toBe(Math.round(input.height));
  expect(input.x + input.width).toBeLessThanOrEqual(field.x + field.width + 1);
  expect(Math.abs(lead.x + lead.width - suffix.x)).toBeLessThanOrEqual(1);
});

test("a meter's bar length follows its value", async ({ page }) => {
  await open(page, wide);
  const widths = await Promise.all(["meter-44", "meter-82", "meter-100"].map(async id => (await box(page, id)).width));
  expect(new Set(widths.map(Math.round)).size).toBe(1);
  expect(widths[0]).toBeGreaterThan(200);
  // The bar is drawn by the browser from the value: three values give three different pictures of equal size.
  const shots = await Promise.all(["meter-44", "meter-82", "meter-100"].map(id => page.locator(`#${id}`).screenshot()));
  expect(shots[0].equals(shots[1])).toBe(false);
  expect(shots[1].equals(shots[2])).toBe(false);
});

// Owner decision after round 5: the row wraps on a phone so that a label under a tile is never split.
test("five tiles keep their size on a phone, at 200% text too, wrap inside the screen and keep whole labels", async ({ page }) => {
  await open(page, phone);
  for (const size of ["100%", "200%"]) {
    await page.evaluate(value => { document.documentElement.style.fontSize = value; }, size);
    const [first, last] = [await box(page, "die-1"), await box(page, "die-5")];
    expect(last.y).toBeGreaterThan(first.y);
    expect(first.width).toBeGreaterThanOrEqual(size === "100%" ? 72 : 144);
    const split = await page.locator("#dice .forma-tile__label").evaluateAll(labels => labels.filter(label => { const range = document.createRange(); range.selectNodeContents(label); return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size > 1; }).map(label => label.textContent));
    expect(split).toEqual([]);
    const face = await page.locator("#die-1 .forma-tile__face").boundingBox();
    expect(Math.abs(face.width - face.height)).toBeLessThanOrEqual(1);
    expect(face.width).toBeGreaterThanOrEqual(44);
    const glyph = await page.locator("#die-1 .forma-tile__face").evaluate(el => { const range = document.createRange(); range.selectNodeContents(el); const r = range.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; });
    expect(glyph.top).toBeGreaterThanOrEqual(face.y);
    expect(glyph.bottom).toBeLessThanOrEqual(face.y + face.height);
    expect(last.x + last.width).toBeLessThanOrEqual(phone.width);
  }
});

test("a pressed tile looks set aside and stays level with the others", async ({ page }) => {
  await open(page, wide);
  const face = (id, property) => page.locator(`#${id} .forma-tile__face`).evaluate((el, name) => getComputedStyle(el)[name], property);
  expect(await face("die-2", "borderTopStyle")).toBe("double");
  expect(await face("die-2", "backgroundColor")).not.toBe(await face("die-1", "backgroundColor"));
  expect(await top(page, "die-2")).toBe(await top(page, "die-1"));
  expect((await box(page, "die-2")).height).toBe((await box(page, "die-1")).height);
});

test("an agenda has a time column, bands that read as breaks and a marked current entry", async ({ page }) => {
  await open(page, wide);
  const [time, body, morning, afternoon, entry] = [await box(page, "time-1"), await box(page, "body-1"), await box(page, "band-morning"), await box(page, "band-afternoon"), await box(page, "entry-2")];
  expect(body.x).toBeGreaterThan(time.x + time.width);
  expect(await style(page, "band-afternoon", "backgroundColor")).not.toBe(await style(page, "entry-1", "backgroundColor"));
  expect(await style(page, "band-afternoon", "borderTopWidth")).toBe("2px");
  expect(afternoon.y - (entry.y + entry.height)).toBeGreaterThanOrEqual(16);
  expect(morning.width).toBe(afternoon.width);
  expect(await style(page, "entry-2", "borderLeftColor")).not.toBe(await style(page, "entry-1", "borderLeftColor"));
});

test("on a phone the agenda time sits above its entry and stays whole", async ({ page }) => {
  await open(page, phone);
  const [time, body] = [await box(page, "time-1"), await box(page, "body-1")];
  expect(body.y).toBeGreaterThanOrEqual(time.y + time.height);
});

test("a mode banner spans the page, reads without colour and keeps its link legible", async ({ page }) => {
  const { lowContrast } = await import("../../tools/render-check/measures.mjs");
  for (const viewport of [phone, wide]) {
    await open(page, viewport);
    const banner = await box(page, "mode-banner");
    expect(Math.round(banner.x)).toBe(0);
    expect(Math.round(banner.width)).toBe(viewport.width);
    // The dashed lower edge is the cue that does not depend on colour.
    expect(await style(page, "mode-banner", "borderBottomStyle")).toBe("dashed");
    expect(parseFloat(await style(page, "mode-banner", "borderBottomWidth"))).toBeGreaterThanOrEqual(3);
    expect(await style(page, "mode-link", "color")).toBe(await style(page, "mode-banner", "color"));
    expect(await style(page, "mode-link", "textDecorationLine")).toBe("underline");
    expect(Number(await style(page, "mode-label", "fontWeight"))).toBeGreaterThanOrEqual(700);
    expect(await lowContrast(page, "#mode-banner")).toEqual([]);
  }
  // A consumer's own link colour, the defect found in the Aevor pilot, does not reach into the banner's meaning:
  // the link is still measured, and here it would be reported.
  await page.addStyleTag({ content: "a { color: var(--forma-color-surface-inverse, #232323); }" });
  expect(await lowContrast(page, "#mode-banner")).toHaveLength(1);
});

for (const viewport of [phone, wide]) {
  test(`no accessibility violations at ${viewport.width}px`, async ({ page }) => {
    await open(page, viewport);
    const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
    expect(results.violations.map(v => v.id)).toEqual([]);
  });

  test(`no page overflow at ${viewport.width}px with 200% text`, async ({ page }) => {
    await open(page, viewport);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}
