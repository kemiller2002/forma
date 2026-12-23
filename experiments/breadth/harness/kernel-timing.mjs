// Times the Limen kernel's first projection of a state on a trial page: from injecting the kernel module to kernel.start() settling,
// plus the layout time of one forced reflow afterwards. Five runs per state and width; reports the median.
// Usage: node kernel-timing.mjs <trial-dir> <limen-dist-dir> <state.json>...
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { resolvePlaywright } from "../../FCR-001/harness/capture.mjs";

const [trial, limen, ...states] = process.argv.slice(2);
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const entry = (view) => `
import { BrowserKernel } from "/limen/index.js";
const view = ${JSON.stringify(view)};
const transport = { async start() {}, async dispatch() { return { view, effects: [], cancellations: [] }; } };
const started = performance.now();
const kernel = new BrowserKernel(transport, document, { report() {} });
await kernel.start().catch(() => null);
const projected = performance.now();
void document.body.offsetHeight;
window.__timing = { projectMs: projected - started, layoutMs: performance.now() - projected, elements: document.querySelectorAll("*").length };
`;
const fileFor = (url) => {
  const clean = decodeURIComponent(new URL(url, "http://local").pathname);
  const [root, rest] = clean.startsWith("/limen/") ? [limen, clean.slice(7)] : [trial, clean === "/" ? "index.html" : clean.slice(1)];
  return path.resolve(root, rest);
};
const serve = (view) => new Promise((resolve) => {
  const server = createServer(async (request, response) => {
    if (request.url === "/__kernel.js") return response.writeHead(200, { "content-type": types[".js"] }).end(entry(view));
    const body = await readFile(fileFor(request.url)).catch(() => null);
    return body ? response.writeHead(200, { "content-type": types[path.extname(fileFor(request.url))] ?? "application/octet-stream" }).end(body) : response.writeHead(404).end();
  });
  server.listen(0, "127.0.0.1", () => resolve(server));
});
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const once = async (browser, origin, width) => {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();
  await page.goto(origin);
  await page.addScriptTag({ type: "module", url: "/__kernel.js" });
  await page.waitForFunction(() => window.__timing !== undefined, null, { timeout: 30000 });
  const timing = await page.evaluate(() => window.__timing);
  await context.close();
  return timing;
};
const { chromium } = await resolvePlaywright();
const browser = await chromium.launch();
const rows = await states.reduce(async (acc, stateFile) => {
  const done = await acc;
  const server = await serve(JSON.parse(await readFile(stateFile, "utf8")));
  const origin = `http://127.0.0.1:${server.address().port}/`;
  const perWidth = await [320, 768, 1280].reduce(async (inner, width) => {
    const soFar = await inner;
    const runs = await [1, 2, 3, 4, 5].reduce(async (r, _) => [...(await r), await once(browser, origin, width)], Promise.resolve([]));
    return [...soFar, { width, projectMs: Math.round(median(runs.map((t) => t.projectMs))), layoutMs: Math.round(median(runs.map((t) => t.layoutMs))), elements: runs[0].elements }];
  }, Promise.resolve([]));
  server.close();
  return [...done, { state: path.basename(stateFile, ".json"), results: perWidth }];
}, Promise.resolve([]));
await browser.close();
console.log(JSON.stringify(rows, null, 1));
