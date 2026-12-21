// Counts words broken across lines, and page overflow, for a holdout page in every state under the real Limen kernel.
// Usage: node split-words.mjs <trial-dir> <limen-dist-dir> <forma-all.css or "-"> <state.json>...
// "-" serves the trial's own pinned stylesheet; a path serves that file in its place, so the same
// unchanged page can be measured on two Forma builds (FCR-R64: a shared correction reaching a page untouched).
// The engine is a stand-in transport that answers every message with the state file as the projection.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { resolvePlaywright } from "../../FCR-001/harness/capture.mjs";

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const entry = (view) => `
import { BrowserKernel } from "/limen/index.js";
const view = ${JSON.stringify(view)};
const transport = { async start() {}, async dispatch() { return { view, effects: [], cancellations: [] }; } };
const kernel = new BrowserKernel(transport, document, { report() {} });
document.documentElement.dataset.kernel = await kernel.start().then(() => kernel.status, (error) => "threw: " + String(error).slice(0, 200));
`;

const fileFor = ({ site, limen, css }, url) => {
  const clean = decodeURIComponent(new URL(url, "http://local").pathname);
  if (css !== "-" && clean === "/assets/forma/forma-all.css") return path.resolve(css);
  const [root, rest] = clean.startsWith("/limen/") ? [limen, clean.slice(7)] : [site, clean === "/" ? "index.html" : clean.slice(1)];
  const file = path.resolve(root, rest);
  return file.startsWith(path.resolve(root) + path.sep) ? file : null;
};

const serve = (roots, view) =>
  new Promise((resolve) => {
    const server = createServer(async (request, response) => {
      if (request.url === "/__kernel.js") return response.writeHead(200, { "content-type": types[".js"] }).end(entry(view));
      const file = fileFor(roots, request.url);
      const body = file ? await readFile(file).catch(() => null) : null;
      return body ? response.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" }).end(body) : response.writeHead(404).end();
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });

// Runs in the page. A word is a run of letters, digits and the marks inside a figure (. , % £ :);
// it is split when its own range occupies more than one line.
const measure = () => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const texts = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) texts.push(node);
  const lines = (range) => new Set(Array.from(range.getClientRects(), (rect) => Math.round(rect.top))).size;
  const split = texts
    .filter((text) => text.parentElement?.checkVisibility())
    .flatMap((text) => Array.from(text.data.matchAll(/[\p{L}\p{N}.,%£:]{2,}/gu), (match) => {
      const range = document.createRange();
      range.setStart(text, match.index);
      range.setEnd(text, match.index + match[0].length);
      return lines(range) > 1 ? `${match[0]} in ${text.parentElement.tagName.toLowerCase()}${text.parentElement.className ? "." + String(text.parentElement.className).split(" ")[0] : ""}` : null;
    }))
    .filter(Boolean);
  return { overflowX: Math.max(0, document.documentElement.scrollWidth - innerWidth), split };
};

const variants = [
  { name: "default-320", width: 320, scale: 1 }, { name: "default-768", width: 768, scale: 1 },
  { name: "default-1280", width: 1280, scale: 1 }, { name: "text200-320", width: 320, scale: 2 },
];

const run = (browser, roots) => async (stateFile) => {
  const view = JSON.parse(await readFile(stateFile, "utf8"));
  const server = await serve(roots, view);
  const origin = `http://127.0.0.1:${server.address().port}/`;
  const results = await variants.reduce(async (acc, variant) => {
    const done = await acc;
    const context = await browser.newContext({ viewport: { width: variant.width, height: 900 } });
    const page = await context.newPage();
    await page.goto(origin);
    await page.addScriptTag({ type: "module", url: "/__kernel.js" });
    await page.waitForFunction(() => document.documentElement.dataset.kernel !== undefined, null, { timeout: 10000 }).catch(() => null);
    if (variant.scale === 2) await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    const measured = await page.evaluate(measure);
    await context.close();
    return [...done, { variant: variant.name, ...measured }];
  }, Promise.resolve([]));
  server.close();
  return { state: path.basename(stateFile, ".json"), results };
};

const [site, limen, css, ...states] = process.argv.slice(2);
const { chromium } = await resolvePlaywright();
const browser = await chromium.launch();
const runs = await states.reduce(async (acc, state) => [...(await acc), await run(browser, { site, limen, css })(state)], Promise.resolve([]));
await browser.close();
process.stdout.write(JSON.stringify({ stylesheet: css === "-" ? "pinned in the trial kit" : css, runs }, null, 2) + "\n");
