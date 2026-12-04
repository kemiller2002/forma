// WI-0075 (Signal WI-0139, signal#139 review): the narrow best-worst row must
// leave the option text usable width at 320px with 200% text, must not
// overflow the page, and must keep both controls at least 44 by 44 CSS pixels.
// Wider layouts keep the option and its two controls on one line.
// Runs in Chromium, Firefox and WebKit.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const root = process.cwd();
const css = fs.readFileSync(path.join(root, "dist", "all.css"), "utf8");
const pattern = fs.readFileSync(path.join(root, "patterns", "best-worst.html"), "utf8");

const page = (rootSize = "") => `<!doctype html>
<html lang="en" data-forma-theme="light">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Forma best-worst narrow fixture</title>
<style>${css}</style><style>html { ${rootSize} } html, body { margin: 0; } body { padding: 1rem; }</style></head>
<body><div class="fixture">${pattern}</div></body></html>`;

const measure = (p) => p.evaluate(() => {
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right }; };
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return {
    rem,
    viewport: window.innerWidth,
    scroll: document.documentElement.scrollWidth,
    rows: [...document.querySelectorAll(".forma-best-worst__row")].map((row) => ({
      row: box(row),
      option: box(row.firstElementChild),
      controls: [...row.querySelectorAll("label")].map(box)
    }))
  };
});

test("320px with 200% text: no overflow, usable option width, 44px controls", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 900 });
  await p.setContent(page("font-size: 200%;"));
  const m = await measure(p);
  expect(m.scroll, "no page-level horizontal overflow").toBeLessThanOrEqual(m.viewport);
  for (const { row, option, controls } of m.rows) {
    // Six em is roughly a short word and a half; the broken layout gave ~1.5em.
    expect(option.w, "option text has usable width").toBeGreaterThanOrEqual(m.rem * 6);
    expect(row.right, "row stays inside the viewport").toBeLessThanOrEqual(m.viewport);
    expect(controls).toHaveLength(2);
    for (const c of controls) {
      expect(c.w, "control width").toBeGreaterThanOrEqual(43.5);
      expect(c.h, "control height").toBeGreaterThanOrEqual(43.5);
      expect(c.right, "control inside the row").toBeLessThanOrEqual(row.right + 0.5);
    }
  }
});

test("320px with 200% text: a long unbroken option wraps inside the row", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 900 });
  await p.setContent(page("font-size: 200%;"));
  await p.evaluate(() => { document.querySelector("#bw-reliability").textContent = "Reliabilityandserviceabilityofcomponents"; });
  const m = await measure(p);
  expect(m.scroll).toBeLessThanOrEqual(m.viewport);
  expect(m.rows[0].option.w).toBeGreaterThanOrEqual(m.rem * 6);
});

test("320px at normal text: option and both controls share one line", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 900 });
  await p.setContent(page());
  const m = await measure(p);
  expect(m.scroll).toBeLessThanOrEqual(m.viewport);
  for (const { option, controls } of m.rows) {
    expect(option.w).toBeGreaterThanOrEqual(m.rem * 6);
    for (const c of controls) expect(Math.abs(c.y + c.h / 2 - (option.y + option.h / 2))).toBeLessThan(option.h);
    expect(controls[0].y).toBeLessThan(option.y + option.h);
    expect(controls[0].w).toBeGreaterThanOrEqual(43.5);
    expect(controls[0].h).toBeGreaterThanOrEqual(43.5);
  }
});

test("800px: three-column layout with the option column wide and controls on its line", async ({ page: p }) => {
  await p.setViewportSize({ width: 800, height: 900 });
  await p.setContent(page());
  const m = await measure(p);
  for (const { option, controls } of m.rows) {
    expect(option.w).toBeGreaterThan(m.rem * 10);
    expect(controls[0].x).toBeGreaterThanOrEqual(option.x + option.w - 0.5);
    expect(controls[1].x).toBeGreaterThan(controls[0].x);
    expect(controls[0].y).toBeLessThan(option.y + option.h);
  }
});
