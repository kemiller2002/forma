// Dumps the CSS hook index (tools/catalog/css-hooks.mjs) as JSON for the F#
// presentation registry builder. A thin adapter: it adds no knowledge of its own.
// Usage: node tools/presentation-registry/hooks.mjs <out.json>
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildHookIndex } from "../catalog/css-hooks.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sources = ["dist/all.css", "dist/marketing.css"];
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const digest = text => createHash("sha256").update(text).digest("hex");

const index = buildHookIndex(sources.map(read).join("\n"));
const attributes = [...index.byRoot.values()].flatMap(entry =>
  entry.attributes.map(attribute => ({ root: entry.root, name: attribute.name, values: attribute.values })));

// Attribute selectors that do not follow a class, attribute or pseudo-class in their compound (document theme,
// brand, tone and similar) are legal on any element: root "*".
const css = sources.map(read).join("\n");
const globalAttributes = [...css.matchAll(/(?<![\w\])-])\[(data-forma-[a-z0-9-]+)(?:[~|^$*]?=["']?([^"'\]]+)["']?)?\]/g)]
  .map(match => ({ root: "*", name: match[1], values: match[2] ? [match[2]] : [] }));

const properties = [...index.byRoot.values()].flatMap(entry =>
  entry.customProperties.map(property => ({ root: entry.root, name: property.name })));

const document = {
  schema: "forma.presentation-hooks/1",
  forma: JSON.parse(read("package.json")).version,
  sources: sources.map(file => ({ path: file, sha256: digest(read(file)) })),
  classes: [...index.classes].sort(),
  attributes: [...attributes, ...globalAttributes],
  properties
};

fs.writeFileSync(process.argv[2], `${JSON.stringify(document, null, 2)}\n`);
