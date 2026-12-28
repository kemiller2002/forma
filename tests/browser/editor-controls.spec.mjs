import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// The general controls an editor needs and Forma did not have: a toolbar, a selected state for ordinary buttons, a
// selectable item list with a grid form, a workspace shell that keeps no room for a part it does not have, and a
// key-value list that restacks in any narrow column.
const fixture = "/tests/browser/fixture/editor-controls.html";
const widths = [320, 768, 1280];
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const appearances = [["light", { theme: "light" }], ["dark", { theme: "dark" }], ["forced colors", { theme: "light", forcedColors: "active" }]];

const open = async (page, width, { theme = "light", forcedColors } = {}) => {
  await page.setViewportSize({ width, height: 900 });
  if (forcedColors) await page.emulateMedia({ forcedColors });
  await page.goto(fixture);
  await page.locator("html[data-ready]").waitFor();
  await page.evaluate(value => { document.documentElement.dataset.formaTheme = value; }, theme);
};
const box = (page, selector) => page.locator(selector).first().evaluate(el => {
  const { x, y, width, height, right, bottom } = el.getBoundingClientRect();
  return { x, y, width, height, right, bottom };
});
const style = (page, id, ...names) => page.locator(`#${id}`).evaluate((el, keys) => { const css = getComputedStyle(el); return keys.map(key => css.getPropertyValue(key)); }, names);
// Transitions would leave a colour half way when it is read.
const settle = page => page.addStyleTag({ content: "*, *::before { transition: none !important; }" });
const overflowing = page => page.evaluate(() => [...document.querySelectorAll("main *")]
  .filter(el => el.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5 && el.getBoundingClientRect().width > 0)
  .map(el => el.id || el.className || el.tagName));

for (const width of widths) {
  for (const [name, options] of appearances) {
    test(`no axe violations and nothing past the page edge at ${width}px, ${name}`, async ({ page }) => {
      await open(page, width, options);
      await settle(page);
      expect(await overflowing(page)).toEqual([]);
      const { violations } = await new AxeBuilder({ page }).withTags(wcag).analyze();
      expect(violations.map(({ id, nodes }) => [id, nodes.map(node => node.target.join(" "))])).toEqual([]);
    });
  }

  test(`the toolbar wraps, keeps its targets and puts commands at the end at ${width}px`, async ({ page }) => {
    await open(page, width);
    const [bar, title, actions] = [await box(page, "#titled"), await box(page, "#title"), await box(page, "#titled-actions")];
    expect(title.x).toBeCloseTo(bar.x, 0);
    if (width >= 768) {
      expect(actions.right).toBeCloseTo(bar.right, 0);
      expect(actions.y).toBeLessThan(title.bottom);
    }
    const heights = await page.locator(".forma-toolbar :is(button, a)").evaluateAll(items => items.map(el => el.getBoundingClientRect().height));
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
    const [narrow, last] = [await box(page, "#narrow-toolbar"), await box(page, "#narrow-toolbar button:last-of-type")];
    expect(last.right).toBeLessThanOrEqual(narrow.right + 0.5);
    expect(last.y).toBeGreaterThan(narrow.y + 20);
  });

  test(`item rows fill the list; trailing controls stay beside or drop under the item at ${width}px`, async ({ page }) => {
    await open(page, width);
    const [list, row, item, toggle, long, text] = await Promise.all(["#outline", "#row-1", "#item-off", "#toggle-off", "#row-long button", "#row-text"].map(selector => box(page, selector)));
    expect(row.width).toBeCloseTo(list.width, 0);
    expect(long.width).toBeCloseTo(list.width, 0);
    expect(toggle.y).toBeCloseTo(item.y, 0);
    expect(toggle.height).toBeCloseTo(item.height, 0);
    expect(toggle.right).toBeCloseTo(list.right, 0);
    expect(toggle.x - item.right).toBeCloseTo(2, 0);
    expect(toggle.width).toBeGreaterThanOrEqual(44);
    expect(text.height).toBeGreaterThan(24);
    const textStart = await page.locator("#item-off").evaluate(el => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect().x; });
    expect(textStart - item.x).toBeCloseTo(17, 0);
    const [crowdedItem, crowdedMove, crowded] = [await box(page, "#crowded .forma-item-list__action"), await box(page, "#crowded .forma-item-list__trailing"), await box(page, "#crowded")];
    expect(crowdedMove.y).toBeGreaterThanOrEqual(crowdedItem.bottom);
    expect(crowdedItem.width).toBeCloseTo(crowded.width, 0);
  });

  test(`a row that is read keeps its title, status, secondary line and command in place at ${width}px`, async ({ page }) => {
    await open(page, width);
    for (const id of ["record", "surface"]) {
      const [row, text, title, status, meta, view] = await Promise.all(["", " .forma-item-list__text", " h3", " .forma-status-lozenge", " .forma-item-list__meta", " button"].map(part => box(page, `#${id}-row${part}`)));
      expect(meta.y).toBeGreaterThanOrEqual(Math.max(title.bottom, status.bottom) - 0.5);
      expect(meta.x).toBeCloseTo(title.x, 0);
      expect(view.right).toBeCloseTo(row.right, 0);
      expect(view.x).toBeGreaterThanOrEqual(text.right + 11);
      expect(view.height).toBeLessThan(52);
      if (width >= 768) expect(status.y).toBeLessThan(title.bottom);
    }
  });

  test(`the grid form lays many icon choices out in equal columns at ${width}px`, async ({ page }) => {
    await open(page, width);
    const items = await page.locator("#icons button").evaluateAll(all => all.map(el => { const { x, y, width: w, height } = el.getBoundingClientRect(); return { x: Math.round(x), y: Math.round(y), w: Math.round(w), height: Math.round(height) }; }));
    expect(items).toHaveLength(84);
    const columns = new Set(items.map(item => item.x)).size;
    expect(columns).toBe({ 320: 1, 768: 4, 1280: 7 }[width]);
    expect(Math.max(...items.map(item => item.w)) - Math.min(...items.map(item => item.w))).toBeLessThanOrEqual(1);
    const rows = Object.values(Object.groupBy(items, item => item.y));
    expect(rows.every(row => new Set(row.map(item => item.height)).size === 1)).toBe(true);
    expect(await box(page, "#icons img")).toMatchObject({ width: 24, height: 24 });
  });
}

