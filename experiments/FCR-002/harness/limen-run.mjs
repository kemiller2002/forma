// FCR-002: renders the compiled route with the real Limen BrowserKernel and records what a person gets.
// Usage: node limen-run.mjs <compiled-dir> <limen-dist-dir> <results-dir> <state.json>...
// The engine is a STAND-IN: a transport that answers every message with the given projection. It proves the
// compiled markup is a working Limen view for those keys; it does not exercise HelixNote's F# engine.
// Besides one run per state file it runs three boot scenarios the engine cannot project, because they
// happen before or instead of it: pre-runtime (no script has run), boot-failed (the engine transport
// fails to start) and no-script. The loader below is the host's part of Forma's start-up contract
// (docs/CONSUMING-FORMA.md): hide the start-up screen once mounted, mark it failed otherwise.
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolvePlaywright } from "../../FCR-001/harness/capture.mjs";

const { default: AxeBuilder } = await import(pathToFileURL(createRequire(path.resolve("package.json")).resolve("@axe-core/playwright")).href);
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2" };

const entry = ({ view, boot }) => boot === "pre-runtime" ? "" : `
import { BrowserKernel, answerHandshake, CORE_CONTRACT_IDENTITY, PROTOCOL_MINOR, PROTOCOL_VERSION } from "/limen/index.js";
import { eventsCapability, EVENTS_CAPABILITY } from "/limen/capabilities/events/index.js";
const requirements = { protocol: { major: PROTOCOL_VERSION, minor: PROTOCOL_MINOR }, contract: CORE_CONTRACT_IDENTITY, required: [EVENTS_CAPABILITY], optional: [] };
const record = { messages: [], diagnostics: [] };
window.__fcr = record;
const view = ${JSON.stringify(view)};
const transport = {
  async start() { ${boot === "failed" ? 'throw new Error("stand-in: the engine could not be loaded");' : ""} },
  async dispatch(message) {
    record.messages.push(message);
    const reply = { view, effects: [], cancellations: [] };
    return message.kind === "Initialize" ? { ...reply, handshake: answerHandshake(message.handshake, requirements) } : reply;
  },
};
const diagnostics = { report(event) { record.diagnostics.push({ kind: event.kind, verdict: event.verdict?.kind ?? null, phase: event.phase ?? null, detail: event.detail ?? null }); } };
const kernel = new BrowserKernel(transport, document, diagnostics, { requireHandshake: true, capabilities: [eventsCapability()] });
const startup = document.getElementById("app-startup");
const outcome = await kernel.start().then(() => kernel.status, () => "faulted");
if (outcome === "running") startup.hidden = true; else startup.dataset.formaState = "failed";
document.documentElement.dataset.kernel = outcome;
`;

const resolveFile = (roots, url) => {
  const clean = decodeURIComponent(new URL(url, "http://local").pathname);
  const [root, rest] = clean.startsWith("/limen/") ? [roots.limen, clean.slice(7)] : [roots.site, clean === "/" ? "index.html" : clean.slice(1)];
  const file = path.resolve(root, rest);
  return file.startsWith(path.resolve(root) + path.sep) ? file : null;
};

const serve = (roots, scenario) =>
  new Promise((resolve) => {
    const server = createServer(async (request, response) => {
      if (request.url === "/main.js") return response.writeHead(200, { "content-type": types[".js"] }).end(entry(scenario));
      const file = resolveFile(roots, request.url);
      const body = file ? await readFile(file).catch(() => null) : null;
      return body
        ? response.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" }).end(body)
        : response.writeHead(404).end();
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });

// Runs in the page: the rendered facts this pilot compares with the live HelixNote page.
const facts = () => {
  const box = (el) => { const r = el.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) }; };
  const shown = (el) => Boolean(el) && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  const content = [...document.querySelectorAll("main .forma-surface, .forma-startup > *")].find(shown);
  const startup = document.getElementById("app-startup");
  return {
    startup: {
      hidden: startup.hidden,
      state: startup.dataset.formaState,
      status: shown(startup.querySelector(".forma-startup__status")),
      problem: shown(startup.querySelector(".forma-startup__problem")),
      noscript: shown(startup.querySelector(".forma-startup__noscript")),
    },
    alerts: [...document.querySelectorAll("[role=alert]")].filter(shown).map((el) => el.innerText.replace(/\s+/g, " ").trim()),
    kernel: document.documentElement.dataset.kernel ?? null,
    templatesLeft: document.querySelectorAll("template").length,
    mains: document.querySelectorAll("main").length,
    mainIds: [...document.querySelectorAll("main")].map((m) => m.id),
    text: document.body.innerText.replace(/\s+/g, " ").trim(),
    statuses: [...document.querySelectorAll("[role=status]")].filter(shown).map((el) => el.innerText.replace(/\s+/g, " ").trim()),
    links: [...document.querySelectorAll("a")].filter(shown).map((a) => ({ text: a.textContent.trim(), href: a.getAttribute("href") })),
    viewport: { width: innerWidth, height: innerHeight },
    overflowX: document.documentElement.scrollWidth - innerWidth,
    content: content ? box(content) : null,
  };
};

