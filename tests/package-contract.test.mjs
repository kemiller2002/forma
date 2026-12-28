import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import test from "node:test";
// The release guard's tests run with the package contract (npm run test:package);
// wiring them here keeps package.json, which the package ships, unchanged.
import "./release-guard.test.mjs";

// The package version is the single source of truth; every release must be
// documented for consumers under the same version before it can ship.
const releaseHeadings = file =>
  [...fs.readFileSync(file, "utf8").matchAll(/^## (\d+\.\d+\.\d+)\b(.*)$/gm)]
    .map(([, version, suffix]) => ({ version, suffix: suffix.trim() }));

const semver = version => version.split(".").map(Number);
const compareSemver = (left, right) =>
  semver(left).reduce((order, part, index) => order || part - semver(right)[index], 0);

test("Forma is a versioned public-consumer package", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.equal(pkg.name, "@echelon-foundry/design-system");
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/, "package version must be a plain semantic version");
  assert.equal(pkg.private, false);
  assert.equal(pkg.publishConfig?.access, "public");
  assert.equal(pkg.exports?.["./skins.css"], "./dist/skins.css");
  assert.equal(pkg.exports?.["./brands/*"], "./dist/brands/*");
  assert.equal(pkg.exports?.["./brand-manifest.schema.json"], "./schemas/brand-manifest.schema.json");
  assert.equal(pkg.exports?.["./design/forma-design.schema.json"], "./schemas/design/1.0/forma-design.schema.json");
  assert.equal(pkg.exports?.["./contracts/design-capabilities.json"], "./contracts/design-capabilities.json");
  assert.equal(pkg.exports?.["./color-contract"], "./tools/color-contract/index.mjs");
  assert.equal(pkg.exports?.["./runtime"], "./dist/runtime.js");
  assert.equal(pkg.exports?.["./contracts/color-contract.json"], "./contracts/color-contract.json");
  assert.equal(pkg.bin?.["forma-color"], "./tools/color-contract/cli.mjs");
  assert.ok(pkg.sideEffects?.includes("./dist/brands/*.css"));

  for (const path of [
    "dist/all.css",
    "dist/runtime.js",
    "dist/tokens.css",
    "dist/foundations.css",
    "dist/components.css",
    "dist/assessment.css",
    "dist/skins.css",
    "dist/brands/example-harbor.css",
    "dist/brands/example-orchard.css",
    "dist/brands/index.json",
    "schemas/brand-manifest.schema.json",
    "docs/BRANDING.md",
    "patterns/search.html",
    "patterns/checkbox.html",
    "patterns/select.html",
    "patterns/dialog.html",
    "patterns/flyout.html",
    "patterns/menu.html",
    "patterns/toast.html",
    "patterns/data-grid.html",
    "patterns/work-queue.html",
    "patterns/form.html",
    "tokens/forma.tokens.json",
    "figma/component-contracts.json",
    "dist/icons/add.svg",
    "dist/icons/workflow.svg",
    "dist/icons/html/agent.html",
    "dist/icons/registry.json",
    "schemas/icon-registry.schema.json",
    "docs/ICONS.md",
    "schemas/design/1.0/forma-design.schema.json",
    "contracts/design-capabilities.json",
    "examples/design/valid/customer-form.forma-design.json",
    "docs/DESIGN-CONTRACT.md",
    "contracts/color-contract.json",
    "tools/color-contract/index.mjs",
    "tools/color-contract/cli.mjs",
    "docs/COLOR.md"
  ]) {
    assert.ok(fs.existsSync(path), `missing consumer artifact ${path}`);
  }
});

test("npm package contract contains the expected consumer surface", () => {
  const output = execFileSync(
    "npm",
    ["pack", "--dry-run", "--json", "--ignore-scripts"],
    { encoding: "utf8" }
  );
  const packed = JSON.parse(output)[0];
  const files = new Set(packed.files.map(file => file.path));

  for (const path of [
    "dist/all.css",
    "dist/runtime.js",
    "dist/tokens.css",
    "dist/foundations.css",
    "dist/components.css",
    "dist/assessment.css",
    "dist/skins.css",
    "dist/brands/example-harbor.css",
    "dist/brands/example-orchard.css",
    "dist/brands/index.json",
    "schemas/brand-manifest.schema.json",
    "docs/BRANDING.md",
    "patterns/search.html",
    "patterns/checkbox.html",
    "patterns/select.html",
    "patterns/dialog.html",
    "patterns/flyout.html",
    "patterns/menu.html",
    "patterns/toast.html",
    "patterns/data-grid.html",
    "patterns/work-queue.html",
    "patterns/form.html",
    "tokens/forma.tokens.json",
    "figma/component-contracts.json",
    "dist/icons/add.svg",
    "dist/icons/workflow.svg",
    "dist/icons/html/agent.html",
    "dist/icons/registry.json",
    "schemas/icon-registry.schema.json",
    "docs/ICONS.md",
    "schemas/design/1.0/forma-design.schema.json",
    "contracts/design-capabilities.json",
    "examples/design/valid/customer-form.forma-design.json",
    "docs/DESIGN-CONTRACT.md",
    "contracts/color-contract.json",
    "tools/color-contract/index.mjs",
    "tools/color-contract/cli.mjs",
    "tools/TokenValidator/TokenValidator.fsproj",
    "tools/TokenValidator/Css.fs",
    "tools/TokenValidator/Validation.fs",
    "tools/TokenValidator/Program.fs",
    "docs/COLOR.md"
  ]) {
    assert.ok(files.has(path), `release package omits ${path}`);
  }
});