for (const width of [320, 1280]) test(`a button row keeps its second line under its title, in the button's own color, at ${width}px`, async ({ page }) => {
  await open(page, width);
  await page.locator("#outline").evaluate(list => list.insertAdjacentHTML("afterend", `<ol class="forma-item-list" role="list" id="detailed">${["true", "false"].map(current => `<li><button type="button" class="forma-item-list__action" aria-current="${current}"><span class="forma-item-list__text"><strong class="forma-item-list__title">Responsive grid page-1-responsive-grid</strong><span class="forma-item-list__meta">On the page. Declares an alignment group: its items share a start edge.</span></span></button></li>`).join("")}</ol>`));
  const parts = await page.locator("#detailed button").evaluateAll(all => all.map(el => {
    const [title, meta] = [el.querySelector("strong"), el.querySelector(".forma-item-list__meta")];
    const [b, t, m] = [el, title, meta].map(part => part.getBoundingClientRect());
    const style = part => getComputedStyle(part);
    return { under: m.top >= t.bottom - 0.5, aligned: Math.abs(m.left - t.left) < 0.5, inside: m.right <= b.right && m.bottom <= b.bottom, sameColor: style(meta).color === style(el).color && style(title).color === style(el).color, lighter: Number(style(meta).fontWeight) < Number(style(title).fontWeight), whole: el.scrollWidth <= el.clientWidth };
  }));
  expect(parts).toEqual(Array(2).fill({ under: true, aligned: true, inside: true, sameColor: true, lighter: true, whole: true }));
});

const selected = ["on", "link-on", "command-on", "action-on", "item-on", "toggle-on", "primary-on", "quiet-on", "icon-on"];
const unselected = ["off", "plain", "link-off", "command-off", "action-off", "item-off", "toggle-off", "outside"];

