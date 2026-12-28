// `check --known FILE` and `pin`: what a consumer's build uses to adopt Forma page by page (FCR-R129, FCR-R132).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registry = path.join(root, "experiments/FCR-001/registry/presentation-registry.json");
const fixture = path.join(root, "experiments/FCR-001/fixtures/f1");
const canonical = readFileSync(path.join(fixture, "canonical/index.html"), "utf8");
if (!process.env.FORMA_PRESENTATION_BUILT) execFileSync("dotnet", ["build", path.join(root, "tools/Presentation"), "-c", "Release", "--nologo", "-v", "q"], { stdio: "pipe" });
const dll = path.join(root, "tools/Presentation/bin/Release/net10.0/forma-presentation.dll");
const tool = (...args) => spawnSync("dotnet", [dll, ...args], { encoding: "utf8" });
const sha = value => createHash("sha256").update(value).digest("hex");
const json = value => JSON.stringify(value, null, 2) + "\n";

const policy = JSON.parse(readFileSync(path.join(fixture, "policy.json"), "utf8"));
const unpinned = { ...policy, stylesheets: policy.stylesheets.map(s => ({ ...s, sha256: "" })) };
const unnamed = '<button type="button" data-event="x"></button>';
const message = "<button> has no accessible name.";
const entry = { rule: "FORMA-P021", file: "admin/index.html", message, count: 1, reason: "Waiting for the wording. Goes with the settings rewrite." };

// A site of one page holding `extra`, checked against a list of `findings`.
const check = (extra, findings, { page = canonical, schema = "forma.known-findings/1" } = {}) => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-known-"));
  const at = name => path.join(dir, name);
  mkdirSync(at("site/admin"), { recursive: true });
  writeFileSync(at("site/admin/index.html"), page.replace("</main>", `${extra}</main>`));
  writeFileSync(at("policy.json"), json(unpinned));
  writeFileSync(at("known.json"), json({ schema, findings }));
  const result = tool("check", at("site"), "--registry", registry, "--policy", at("policy.json"), "--known", at("known.json"), "--json");
  const report = result.status === 2 ? { diagnostics: [] } : JSON.parse(result.stdout);
  return { code: result.status, stderr: result.stderr, errors: report.diagnostics.filter(d => d.severity === "error").map(d => [d.id, d.message]) };
};

test("a listed finding passes, by its page below the checked directory, and is counted", () => {
  const { code, errors, stderr } = check(unnamed, [entry]);
  assert.deepEqual([code, errors], [0, []]);
  assert.match(stderr, /^1 known finding\(s\)/m);
});

test("a finding that is not listed fails beside one that is", () => {
  const { code, errors } = check(`${unnamed}<a href="#main"></a>`, [entry]);
  assert.equal(code, 3);
  assert.deepEqual(errors, [["FORMA-P021", "<a> has no accessible name."]]);
});

test("the list must match exactly: more, fewer or none of a finding all fail", () => {
  const ids = (extra, findings) => { const { code, errors } = check(extra, findings); return [code, ...errors.map(([id]) => id)]; };
  assert.deepEqual(ids(unnamed + unnamed, [entry]), [3, "FORMA-P049", "FORMA-P021", "FORMA-P021"]);
  assert.deepEqual(ids(unnamed, [{ ...entry, count: 2 }]), [3, "FORMA-P049", "FORMA-P021"]);
  assert.deepEqual(ids("", [entry]), [3, "FORMA-P049"]);
  assert.deepEqual(ids(unnamed, [entry, entry]), [3, "FORMA-P049"]);
  assert.deepEqual(ids(unnamed, [{ ...entry, file: "index.html" }]), [3, "FORMA-P049", "FORMA-P021"]);
});

test("two pages checked as files, and named alike, are listed by the path given", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-known-"));
  const at = name => path.join(dir, name);
  const page = extra => canonical.replace("</main>", `${extra}</main>`);
  ["a", "b"].forEach(name => { mkdirSync(at(name)); writeFileSync(at(`${name}/index.html`), page(name === "a" ? unnamed : "")); });
  writeFileSync(at("policy.json"), json(unpinned));
  const listed = file => {
    writeFileSync(at("known.json"), json({ schema: "forma.known-findings/1", findings: [{ ...entry, file }] }));
    return spawnSync("dotnet", [dll, "check", "a/index.html", "b/index.html", "--registry", registry, "--policy", "policy.json", "--known", "known.json"], { cwd: dir, encoding: "utf8" }).status;
  };
  assert.deepEqual(["a/index.html", "b/index.html", "index.html"].map(listed), [0, 3, 3]);
});

test("an entry gives a reason, and cannot excuse a pin, an approval or a stray file", () => {
  assert.match(check(unnamed, [{ ...entry, reason: " " }]).errors[0][1], /gives no reason/);
  for (const rule of ["FORMA-P040", "FORMA-P044", "FORMA-P094", "FORMA-S007"])
    assert.match(check("", [{ ...entry, rule }]).errors[0][1], /cannot be listed/, rule);
});

test("a file that is not a known-findings list is refused, and only check takes one", () => {
  assert.equal(check(unnamed, [entry], { schema: "something/1" }).code, 2);
  assert.equal(tool("verify", "--manifest", "x", "--registry", registry, "--policy", "x", "--known", "x").status, 2);
});

test("pin records the digests of what the policy names, and leaves everything else", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-pin-"));
  const at = name => path.join(dir, name);
  mkdirSync(at("assets"));
  writeFileSync(at("assets/a.css"), "a{}");
  writeFileSync(at("lib.forma"), "<x></x>");
  const before = {
    schema: "forma.presentation-policy/1", registry: { forma: "0.0.0", sha256: "old" },
    stylesheets: [{ href: "a.css", sha256: "old" }], scripts: [], libraries: [{ href: "lib.forma", sha256: "old" }],
    extensions: [{ href: "e.json", sha256: "reviewed" }], exceptions: [{ class: "x", rationale: "it's <needed>" }]
  };
  writeFileSync(at("policy.json"), json(before));
  const pin = () => tool("pin", at("policy.json"), "--registry", registry, "--asset-root", at("assets"));
  const first = pin();
  assert.equal(first.status, 0, first.stderr);
  const registryBytes = readFileSync(registry);
  assert.deepEqual(JSON.parse(readFileSync(at("policy.json"), "utf8")), {
    ...before, registry: { forma: JSON.parse(registryBytes).forma, sha256: sha(registryBytes) },
    stylesheets: [{ href: "a.css", sha256: sha("a{}") }], libraries: [{ href: "lib.forma", sha256: sha("<x></x>") }]
  });
  assert.match(first.stdout, /3 digest\(s\) changed/);
  assert.match(pin().stdout, /0 digest\(s\) changed/);
  assert.match(readFileSync(at("policy.json"), "utf8"), /it's <needed>/);
});

test("pin writes nothing when a named file is missing", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-pin-"));
  const file = path.join(dir, "policy.json");
  const text = json({ registry: { sha256: "old" }, stylesheets: [{ href: "gone.css", sha256: "old" }] });
  writeFileSync(file, text);
  const result = tool("pin", file, "--registry", registry);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /gone\.css/);
  assert.equal(readFileSync(file, "utf8"), text);
});
