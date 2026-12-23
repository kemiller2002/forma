// Renders the entry screens and the start-up states of the unchanged Aevor page and of the pilot page, and
// measures both the same way. The entry screens run Aevor's real engine (practice mode, in the browser). The
// loading and failed-start states are reached as Aevor's own smoke test reaches them, by holding back or
// refusing the WebAssembly runtime. The fault state is a stand-in: no browser path raises an operational fault,
// so the page's own fault template is stamped with sample words.
// Usage: node compare.mjs <baseline origin> <candidate origin> <out dir>
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { clippedText, escapes, lowContrast, splitWords } from "../../../../tools/render-check/measures.mjs";

const axeSource = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const [baseline, candidate, out] = process.argv.slice(2);
const VIEWS = [{ name: "320", width: 320, scale: 1 }, { name: "390", width: 390, scale: 1 }, { name: "768", width: 768, scale: 1 }, { name: "1280", width: 1280, scale: 1 }, { name: "320-200", width: 320, scale: 2 }];
const SCREENS = [
  { name: "landing", hash: "", root: "#screen-landing", act: async () => {} },
  { name: "landing-error", hash: "", root: "#screen-landing", act: async page => { await page.getByRole("button", { name: "Join a room" }).click(); await page.getByRole("alert").waitFor(); } },
  { name: "create", hash: "#/create", root: "#screen-create", act: async () => {} },
  { name: "create-error", hash: "#/create", root: "#screen-create", act: async page => { await page.getByRole("button", { name: "Create the room" }).click(); await page.getByRole("alert").waitFor(); } },
  { name: "join", hash: "#/join/table-7", root: "#screen-join", act: async () => {} },
  { name: "problem", hash: "#/nowhere/at-all", root: "#screen-problem", act: async () => {} },
  { name: "loading", hash: "", root: "#loading", wait: "domcontentloaded", act: async () => {},
    prepare: page => page.route("**/_framework/dotnet.js", () => new Promise(() => {})) },
  { name: "start-failed", hash: "#/room/table-9", root: "#load-failed", act: async () => {},
    prepare: async page => { await page.addInitScript(() => localStorage.setItem("aevor.room.table-9", "Gallery night")); await page.route("**/_framework/dotnet.js", route => route.abort()); } },
  { name: "fault-stand-in", hash: "", root: "#fault", settle: "#screen-landing", act: page => page.evaluate(FAULT_STAND_IN) }
];
// Stamps the page's own fault template beside itself with sample words, as Limen would on hasOperationalFault.
// Limen takes the template out of the running page, so it is read from the page's source.
const FAULT_STAND_IN = `(async () => {
  const source = new DOMParser().parseFromString(await (await fetch(location.pathname)).text(), "text/html");
  const template = source.querySelector('template[data-if="hasOperationalFault"]');
  const words = { operationalFaultTitle: "The table could not be saved", operationalFaultMessage: "Your last action was not recorded. Nothing else has changed. Try it again in a moment.", operationalFaultReference: "AV-7K2M9-QX41" };
  const copy = template.content.cloneNode(true);
  copy.querySelectorAll("[data-text]").forEach(node => { node.textContent = words[node.getAttribute("data-text")] ?? ""; });
  document.querySelector(".aevor-app").prepend(document.importNode(copy, true));
})()`;

const facts = root => {
  const main = document.querySelector(root);
  const box = element => { const r = element.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; };
  const controls = [...main.querySelectorAll("button, a[href], input, select")].filter(element => element.getClientRects().length > 0);
  return {
    sidewaysScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    height: Math.round(main.getBoundingClientRect().height),
    headings: [...main.querySelectorAll("h1, h2, h3")].map(h => `${h.tagName} ${h.textContent.trim()}`),
    controls: controls.map(element => ({ name: (element.getAttribute("aria-label") ?? element.labels?.[0]?.textContent ?? element.textContent).trim(), tag: element.tagName, ...box(element) })),
    smallTargets: controls.filter(element => element.matches("button, a.aevor-button, a.forma-button") && (box(element).w < 44 || box(element).h < 44)).map(element => element.textContent.trim()),
    events: [...main.querySelectorAll("[data-event]")].map(element => `${element.getAttribute("data-event")}@${element.id}`).sort(),
    ids: [...main.querySelectorAll("[id]")].map(element => element.id).sort()
  };
};

// Animations still running inside the frame once the system asks for reduced motion (Aevor AV-055).
const movingWhenReduced = async (page, frame) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const moving = await page.evaluate(selector => [...document.querySelectorAll(`${selector}, ${selector} *`)].flatMap(element => [null, "::before", "::after"]
    .filter(pseudo => getComputedStyle(element, pseudo).animationName !== "none" && parseFloat(getComputedStyle(element, pseudo).animationDuration) > 0)
    .map(pseudo => `${element.tagName.toLowerCase()}.${element.classList[0] ?? ""}${pseudo ?? ""}`)), frame);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  return moving;
};

const measure = async (browser, origin, label) => {
  const results = [];
  for (const view of VIEWS) for (const screen of SCREENS) {
    const context = await browser.newContext({ viewport: { width: view.width, height: 900 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    if (view.scale !== 1) await (await context.newCDPSession(page)).send("Page.setFontSizes", { fontSizes: { standard: 16 * view.scale, fixed: 13 * view.scale } });
    await screen.prepare?.(page);
    await page.goto(`${origin}/src/kernel/index.html?practice${screen.hash}`, { waitUntil: screen.wait ?? "load" });
    await page.locator(screen.settle ?? screen.root).waitFor({ timeout: 30_000 });
    await screen.act(page);
    await page.locator(screen.root).waitFor({ timeout: 5_000 });
    await page.waitForTimeout(300);
    const rootFont = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
    await page.addScriptTag({ content: axeSource });
    const axe = await page.evaluate(async root => (await window.axe.run(root)).violations.map(v => `${v.id} (${v.nodes.length})`), screen.root);
    const frame = screen.root;
    results.push({ label, view: view.name, screen: screen.name, rootFont, errors, axe, ...(await page.evaluate(facts, screen.root)),
      split: await splitWords(page, frame), escapes: await escapes(page, frame), clipped: await clippedText(page, frame), contrast: await lowContrast(page, frame),
      movingUnderReducedMotion: screen.name === "loading" ? await movingWhenReduced(page, frame) : [] });
    await page.screenshot({ path: path.join(out, `${label}-${screen.name}-${view.name}.png`), fullPage: true });
    await context.close();
  }
  return results;
};

const browser = await chromium.launch();
const all = [...(await measure(browser, baseline, "baseline")), ...(await measure(browser, candidate, "candidate"))];
await browser.close();
fs.writeFileSync(path.join(out, "compare.json"), `${JSON.stringify(all, null, 1)}\n`);
console.log(`${all.length} renders written to ${out}`);