for (const [name, options] of appearances) {
  test(`a pressed or current button shows it by border thickness as well as colour: ${name}`, async ({ page }) => {
    await open(page, 1280, options);
    await settle(page);
    const highlight = await page.evaluate(() => { const probe = Object.assign(document.createElement("i"), { style: "color: Highlight; forced-color-adjust: none" }); document.body.append(probe); const { color } = getComputedStyle(probe); probe.remove(); return color; });
    for (const id of selected) {
      const [border, line, color] = await style(page, id, "border-top-width", "border-top-style", "border-top-color");
      expect([id, border, line]).toEqual([id, "3px", "solid"]);
      if (options.forcedColors) expect([id, color]).toEqual([id, highlight]);
    }
    for (const id of unselected) expect([id, ...(await style(page, id, "border-top-width"))]).toEqual([id, "1px"]);
    if (!options.forcedColors) expect(await style(page, "on", "background-color")).not.toEqual(await style(page, "off", "background-color"));
  });
}

for (const [name, media, theme] of [["the light theme", {}, "light"], ["the dark theme", {}, "dark"], ["dark forced colors", { forcedColors: "active", colorScheme: "dark" }, "light"]]) {
  test(`an icon image, always drawn black, stays on a light plate in ${name}`, async ({ page }) => {
    await page.emulateMedia(media);
    await open(page, 1280, { theme });
    // A browser's own white: Firefox's dark CanvasText is rgb(251, 251, 254).
    const channels = await page.locator("#icons img").first().evaluate(el => getComputedStyle(el).backgroundColor.match(/[\d.]+/g).map(Number));
    expect(channels).toHaveLength(3);
    expect(Math.min(...channels)).toBeGreaterThanOrEqual(240);
  });
}

test("no word of an ordinary icon name splits in the grid", async ({ page }) => {
  await open(page, 768);
  const split = await page.locator("#icons span").evaluateAll(labels => labels.flatMap(label => label.textContent.split(/[\s-]+/).filter(word => {
    const range = document.createRange();
    const start = label.textContent.indexOf(word);
    range.setStart(label.firstChild, start);
    range.setEnd(label.firstChild, start + word.length);
    return new Set([...range.getClientRects()].map(rect => Math.round(rect.y))).size > 1;
  })));
  expect(split).toEqual([]);
});

test("selecting moves nothing, and hovering a selected button keeps the state", async ({ page }) => {
  await open(page, 1280);
  await settle(page);
  for (const id of ["on", "link-on", "command-on", "action-on", "item-on", "toggle-on", "primary-on", "quiet-on"]) {
    const before = await box(page, `#${id}`);
    await page.locator(`#${id}`).hover();
    expect([id, ...(await style(page, id, "border-top-width"))]).toEqual([id, "3px"]);
    const paint = await style(page, id, "background-color", "color");
    await page.mouse.move(0, 0);
    expect([id, ...(await style(page, id, "background-color", "color"))]).toEqual([id, ...paint]);
    await page.locator(`#${id}`).evaluate(el => { el.removeAttribute("aria-pressed"); el.removeAttribute("aria-current"); });
    const after = await box(page, `#${id}`);
    expect([id, after.width, after.height]).toEqual([id, expect.closeTo(before.width, 1), expect.closeTo(before.height, 1)]);
  }
});

test("a focused selected button shows the focus ring and the selected border", async ({ page }) => {
  await open(page, 1280);
  await page.locator("#item-off").focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await page.locator("#item-on").focus();
  const [outline, border] = await style(page, "item-on", "outline-style", "border-top-width");
  expect([outline, border]).toEqual(["solid", "3px"]);
});

const rects = (page, id) => page.locator(`#${id}`).evaluate(el => ({
  shell: { width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height, x: el.getBoundingClientRect().x, y: el.getBoundingClientRect().y },
  ...Object.fromEntries([...el.querySelectorAll(":scope > [data-part], :scope > * > [data-part]:not([data-part] *)")].map(part => { const r = part.getBoundingClientRect(); return [part.dataset.part, { x: r.x, y: r.y, width: r.width, height: r.height }]; }))
}));