const tabStops = async (page) => {
  const stop = async (stops) => {
    await page.keyboard.press("Tab");
    const next = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el.dataset.fcrVisited) return null;
      el.dataset.fcrVisited = "1";
      return (el.textContent || el.tagName).trim();
    });
    return next === null || stops.length > 20 ? stops : stop([...stops, next]);
  };
  return stop([]);
};

const run = (browser, roots, results) => async ({ label, view, boot }) => {
  const scripted = boot !== "no-script";
  const server = await serve(roots, { view, boot });
  const origin = `http://127.0.0.1:${server.address().port}/`;
  const widths = await [320, 1280].reduce(async (acc, width) => {
    const done = await acc;
    const context = await browser.newContext({ viewport: { width, height: 800 }, javaScriptEnabled: scripted });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
    page.on("pageerror", (e) => consoleErrors.push(String(e)));
    await page.goto(origin);
    if (boot === "ok" || boot === "failed") await page.waitForFunction(() => document.documentElement.dataset.kernel !== undefined, null, { timeout: 10000 }).catch(() => null);
    const rendered = await page.evaluate(facts);
    await page.screenshot({ path: path.join(results, `limen-${label}-${width}.png`) });
    const axe = scripted
      ? (await new AxeBuilder({ page }).withTags(wcag).analyze()).violations.map((v) => ({ id: v.id, impact: v.impact, targets: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) }))
      : "not run: axe needs page scripting, which this scenario turns off";
    const keyboard = await tabStops(page);
    // The key declaration is on #app, so the key is pressed with focus inside it (on the main region).
    await page.locator("main").focus({ timeout: 500 }).catch(() => null);
    await page.keyboard.press("?");
    await page.waitForTimeout(100);
    const engine = await page.evaluate(() => ({
      messageKinds: window.__fcr?.messages.map((m) => (m.kind === "Event" ? `Event:${m.event.name}` : m.kind)) ?? null,
      lastMessage: window.__fcr?.messages.at(-1) ?? null,
      diagnostics: window.__fcr?.diagnostics ?? null,
    }));
    await context.close();
    return [...done, { width, rendered, axe, keyboard, engine, consoleErrors }];
  }, Promise.resolve([]));
  server.close();
  return { state: label, boot, view, widths };
};

const [site, limen, results, ...states] = process.argv.slice(2);
await mkdir(results, { recursive: true });
const { chromium } = await resolvePlaywright();
const browser = await chromium.launch();
const limenVersion = JSON.parse(await readFile(path.join(limen, "..", "package.json"), "utf8")).version;
const projected = await Promise.all(states.map(async (file) => ({ label: path.basename(file, ".json"), view: JSON.parse(await readFile(file, "utf8")), boot: "ok" })));
const scenarios = [...["pre-runtime", "failed", "no-script"].map((boot) => ({ label: `boot-${boot}`, view: null, boot })), ...projected];
const runs = await scenarios.reduce(async (acc, scenario) => [...(await acc), await run(browser, { site, limen }, results)(scenario)], Promise.resolve([]));
const report = { engine: "stand-in transport returning a fixed projection; not HelixNote's F# engine", limen: limenVersion, browser: `chromium ${browser.version()}`, runs };
await browser.close();
await writeFile(path.join(results, "limen.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