// A consumer checks and compiles with the release it installs: the tool, the registry it judges against,
// the layout contracts and the libraries all come from the package (found missing by the Studio pilot, FCR-003).
test("the package carries the presentation tool, its registry, the layout contracts and the libraries", () => {
  const files = new Set(JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { encoding: "utf8" }))[0].files.map(file => file.path));
  const project = fs.readFileSync("tools/Presentation/Presentation.fsproj", "utf8");
  const sources = [...project.matchAll(/<Compile Include="([^"]+)"/g)].map(([, name]) => `tools/Presentation/${name}`);
  assert.ok(sources.length > 10, "the tool's project lists its sources");
  for (const path of [...sources, "tools/Presentation/Presentation.fsproj", "tools/Presentation/cli.mjs", "dist/presentation/registry.json",
    "compositions/marketing.forma", "compositions/editorial-narrative.forma", "compositions/form-sectioned.forma",
    "contracts/layouts/LAY-EDITORIAL-NARRATIVE/1.json", "contracts/layouts/LAY-FORM-SECTIONED/1.json", "docs/STRICT-PROFILE.md", "docs/LAYOUT-CONTRACTS.md"]) {
    assert.ok(files.has(path), `release package omits ${path}`);
  }
  assert.equal([...files].filter(path => /^tools\/Presentation\/(bin|obj)\//.test(path)).length, 0, "no build output is packaged");
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.equal(pkg.bin["forma-presentation"], "./tools/Presentation/cli.mjs");
  assert.equal(pkg.exports["./presentation/registry.json"], "./dist/presentation/registry.json");
  assert.equal(JSON.parse(fs.readFileSync("dist/presentation/registry.json", "utf8")).forma, pkg.version);
  // What `find` and `describe` read when no registry is named.
  assert.ok(Object.keys(JSON.parse(fs.readFileSync("dist/presentation/guide.json", "utf8"))).length > 0);
  assert.ok(fs.existsSync("compositions/form-sectioned.forma"));
});