test("the wide workspace shell keeps no column, row or gap for a part it does not have", async ({ page }) => {
  await open(page, 1280);
  const of = Object.fromEntries(await Promise.all(["all", "no-inspector", "hidden-inspector", "no-navigation", "primary", "only-primary", "no-landmark", "wrapped", "nested"].map(async key => [key, await rects(page, `wide-${key}`)])));
  const width = of.all.shell.width;
  const near = (value, expected) => expect(value).toBeCloseTo(expected, 0);
  // All parts: 14rem navigation, 20rem inspector, two gaps, exactly as before.
  near(of.all.navigation.width, 224); near(of.all.inspector.width, 320); near(of.all.primary.width, width - 224 - 320 - 32);
  near(of.all.landmark.width, width); near(of.all.primary.y, of.all.landmark.y + of.all.landmark.height + 16);
  near(of["no-inspector"].primary.width, width - 224 - 16);
  near(of["hidden-inspector"].primary.width, width - 224 - 16);
  near(of["no-navigation"].primary.width, width - 320 - 16); near(of["no-navigation"].primary.x, of["no-navigation"].shell.x);
  near(of.primary.primary.width, width);
  near(of["only-primary"].primary.width, width); near(of["only-primary"].shell.height, of["only-primary"].primary.height);
  near(of["no-landmark"].primary.y, of["no-landmark"].shell.y); near(of["no-landmark"].primary.width, width - 576);
  near(of.wrapped.primary.width, width - 320 - 16); near(of.wrapped.inspector.width, 320);
  near(of.nested.primary.width, width - 224 - 16);
});

for (const [where, prefix, width] of [["on a phone", "wide", 320], ["in a narrow region of a wide page", "region", 1280]]) {
  test(`the workspace shell stacks its parts, with no empty rows, ${where}`, async ({ page }) => {
    await open(page, width);
    for (const [key, parts] of [["all", ["landmark", "navigation", "primary", "inspector"]], ["no-inspector", ["landmark", "navigation", "primary"]], ["hidden-inspector", ["landmark", "navigation", "primary"]], ["no-navigation", ["landmark", "primary", "inspector"]], ["primary", ["landmark", "primary"]], ["only-primary", ["primary"]], ["no-landmark", ["navigation", "primary", "inspector"]]]) {
      const found = await rects(page, `${prefix}-${key}`);
      const heights = parts.reduce((total, part) => total + found[part].height, 0);
      expect([key, found.shell.height]).toEqual([key, expect.closeTo(heights + 16 * (parts.length - 1), 0)]);
      parts.forEach((part, index) => {
        expect([key, part, found[part].width]).toEqual([key, part, expect.closeTo(found.shell.width, 0)]);
        if (index > 0) expect(found[part].y).toBeGreaterThan(found[parts[index - 1]].y);
      });
    }
  });
}

test("a key-value row stacks in a narrow column of a wide page and keeps its columns elsewhere", async ({ page }) => {
  await open(page, 1280);
  const row = id => page.locator(`#${id} dl > div`).first().evaluate(el => { const pick = item => { const r = item.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, bottom: r.bottom, clipped: item.scrollWidth > item.clientWidth }; }; return { row: pick(el), label: pick(el.children[0]), value: pick(el.children[1]) }; });
  for (const id of ["tight", "column"]) {
    const { row: line, label, value } = await row(id);
    expect([id, value.y >= label.bottom, line.clipped, label.clipped, value.clipped]).toEqual([id, true, false, false, false]);
    expect(label.width).toBeCloseTo(line.width, 0);
  }
  const small = await row("wide-enough");
  expect(small.value.y).toBe(small.label.y);
  expect(small.label.width).toBeCloseTo(112, 1);
  expect(small.value.width).toBeCloseTo(272 - 112 - 16, 1);
  const roomy = await row("roomy");
  expect(roomy.label.width).toBeCloseTo((960 - 16) * 0.35 / 1.35, 1);
  expect(roomy.value.x).toBeCloseTo(roomy.label.x + roomy.label.width + 16, 1);
  expect(await page.locator("#two-values").evaluate(el => getComputedStyle(el).display)).toBe("grid");
});

test("Tab moves through toolbar controls in source order", async ({ page }) => {
  await open(page, 1280);
  await page.locator("#on").focus();
  const next = async (visited, remaining) => {
    const seen = [...visited, await page.evaluate(() => document.activeElement.id)];
    if (remaining === 0) return seen;
    await page.keyboard.press("Tab");
    return next(seen, remaining - 1);
  };
  expect(await next([], 3)).toEqual(["on", "off", "plain", "icon-on"]);
});
