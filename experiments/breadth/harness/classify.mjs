// Explains the probe findings of a holdout page: for each flagged text or target, whether the element is
// deliberately hidden text (.forma-visually-hidden or a 1px clipped control), sits inside a scroll
// container (content scrolls inside its region, not the page), or is neither (a visible defect).
// Usage: node classify.mjs <index.html> <modes.json>... ; state files are read from each modes file.
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { resolvePlaywright } from "../../FCR-001/harness/capture.mjs";
import { project } from "../../FCR-001/harness/modes.mjs";

// Runs in the page.
const explain = (items) => {
  const hiddenText = (el) => Boolean(el.closest(".forma-visually-hidden")) || (() => { const r = el.getBoundingClientRect(); return r.width <= 1 && r.height <= 1; })();
  const scroller = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) && p.scrollWidth > p.clientWidth) return p.className || p.tagName.toLowerCase(); } return null; };
  const cut = (el) => { const s = getComputedStyle(el); return s.overflow !== "visible" && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1); };
  // A 1px target is a visually hidden native control whose label is the real target.
  const find = ({ kind, text, box }) => {
    if (kind === "smallTargets") return box[2] <= 1 && box[3] <= 1 ? document.querySelector(".forma-visually-hidden, input") : [...document.querySelectorAll("a,button,input,select,summary")].find((el) => { const r = el.getBoundingClientRect(); return Math.abs(r.left - box[0]) < 2 && Math.abs(r.width - box[2]) < 2; });
    const matches = [...document.querySelectorAll("body *")].filter((el) => el.textContent.replace(/\s+/g, " ").trim().startsWith(text));
    // The same words can be in a hidden live region and in visible text; the flagged one is the one that is cut.
    return matches.filter((el) => el.children.length === 0 || kind !== "clipped").filter((el) => kind !== "clipped" || cut(el) || hiddenText(el)).pop() ?? matches.pop();
  };
  return items.map((item) => {
    const el = find(item);
    if (!el) return { ...item, verdict: "not found" };
    const region = scroller(el);
    if (item.kind === "smallTargets" && item.box[2] <= 1 && item.box[3] <= 1) return { ...item, verdict: "hidden by design" };
    return { ...item, element: el.tagName.toLowerCase() + (el.className ? "." + String(el.className).split(" ")[0] : ""), verdict: hiddenText(el) ? "hidden by design" : region ? `inside scroll region ${region}` : "visible defect" };
  });
};

const [file, ...modeFiles] = process.argv.slice(2);
const { chromium } = await resolvePlaywright();
const browser = await chromium.launch();
const sizes = { "default-320": [320, 1], "default-1280": [1280, 1], "text200-320": [320, 2], "text200-1280": [1280, 2], "forced-colors-768": [768, 1] };
const out = await modeFiles.reduce(async (acc, modeFile) => {
  const done = await acc;
  const record = JSON.parse(readFileSync(modeFile, "utf8"));
  const rows = await Object.entries(record.modes).reduce(async (inner, [mode, findings]) => {
    const soFar = await inner;
    const items = [
      ...findings.clipped.map((text) => ({ kind: "clipped", text: String(text).slice(0, 40) })),
      ...findings.offscreen.map((text) => ({ kind: "offscreen", text: String(text).split(":").slice(1).join(":").slice(0, 40) })),
      ...findings.smallTargets.map((t) => ({ kind: "smallTargets", text: t.name, box: t.box })),
    ];
    if (items.length === 0) return soFar;
    const [width, scale] = sizes[mode];
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.route("**/*.js", (route) => route.abort());
    await page.goto(pathToFileURL(path.resolve(file)).href);
    if (record.state) await page.evaluate(project, record.state);
    if (scale === 2) await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    const verdicts = await page.evaluate(explain, items);
    await page.close();
    return [...soFar, { mode, overflowX: findings.overflowX, verdicts }];
  }, Promise.resolve([]));
  return [...done, { state: record.label, rows }];
}, Promise.resolve([]));
await browser.close();
console.log(JSON.stringify(out, null, 2));
