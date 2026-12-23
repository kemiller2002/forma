import fs from "node:fs";
import path from "node:path";
import { buildIcons } from "./icons/build.mjs";
import { withRegionQueries } from "./region-queries.mjs";

fs.mkdirSync("dist/patterns", { recursive: true });

// Every plain viewport-width block gains a twin that reads the enclosing layout region (tools/region-queries.mjs).
for (const file of ["foundations.css", "components.css", "assessment.css", "skins.css"]) {
  fs.writeFileSync(path.join("dist", file), withRegionQueries(fs.readFileSync(path.join("src/styles", file), "utf8")));
}

for (const file of fs.readdirSync("patterns")) {
  if (file.endsWith(".html")) {
    fs.copyFileSync(path.join("patterns", file), path.join("dist/patterns", file));
  }
}
// Variants: further canonical markup for a component whose one pattern cannot show every declared form.
fs.mkdirSync("dist/patterns/variants", { recursive: true });
fs.readdirSync("patterns/variants")
  .filter(file => file.endsWith(".html"))
  .forEach(file => fs.copyFileSync(path.join("patterns/variants", file), path.join("dist/patterns/variants", file)));

// Icons are compiled as static SVG and HTML assets; CSS is authored in components.css.
buildIcons();

const tokens = fs.readFileSync("dist/tokens.css", "utf8");
const foundations = fs.readFileSync("dist/foundations.css", "utf8");
const components = fs.readFileSync("dist/components.css", "utf8");
const assessment = fs.readFileSync("dist/assessment.css", "utf8");

// The generic marketing layer (brand-neutral, scoped to its own classes and
// the .forma-site shell) is part of the complete surface; an organization theme is not (Forma ships none).
const marketingSources = ["roles.css", "foundations.css", "components.css", "layouts.css"];
const marketing = marketingSources
  .map(file => fs.readFileSync(path.join("src/marketing", file), "utf8"))
  .join("\n");
fs.writeFileSync("dist/marketing.css", marketing);
fs.writeFileSync("dist/all.css", [tokens, foundations, components, assessment, marketing].join("\n"));

const outputFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else outputFiles.push(path.relative("dist", full));
  }
}
walk("dist");

const executable = outputFiles.filter(file => file.endsWith(".js") || file.endsWith(".mjs"));
if (executable.some(file => file !== "runtime.js")) {
  throw new Error(`Unexpected runtime JavaScript artifact detected in dist/: ${executable.join(", ")}`);
}

const bytes = Object.fromEntries(outputFiles.map(file => [file, fs.statSync(path.join("dist", file)).size]));
fs.writeFileSync("dist/build-metrics.json", JSON.stringify({ files: outputFiles.sort(), bytes }, null, 2) + "\n");
console.log(JSON.stringify({ files: outputFiles.sort(), bytes }));
