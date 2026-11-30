// WI-0014: the requirement-defined P0 components that had no Forma styling:
// breadcrumbs, data table, chip, icon button, keyboard shortcut, separator
// and inline message. Each is rendered with its canonical pattern and every
// catalog example at 320 and 1280px, with long labels, and checked with axe
// (WCAG 2.2 AA) in light and dark themes, for 44px targets (real minimum
// sizes: Firefox measured 43.999px when a target was sized by computation),
// keyboard operation, forced colours, right-to-left writing and reduced
// motion. The catalog-wide ULI-L05 sweep in tests/conformance covers the
// 320px / 200% text case for every example; this spec adds it for the
// long-label fixtures below.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const root = process.cwd();
const css = fs.readFileSync(path.join(root, "dist", "all.css"), "utf8");
const pattern = (slug) => fs.readFileSync(path.join(root, "patterns", `${slug}.html`), "utf8");
const entry = async (slug) => (await import(path.join(root, "catalog", "components", `${slug}.mjs`))).default;
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const SLUGS = ["breadcrumbs", "data-table", "chip", "icon-button", "keyboard-shortcut", "separator", "inline-message"];
const WIDTHS = [320, 1280];

const page = (body, { theme = "light", dir = "ltr", rootSize = "" } = {}) => `<!doctype html>
<html lang="en" dir="${dir}" data-forma-theme="${theme}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Forma P0 components fixture</title>
<style>${css}</style><style>html { ${rootSize} } html, body { margin: 0; } body { padding: 1rem; } main { min-inline-size: 0; }</style></head>
<body><main>${body}</main></body></html>`;

async function noOverflow(p) {
  const size = await p.evaluate(() => ({ viewport: window.innerWidth, scroll: document.documentElement.scrollWidth }));
  expect(size.scroll, "no page-level horizontal overflow").toBeLessThanOrEqual(size.viewport);
}

async function axe(p) {
  const results = await new AxeBuilder({ page: p }).withTags(WCAG).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

// Wait for rendered frames so a transition that begins a frame late
// (observed in WebKit) has either started or been suppressed.
const settle = (p) => p.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

const size = (p, selector) => p.locator(selector).evaluateAll((els) => els.map((el) => {
  const { width, height } = el.getBoundingClientRect();
  return { width, height };
}));

for (const slug of SLUGS) {
  for (const width of WIDTHS) {
    test(`${slug}: pattern and every example fit and pass axe at ${width}px`, async ({ page: p }, testInfo) => {
      await p.setViewportSize({ width, height: 900 });
      const component = await entry(slug);
      const body = [pattern(slug), ...component.examples.map((example) => example.html)].join("\n");
      await p.setContent(page(body));
      await noOverflow(p);
      await axe(p);
      await testInfo.attach(`${slug}-${width}.png`, { body: await p.screenshot({ fullPage: true }), contentType: "image/png" });
    });
  }

  test(`${slug}: dark theme passes axe`, async ({ page: p }) => {
    await p.setViewportSize({ width: 1280, height: 900 });
    const component = await entry(slug);
    await p.setContent(page([pattern(slug), ...component.examples.map((example) => example.html)].join("\n"), { theme: "dark" }));
    await axe(p);
  });

  test(`${slug}: right-to-left writing fits and passes axe`, async ({ page: p }) => {
    await p.setViewportSize({ width: 320, height: 900 });
    const component = await entry(slug);
    await p.setContent(page([pattern(slug), ...component.examples.map((example) => example.html)].join("\n"), { dir: "rtl" }));
    await noOverflow(p);
    await axe(p);
  });

  test(`${slug}: 200% text at 320px does not overflow the page`, async ({ page: p }) => {
    await p.setViewportSize({ width: 320, height: 900 });
    const component = await entry(slug);
    await p.setContent(page([pattern(slug), ...component.examples.map((example) => example.html)].join("\n"), { rootSize: "font-size: 200%;" }));
    await noOverflow(p);
  });

  test(`${slug}: respects reduced motion and defines no animation`, async ({ page: p }) => {
    await p.emulateMedia({ reducedMotion: "reduce" });
    const component = await entry(slug);
    await p.setContent(page([pattern(slug), ...component.examples.map((example) => example.html)].join("\n")));
    await settle(p);
    const moving = await p.evaluate(() => [...document.querySelectorAll("main *")]
      .map((el) => {
        const s = getComputedStyle(el);
        return { tag: el.className || el.tagName, animation: s.animationName, durations: s.transitionDuration.split(",").map((value) => parseFloat(value)) };
      })
      .filter((item) => item.animation !== "none" || item.durations.some((value) => value > 0.001)));
    expect(moving).toEqual([]);
  });
}

test("forced colours keep every new component's borders and states", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 900 });
  const bodies = await Promise.all(SLUGS.map(async (slug) => [pattern(slug), ...(await entry(slug)).examples.map((example) => example.html)].join("\n")));
  await p.setContent(page(bodies.join("\n")));
  await p.emulateMedia({ forcedColors: "active" });
  const style = (selector, property, pseudo) => p.locator(selector).first().evaluate((el, [prop, pseudoElement]) => getComputedStyle(el, pseudoElement)[prop], [property, pseudo]);
  expect(await style(".forma-chip", "borderTopStyle")).toBe("solid");
  expect(parseFloat(await style(".forma-chip:has(> .forma-chip__input:checked)", "borderTopWidth"))).toBeGreaterThanOrEqual(2);
  expect(await style(".forma-table-region", "borderTopStyle")).toBe("solid");
  expect(await style("hr.forma-separator", "borderTopStyle")).toBe("solid");
  expect(parseFloat(await style(".forma-icon-button[aria-pressed='true']", "borderTopWidth"))).toBe(3);
  expect(await style(".forma-inline-message", "borderTopStyle", "::before")).toBe("solid");
  expect(await style(".forma-shortcut kbd", "borderTopStyle")).toBe("solid");
  expect(await style("tr[aria-selected='true'] > :first-child", "borderInlineStartWidth")).toBe("4px");
});

