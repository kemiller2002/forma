// Renders a holdout page with the real Limen BrowserKernel for each state file and records what happens.
// Usage: node limen-render.mjs <trial-dir> <limen-dist-dir> <out-dir> <state.json>...
// The engine is a STAND-IN transport that answers every message with the state file as the projection.
// The page carries no script (policy), so the kernel module is injected by this harness after load.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { resolvePlaywright } from "../../FCR-001/harness/capture.mjs";

const { default: AxeBuilder } = await import(pathToFileURL(createRequire(path.resolve("package.json")).resolve("@axe-core/playwright")).href);
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml" };

const entry = (view) => `
import { BrowserKernel } from "/limen/index.js";
const record = { messages: [], diagnostics: [] };
window.__fcr = record;
const view = ${JSON.stringify(view)};
const transport = { async start() {}, async dispatch(message) { record.messages.push(message.kind === "Event" ? "Event:" + message.event.name : message.kind); return { view, effects: [], cancellations: [] }; } };
const diagnostics = { report(event) { if (event.kind !== "Handshake") record.diagnostics.push({ kind: event.kind, phase: event.phase ?? null, detail: String(event.detail ?? "").slice(0, 300) }); } };
const kernel = new BrowserKernel(transport, document, diagnostics);
const outcome = await kernel.start().then(() => kernel.status, (error) => "threw: " + String(error).slice(0, 300));
document.documentElement.dataset.kernel = outcome;
`;

const resolveFile = (roots, url) => {
  const clean = decodeURIComponent(new URL(url, "http://local").pathname);
  const [root, rest] = clean.startsWith("/limen/") ? [roots.limen, clean.slice(7)] : [roots.site, clean === "/" ? "index.html" : clean.slice(1)];
  const file = path.resolve(root, rest);
  return file.startsWith(path.resolve(root) + path.sep) ? file : null;
};

const serve = (roots, view) =>
  new Promise((resolve) => {
    const server = createServer(async (request, response) => {
      if (request.url === "/__kernel.js") return response.writeHead(200, { "content-type": types[".js"] }).end(entry(view));
      const file = resolveFile(roots, request.url);
      const body = file ? await readFile(file).catch(() => null) : null;
      return body ? response.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" }).end(body) : response.writeHead(404).end();
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });

// Runs in the page.
const facts = () => ({
  kernel: document.documentElement.dataset.kernel ?? null,
  overflowX: document.documentElement.scrollWidth - innerWidth,
  templatesLeft: document.querySelectorAll("template").length,
  // The first three elements, in document order, whose right edge is past the viewport: where to look for the cause of page overflow.
  overflowCause: [...document.querySelectorAll("body *")]
    .filter((el) => el.getBoundingClientRect().right > innerWidth + 1)
    .slice(0, 3)
    .map((el) => `${el.tagName.toLowerCase()}${el.className ? "." + String(el.className).split(" ").join(".") : ""} ${Math.round(el.getBoundingClientRect().width)}px`),
  checked: [...document.querySelectorAll("input[type=checkbox],input[type=radio]")].filter((i) => i.checked).length,
  values: [...document.querySelectorAll("input:not([type=checkbox]):not([type=radio]),select,textarea")].map((i) => `${i.id || i.name}=${i.value}`),
  ariaSort: [...document.querySelectorAll("[aria-sort]")].map((el) => `${el.textContent.trim().slice(0, 20)}=${el.getAttribute("aria-sort")}`),
  ariaCurrent: [...document.querySelectorAll("[aria-current]")].map((el) => `${el.textContent.trim().slice(0, 30)}=${el.getAttribute("aria-current")}`),
  invalid: [...document.querySelectorAll("[aria-invalid=true]")].map((el) => el.id || el.name),
  disabled: [...document.querySelectorAll("button:disabled,[aria-disabled=true]")].map((el) => el.textContent.trim().slice(0, 30)),
  // Interactive targets under 44 CSS px on either side. A checkbox or radio is measured with its label.
  smallTargets: [...document.querySelectorAll("button,a[href],input:not([type=hidden]),select,textarea,summary")]
    .map((el) => { const box = ((el.type === "checkbox" || el.type === "radio") && (el.closest("label") ?? (el.id && document.querySelector(`label[for="${el.id}"]`))) || el).getBoundingClientRect(); return { el, w: Math.round(box.width), h: Math.round(box.height) }; })
    .filter(({ w, h }) => w > 1 && h > 1 && Math.min(w, h) < 44)
    .slice(0, 40)
    .map(({ el, w, h }) => `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 30)}" ${w}x${h}`),
  // Words whose own text occupies more than one line (round 5 on): a run of letters, digits and figure marks broken inside itself.
  splitWords: (() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const texts = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) texts.push(node);
    const lines = (range) => new Set(Array.from(range.getClientRects(), (rect) => Math.round(rect.top))).size;
    return texts
      .filter((text) => text.parentElement?.checkVisibility())
      .flatMap((text) => Array.from(text.data.matchAll(/[\p{L}\p{N}.,%£:]{2,}/gu), (match) => {
        const range = document.createRange();
        range.setStart(text, match.index);
        range.setEnd(text, match.index + match[0].length);
        return lines(range) > 1 ? `${match[0]} in ${text.parentElement.tagName.toLowerCase()}` : null;
      }))
      .filter(Boolean)
      .slice(0, 40);
  })(),
  diagnostics: window.__fcr?.diagnostics ?? null,
  messages: window.__fcr?.messages ?? null,
});

