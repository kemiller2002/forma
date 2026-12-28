#!/usr/bin/env node
// Rendered gate. The presentation checker reads a page's vocabulary; this runs the page. It loads the page with
// the real Limen kernel once per state file and viewport, and fails on what a reader would see as broken:
//   - the page does not load, or a style sheet answers with an HTTP error, cannot be reached, or has a type
//     the browser refuses (a style sheet refused for another reason, such as its integrity value, is not seen);
//   - the page shows nothing after the kernel has run: no text and no element with a size (an empty box that
//     has a size counts as something);
//   - the kernel stops or reports a diagnostic (a binding to a key the state does not provide, for example);
//   - the page scrolls sideways (the elements that cause it are named);
//   - a word that fits its line is split across lines;
//   - text is cut off by a box that hides its overflow;
//   - text does not reach WCAG 1.4.3 contrast against the colour painted behind it (text over an image or
//     gradient, in a disabled control or under a translucent ancestor is not measured).
// Each viewport's text size is verified in the page. Where it is not the size named, that viewport is reported
// as blocked and not measured, and the gate fails.
// The engine is a stand-in: each state file is returned as the projection. This shows that the page renders
// every declared state, not that a real engine produces those states.
//
// Usage: node tools/render-check/render-check.mjs <page-dir> --limen <limen-dist-dir> [--states <dir>] [--json]
// Exit code 0 when nothing is found, 1 when something is, 2 on a usage or setup error.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { showsSomething } from "../../packages/conformance/src/visibility.mjs";
import { clippedText, escapes, lowContrast, splitWords } from "./measures.mjs";

const require = createRequire(import.meta.url);
const playwright = () => ["playwright", "/opt/node-tools/node_modules/playwright"].reduce((found, id) => found ?? (() => { try { return require(id); } catch { return null; } })(), null);

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };
export const VARIANTS = [
  { name: "320px", width: 320, scale: 1 },
  { name: "390px", width: 390, scale: 1 },
  { name: "768px", width: 768, scale: 1 },
  { name: "1280px", width: 1280, scale: 1 },
  { name: "320px at 200% text", width: 320, scale: 2 },
  { name: "1280px at 200% text", width: 1280, scale: 2 }
];

const kernelModule = view => `
import { BrowserKernel } from "/__limen/index.js";
const record = { diagnostics: [] };
window.__render = record;
const view = ${JSON.stringify(view)};
const transport = { async start() {}, async dispatch() { return { view, effects: [], cancellations: [] }; } };
const diagnostics = { report(event) { if (event.kind !== "Handshake") record.diagnostics.push([event.kind, event.phase, String(event.detail ?? "").slice(0, 240)].filter(Boolean).join(": ")); } };
const kernel = new BrowserKernel(transport, document, diagnostics);
const outcome = await kernel.start().then(() => kernel.status, error => "threw: " + String(error).slice(0, 240));
document.documentElement.dataset.kernel = outcome;
`;

const resolveFile = (roots, url) => {
  const clean = decodeURIComponent(new URL(url, "http://local").pathname);
  const [root, rest] = clean.startsWith("/__limen/") ? [roots.limen, clean.slice(9)] : [roots.site, clean === "/" ? "index.html" : clean.slice(1)];
  const file = path.resolve(root, rest);
  return file.startsWith(path.resolve(root) + path.sep) ? file : null;
};

const serve = (roots, view) => new Promise(resolve => {
  const server = createServer(async (request, response) => {
    if (request.url === "/__kernel.js") return response.writeHead(200, { "content-type": TYPES[".js"] }).end(kernelModule(view));
    const file = resolveFile(roots, request.url);
    const body = file ? await readFile(file).catch(() => null) : null;
    return body ? response.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(body) : response.writeHead(404).end("Not found");
  });
  server.listen(0, "127.0.0.1", () => resolve(server));
});

const kernelFacts = () => ({
  status: document.documentElement.dataset.kernel ?? "did not start",
  diagnostics: window.__render?.diagnostics ?? [],
  sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth
});