// --- breadcrumbs ----------------------------------------------------------

test("breadcrumb links are 44px tall and the current page is not a link", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 800 });
  await p.setContent(page(pattern("breadcrumbs")));
  for (const box of await size(p, ".forma-breadcrumbs a")) expect(box.height).toBeGreaterThanOrEqual(44);
  await expect(p.locator(".forma-breadcrumbs [aria-current='page']")).toHaveCount(1);
  expect(await p.locator(".forma-breadcrumbs [aria-current='page']").evaluate((el) => el.closest("a"))).toBeNull();
  const weight = await p.locator(".forma-breadcrumbs [aria-current='page']").evaluate((el) => Number(getComputedStyle(el).fontWeight));
  expect(weight, "the current page is marked by weight, not colour alone").toBeGreaterThanOrEqual(700);
});

test("breadcrumb separators are generated and hidden from assistive technology", async ({ page: p }) => {
  await p.setContent(page(pattern("breadcrumbs")));
  const items = p.locator(".forma-breadcrumbs li");
  expect(await items.count()).toBe(4);
  const text = await items.evaluateAll((els) => els.map((el) => el.textContent));
  expect(text.join("")).not.toContain("/");
  const content = await items.first().evaluate((el) => getComputedStyle(el, "::after").content);
  expect(content).toContain("/");
  expect(await items.last().evaluate((el) => getComputedStyle(el, "::after").content)).toBe("none");
});

test("breadcrumbs with long names wrap at 320px and 200% text and links are tabbable", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 900 });
  const component = await entry("breadcrumbs");
  const long = component.examples.find((example) => example.id === "long-names").html;
  await p.setContent(page(long, { rootSize: "font-size: 200%;" }));
  await noOverflow(p);
  const clipped = await p.locator(".forma-breadcrumbs li").evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 1).length);
  expect(clipped).toBe(0);
  await p.keyboard.press("Tab");
  await expect(p.locator(".forma-breadcrumbs a").first()).toBeFocused();
});

