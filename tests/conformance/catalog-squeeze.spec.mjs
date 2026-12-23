// Catalog-wide squeeze sweep. Every canonical example is rendered where pages really put components: confined
// to a column narrower than the viewport, on a phone, and at 200% text. Three things must hold:
//   - no word that needs 60% of its column or less is split across lines;
//   - nothing reaches past the column unless it sits in a scroller the component declares;
//   - no text is cut off by a box that hides its overflow.
// The existing text-scale sweep narrows the viewport, which lets a component adapt through a media query. A card
// grid cell, a side rail or an aside is narrow while the viewport is wide, so this sweep narrows the column.
// Holdout rounds 4 and 5 found these defects one page at a time (experiments/breadth/results/round-5/REPORT.md).
//
// Ratchet: squeeze-baseline.json lists the passes each component is known to fail. A failure not listed there
// fails the test. A listed failure that no longer happens also fails, so the baseline can only shrink.
// Regenerate after a fix with SQUEEZE_BASELINE=write. All text is set in DejaVu Sans so every machine measures alike.
import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { loadCatalog } from "../../tools/catalog/load.mjs";
import { wrapTag } from "../../tools/catalog/html.mjs";
import { clippedText, escapes, splitWords } from "../../tools/render-check/measures.mjs";

const catalog = await loadCatalog(process.cwd());
const baselineFile = path.join(process.cwd(), "tests", "conformance", "squeeze-baseline.json");
const writing = process.env.SQUEEZE_BASELINE === "write";
const baseline = fs.existsSync(baselineFile) ? JSON.parse(fs.readFileSync(baselineFile, "utf8")) : {};

const PASSES = [
  { name: "column-320", viewport: 1280, column: 320, scale: 1 },
  { name: "column-240", viewport: 1280, column: 240, scale: 1 },
  { name: "phone-100", viewport: 320, column: null, scale: 1 },
  { name: "phone-200", viewport: 320, column: null, scale: 2 },
  { name: "wide-200", viewport: 1280, column: null, scale: 2 }
];
// Frames for a whole page. They are not placed in a column, so the column passes do not apply to them.
const PAGE_LEVEL = new Set(["app-shell", "workspace-shell", "navigation-shell", "marketing-shell", "documentation-layout", "site-header", "command-palette", "startup", "skip-link"]);
const passesFor = slug => PASSES.filter(pass => pass.column === null || !PAGE_LEVEL.has(slug));

// One font for every machine. Forma's families are not installed on a CI runner, and what a runner falls back to
// differs from a developer machine, which moves marginal line breaks. DejaVu Sans is on both.
const FONTS = `:root, body, body * { font-family: "DejaVu Sans", sans-serif !important; }`;
const BASE_DOCUMENT = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="/site-dist/assets/forma.css">
<style>${FONTS} body { margin: 0; padding: 12px; }</style></head><body><div class="forma-grid" id="column"><div id="frame"></div></div></body></html>`;

const render = (page, html, column) => page.evaluate(({ markup, width }) => {
  // The column is a real Forma slot: one cell of a forma-grid whose single track is the width under test.
  const frame = document.getElementById("frame");
  document.getElementById("column").style.gridTemplateColumns = width ? `${width}px` : "minmax(0, 1fr)";
  frame.innerHTML = markup;
  window.scrollTo(0, 0);
}, { markup: html, width: column });

const measure = async page => [
  ...(await splitWords(page, "#frame")).map(entry => `split word: ${entry}`),
  ...(await escapes(page, "#frame")).map(entry => `past the column: ${entry}`),
  ...(await clippedText(page, "#frame")).map(entry => `cut off: ${entry}`)
];

const observed = {};

for (const component of catalog.components) {
  const examples = [{ id: "basic", html: wrapTag(component.slug, component.pattern) }, ...component.examples.map(example => ({ id: example.id, html: example.html }))];
  const passes = passesFor(component.slug);
  test(`squeeze ${component.slug}: words stay whole and content stays inside a narrow column and at 200% text`, async ({ page, context }) => {
    test.setTimeout(30_000 + examples.length * passes.length * 3_000);
    await page.route("**/__catalog-squeeze.html", route => route.fulfill({ contentType: "text/html", body: BASE_DOCUMENT }));
    await page.goto("/__catalog-squeeze.html");
    await page.waitForFunction(() => [...document.styleSheets].some(sheet => sheet.href?.endsWith("forma.css") && sheet.cssRules.length > 0));
    const session = await context.newCDPSession(page);
    const failing = {};
    for (const pass of passes) {
      await session.send("Page.setFontSizes", { fontSizes: { standard: 16 * pass.scale, fixed: 13 * pass.scale } });
      await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))).toBe(16 * pass.scale);
      await page.setViewportSize({ width: pass.viewport, height: 900 });
      for (const example of examples) {
        await render(page, example.html, pass.column);
        const findings = await measure(page);
        if (findings.length > 0) (failing[pass.name] ??= []).push(...findings.map(entry => `${example.id}: ${entry}`));
      }
    }
    observed[component.slug] = Object.keys(failing).sort();
    if (writing) return;
    const known = new Set(baseline[component.slug] ?? []);
    const added = Object.entries(failing).filter(([pass]) => !known.has(pass));
    expect(added.map(([pass, entries]) => `${pass}\n    ${entries.slice(0, 6).join("\n    ")}`), "new squeeze failures").toEqual([]);
    const cleared = [...known].filter(pass => !(pass in failing));
    expect(cleared, `${component.slug} no longer fails these passes: remove them from squeeze-baseline.json`).toEqual([]);
  });
}

test.afterAll(() => {
  if (!writing) return;
  const merged = { ...(fs.existsSync(baselineFile) ? JSON.parse(fs.readFileSync(baselineFile, "utf8")) : {}), ...observed };
  const kept = Object.fromEntries(Object.entries(merged).filter(([, passes]) => passes.length > 0).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(baselineFile, `${JSON.stringify(kept, null, 2)}\n`);
});