// Pure: what to report when the root text size measured in the page is not the size the viewport is named for.
// `base` is the root font size at the default text size, so a theme whose root is 112.5% is judged against its own base.
export const scaleMismatch = (measured, scale, base = 16) => {
  const expected = base * scale;
  return Math.abs(measured - expected) < 0.5
    ? null
    : { kind: "blocked", detail: `text size not applied: the root font size is ${Math.round(measured * 10) / 10}px, expected ${expected}px for ${scale * 100}% text, so this viewport was not measured (a root font size fixed in px does not follow the reader's text size)` };
};

// Sets the browser's default text size and verifies it in the page. Returns { measured, blocked }.
export const applyTextScale = async (context, page, scale) => {
  const read = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  const base = await read();
  if (scale === 1) return { measured: base, blocked: null };
  const session = await context.newCDPSession(page);
  await session.send("Page.setFontSizes", { fontSizes: { standard: 16 * scale, fixed: 13 * scale } });
  await page.waitForFunction(size => Math.abs(parseFloat(getComputedStyle(document.documentElement).fontSize) - size) < 0.5, base * scale, { timeout: 3_000 }).catch(() => null);
  // The wait may time out; the measurement below, not the wait, decides.
  const measured = await read();
  return { measured, blocked: scaleMismatch(measured, scale, base) };
};

// Pure: why a style sheet that answered is not applied, or null. In standards mode the browser refuses any
// type but text/css; a page without a doctype may use another type from its own origin.
export const styleSheetProblem = ({ status, type, sameOrigin }, standardsMode) => {
  const essence = type.split(";")[0].trim().toLowerCase();
  if (status >= 400) return `answered HTTP ${status}`;
  return status >= 300 || essence === "" || essence === "text/css" || (sameOrigin && !standardsMode) ? null : `was refused: its type is ${essence}, not text/css`;
};

// One state at one viewport: a list of { kind, detail }.
const findingsFor = async (context, origin, variant) => {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(String(error).slice(0, 240)));
  const isSheet = request => request.resourceType() === "stylesheet";
  const answered = [];
  const unreachable = [];
  page.on("response", response => {
    if (isSheet(response.request())) answered.push({ url: response.url(), status: response.status(), type: response.headers()["content-type"] ?? "", sameOrigin: response.url().startsWith(origin) });
  });
  page.on("requestfailed", request => {
    // An aborted request either answered with an error, which is reported above, or is no longer wanted.
    const reason = request.failure()?.errorText ?? "no answer";
    if (isSheet(request) && reason !== "net::ERR_ABORTED") unreachable.push({ url: request.url(), problem: `could not be reached (${reason})` });
  });
  const response = await page.goto(origin);
  if (!response.ok()) {
    // There is no page to measure.
    await page.close();
    return [{ kind: "not loaded", detail: `the page answered HTTP ${response.status()}` }];
  }
  await page.addScriptTag({ type: "module", url: "/__kernel.js" });
  await page.waitForFunction(() => document.documentElement.dataset.kernel !== undefined, null, { timeout: 10_000 }).catch(() => null);
  const scale = await applyTextScale(context, page, variant.scale);
  if (scale.blocked) {
    // A viewport whose text size is not the one named is not measured: its result would be labelled falsely.
    await page.close();
    return [scale.blocked];
  }
  const kernel = await page.evaluate(kernelFacts);
  const standardsMode = await page.evaluate(() => document.compatMode === "CSS1Compat");
  const sheets = [...answered.map(sheet => ({ url: sheet.url, problem: styleSheetProblem(sheet, standardsMode) })).filter(({ problem }) => problem), ...unreachable];
  const found = [
    ...sheets.map(({ url, problem }) => ({ kind: "not loaded", detail: `style sheet ${url.replace(origin, "/")} ${problem}` })),
    ...(await page.evaluate(showsSomething) ? [] : [{ kind: "nothing shown", detail: "the page shows no text and no element with a size" }]),
    ...(kernel.status === "running" ? [] : [{ kind: "kernel", detail: `the Limen kernel is "${kernel.status}", not running` }]),
    ...kernel.diagnostics.map(detail => ({ kind: "kernel", detail })),
    ...errors.map(detail => ({ kind: "script error", detail })),
    ...(kernel.sideways > 1 ? [{ kind: "sideways scroll", detail: `the page is ${kernel.sideways}px wider than the viewport` }] : []),
    // Named only as the cause of sideways scrolling: an off-canvas panel or a clipped decoration is past the edge by design.
    ...(kernel.sideways > 1 ? (await escapes(page)).map(detail => ({ kind: "past the viewport", detail })) : []),
    ...(await splitWords(page)).map(detail => ({ kind: "split word", detail })),
    ...(await clippedText(page)).map(detail => ({ kind: "cut-off text", detail })),
    ...(await lowContrast(page)).map(detail => ({ kind: "low contrast", detail }))
  ];
  await page.close();
  return found;
};

