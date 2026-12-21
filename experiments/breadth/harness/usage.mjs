// Summarises what a holdout page is made of: Forma blocks used, classes outside the registry,
// inline styles, style and script elements, Limen bindings.
// Usage: node usage.mjs <index.html> <presentation-registry.json>
import { readFileSync } from "node:fs";

const [file, registryFile] = process.argv.slice(2);
const html = readFileSync(file, "utf8");
const registry = JSON.parse(readFileSync(registryFile, "utf8"));
const known = new Set(Array.isArray(registry.classes) ? registry.classes.map((c) => c.name ?? c[0]) : Object.keys(registry.classes));
const all = (pattern) => [...html.matchAll(pattern)].map((m) => m[1]);
const count = (items) => Object.fromEntries([...items.reduce((acc, item) => acc.set(item, (acc.get(item) ?? 0) + 1), new Map())].sort());
const classes = all(/\sclass="([^"]*)"/g).flatMap((value) => value.split(/\s+/).filter(Boolean));
const block = (name) => name.split("__")[0].split("--")[0];

console.log(JSON.stringify({
  bytes: html.length,
  elements: all(/<([a-z][a-z0-9-]*)[\s>]/g).length,
  blocks: count(classes.filter((c) => known.has(c)).map(block)),
  unregisteredClasses: count(classes.filter((c) => !known.has(c))),
  formaAttributes: count(all(/\s(data-forma-[a-z-]+)=/g)),
  inlineStyles: all(/\sstyle="([^"]*)"/g),
  styleElements: all(/<(style)[\s>]/g).length,
  scriptElements: all(/<(script)[\s>]/g).length,
  limen: count(all(/\s(data-(?:text|if|each|key|event|bind-[a-z-]+))=/g)),
}, null, 2));