test("every file the strict profile's guide names is in the package, or is a link to the repository", () => {
  const files = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { encoding: "utf8" }))[0].files.map(file => file.path);
  const guide = fs.readFileSync("docs/STRICT-PROFILE.md", "utf8");
  const named = [...guide.replace(/\[[^\]]*\]\(https:[^)]*\)/g, "").matchAll(/`((?:compositions|contracts|catalog|dist\/presentation|docs|examples|experiments|patterns|tests|tools)\/[^`\s*]+)`/g)].map(match => match[1]);
  const linked = [...guide.matchAll(/github\.com\/kemiller2002\/forma\/blob\/main\/([^)]+)\)/g)].map(match => match[1]);
  assert.ok(named.length > 5);
  assert.deepEqual(named.filter(name => !files.some(file => file === name || file.startsWith(`${name.replace(/\/$/, "")}/`))), []);
  assert.deepEqual(linked.filter(name => !fs.existsSync(name)), []);
});

test("package version is the newest documented release and its notes are final", () => {
  const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const changelog = releaseHeadings("CHANGELOG.md");
  assert.ok(changelog.length > 0, "CHANGELOG.md has no release headings");
  assert.equal(changelog[0].version, version, "the newest CHANGELOG.md entry must describe the packaged version");
  // Merging to main releases package.json's version (release-forma.yml), so
  // its notes must not still describe the version as unreleased.
  assert.doesNotMatch(changelog[0].suffix, /pending|unreleased|draft/i, `CHANGELOG.md ${version} is still marked "${changelog[0].suffix}"`);
  for (const { version: older } of changelog.slice(1)) {
    assert.ok(compareSemver(version, older) > 0, `package version ${version} must be newer than released ${older}`);
  }
  assert.ok(
    releaseHeadings("docs/CONSUMING-FORMA.md").some(entry => entry.version === version),
    `docs/CONSUMING-FORMA.md has no consumer note for ${version}`
  );
});

test("icon consumer surface is exported and matches the compiled registry", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.equal(pkg.exports?.["./icons/*"], "./dist/icons/*");
  assert.equal(pkg.exports?.["./icons/registry.schema.json"], "./schemas/icon-registry.schema.json");
  const registry = JSON.parse(fs.readFileSync("dist/icons/registry.json", "utf8"));
  const icons = registry.icons ?? [];
  assert.ok(icons.length > 0, "compiled icon registry is empty");
  for (const { name, svg, html } of icons) {
    assert.equal(svg, `icons/${name}.svg`);
    assert.equal(html, `icons/html/${name}.html`);
    assert.ok(fs.existsSync(`dist/${svg}`), `registry icon ${name} has no compiled SVG`);
    assert.ok(fs.existsSync(`dist/${html}`), `registry icon ${name} has no compiled decorative HTML`);
  }
});


test("release workflow watches versioned icon and site assets without weakening immutable tags", () => {
  const workflow = fs.readFileSync(".github/workflows/release-forma.yml", "utf8");
  const onPush = workflow.split("on:\n")[1]?.split("  workflow_dispatch:")[0] ?? "";
  assert.ok(onPush.includes("branches: [main]"), "release must run from main");
  const watched = onPush.split("\n").map(line => line.trim())
    .filter(line => line.startsWith('- "') && line.endsWith('"'))
    .map(line => line.slice(3, -1));
  for (const path of [
    "package.json", "package-lock.json",
    "icons/**", "catalog/icons.mjs", "catalog/icons/**",
    "tools/icons/**", "tools/catalog/render-icons.mjs", "tools/build-site.mjs",
    "examples/marketing-site/forma.lock",
    "examples/design/**", "tools/design-contract/**", "tools/color-contract/**", "tools/TokenValidator/**",
    "docs/ICONS.md", "docs/COLOR.md", "tests/icon-docs.test.mjs", "tests/color-contract.test.mjs",
    "schemas/brand-manifest.schema.json", "schemas/icon-registry.schema.json",
    "schemas/design/**", "schemas/workflow/**",
    ".github/workflows/release-forma.yml"
  ]) {
    assert.ok(watched.includes(path), "release trigger dropped " + path);
  }
  // Every schema the package ships must trigger a release; Praxis governance
  // schemas under schemas/ must not (WI-0067).
  const shippedSchemas = JSON.parse(fs.readFileSync("package.json", "utf8")).files
    .filter(entry => entry.startsWith("schemas/"));
  const covers = (pattern, file) => pattern.endsWith("/**") ? file.startsWith(pattern.slice(0, -2)) : pattern === file;
  for (const schema of shippedSchemas) {
    assert.ok(watched.some(pattern => covers(pattern, schema)), "release trigger does not watch shipped " + schema);
  }
  for (const governance of ["schemas/praxis-completion-readiness.schema.json", "schemas/work-protocol.schema.json"]) {
    assert.ok(!watched.some(pattern => covers(pattern, governance) || pattern === "schemas/**"), "release trigger watches Praxis-managed " + governance);
  }
  assert.ok(workflow.includes('git show-ref --verify --quiet "refs/tags/$release_tag"'),
    "a stable tag must be resolved before publishing");
  // WI-0068: releasing different CONTENTS at one version must fail; an identical
  // package at a later commit is a no-op (tests/release-guard.test.mjs).
  assert.ok(workflow.includes("node tools/release-guard.mjs"),
    "releasing different contents at one version must fail");
  assert.ok(!workflow.includes('gh release upload "$RELEASE_TAG" "$ARCHIVE"'),
    "a published stable release must never be overwritten");
});

// WI-0077 (1.5.0, DF-FORMA-2026-0004): the opt-in theme bootstrap is released
// as assets beside the package, verified against the manifest the package
// ships, and a change to it triggers the release (and so needs a version bump).
test("release workflow publishes and verifies the theme bootstrap assets beside the package", () => {
  const workflow = fs.readFileSync(".github/workflows/release-forma.yml", "utf8");
  const onPush = workflow.split("on:\n")[1]?.split("  workflow_dispatch:")[0] ?? "";
  for (const path of ["src/theme-bootstrap/**", "tools/theme-bootstrap/**", "docs/THEME-CHOICE.md"]) {
    assert.ok(onPush.includes(`- "${path}"`), "release trigger does not watch " + path);
  }
  for (const asset of ["forma-theme-bootstrap.js", "forma-theme-bootstrap.sha256", "forma-theme-bootstrap.json"]) {
    assert.ok(workflow.includes(`build/theme-bootstrap/${asset}`), `release does not attach ${asset}`);
  }
  assert.ok(workflow.includes('"${theme[@]}"'), "gh release create must attach the theme bootstrap assets");
  assert.ok(workflow.includes("sha256sum -c forma-theme-bootstrap.sha256"), "the asset checksum must be verified before release");
  assert.ok(workflow.includes("package/dist/theme-bootstrap.json"), "the packaged manifest must match the released asset");
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.equal(pkg.exports["./theme-bootstrap.json"], "./dist/theme-bootstrap.json");
  assert.ok(pkg.files.includes("docs/THEME-CHOICE.md"), "docs/THEME-CHOICE.md ships in the package");
  assert.ok(fs.existsSync("patterns/theme-choice.html"), "patterns/theme-choice.html");
  assert.match(fs.readFileSync("dist/all.css", "utf8"), /\.forma-theme-choice\[hidden\]/, "dist/all.css keeps a hidden theme choice hidden");
  assert.match(fs.readFileSync("dist/marketing/forma-marketing.css", "utf8"), /\.forma-theme-choice\[hidden\]/, "forma-marketing.css keeps a hidden theme choice hidden");
});

// FORMA-1.0.0-REVIEW-01 R6: exactly one workflow publishes to npm, so a merge
// cannot race two publishes of the same version.
test("only publish.yml publishes to npm, and only a version npm does not have", () => {
  const release = fs.readFileSync(".github/workflows/release-forma.yml", "utf8");
  const publish = fs.readFileSync(".github/workflows/publish.yml", "utf8");
  assert.doesNotMatch(release.replace(/^\s*#.*$/gm, ""), /npm publish/, "release-forma.yml must leave npm to publish.yml");
  const step = publish.slice(publish.indexOf("Publish committed version when it is new"));
  assert.ok(step.indexOf("npm view") >= 0 && step.indexOf("npm view") < step.indexOf("npm publish"), "publish.yml must check npm before publishing");
});


// WI-0014 (1.2.0): the seven P0 components ship as canonical patterns in the
// package, and the stylesheet that the package exports styles every one.
test("1.2.0 ships the P0 component patterns and styles them in dist/all.css", () => {
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.ok(pkg.files.includes("patterns"), "patterns/ is packaged");
  assert.equal(pkg.exports?.["./patterns/*"], "./dist/patterns/*");
  const css = fs.readFileSync("dist/all.css", "utf8");
  const roots = { breadcrumbs: "forma-breadcrumbs", "data-table": "forma-table", chip: "forma-chip", "icon-button": "forma-icon-button", "keyboard-shortcut": "forma-shortcut", separator: "forma-separator", "inline-message": "forma-inline-message" };
  for (const [slug, root] of Object.entries(roots)) {
    assert.ok(fs.existsSync(`patterns/${slug}.html`), `patterns/${slug}.html`);
    assert.ok(fs.existsSync(`dist/patterns/${slug}.html`), `dist/patterns/${slug}.html is built for the package`);
    assert.match(css, new RegExp(`\\.${root}(?![a-z0-9-])`), `dist/all.css styles .${root}`);
    assert.match(fs.readFileSync(`patterns/${slug}.html`, "utf8"), new RegExp(`class="[^"]*${root}`), `${slug} pattern uses .${root}`);
  }
});

// WI-0074 (1.3.0): avatar, application shell and progress circle ship as
// canonical patterns in the package and are styled by dist/all.css.
test("1.3.0 ships the remaining P0 component patterns and styles them in dist/all.css", () => {
  const css = fs.readFileSync("dist/all.css", "utf8");
  const roots = { avatar: "forma-avatar", "app-shell": "forma-app-shell", "progress-circle": "forma-progress-circle" };
  for (const [slug, root] of Object.entries(roots)) {
    assert.ok(fs.existsSync(`patterns/${slug}.html`), `patterns/${slug}.html`);
    assert.ok(fs.existsSync(`dist/patterns/${slug}.html`), `dist/patterns/${slug}.html is built for the package`);
    assert.match(css, new RegExp(`\\.${root}(?![a-z0-9-])`), `dist/all.css styles .${root}`);
    assert.match(fs.readFileSync(`patterns/${slug}.html`, "utf8"), new RegExp(`class="[^"]*${root}`), `${slug} pattern uses .${root}`);
  }
});

// Found by the Studio pilot (FCR-003): without `dotnet` the launcher exited 1 and said nothing, which a
// build script cannot tell from findings in a page.
test("the presentation launcher says so, and exits 6, when the .NET SDK is not available", () => {
  const result = spawnSync(process.execPath, ["tools/Presentation/cli.mjs", "check", "nothing"], { encoding: "utf8", env: { PATH: "" } });
  assert.equal(result.status, 6);
  assert.match(result.stderr, /forma-presentation could not (run|be built).*\.NET SDK 10\.0/s);
});