// Pure: groups raw findings so that one defect seen in many states and viewports is one line.
export const summarise = raw => {
  const normal = detail => detail.replace(/\(\d+px\)/g, "").replace(/\d+px/g, "Npx").replace(/is [\d.]+:1/, "is N:1");
  const groups = raw.reduce((map, item) => {
    const key = `${item.kind}|${normal(item.detail)}`;
    const group = map.get(key) ?? { kind: item.kind, detail: item.detail, states: new Set(), variants: new Set() };
    group.states.add(item.state);
    group.variants.add(item.variant);
    return new Map(map).set(key, group);
  }, new Map());
  return [...groups.values()].map(group => ({ kind: group.kind, detail: group.detail, states: [...group.states], variants: [...group.variants] }));
};

export const render = async ({ site, limen, states }) => {
  const tool = playwright();
  if (!tool) throw new Error("Playwright is not installed.");
  const browser = await tool.chromium.launch();
  const perState = async stateFile => {
    const view = JSON.parse(await readFile(stateFile, "utf8"));
    const server = await serve({ site, limen }, view);
    const origin = `http://127.0.0.1:${server.address().port}/`;
    const state = path.basename(stateFile, ".json");
    const results = await VARIANTS.reduce(async (earlier, variant) => {
      const done = await earlier;
      const context = await browser.newContext({ viewport: { width: variant.width, height: 900 } });
      const found = await findingsFor(context, origin, variant);
      await context.close();
      return [...done, ...found.map(item => ({ ...item, state, variant: variant.name }))];
    }, Promise.resolve([]));
    server.close();
    return results;
  };
  const raw = await states.reduce(async (earlier, file) => [...(await earlier), ...(await perState(file))], Promise.resolve([]));
  await browser.close();
  return { states: states.map(file => path.basename(file, ".json")), variants: VARIANTS.map(variant => variant.name), findings: summarise(raw) };
};

const text = report => {
  const where = (list, all, noun) => (list.length === all.length ? `every ${noun}` : list.slice(0, 4).join(", ") + (list.length > 4 ? ` and ${list.length - 4} more` : ""));
  const lines = report.findings.map(item => `FAIL ${item.kind}: ${item.detail}\n     states: ${where(item.states, report.states, "state")}; at: ${where(item.variants, report.variants, "viewport")}`);
  const verdict = report.findings.length === 0
    ? `Rendered ${report.states.length} state(s) at ${report.variants.length} viewports under Limen: nothing found.`
    : `Rendered ${report.states.length} state(s) at ${report.variants.length} viewports under Limen: ${report.findings.length} finding(s). Fix the page (or, if Forma cannot express it, record the gap) and run again.`;
  return [...lines, verdict].join("\n");
};

const main = async argv => {
  const flag = name => { const at = argv.indexOf(name); return at === -1 ? null : argv[at + 1]; };
  const site = argv.find((value, index) => !value.startsWith("--") && !["--limen", "--states"].includes(argv[index - 1]));
  const limen = flag("--limen");
  if (!site || !limen) { console.error("Usage: render-check.mjs <page-dir> --limen <limen-dist-dir> [--states <dir>] [--json]"); return 2; }
  const statesDir = flag("--states") ?? path.join(site, "states");
  const states = (await readdir(statesDir).catch(() => [])).filter(name => name.endsWith(".json")).sort().map(name => path.join(statesDir, name));
  if (states.length === 0) { console.error(`No state files in ${statesDir}.`); return 2; }
  const report = await render({ site, limen, states });
  console.log(argv.includes("--json") ? JSON.stringify(report, null, 2) : text(report));
  return report.findings.length === 0 ? 0 : 1;
};

if (import.meta.url === `file://${process.argv[1]}`) main(process.argv.slice(2)).then(code => process.exit(code), error => { console.error(String(error)); process.exit(2); });
