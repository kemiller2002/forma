import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function filesUnder(dir) {
  const output = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) output.push(...filesUnder(full));
    else output.push(full);
  }
  return output;
}

test("production distribution contains only the audited metadata runtime and no WebAssembly", () => {
  const executable = filesUnder("dist").filter(file => /\.(?:js|mjs|cjs|wasm)$/i.test(file));
  assert.deepEqual(executable, [path.join("dist", "runtime.js")]);
  const runtime = fs.readFileSync(path.join("dist", "runtime.js"), "utf8");
  assert.match(runtime, /__ECHELON_RUNTIME__/);
  assert.doesNotMatch(runtime, /customElements|document\.|querySelector|innerHTML|process\.env/);
});

test("canonical HTML patterns contain no executable script", () => {
  for (const file of filesUnder("patterns").filter(file => file.endsWith(".html"))) {
    const content = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(content, /<script\b/i, file);
    assert.doesNotMatch(content, /javascript\s*:/i, file);
    assert.doesNotMatch(content, /\son\w+\s*=/i, file);
  }
});

test("package has no production runtime dependencies", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.equal(pkg.dependencies, undefined);
});

test("component source is CSS and HTML only", () => {
  const componentFiles = [
    ...filesUnder("patterns"),
    ...filesUnder("src/styles")
  ];
  assert.equal(componentFiles.some(file => /\.(?:js|mjs|cjs|wasm|fs)$/i.test(file)), false);
});

// Site-only demonstration behavior (site/demo.js, DF-FORMA-2026-0003) runs
// only on the documentation site. Prove it can never reach a consumer: not
// through package.json "files" or "exports", not through dist/, and not in
// the packed tarball. The pack's executable surface is an explicit allowlist,
// so any new JavaScript in the package fails here until it is audited.
const PACKED_EXECUTABLE_ALLOWLIST = [
  "dist/runtime.js",
  // Audited 2026-12-23 (2.1.0): a Node launcher for the F# presentation tool. It runs at build time in a
  // consumer's own shell, builds and starts `dotnet`, and is never loaded by a page.
  "tools/Presentation/cli.mjs",
  "tools/color-contract/build.mjs",
  "tools/color-contract/cli.mjs",
  "tools/color-contract/index.mjs"
];
const SITE_ONLY_MARKERS = ["data-demo", "Demo result", "assets/demo.js", "SITE-ONLY. This file is copied to site-dist"];

test("site-only demo code is outside every published package path", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const published = [...pkg.files, ...Object.values(pkg.exports)];
  for (const entry of published) {
    assert.doesNotMatch(entry, /^(?:\.\/)?site(?:-dist)?(?:\/|$)/, `package.json publishes ${entry}`);
    assert.doesNotMatch(entry, /demo\.js$/, `package.json publishes ${entry}`);
  }
  assert.equal(fs.existsSync(path.join("dist", "demo.js")), false, "dist/ must not contain the site demo script");
});

test("the packed package contains no site-only demo code and only allowlisted JavaScript", async () => {
  const { execFileSync } = await import("node:child_process");
  const packed = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { encoding: "utf8" }))[0];
  const files = packed.files.map(file => file.path);
  assert.deepEqual(files.filter(file => /^site(?:-dist)?\//.test(file) || /(?:^|\/)demo\.js$/.test(file)), []);
  assert.deepEqual(files.filter(file => /\.(?:js|mjs|cjs|wasm)$/i.test(file)).sort(), PACKED_EXECUTABLE_ALLOWLIST);
  const textual = files.filter(file => /\.(?:js|mjs|cjs|css|html|json|md|svg|fs|fsproj)$/i.test(file) && fs.existsSync(file));
  const leaking = textual.flatMap(file => {
    const content = fs.readFileSync(file, "utf8");
    return SITE_ONLY_MARKERS.filter(marker => content.includes(marker)).map(marker => `${file}: ${marker}`);
  });
  assert.deepEqual(leaking, [], "site-only demo markup or code leaked into a packed file");
});

test("the site demo script makes no network request, navigation or storage call", () => {
  const source = fs.readFileSync(path.join("site", "demo.js"), "utf8");
  const forbidden = [
    /\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /EventSource/, /sendBeacon/, /\bimport\s*\(/, /^\s*import\s/m,
    /\blocation\s*[.=]/, /\bwindow\.open\b/, /localStorage|sessionStorage|indexedDB|document\.cookie/,
    /\beval\s*\(/, /\bnew\s+Function\b/, /innerHTML|outerHTML|insertAdjacentHTML/, /\.submit\s*\(/, /requestSubmit/
  ];
  for (const pattern of forbidden) assert.doesNotMatch(source, pattern, `site/demo.js uses ${pattern}`);
});

test("canonical patterns and catalog example markup carry no demo hooks", async () => {
  for (const file of filesUnder("patterns").filter(file => file.endsWith(".html"))) {
    assert.doesNotMatch(fs.readFileSync(file, "utf8"), /data-demo|demo\.js/, file);
  }
  for (const file of fs.readdirSync(path.join("catalog", "components"))) {
    const entry = (await import(path.resolve("catalog", "components", file))).default;
    for (const example of entry.examples ?? []) assert.doesNotMatch(example.html, /data-demo|demo\.js|<script\b/i, `${file} / ${example.id}`);
  }
});

// The opt-in theme bootstrap (DF-FORMA-2026-0004, docs/THEME-CHOICE.md) is a
// separate release asset. It must never reach dist/ or the packed package:
// consumers who do not opt in execute nothing from Forma. Only its integrity
// manifest (JSON) ships, so a change to the script changes the package.
test("the opt-in theme bootstrap stays outside dist/ and the package; only its integrity manifest ships", async () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  for (const entry of [...pkg.files, ...Object.values(pkg.exports)]) {
    assert.doesNotMatch(entry, /^(?:\.\/)?(?:src\/theme-bootstrap|build)(?:\/|$)|theme-bootstrap\.js$/, `package.json publishes ${entry}`);
  }
  assert.equal(filesUnder("dist").some(file => /theme-bootstrap\.js$/.test(file)), false);
  const { execFileSync } = await import("node:child_process");
  const packed = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { encoding: "utf8" }))[0];
  const files = packed.files.map(file => file.path);
  assert.deepEqual(files.filter(file => /theme-bootstrap/.test(file)), ["dist/theme-bootstrap.json"]);
});
