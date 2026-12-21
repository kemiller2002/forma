// FCR-001 accessibility-mode checks (FCR-R42): 200% text, forced colours, keyboard order and focus visibility.
// Usage: node modes.mjs <html-file> <out-dir> <label> [state.json]
// A state file names Limen view keys. The page is then a STATIC PROJECTION of that state made by this
// harness (templates unwrapped, data-text filled); it is not rendered by the Limen runtime.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { probe, resolvePlaywright } from "./capture.mjs";

// Runs in the page. Pure with respect to `state`; mutates only the document under test.
export const project = (state) => {
  const lookup = (scope, key) => key.split(".").reduce((value, part) => value?.[part], scope);
  const fill = (root, scope) => {
    [...root.querySelectorAll("template[data-if]")].filter((t) => !t.parentElement?.closest("template")).forEach((t) => {
      const fragment = t.content.cloneNode(true);
      if (lookup(scope, t.dataset.if)) { fill(fragment, scope); t.replaceWith(fragment); } else t.remove();
    });
    [...root.querySelectorAll("template[data-each]")].forEach((t) => {
      const rows = (lookup(scope, t.dataset.each) ?? []).map((row) => { const f = t.content.cloneNode(true); fill(f, row); return f; });
      t.replaceWith(...rows);
    });
    [...root.querySelectorAll("[data-text]")].forEach((el) => { const v = lookup(scope, el.dataset.text); if (v !== undefined) el.textContent = v; });
    [...root.querySelectorAll("[data-bind-href]")].forEach((el) => { const v = lookup(scope, el.dataset.bindHref); if (v !== undefined) el.setAttribute("href", v); });
    [...root.querySelectorAll("[data-bind-disabled]")].forEach((el) => { el.disabled = Boolean(lookup(scope, el.dataset.bindDisabled)); });
  };
  fill(document, state);
};

// Runs in the page: what the focused element looks like, compared with its unfocused style.
const focusFacts = () => {
  const el = document.activeElement;
  if (!el || el === document.body || el.hasAttribute("data-fcr-visited")) return null;
  el.setAttribute("data-fcr-visited", "");
  const s = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  return {
    name: (el.getAttribute("aria-label") ?? el.textContent ?? el.getAttribute("name") ?? "").replace(/\s+/g, " ").trim().slice(0, 40) || el.tagName.toLowerCase(),
    tag: el.tagName.toLowerCase(),
    indicator: (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none",
    outline: `${s.outlineWidth} ${s.outlineStyle}`,
    inViewport: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth,
  };
};

const open = (browser, url, state) => async (options, prepare = async () => {}) => {
  const context = await browser.newContext({ deviceScaleFactor: 1, reducedMotion: "reduce", ...options });
  const page = await context.newPage();
  await page.route("**/*.js", (route) => route.abort());
  await page.goto(url, { waitUntil: "load" });
  if (state) await page.evaluate(project, state);
  await prepare(page);
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
};

const summary = (facts) => ({ overflowX: facts.pageOverflowX, clipped: facts.clipped, offscreen: facts.offscreen, lowContrast: facts.lowContrast, smallTargets: facts.smallTargets });

const tabOrder = async (page, limit = 40) => {
  const step = async (seen) => {
    if (seen.length >= limit) return seen;
    await page.keyboard.press("Tab");
    const fact = await page.evaluate(focusFacts);
    return fact === null ? seen : step([...seen, fact]);
  };
  return step([]);
};

const main = async ([htmlFile, outDir, label, stateFile]) => {
  const { chromium } = resolvePlaywright();
  await mkdir(outDir, { recursive: true });
  const state = stateFile ? JSON.parse(await readFile(stateFile, "utf8")) : null;
  const browser = await chromium.launch();
  const at = open(browser, pathToFileURL(path.resolve(htmlFile)).href, state);
  const run = async (name, options, prepare, shot = true) => {
    const { context, page } = await at(options, prepare);
    const facts = summary(await page.evaluate(probe));
    if (shot) await page.screenshot({ path: path.join(outDir, `${label}-${name}.png`), fullPage: true });
    await context.close();
    return [name, facts];
  };
  const doubleText = (page) => page.addStyleTag({ content: "html{font-size:200% !important}" });
  const modes = Object.fromEntries([
    await run("default-320", { viewport: { width: 320, height: 900 } }),
    await run("default-1280", { viewport: { width: 1280, height: 900 } }),
    await run("text200-320", { viewport: { width: 320, height: 900 } }, doubleText),
    await run("text200-1280", { viewport: { width: 1280, height: 900 } }, doubleText),
    await run("forced-colors-768", { viewport: { width: 768, height: 900 }, forcedColors: "active" }),
  ]);
  const { context, page } = await at({ viewport: { width: 1280, height: 900 } });
  const keyboard = await tabOrder(page);
  await context.close();
  const report = { label, source: htmlFile, projection: state ? "static projection by harness; not the Limen runtime" : "none", state, browser: `chromium ${browser.version()}`, modes, keyboard };
  await browser.close();
  await writeFile(path.join(outDir, `${label}-modes.json`), JSON.stringify(report, null, 2) + "\n");
  console.log(Object.entries(modes).map(([name, m]) => `${label} ${name}: overflowX=${m.overflowX} clipped=${m.clipped.length} offscreen=${m.offscreen.length} contrast=${m.lowContrast.length} small=${m.smallTargets.length}`).join("\n"));
  console.log(`${label} keyboard: ${keyboard.length} stops, without visible indicator: ${keyboard.filter((k) => !k.indicator).map((k) => k.name).join(" | ") || "none"}, outside viewport: ${keyboard.filter((k) => !k.inViewport).length}`);
  console.log(keyboard.map((k) => k.name).join(" > "));
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
