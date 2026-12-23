// Shared fixtures and helpers for the strict-profile tests.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const registry = path.join(root, "experiments/FCR-001/registry/presentation-registry.json");
export const forma = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version;
if (!process.env.FORMA_PRESENTATION_BUILT) execFileSync("dotnet", ["build", path.join(root, "tools/Presentation"), "-c", "Release", "--nologo", "-v", "q"], { stdio: "pipe" });
export const dll = path.join(root, "tools/Presentation/bin/Release/net10.0/forma-presentation.dll");

export const LIBRARY = readFileSync(path.join(root, "compositions/editorial-narrative.forma"), "utf8");
export const SOURCE = readFileSync(path.join(root, "experiments/strict/editorial/source/index.forma"), "utf8");
export const sha = text => createHash("sha256").update(text).digest("hex");
export const STRICT = "forma-strict-source/1";

export const BASE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 5"/>';
// A workspace: the library, a policy that pins it (or not), and one page source.
export const workspace = ({ source = SOURCE, library = LIBRARY, pinned = library, profile = STRICT, extra = {}, approved = [], policy = {} } = {}) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-strict-"));
  writeFileSync(path.join(dir, "library.forma"), library);
  writeFileSync(path.join(dir, "index.forma"), source);
  writeFileSync(path.join(dir, "policy.json"), JSON.stringify({
    schema: "forma.presentation-policy/1", ...(profile ? { profile } : {}),
    registry: { forma, sha256: sha(readFileSync(registry)) },
    ...(profile ? { libraries: [{ href: "library.forma", sha256: sha(pinned) }] } : {}),
    // An SVG is carried only if the policy approves its bytes: the fixture's own two, and any a case names.
    images: [BASE_SVG, ...approved.map(name => extra[name])].map(text => ({ sha256: sha(text) })),
    stylesheets: [], scripts: [], exceptions: [], ...policy
  }));
  // The images the fixture shows, beside its source, as the compiler requires.
  ["depth.svg", "lock.svg"].forEach(name => writeFileSync(path.join(dir, name), BASE_SVG));
  Object.entries(extra).forEach(([name, text]) => writeFileSync(path.join(dir, name), text));
  return dir;
};
export const run = (dir, ...args) => {
  const result = spawnSync("dotnet", [dll, ...args, "--registry", registry, "--policy", "policy.json", "--json"], { cwd: dir, encoding: "utf8" });
  const report = JSON.parse(result.stdout);
  return { code: result.status, profile: report.profile, ids: report.diagnostics.filter(d => d.severity === "error").map(d => d.id), diagnostics: report.diagnostics, text: report.diagnostics.map(d => `${d.id} ${d.message}`).join("\n") };
};
export const compile = (options, ...args) => { const dir = workspace(options); return { dir, ...run(dir, "compile", "index.forma", "--out", "out", ...args) }; };
export const replace = (from, to) => text => { assert.ok(text.includes(from), `fixture has no ${from}`); return text.replace(from, to); };
export const refused = cases => cases
  .map(([name, id, reason, options, args = []]) => [name, id, reason, compile(options, ...args)])
  .filter(([, id, reason, result]) => result.code === 0 || !result.diagnostics.some(d => d.id === id && d.severity === "error" && reason.test(d.message) && d.fix.length > 0))
  .map(([name, id, reason, result]) => `${name}: wanted ${id} ${reason}; got code ${result.code}\n${result.text}`);

