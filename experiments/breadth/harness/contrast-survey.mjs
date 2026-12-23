// Surveys every catalog example with the rendered gate's contrast measure (WCAG 1.4.3; text over an image or
// gradient, in a disabled control or under a translucent ancestor is not measured).
// Usage: node experiments/breadth/harness/contrast-survey.mjs [out.json]   (run from the Forma root, after npm run build)
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { loadCatalog } from "../../../tools/catalog/load.mjs";
import { wrapTag } from "../../../tools/catalog/html.mjs";
import { lowContrast } from "../../../tools/render-check/measures.mjs";

const require = createRequire(import.meta.url);
const { chromium } = ["playwright", "/opt/node-tools/node_modules/playwright"].reduce((found, id) => found ?? (() => { try { return require(id); } catch { return null; } })(), null);
const root = process.cwd();
const css = fs.readFileSync(path.join(root, "dist/all.css"), "utf8");
const catalog = await loadCatalog(root);
const examples = catalog.components.flatMap(component => [{ id: "basic", html: wrapTag(component.slug, component.pattern) }, ...component.examples.map(example => ({ id: example.id, html: example.html }))]
  .map(example => ({ ...example, slug: component.slug })));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.setContent(`<!doctype html><html lang="en"><head><style>${css}</style></head><body><div id="frame"></div></body></html>`);
const results = await examples.reduce(async (earlier, example) => {
  const done = await earlier;
  await page.evaluate(markup => { document.getElementById("frame").innerHTML = markup; }, example.html);
  const found = await lowContrast(page, "#frame");
  return found.length > 0 ? [...done, { component: example.slug, example: example.id, findings: found }] : done;
}, Promise.resolve([]));
await browser.close();
const components = [...new Set(results.map(result => result.component))];
const report = { forma: JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version, examples: examples.length, components: catalog.components.length, failingComponents: components.length, failingExamples: results.length, results };
if (process.argv[2]) fs.writeFileSync(process.argv[2], `${JSON.stringify(report, null, 2)}\n`);
console.log(`${report.failingExamples} of ${report.examples} examples in ${report.failingComponents} of ${report.components} components have low-contrast text.`);
results.slice(0, 60).forEach(result => console.log(`${result.component}/${result.example}: ${result.findings.slice(0, 3).join(" | ")}`));