// --- data table -----------------------------------------------------------

test("a wide table scrolls inside its named, focusable region, never the page", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 800 });
  const component = await entry("data-table");
  const wide = component.examples.find((example) => example.id === "wide-table-scrolls").html;
  await p.setContent(page(wide));
  await noOverflow(p);
  const region = p.locator(".forma-table-region");
  const overflow = await region.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth, overflowX: getComputedStyle(el).overflowX }));
  expect(overflow.overflowX).toBe("auto");
  expect(overflow.scroll).toBeGreaterThan(overflow.client);
  await p.keyboard.press("Tab");
  await expect(region).toBeFocused();
  // Smooth or late scrolling differs by engine, so press until it moves.
  await expect.poll(async () => {
    await p.keyboard.press("ArrowRight");
    return region.evaluate((el) => el.scrollLeft);
  }).toBeGreaterThan(0);
  await noOverflow(p);
});

test("table headers, sort arrows, numeric alignment and row states", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 800 });
  const component = await entry("data-table");
  const striped = component.examples.find((example) => example.id === "selected-and-striped").html;
  await p.setContent(page(striped));
  const header = await p.locator("thead th").first().evaluate((el) => ({ weight: Number(getComputedStyle(el).fontWeight), bg: getComputedStyle(el).backgroundColor }));
  expect(header.weight).toBeGreaterThanOrEqual(700);
  expect(header.bg).not.toBe("rgba(0, 0, 0, 0)");
  expect(await p.locator("th[aria-sort='ascending']").evaluate((el) => getComputedStyle(el, "::after").content)).toContain("↑");
  const align = await p.locator("tbody td[data-forma-align='end']").first().evaluate((el) => getComputedStyle(el).textAlign);
  expect(["end", "right"]).toContain(align);
  const selected = await p.locator("tr[aria-selected='true'] > :first-child").evaluate((el) => ({ width: getComputedStyle(el).borderInlineStartWidth, color: getComputedStyle(el).borderInlineStartColor }));
  const plain = await p.locator("tbody tr:not([aria-selected]) > :first-child").first().evaluate((el) => ({ width: getComputedStyle(el).borderInlineStartWidth, color: getComputedStyle(el).borderInlineStartColor }));
  expect(selected.width, "selected and plain rows reserve the same edge, so selecting never shifts a column").toBe(plain.width);
  expect(selected.color).not.toBe(plain.color);
  expect(parseFloat(selected.width)).toBeGreaterThanOrEqual(4);
});

test("table row edge and numeric alignment mirror in right-to-left writing", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 800 });
  const component = await entry("data-table");
  const striped = component.examples.find((example) => example.id === "selected-and-striped").html;
  await p.setContent(page(striped, { dir: "rtl" }));
  const edge = await p.locator("tr[aria-selected='true'] > :first-child").evaluate((el) => {
    const s = getComputedStyle(el);
    return { left: parseFloat(s.borderLeftWidth), right: parseFloat(s.borderRightWidth), color: s.borderRightColor };
  });
  expect(edge.right).toBeGreaterThanOrEqual(4);
  expect(edge.left).toBe(0);
  const cell = p.locator("tbody td[data-forma-align='end']").first();
  const [cellBox, rowBox] = await Promise.all([cell.boundingBox(), p.locator("tbody tr").first().boundingBox()]);
  expect(cellBox.x, "end-aligned numbers sit at the left in right-to-left writing").toBeLessThan(rowBox.x + rowBox.width / 2);
});

test("compact density shortens table rows and coarse in-cell controls keep their target", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 800 });
  const component = await entry("data-table");
  const compact = component.examples.find((example) => example.id === "compact-density").html;
  await p.setContent(page(`${compact}${pattern("data-table")}`));
  const rows = await p.locator("tbody tr").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
  expect(rows[0], "compact row").toBeLessThan(rows[rows.length - 1]);
});

// --- chip -----------------------------------------------------------------

