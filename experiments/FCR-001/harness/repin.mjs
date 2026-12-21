// Rewrites the registry and stylesheet SHA-256 pins of fixture policies from the files on disk.
// Usage: node repin.mjs <registry.json> <fixture-dir>...
// In a real pipeline the pins come from outside the repository; this is for experiment fixtures only.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const sha256 = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");

const repinned = (policy, registrySha, assetRoot) => ({
  ...policy,
  registry: { ...policy.registry, sha256: registrySha },
  stylesheets: policy.stylesheets.map((sheet) => {
    const file = path.join(assetRoot, sheet.href);
    return existsSync(file) ? { ...sheet, sha256: sha256(file) } : sheet;
  }),
});

const [registry, ...fixtures] = process.argv.slice(2);
const registrySha = sha256(registry);
fixtures.forEach((fixture) => {
  const file = path.join(fixture, "policy.json");
  const assetRoot = ["canonical", "out"].map((dir) => path.join(fixture, dir)).find(existsSync) ?? fixture;
  const next = repinned(JSON.parse(readFileSync(file, "utf8")), registrySha, assetRoot);
  writeFileSync(file, JSON.stringify(next, null, 2) + "\n");
});
console.log(`registry sha256 ${registrySha}`);
