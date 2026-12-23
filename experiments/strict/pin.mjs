// Rewrites a strict fixture's policy pins after the registry, a library or an image changes, then recompiles
// and verifies it. Used by each fixture's repin.mjs; run from the repository root after building tools/Presentation.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const registry = path.join(root, "experiments/FCR-001/registry/presentation-registry.json");
const sha = file => createHash("sha256").update(readFileSync(file)).digest("hex");

// Pure but for reading files: the policy a fixture directory needs.
const policyFor = (here, library, sheets, view, scripts) => ({
  schema: "forma.presentation-policy/1",
  profile: "forma-strict-source/1",
  registry: { forma: JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version, sha256: sha(registry) },
  libraries: [{ href: library, sha256: sha(path.join(here, library)) }],
  // The compiler does not judge an SVG. These are the ones this fixture's owner approves, by digest.
  images: readdirSync(path.join(here, "source")).filter(name => name.endsWith(".svg")).sort().map(name => ({ href: `source/${name}`, sha256: sha(path.join(here, "source", name)) })),
  // The pages link Forma's built stylesheets where the repository's test server serves them.
  stylesheets: sheets.map(file => ({ href: `../../../../dist/${file}`, sha256: sha(path.join(root, "dist", file)) })),
  // Application scripts, pinned like stylesheets, and the Limen view contract the pages' bindings are checked against.
  scripts: scripts.map(file => ({ href: `../${file}`, sha256: sha(path.join(here, file)) })),
  ...(view ? { viewContract: view } : {}),
  exceptions: []
});

export const repin = ({ here, library, sheets, sources, view = "", scripts = [] }) => {
  writeFileSync(path.join(here, "policy.json"), `${JSON.stringify(policyFor(here, library, sheets, view, scripts), null, 2)}\n`);
  const tool = (...args) => execFileSync("dotnet", [path.join(root, "tools/Presentation/bin/Release/net10.0/forma-presentation.dll"), ...args, "--registry", registry, "--policy", "policy.json"], { cwd: here, stdio: "inherit" });
  tool("compile", ...sources, "--out", "out");
  tool("verify", "--manifest", "out/forma.build.json", "--profile", "strict");
};
