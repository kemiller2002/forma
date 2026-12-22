// Rewrites this fixture's policy pins after the registry or the library changes, then recompiles and verifies.
// Usage (from the repository root, after building tools/Presentation): node experiments/strict/editorial/repin.mjs
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const registry = path.join(root, "experiments/FCR-001/registry/presentation-registry.json");
const library = "../../../compositions/editorial-narrative.forma";
const sha = file => createHash("sha256").update(readFileSync(file)).digest("hex");
const policy = {
  schema: "forma.presentation-policy/1",
  profile: "forma-strict-source/1",
  registry: { forma: JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version, sha256: sha(registry) },
  libraries: [{ href: library, sha256: sha(path.join(here, library)) }],
  // The pages link Forma's built stylesheets where the repository's test server serves them.
  stylesheets: ["all.css", "brands/example-harbor.css"].map(file => ({ href: `../../../../dist/${file}`, sha256: sha(path.join(root, "dist", file)) })),
  scripts: [], exceptions: []
};
writeFileSync(path.join(here, "policy.json"), `${JSON.stringify(policy, null, 2)}\n`);
const tool = (...args) => execFileSync("dotnet", [path.join(root, "tools/Presentation/bin/Release/net10.0/forma-presentation.dll"), ...args, "--registry", registry, "--policy", "policy.json"], { cwd: here, stdio: "inherit" });
tool("compile", "source/index.forma", "source/harbor.forma", "--out", "out");
tool("verify", "--manifest", "out/forma.build.json", "--profile", "strict");