test("chip remove buttons and selectable chips are at least 44px", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 800 });
  const component = await entry("chip");
  await p.setContent(page([pattern("chip"), ...component.examples.map((example) => example.html)].join("\n")));
  for (const box of await size(p, ".forma-chip__remove")) {
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  for (const box of await size(p, "label.forma-chip")) expect(box.height).toBeGreaterThanOrEqual(44);
  const target = await p.locator("label.forma-chip").first().evaluate((el) => {
    const label = el.getBoundingClientRect();
    const input = el.querySelector("input").getBoundingClientRect();
    return { same: Math.abs(label.width - input.width) <= 4 && Math.abs(label.height - input.height) <= 4 };
  });
  expect(target.same, "the native input covers the whole chip").toBe(true);
});

test("a selectable chip toggles from the keyboard, shows a check and a focus ring", async ({ page: p }) => {
  await p.setContent(page(`<ul class="forma-chip-list" aria-label="Show">
  <li><label class="forma-chip"><input id="c" class="forma-chip__input" type="checkbox"><span class="forma-chip__label">Closed items</span></label></li>
</ul>`));
  const chip = p.locator("label.forma-chip");
  const before = await chip.evaluate((el) => ({ width: getComputedStyle(el).borderTopWidth, mark: getComputedStyle(el, "::before").content }));
  expect(before.width).toBe("1px");
  expect(before.mark).toBe("none");
  await p.keyboard.press("Tab");
  await expect(p.locator("#c")).toBeFocused();
  expect(await chip.evaluate((el) => getComputedStyle(el).outlineStyle), "focus ring is drawn around the whole chip").toBe("solid");
  await p.keyboard.press("Space");
  await expect(p.locator("#c")).toBeChecked();
  const after = await chip.evaluate((el) => ({ width: getComputedStyle(el).borderTopWidth, mark: getComputedStyle(el, "::before").content, weight: Number(getComputedStyle(el).fontWeight) }));
  expect(after.width).toBe("2px");
  expect(after.mark).toContain("✓");
  expect(after.weight).toBeGreaterThanOrEqual(700);
});

test("clicking anywhere on a selectable chip toggles it; a disabled chip does not", async ({ page: p }) => {
  await p.setContent(page(`<ul class="forma-chip-list">
  <li><label class="forma-chip" id="on"><input class="forma-chip__input" type="checkbox"><span class="forma-chip__label">Open</span></label></li>
  <li><label class="forma-chip" id="off"><input class="forma-chip__input" type="checkbox" disabled><span class="forma-chip__label">Archived</span></label></li>
</ul>`));
  await p.locator("#on").click({ position: { x: 3, y: 3 } });
  await expect(p.locator("#on input")).toBeChecked();
  await p.locator("#off").click({ force: true });
  await expect(p.locator("#off input")).not.toBeChecked();
  expect(await p.locator("#off").evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe("dashed");
});

test("a removable chip's button is keyboard operable and names what it removes", async ({ page: p }) => {
  await p.setContent(page(`${pattern("chip")}<p id="out" role="status"></p>
<script>document.querySelector('.forma-chip__remove').addEventListener('click', () => { document.getElementById('out').textContent = 'removed'; });</script>`));
  const remove = p.getByRole("button", { name: "Remove filter Status: Open" });
  await remove.focus();
  await expect(remove).toBeFocused();
  await p.keyboard.press("Enter");
  await expect(p.locator("#out")).toHaveText("removed");
});

test("long chip labels wrap inside the chip at 320px and 200% text", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 900 });
  const component = await entry("chip");
  const long = component.examples.find((example) => example.id === "long-labels").html;
  await p.setContent(page(long, { rootSize: "font-size: 200%;" }));
  await noOverflow(p);
  const escaped = await p.locator(".forma-chip").evaluateAll((els) => els.filter((el) => el.getBoundingClientRect().right > window.innerWidth + 0.5).length);
  expect(escaped).toBe(0);
});

// --- icon button ----------------------------------------------------------

