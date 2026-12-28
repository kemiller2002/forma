import fs from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Diagram editing affordances and attribute projection (contract 2.2.0; ADR-0004 addendum M3).
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const pattern = fs.readFileSync("patterns/variants/diagram-editing.html", "utf8");
const example = (await import("../../catalog/components/diagram.mjs")).default.examples.find(({ id }) => id === "editing-surface").html;

const document = (body, { theme = "" } = {}) => `<!doctype html>
<html lang="en"${theme ? ` data-forma-theme="${theme}"` : ""}>
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Diagram editing</title>
  ${["tokens", "foundations", "components"].map((name) => `<link rel="stylesheet" href="/dist/${name}.css">`).join("\n  ")}
</head>
<body><main style="padding: 1rem;"><h1>Diagram editing</h1>${body}</main></body></html>`;

const open = async (page, body = pattern, { width = 1280, ...options } = {}) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/tests/browser/fixture/index.html");
  await page.setContent(document(body, options), { waitUntil: "load" });
};
const style = (locator, property, pseudo = null) => locator.evaluate((element, [name, part]) => getComputedStyle(element, part)[name], [property, pseudo]);
const node = (page, name) => page.locator(".forma-diagram-node").filter({ hasText: name });
const resize = (locator) => locator.locator('[data-forma-handle="resize"]');
const canvas = (page) => page.locator(".forma-diagram__canvas");
const setProperty = (locator, name, value) => locator.evaluate((element, [property, next]) => element.style.setProperty(property, next), [name, value]);
const center = ({ x, y, width, height }) => [x + width / 2, y + height / 2];
const near = (actual, expected, tolerance = 1) => expect(Math.abs(actual - expected), `${actual} is not within ${tolerance} of ${expected}`).toBeLessThanOrEqual(tolerance);

test("without the opt-in the same markup shows no affordance", async ({ page }) => {
  await open(page, pattern.replace(" data-forma-editing", ""));
  for (const selector of [".forma-diagram-handle", ".forma-diagram-guide"]) {
    for (const element of await page.locator(selector).all()) await expect(element).toBeHidden();
  }
  await setProperty(canvas(page), "--forma-diagram-zoom", "2");
  expect((await canvas(page).boundingBox()).width).toBe(640);
  const nodes = page.locator(".forma-diagram-node");
  expect(await nodes.evaluateAll((all) => all.map((element) => getComputedStyle(element).outlineStyle))).toEqual(["none", "none", "none"]);
  expect(await page.locator(".forma-diagram-connector").evaluateAll((all) => all.map((element) => parseFloat(getComputedStyle(element).strokeWidth)))).toEqual([2, 2]);
});

test("selection, connection source and dragging are painted from attributes", async ({ page }) => {
  await open(page);
  const [draft, review, rework] = ["Draft article", "Legal review", "Rework"].map((name) => node(page, name));
  expect(await style(draft, "outlineStyle")).toBe("solid");
  expect(await style(review, "outlineStyle")).toBe("dashed");
  expect(await style(rework, "outlineStyle")).toBe("none");
  await expect(resize(draft)).toBeVisible();
  await expect(resize(review)).toBeHidden();
  await rework.evaluate((element) => element.setAttribute("aria-pressed", "true"));
  await expect(resize(rework)).toBeVisible();
  expect(await page.locator(".forma-diagram-connector").evaluateAll((all) => all.map((element) => parseFloat(getComputedStyle(element).strokeWidth)))).toEqual([4, 2]);
  await rework.evaluate((element) => element.setAttribute("data-forma-dragging", "true"));
  expect(Number(await style(rework, "zIndex"))).toBeGreaterThan(Number(await style(draft, "zIndex")));
  expect(await style(rework, "cursor")).toBe("grabbing");
});

test("focus and selection show together", async ({ page }) => {
  await open(page);
  const draft = node(page, "Draft article");
  const unfocused = await style(draft, "boxShadow");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(draft).toBeFocused();
  expect(await style(draft, "boxShadow")).not.toBe(unfocused);
  expect(await style(draft, "outlineOffset")).toBe("7px");
});

test("handles keep a 44px target centred on their point at every zoom", async ({ page }) => {
  await open(page);
  for (const zoom of [0.5, 1, 2]) {
    await setProperty(canvas(page), "--forma-diagram-zoom", String(zoom));
    const origin = await canvas(page).boundingBox();
    const draft = await node(page, "Draft article").boundingBox();
    const corner = await resize(node(page, "Draft article")).boundingBox();
    const start = await page.getByRole("button", { name: /Move the start/ }).boundingBox();
    for (const box of [corner, start]) { near(box.width, 44, 0.5); near(box.height, 44, 0.5); }
    near(center(start)[0], origin.x + 230 * zoom);
    near(center(start)[1], origin.y + 74 * zoom);
    near(center(corner)[0], draft.x + draft.width, 2 * zoom + 1);
    near(center(corner)[1], draft.y + draft.height, 2 * zoom + 1);
    const guide = await page.locator(".forma-diagram-guide").boundingBox();
    near(guide.x, origin.x + 30 * zoom);
    near(guide.height, 330 * zoom);
  }
});

