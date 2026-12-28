// Builds the presentation registry a release ships, dist/presentation/registry.json, and beside it the catalog's
// words, guide.json, which `forma-presentation find` searches.
// It is what the presentation tool judges pages against, made from this release's own CSS hooks,
// patterns and layout contracts. A consumer pins its SHA-256 in its policy.
// Usage (after the CSS is built): node tools/presentation-registry/build.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const work = mkdtempSync(path.join(tmpdir(), "forma-registry-"));
const hooks = path.join(work, "hooks.json");
const out = path.join(root, "dist/presentation/registry.json");
const run = (command, args) => execFileSync(command, args, { cwd: root, stdio: "inherit" });

mkdirSync(path.dirname(out), { recursive: true });
run("node", ["tools/presentation-registry/hooks.mjs", hooks]);
run("dotnet", ["run", "--project", "tools/Presentation", "-c", "Release", "--", "registry", "--hooks", hooks,
  "--patterns", "patterns", "--patterns", "patterns/variants", "--patterns", "examples/marketing-site",
  "--layouts", "contracts/layouts", "--out", out]);
run("node", ["tools/presentation-registry/guide.mjs", path.join(root, "dist/presentation/guide.json")]);
rmSync(work, { recursive: true, force: true });