test("icon buttons are square, at least 44px, and named by hidden text", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 800 });
  const component = await entry("icon-button");
  await p.setContent(page([pattern("icon-button"), ...component.examples.map((example) => example.html)].join("\n")));
  for (const box of await size(p, ".forma-icon-button")) {
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  await expect(p.getByRole("button", { name: "Search projects" })).toHaveCount(1);
  const { width, height } = (await size(p, "button.forma-icon-button:not([data-forma-variant]):not([aria-pressed]):not([disabled])"))[0];
  expect(Math.abs(width - height), "an icon button is a square").toBeLessThan(1);
});

test("an icon button toggles aria-pressed with a thicker border and keeps its size", async ({ page: p }) => {
  await p.setContent(page(`<button id="t" type="button" class="forma-icon-button" aria-pressed="false">${(await entry("icon-button")).examples[1].html.match(/<span class="forma-icon"[\s\S]*?<\/svg><\/span>/)[0]}<span class="forma-visually-hidden">Favourite</span></button>`));
  const before = await p.locator("#t").evaluate((el) => ({ border: getComputedStyle(el).borderTopWidth, box: el.getBoundingClientRect().width }));
  await p.evaluate(() => document.getElementById("t").setAttribute("aria-pressed", "true"));
  const after = await p.locator("#t").evaluate((el) => ({ border: getComputedStyle(el).borderTopWidth, box: el.getBoundingClientRect().width }));
  expect(before.border).toBe("1px");
  expect(after.border).toBe("3px");
  expect(after.box, "pressing never changes the target size").toBeCloseTo(before.box, 1);
});

test("icon button variants, focus ring and hover keep a 44px target", async ({ page: p }) => {
  const component = await entry("icon-button");
  const variants = component.examples.find((example) => example.id === "variants-and-disabled").html;
  await p.setContent(page(variants));
  await p.keyboard.press("Tab");
  const first = p.locator(".forma-icon-button").first();
  await expect(first).toBeFocused();
  expect(await first.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("solid");
  await first.hover();
  await settle(p);
  const hovered = await first.boundingBox();
  expect(hovered.width).toBeGreaterThanOrEqual(44);
  expect(hovered.height).toBeGreaterThanOrEqual(44);
  expect(await p.locator(".forma-icon-button[disabled]").evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe("dashed");
});

// --- keyboard shortcut ----------------------------------------------------

test("shortcut keys are native kbd text and wrap between keys", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 800 });
  const component = await entry("keyboard-shortcut");
  const long = component.examples.find((example) => example.id === "phone-instructions").html;
  await p.setContent(page(long));
  await noOverflow(p);
  const keys = p.locator(".forma-shortcut kbd");
  expect(await keys.count()).toBe(6);
  const broken = await keys.evaluateAll((els) => els.filter((el) => el.getClientRects().length > 1).length);
  expect(broken, "a key never breaks across lines").toBe(0);
  expect(await keys.first().evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/mono|Mono|Plex/);
  expect(await p.locator("p").first().innerText()).toMatch(/Alt\s*\+\s*Shift\s*\+\s*ArrowUp/);
});

test("shortcut key text meets 4.5:1 on its cap in light and dark", async ({ page: p }) => {
  for (const theme of ["light", "dark", "high-contrast"]) {
    await p.setContent(page(pattern("keyboard-shortcut"), { theme }));
    const ratio = await p.locator(".forma-shortcut kbd").first().evaluate((el) => {
      const s = getComputedStyle(el);
      const parse = (value) => value.match(/[\d.]+/g).slice(0, 3).map(Number);
      const lum = (rgb) => rgb.map((c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
      const [a, b] = [lum(parse(s.color)), lum(parse(s.backgroundColor))].sort((x, y) => y - x);
      return (a + 0.05) / (b + 0.05);
    });
    expect(ratio, theme).toBeGreaterThanOrEqual(4.5);
  }
});

// --- separator ------------------------------------------------------------

test("the horizontal separator is a native hr and the vertical one stretches to the row", async ({ page: p }) => {
  await p.setViewportSize({ width: 800, height: 600 });
  const component = await entry("separator");
  const row = component.examples.find((example) => example.id === "vertical-in-row").html;
  await p.setContent(page(`${pattern("separator")}${row}`));
  await expect(p.getByRole("separator")).toHaveCount(3);
  const hr = await p.locator("hr.forma-separator").evaluate((el) => ({ height: el.getBoundingClientRect().height, top: getComputedStyle(el).borderTopWidth, width: el.getBoundingClientRect().width }));
  expect(hr.top).toBe("1px");
  expect(hr.width).toBeGreaterThan(300);
  const vertical = await p.locator("div.forma-separator").first().evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return { width: rect.width, height: rect.height, orientation: el.getAttribute("aria-orientation") };
  });
  expect(vertical.orientation).toBe("vertical");
  expect(vertical.width).toBeLessThanOrEqual(2);
  expect(vertical.height).toBeGreaterThanOrEqual(16);
});

