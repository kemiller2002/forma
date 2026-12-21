// FCR-001 reference capture (FCR-R42). Pure description of a capture run; effects live in `main`.
// Usage: node capture.mjs <html-file> <out-dir> [label]
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
export const resolvePlaywright = () =>
  ["playwright", "/opt/node-tools/node_modules/playwright"].reduce(
    (found, id) => found ?? (() => { try { return require(id); } catch { return null; } })(), null);

export const viewports = [320, 390, 768, 1280].map((width) => ({ width, height: 900 }));
const sha256 = (text) => createHash("sha256").update(text).digest("hex");

// Runs in the page: a semantic/geometry probe that does not depend on class names.
export const probe = () => {
  const text = (el) => (el.textContent ?? "").replace(/\s+/g, " ").trim();
  const box = (el) => { const r = el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((n) => Math.round(n * 10) / 10); };
  const all = (sel) => [...document.querySelectorAll(sel)];
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const depth = (el) => { let d = 0; for (let n = el; n.parentElement; n = n.parentElement) d += 1; return d; };
  const elements = all("body *");
  const interactive = all("a[href],button,input,select,textarea,summary,[tabindex]").filter(visible);
  const clipped = elements.filter((el) => visible(el) && el.children.length === 0 && text(el) && (el.scrollWidth > el.clientWidth + 1) && getComputedStyle(el).overflowX !== "visible").map((el) => text(el).slice(0, 60));
  const offscreen = elements.filter((el) => visible(el) && (el.getBoundingClientRect().right > document.documentElement.clientWidth + 1)).map((el) => `${el.tagName.toLowerCase()}:${text(el).slice(0, 40)}`);
  // Contrast of text against the nearest painted background (solid colours only).
  const rgba = (value) => { const m = value.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return value.startsWith("rgb") ? [m[0], m[1], m[2], m[3] ?? 1] : null; };
  const luminance = ([r, g, b]) => [r, g, b].map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const background = (el) => { for (let n = el; n; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c && c[3] > 0.99) return c; } return [255, 255, 255, 1]; };
  const ratio = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
  const lowContrast = elements
    .filter((el) => visible(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
    .map((el) => { const style = getComputedStyle(el); const fg = rgba(style.color); const size = parseFloat(style.fontSize); const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700); return fg && fg[3] > 0.99 ? { text: text(el).slice(0, 50), ratio: Math.round(ratio(fg, background(el)) * 100) / 100, need: large ? 3 : 4.5 } : null; })
    .filter((item) => item && item.ratio < item.need);
  return {
    lowContrast,
    pageOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    nodeCount: elements.length,
    maxDepth: elements.reduce((m, el) => Math.max(m, depth(el)), 0),
    headings: all("h1,h2,h3,h4,h5,h6").filter(visible).map((h) => ({ level: Number(h.tagName[1]), text: text(h), box: box(h) })),
    landmarks: all("header,nav,main,footer,section[id],[role]").map((el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.getAttribute("aria-label") ? `[${el.getAttribute("aria-label")}]` : ""}`),
    links: all("a[href]").map((a) => ({ name: a.getAttribute("aria-label") ?? text(a), href: a.getAttribute("href"), box: box(a), visible: visible(a) })),
    smallTargets: interactive.map((el) => ({ name: text(el).slice(0, 40), box: box(el) })).filter(({ box: [, , w, h] }) => w < 24 || h < 24),
    clipped,
    offscreen: offscreen.slice(0, 20),
    bodyText: text(document.body),
    classes: [...new Set(elements.flatMap((el) => [...el.classList]))].sort(),
    inlineStyles: all("[style]").length,
  };
};

const captureViewport = (browser, url, outDir, label) => async (viewport) => {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const facts = await page.evaluate(probe);
  const shot = `${label}-${viewport.width}.png`;
  await page.screenshot({ path: path.join(outDir, shot), fullPage: true });
  const aria = await page.locator("body").ariaSnapshot();
  await context.close();
  return { viewport: viewport.width, screenshot: shot, ariaSha256: sha256(aria), aria, ...facts };
};

const main = async ([htmlFile, outDir, label = "page"]) => {
  const { chromium } = resolvePlaywright();
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();
  const url = pathToFileURL(path.resolve(htmlFile)).href;
  const captures = await viewports.reduce(
    async (acc, vp) => [...(await acc), await captureViewport(browser, url, outDir, label)(vp)], Promise.resolve([]));
  const report = { label, source: htmlFile, browser: `chromium ${browser.version()}`, deviceScaleFactor: 1, reducedMotion: "reduce", captures };
  await browser.close();
  await writeFile(path.join(outDir, `${label}.json`), JSON.stringify(report, null, 2) + "\n");
  console.log(captures.map((c) => `${label}@${c.viewport}: overflowX=${c.pageOverflowX} nodes=${c.nodeCount} depth=${c.maxDepth} small=${c.smallTargets.length} contrast=${c.lowContrast.length} clipped=${c.clipped.length} aria=${c.ariaSha256.slice(0, 8)}`).join("\n"));
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
