// Eighth round of independent trials on a frozen tool (experiments/strict/trials-2026-12-22/ROUND-8.md).
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, symlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { LIBRARY, SOURCE, compile, dll, refused, registry, replace, run } from "./strict-profile.shared.mjs";

const verify = (dir, manifest = "out/forma.build.json") => run(dir, "verify", "--manifest", manifest, "--profile", "strict");
const raw = (dir, ...args) => spawnSync("dotnet", [dll, ...args, "--registry", registry, "--policy", "policy.json"], { cwd: dir, encoding: "utf8" });
const built = options => { const result = compile(options); assert.equal(result.code, 0, result.text); return result.dir; };
const failed = (result, pattern) => assert.ok(result.code === 3 && pattern.test(result.text), result.text);

test("verify looks at every entry of the output, whatever it is called", () => {
  const withDirectory = built();
  mkdirSync(path.join(withDirectory, "out/cgi-bin/deeper"), { recursive: true });
  failed(verify(withDirectory), /holds nothing of the build/);

  // A directory whose name is not UTF-8 can be listed and not opened: what lies below it was never seen.
  const unreadable = built();
  spawnSync("sh", ["-c", "d=\"out/$(printf '\\377')\"; mkdir \"$d\" && echo '<script>1</script>' > \"$d/evil.html\""], { cwd: unreadable });
  failed(verify(unreadable), /holds nothing of the build|cannot be read under its name/);

  const linked = built();
  renameSync(path.join(linked, "out"), path.join(linked, "real"));
  symlinkSync(path.join(linked, "real"), path.join(linked, "out"));
  failed(verify(linked), /is a link/);

  const renamed = built();
  renameSync(path.join(renamed, "out/forma.build.json"), path.join(renamed, "out/.htaccess"));
  failed(verify(renamed, "out/.htaccess"), /not named forma\.build\.json/);

  const repeated = built();
  const manifestPath = path.join(repeated, "out/forma.build.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  writeFileSync(manifestPath, JSON.stringify({ ...manifest, sources: [...manifest.sources, ...manifest.sources] }, null, 2) + "\n");
  failed(verify(repeated), /two sources for one page/);
});

test("an option is one the command reads, and an input is not the output", () => {
  const dir = built();
  const codes = [
    raw(dir, "verify", "--manifest", "out/forma.build.json", "--out", "x"),
    raw(dir, "compile", "index.forma", "--out", "out", "--manifest", "x"),
    raw(dir, "compile", "index.forma", "--out", "out", "--json", "--json"),
    raw(dir, "compile", "index.forma", "--out", "out", "--profile"),
    raw(dir, "compile", "index.forma", "--out", "./"),
    raw(dir, "compile", "index.forma", "--out", dir + "/")
  ].map(result => result.status);
  assert.deepEqual(codes, [2, 2, 2, 2, 2, 2]);
  assert.ok(readFileSync(path.join(dir, "index.forma"), "utf8").length > 0);
});

test("a library is bounded as a source is", () => {
  const doubling = LIBRARY + Array.from({ length: 22 }, (_, i) => `<composition name="x-d${i}" version="1.0.0"><div>${i < 21 ? `<x-d${i + 1}></x-d${i + 1}><x-d${i + 1}></x-d${i + 1}>` : ""}</div></composition>`).join("\n");
  const deep = LIBRARY + `<composition name="x-deep" version="1.0.0">${"<div>".repeat(5000)}${"</div>".repeat(5000)}</composition>`;
  [doubling, deep].forEach(library => {
    const dir = built();
    writeFileSync(path.join(dir, "library.forma"), library);
    const result = raw(dir, "compile", "index.forma", "--out", "out2");
    assert.ok(result.status !== 0 && !/Stack overflow|   at /.test(result.stderr), result.stderr.slice(0, 300));
  });
});

// Ninth round (experiments/strict/trials-2026-12-22/ROUND-9.md).
test("an image names a file, and every fault is reported where it is", () => {
  const figure = src => ({ source: SOURCE.replace(/(<narrative-figure[^>]*\ssrc=")[^"]*"/, `$1${src}"`) });
  assert.deepEqual(refused([
    ["an image that is a fragment", "FORMA-P008", /names no file/, figure("#x")],
    ["an image that is only a query", "FORMA-P008", /names no file/, figure("?x")]
  ]), []);
  const twice = compile({ source: replace("<h3>Depth</h3>", '<h3>Depth</h3><p><a href="/a">one</a></p>\n<p><a href="/a">two</a></p>')(SOURCE) });
  assert.equal(twice.diagnostics.filter(d => d.id === "FORMA-P008" && /begins with/.test(d.message)).length, 2, twice.text);
});

test("a build removes only what a build wrote, and a pinned file is the pinned file", () => {
  // One file named like a manifest does not make a directory a build output.
  const dir = built();
  mkdirSync(path.join(dir, "mine"));
  writeFileSync(path.join(dir, "mine/thesis.txt"), "years");
  writeFileSync(path.join(dir, "mine/forma.build.json"), "");
  assert.equal(raw(dir, "compile", "index.forma", "--out", "mine").status, 2);
  writeFileSync(path.join(dir, "mine/forma.build.json"), readFileSync(path.join(dir, "out/forma.build.json")));
  assert.equal(raw(dir, "compile", "index.forma", "--out", "mine").status, 2);
  assert.equal(readFileSync(path.join(dir, "mine/thesis.txt"), "utf8"), "years");
  // A previous build is replaced.
  assert.equal(raw(dir, "compile", "index.forma", "--out", "out").status, 0);
  assert.ok(existsSync(path.join(dir, "out/index.html")));
});

test("what a page would become is bounded before it is built", () => {
  const repeating = LIBRARY + `<composition name="x-rep" version="1.0.0"><div>${'<slot content="prose"></slot>'.repeat(30)}</div></composition>`;
  const chain = LIBRARY + Array.from({ length: 3000 }, (_, i) => `<composition name="x-c${i}" version="1.0.0"><div>${i < 2999 ? `<x-c${i + 1}></x-c${i + 1}>` : ""}</div></composition>`).join("") + '<composition name="x-z" version="1.0.0"><x-z></x-z></composition>';
  [[repeating, "<x-rep><p>a</p></x-rep>"], [chain, "<x-c0></x-c0>"]].forEach(([library, use]) => {
    const dir = built();
    writeFileSync(path.join(dir, "library.forma"), library);
    writeFileSync(path.join(dir, "policy.json"), readFileSync(path.join(dir, "policy.json"), "utf8").replace(/"sha256":"[0-9a-f]{64}"\}\]/, m => m));
    writeFileSync(path.join(dir, "index.forma"), SOURCE.replace("<h3>Depth</h3>", `<h3>Depth</h3>${use}`));
    const result = raw(dir, "compile", "index.forma", "--out", "out2");
    assert.ok(result.status !== 0 && !/Stack overflow|   at /.test(result.stderr), result.stderr.slice(0, 300));
  });
});