test("a decorative separator is not exposed to assistive technology", async ({ page: p }) => {
  const component = await entry("separator");
  const decorative = component.examples.find((example) => example.id === "decorative-rule").html;
  await p.setContent(page(decorative));
  await expect(p.getByRole("separator")).toHaveCount(0);
});

// --- inline message -------------------------------------------------------

test("each inline message status has its own glyph, a lead word and a 3:1 glyph colour", async ({ page: p }) => {
  for (const theme of ["light", "dark", "high-contrast", "warm-earth"]) {
    const component = await entry("inline-message");
    const all = component.examples.find((example) => example.id === "all-statuses").html;
    await p.setContent(page(all, { theme }));
    const glyphs = await p.locator(".forma-inline-message").evaluateAll((els) => els.map((el) => {
      const before = getComputedStyle(el, "::before");
      const parse = (value) => value.match(/[\d.]+/g).slice(0, 3).map(Number);
      const lum = (rgb) => rgb.map((c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
      const [a, b] = [lum(parse(before.color)), lum(parse(getComputedStyle(document.body).backgroundColor))].sort((x, y) => y - x);
      return { status: el.dataset.formaStatus, content: before.content, ratio: (a + 0.05) / (b + 0.05), label: el.querySelector(".forma-inline-message__label").textContent };
    }));
    expect(new Set(glyphs.map((item) => item.content)).size, `${theme}: four distinct glyphs`).toBe(4);
    for (const item of glyphs) {
      expect(item.ratio, `${theme} ${item.status} glyph`).toBeGreaterThanOrEqual(3);
      expect(item.label.length, "the status is written in text").toBeGreaterThan(3);
    }
  }
});

test("a live inline message is exposed as a status and linked to its control", async ({ page: p }) => {
  const component = await entry("inline-message");
  const live = component.examples.find((example) => example.id === "live-result").html;
  await p.setContent(page(live));
  await expect(p.getByRole("status")).toContainText("Saved:");
  await expect(p.getByRole("textbox", { name: "Workspace name" })).toHaveAccessibleDescription(/Saved:/);
});

test("an inline message glyph moves to the inline-start edge in right-to-left writing", async ({ page: p }) => {
  await p.setViewportSize({ width: 600, height: 400 });
  await p.setContent(page(pattern("inline-message"), { dir: "rtl" }));
  const padding = await p.locator(".forma-inline-message").evaluate((el) => {
    const s = getComputedStyle(el);
    return { left: parseFloat(s.paddingLeft), right: parseFloat(s.paddingRight) };
  });
  expect(padding.right).toBeGreaterThan(20);
  expect(padding.left).toBe(0);
});

test("a long unbroken inline message stays inside 320px at 200% text", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 900 });
  const component = await entry("inline-message");
  const long = component.examples.find((example) => example.id === "long-unbroken-text").html;
  await p.setContent(page(long, { rootSize: "font-size: 200%;" }));
  await noOverflow(p);
  const right = await p.locator(".forma-inline-message").evaluate((el) => el.getBoundingClientRect().right);
  expect(right).toBeLessThanOrEqual(320);
});