const variants = [
  { name: "default-320", width: 320, scale: 1 }, { name: "default-768", width: 768, scale: 1 }, { name: "default-1280", width: 1280, scale: 1 },
  { name: "text200-320", width: 320, scale: 2 }, { name: "text200-1280", width: 1280, scale: 2 },
  { name: "forced-colors-768", width: 768, scale: 1, forced: true },
];

const run = (browser, roots, out) => async (stateFile) => {
  const label = path.basename(stateFile, ".json");
  const view = JSON.parse(await readFile(stateFile, "utf8"));
  const server = await serve(roots, view);
  const origin = `http://127.0.0.1:${server.address().port}/`;
  const results = await variants.reduce(async (acc, variant) => {
    const done = await acc;
    const context = await browser.newContext({ viewport: { width: variant.width, height: 900 }, ...(variant.forced ? { forcedColors: "active" } : {}) });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text().slice(0, 300)));
    page.on("pageerror", (e) => consoleErrors.push(String(e).slice(0, 300)));
    await page.goto(origin);
    await page.addScriptTag({ type: "module", url: "/__kernel.js" });
    await page.waitForFunction(() => document.documentElement.dataset.kernel !== undefined, null, { timeout: 10000 }).catch(() => null);
    if (variant.scale === 2) await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    const rendered = await page.evaluate(facts);
    const axe = variant.scale === 1 && !variant.forced ? (await new AxeBuilder({ page }).withTags(wcag).analyze()).violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) })) : null;
    await page.screenshot({ path: path.join(out, `limen-${label}-${variant.name}.png`), fullPage: true });
    await context.close();
    return [...done, { variant: variant.name, rendered, axe, consoleErrors }];
  }, Promise.resolve([]));
  server.close();
  return { state: label, results };
};

const [site, limen, out, ...states] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const { chromium } = await resolvePlaywright();
const browser = await chromium.launch();
const limenVersion = JSON.parse(await readFile(path.join(limen, "..", "package.json"), "utf8")).version;
const runs = await states.reduce(async (acc, state) => [...(await acc), await run(browser, { site, limen }, out)(state)], Promise.resolve([]));
const report = { engine: "stand-in transport returning the state file as the projection", limen: limenVersion, browser: `chromium ${browser.version()}`, textScale: "200% is the root font size doubled", runs };
await browser.close();
await writeFile(path.join(out, "limen.json"), JSON.stringify(report, null, 2) + "\n");
