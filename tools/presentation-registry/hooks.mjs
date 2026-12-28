// Dumps the CSS hook index (tools/catalog/css-hooks.mjs) as JSON for the F#
// presentation registry builder. A thin adapter: it adds no knowledge of its own.
// Usage: node tools/presentation-registry/hooks.mjs <out.json>
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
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

// Attribute selectors on a native element type, written as tag[attr] or as a tag inside a :where()/:is() list
// (for example :where(button, .forma-button)[data-forma-variant="primary"]), are legal on that element with no
// Forma class: root "<tag>".
const attributePattern = String.raw`\[(data-forma-[a-z0-9-]+)(?:[~|^$*]?=["']?([^"'\]]+)["']?)?\]`;
const tagUse = (tag, match) => ({ root: `<${tag}>`, name: match.at(-2), values: match.at(-1) ? [match.at(-1)] : [] });
const listedTags = [...css.matchAll(new RegExp(String.raw`:(?:where|is)\(([^()]*)\)` + attributePattern, "g"))]
  .flatMap(match => match[1].split(",").map(item => item.trim()).filter(item => /^[a-z][a-z0-9]*$/.test(item)).map(tag => tagUse(tag, match)));
const bareTags = [...css.matchAll(new RegExp(String.raw`(?<![\w.#:-])([a-z][a-z0-9]*)` + attributePattern, "g"))].map(match => tagUse(match[1], match));
const elementAttributes = [...listedTags, ...bareTags];

// An input can carry a shorter name than its class (--forma-key-value-min on forma-key-value-list). The catalog
// says which ones a component takes: one it documents, its own rules read, and no design token shares the name of.
const catalog = path.join(root, "catalog/components");
const documented = (await Promise.all(fs.readdirSync(catalog).filter(file => file.endsWith(".mjs")).map(file => import(pathToFileURL(path.join(catalog, file))))))
  .map(module => Object.keys(module.default.api?.hooks ?? {}));
const documentedInputs = entry =>
  documented.filter(hooks => hooks.includes(entry.root)).flat()
    .filter(name => name.startsWith("--") && entry.reads.includes(name) && !index.tokens.has(name));

const properties = [...index.byRoot.values()].flatMap(entry =>
  [...new Set([...entry.customProperties.map(property => property.name), ...entry.inputs, ...documentedInputs(entry)])].map(name => ({ root: entry.root, name })));

// Elements declared for classes that only arrange content (layout-elements.json gives the reason for each).
const layout = JSON.parse(read("tools/presentation-registry/layout-elements.json"));
const elements = layout.classes.map(item => ({ class: item.class, tags: layout.elements }));

const document = {
  schema: "forma.presentation-hooks/1",
  forma: JSON.parse(read("package.json")).version,
  sources: sources.map(file => ({ path: file, sha256: digest(read(file)) })),
  classes: [...index.classes].sort(),
  attributes: [...attributes, ...globalAttributes, ...elementAttributes],
  properties,
  elements
};

fs.writeFileSync(process.argv[2], `${JSON.stringify(document, null, 2)}\n`);