test("the whole 44px area of a handle receives the pointer, and an inline translate previews a drag", async ({ page }) => {
  await open(page);
  const handle = resize(node(page, "Draft article"));
  const box = await handle.boundingBox();
  const hit = await handle.evaluate((element, [x, y, right, bottom]) => [[x, y], [right, bottom]].map(([a, b]) => document.elementFromPoint(a, b) === element), [box.x + 1, box.y + 1, box.x + box.width - 1, box.y + box.height - 1]);
  expect(hit).toEqual([true, true]);
  const rework = node(page, "Rework");
  const before = await rework.boundingBox();
  await setProperty(rework, "translate", "40px 10px");
  const after = await rework.boundingBox();
  near(after.x - before.x, 40, 0.1);
  near(after.y - before.y, 10, 0.1);
  await setProperty(rework, "--forma-diagram-w", "260px");
  near((await rework.boundingBox()).width - before.width, 60, 0.1);
});

test("attributes project geometry, literal colors and theme tokens; empty values restore the default", async ({ page }) => {
  await open(page, example, { theme: "dark" });
  const draft = node(page, "Draft article");
  const rework = node(page, "Rework");
  expect(await draft.evaluate((element) => [element.offsetLeft, element.offsetTop, element.offsetWidth])).toEqual([30, 24, 200]);
  expect((await canvas(page).boundingBox()).width).toBe(640);
  expect(await style(draft, "backgroundColor")).toBe("rgb(232, 240, 255)");
  const resolved = (token) => page.evaluate((name) => {
    const probe = document.body.appendChild(Object.assign(document.createElement("i"), { style: `color: var(${name})` }));
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, token);
  expect(await style(draft, "borderLeftColor")).toBe(await resolved("--forma-color-accent-primary"));
  // A literal fill does not follow the theme, so its text does not either.
  expect(await style(draft, "color")).toBe(await resolved("--forma-primitive-color-neutral-950"));
  const fallback = await style(rework, "backgroundColor");
  const project = (name, value) => rework.evaluate((element, [attribute, next]) => element.setAttribute(attribute, next), [name, value]);
  await project("data-forma-diagram-fill", "var(--forma-color-surface-inverse)");
  expect(await style(rework, "backgroundColor")).toBe(await resolved("--forma-color-surface-inverse"));
  expect(await style(rework, "color")).toBe(await resolved("--forma-color-text-inverse"));
  for (const value of ["", "not a color"]) {
    await project("data-forma-diagram-fill", value);
    expect(await style(rework, "backgroundColor")).toBe(fallback);
  }
  await setProperty(rework, "--forma-diagram-x", "50px");
  expect(await rework.evaluate((element) => element.offsetLeft)).toBe(50);
  await canvas(page).evaluate((element) => element.setAttribute("data-forma-diagram-zoom", "0.5"));
  expect((await canvas(page).boundingBox()).width).toBe(320);
});

test("print shows the diagram without the editor", async ({ page }) => {
  await open(page);
  await setProperty(canvas(page), "--forma-diagram-zoom", "0.5");
  await page.emulateMedia({ media: "print" });
  for (const element of await page.locator(".forma-diagram-handle, .forma-diagram-guide").all()) await expect(element).toBeHidden();
  expect(await style(node(page, "Draft article"), "outlineStyle")).toBe("none");
  expect((await canvas(page).boundingBox()).width).toBe(640);
});

test("forced colors keep selection, focus and handles apart", async ({ page }) => {
  await open(page);
  await page.emulateMedia({ forcedColors: "active" });
  const draft = node(page, "Draft article");
  const rework = node(page, "Rework");
  expect(await style(draft, "outlineStyle")).toBe("solid");
  expect(await style(draft, "borderTopColor")).not.toBe(await style(rework, "borderTopColor"));
  const start = page.getByRole("button", { name: /Move the start/ });
  const end = page.getByRole("button", { name: /Move the end/ });
  expect(await style(start, "borderTopStyle", "::before")).toBe("solid");
  expect(await style(start, "backgroundColor", "::before")).not.toBe(await style(end, "backgroundColor", "::before"));
});

test("at 320px the editing canvas scrolls in its own region", async ({ page }) => {
  await open(page, pattern, { width: 320 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});

test("the editing surface has no automatically detectable WCAG A/AA violations (light, dark, forced colors)", async ({ page }) => {
  for (const { theme, forcedColors } of [{ theme: "" }, { theme: "dark" }, { theme: "", forcedColors: "active" }]) {
    for (const body of [pattern, example]) {
      await open(page, body, { theme });
      await page.emulateMedia({ forcedColors: forcedColors ?? "none" });
      const { violations } = await new AxeBuilder({ page }).withTags(wcag).analyze();
      expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
    }
  }
});
