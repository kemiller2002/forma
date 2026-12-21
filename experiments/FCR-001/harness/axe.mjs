// Runs axe (WCAG 2.2 AA tags) on a local page at 320 and 1280 px. Usage: node axe.mjs <html-file>...
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { resolvePlaywright } from "./capture.mjs";

const require = createRequire(path.resolve("package.json"));
const { default: AxeBuilder } = await import(pathToFileURL(require.resolve("@axe-core/playwright")).href);
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const analyse = (browser) => async ([file, width]) => {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();
  await page.goto(pathToFileURL(path.resolve(file)).href);
  const { violations } = await new AxeBuilder({ page }).withTags(tags).analyze();
  await context.close();
  return { file, width, violations: violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) })) };
};

const { chromium } = resolvePlaywright();
const browser = await chromium.launch();
const jobs = process.argv.slice(2).flatMap((file) => [320, 1280].map((width) => [file, width]));
const results = await jobs.reduce(async (acc, job) => [...(await acc), await analyse(browser)(job)], Promise.resolve([]));
await browser.close();
console.log(JSON.stringify(results, null, 2));
