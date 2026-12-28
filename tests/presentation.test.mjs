// FCR-001 negative matrix and positive controls for tools/Presentation (FCR-R15, FCR-R44).
// Each case is a pure transformation of a passing fixture plus the diagnostic it must raise.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildHookIndex } from "../tools/catalog/css-hooks.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const experiment = path.join(root, "experiments/FCR-001");
const registry = path.join(experiment, "registry/presentation-registry.json");
const library = path.join(root, "compositions/marketing.forma");
const fixture = name => path.join(experiment, "fixtures", name);
const read = file => readFileSync(file, "utf8");

// The suite builds the checker once before the test files start (package.json); two files building the same
// project at the same time collide. Run alone, a file builds it itself.
if (!process.env.FORMA_PRESENTATION_BUILT) execFileSync("dotnet", ["build", path.join(root, "tools/Presentation"), "-c", "Release", "--nologo", "-v", "q"], { stdio: "pipe" });
const dll = path.join(root, "tools/Presentation/bin/Release/net10.0/forma-presentation.dll");

const workspace = () => mkdtempSync(path.join(os.tmpdir(), "forma-presentation-"));

const run = (args, cwd) => {
  const result = spawnSync("dotnet", [dll, ...args, "--json"], { cwd, encoding: "utf8" });
  const report = result.stdout.trim().startsWith("{") ? JSON.parse(result.stdout) : { diagnostics: [] };
  return { code: result.status, ids: report.diagnostics.map(d => d.id), errors: report.diagnostics.filter(d => d.severity === "error"), report };
};

const trust = policy => ["--registry", registry, "--policy", policy];

const canonical = read(path.join(fixture("f1"), "canonical/index.html"));
const source = read(path.join(fixture("f1"), "source/index.forma"));
const pinnedF1Policy = path.join(fixture("f1"), "policy.json");

// Tests run in scratch directories without the installed assets, so they use a copy of the
// policy with asset digests cleared. The digest check itself is exercised in the pins test.
const unpinned = policyPath => {
  const policy = JSON.parse(read(policyPath));
  const directory = workspace();
  const file = path.join(directory, "policy.json");
  writeFileSync(file, JSON.stringify({ ...policy, stylesheets: policy.stylesheets.map(s => ({ ...s, sha256: "" })) }));
  if (policy.viewContract) cpSync(path.join(path.dirname(policyPath), policy.viewContract), path.join(directory, policy.viewContract));
  return file;
};
const f1Policy = unpinned(pinnedF1Policy);

const checkHtml = (html, policy = f1Policy) => {
  const dir = workspace();
  writeFileSync(path.join(dir, "index.html"), html);
  return run(["check", path.join(dir, "index.html"), ...trust(policy)], dir);
};

const compile = (text, { libs = [library], policy = f1Policy } = {}) => {
  const dir = workspace();
  writeFileSync(path.join(dir, "index.forma"), text);
  const result = run(["compile", "index.forma", ...libs.flatMap(lib => ["--lib", lib]), ...trust(policy), "--out", "out"], dir);
  return { ...result, dir, written: existsSync(path.join(dir, "out/index.html")) };
};

const replace = (from, to) => text => { assert.ok(text.includes(from), `fixture no longer contains: ${from}`); return text.replace(from, to); };

// name, mutation of canonical HTML, expected id under B, mutation of .forma source, expected id under C.
// `null` under B means validation cannot see the defect; it is asserted to pass, as a recorded limit.
const cases = [
  ["invented component", replace('<dl class="forma-facts">', '<div class="forma-carousel"></div><dl class="forma-facts">'), "FORMA-P001", replace("<facts>", "<carousel></carousel><facts>"), "FORMA-C002"],
  ["invented class", replace('<p class="forma-lead">', '<p class="forma-lead hero-big">'), "FORMA-P002", replace("<actions>", '<p class="hero-big">x</p><actions>'), "FORMA-C001"],
  ["undocumented token", replace('<p class="forma-lead">', '<p class="forma-lead" style="--forma-made-up: 2rem">'), "FORMA-P004", replace("<actions>", '<p style="--forma-made-up: 2rem">x</p><actions>'), "FORMA-P004"],
  ["inline style", replace('<p class="forma-lead">', '<p class="forma-lead" style="color: red">'), "FORMA-P004", replace("<actions>", '<p style="color: red">x</p><actions>'), "FORMA-P004"],
  ["style element", replace("</head>", "<style>.forma-hero{color:red}</style></head>"), "FORMA-P005", replace("<actions>", "<style>.forma-hero{color:red}</style><actions>"), "FORMA-C002"],
  ["foreign stylesheet", replace("</head>", '<link rel="stylesheet" href="site.css"></head>'), "FORMA-P009", replace("<actions>", '<link rel="stylesheet" href="site.css"><actions>'), "FORMA-C002"],
  ["script", replace("</body>", '<script src="app.js"></script></body>'), "FORMA-P006", replace("<actions>", '<script src="app.js"></script><actions>'), "FORMA-C002"],
  ["inline handler", replace('<a class="forma-button" data-forma-variant="primary"', '<a onclick="go()" class="forma-button" data-forma-variant="primary"'), "FORMA-P007", replace('<link-button href="#why" variant="primary">', '<a href="#why" onclick="go()">x</a><link-button href="#why" variant="primary">'), "FORMA-P007"],
  ["invalid attribute value", replace('data-forma-columns="3"', 'data-forma-columns="9"'), "FORMA-P011", replace('columns="3"', 'columns="9"'), "FORMA-P011"],
  ["unknown Forma attribute", replace('<p class="forma-lead">', '<p class="forma-lead" data-forma-glow="on">'), "FORMA-P010", replace("<actions>", '<p data-forma-glow="on">x</p><actions>'), "FORMA-C001"],
  ["element outside its component", replace('<p class="forma-eyebrow">Why this exists</p>', '<p class="forma-site-header__mark">Why this exists</p>'), "FORMA-P003", replace("<actions>", '<p class="forma-hero__title">x</p><actions>'), "FORMA-C001"],
  ["missing accessible name", replace("</main>", '<a href="https://example.org/"></a></main>'), "FORMA-P021", replace("</site-main>", '<a href="https://example.org/"></a></site-main>'), "FORMA-P021"],
  ["missing image alternative", replace("</main>", '<img src="a.png"></main>'), "FORMA-P020", replace("</site-main>", '<img src="a.png"></site-main>'), "FORMA-P020"],
  ["unbound action", replace("</main>", '<button type="button">Go</button></main>'), "FORMA-P024", replace("</site-main>", '<button type="button">Go</button></site-main>'), "FORMA-P024"],
  ["dangling reference", replace('href="#why">See how it works', 'href="#nowhere">See how it works'), "FORMA-P023", replace('<link-button href="#why"', '<link-button href="#nowhere"'), "FORMA-P023"],
  ["unsafe URL", replace('href="https://github.com/kemiller2002/forma-studio"', 'href="javascript:alert(1)"'), "FORMA-P008", replace('href="https://github.com/kemiller2002/forma-studio"', 'href="javascript:alert(1)"'), "FORMA-P008"],
  ["Limen binding of style", replace('<p class="forma-lead">', '<p class="forma-lead" data-bind-style="look">'), "FORMA-P033", replace("<actions>", '<p data-bind-style="look">x</p><actions>'), "FORMA-P033"],
  ["Limen condition outside a template", replace('<p class="forma-lead">', '<p class="forma-lead" data-if="ready">'), "FORMA-P030", replace("<actions>", '<p data-if="ready">x</p><actions>'), "FORMA-P030"],
  // Added after pre-registration (DECISIONS.md D1): a component missing its required inner structure.
  ["structurally incomplete component", replace('<div class="forma-hero__content">', "<div>"), null, replace("<actions>", "<hero></hero><actions>"), "FORMA-C004"],
];

test("fixtures pass: canonical HTML under B, source under C, and both give the same page", () => {
  assert.equal(checkHtml(canonical).errors.length, 0);
  const compiled = compile(source);
  assert.equal(compiled.code, 0, JSON.stringify(compiled.errors));
  assert.ok(compiled.written);
  const normalize = html => html.replace(/>\s+</g, "><").replace(/\s+/g, " ").trim();
  assert.equal(normalize(read(path.join(compiled.dir, "out/index.html"))), normalize(canonical));
});

for (const [name, mutateHtml, expectB, mutateSource, expectC] of cases) {
  test(`negative: ${name}`, () => {
    const b = checkHtml(mutateHtml(canonical));
    if (expectB === null) assert.equal(b.code, 0, "validation is recorded as unable to see this case");
    else { assert.equal(b.code, 3); assert.ok(b.ids.includes(expectB), `B gave ${b.ids}`); }
    const c = compile(mutateSource(source));
    assert.equal(c.code, 3);
    assert.ok(c.ids.includes(expectC), `C gave ${c.ids}`);
    assert.equal(c.written, false, "a failed compile must write nothing");
  });
}

test("diagnostics carry id, location, path, contract, fix and alternatives", () => {
  const [d] = checkHtml(replace('class="forma-lead"', 'class="forma-leed"')(canonical)).errors;
  assert.equal(d.id, "FORMA-P001");
  assert.ok(d.line > 1 && d.column > 0 && d.path.includes("forma-hero") && d.contract.includes(`forma@${JSON.parse(read(path.join(root, "package.json"))).version}`) && d.fix);
  assert.ok(d.alternatives.includes("forma-lead"));
});

test("compile is deterministic and verify detects tampering and foreign pages", () => {
  const first = compile(source);
  const second = compile(source);
  assert.equal(read(path.join(first.dir, "out/index.html")), read(path.join(second.dir, "out/index.html")));
  const verify = () => run(["verify", "--manifest", "out/forma.build.json", "--lib", library, ...trust(f1Policy)], first.dir);
  assert.equal(verify().code, 0);
  writeFileSync(path.join(first.dir, "out/extra.html"), "<p>hand made</p>");
  assert.ok(verify().ids.includes("FORMA-P043"));
  const page = path.join(first.dir, "out/index.html");
  writeFileSync(page, read(page).replace("See how it works", "See how it works!"));
  assert.ok(verify().ids.includes("FORMA-P042"));
});

test("a failed compile leaves the previous output untouched", () => {
  const good = compile(source);
  const before = read(path.join(good.dir, "out/index.html"));
  writeFileSync(path.join(good.dir, "index.forma"), source.replace("<facts>", "<carousel></carousel><facts>"));
  const bad = run(["compile", "index.forma", "--lib", library, ...trust(f1Policy), "--out", "out"], good.dir);
  assert.equal(bad.code, 3);
  assert.equal(read(path.join(good.dir, "out/index.html")), before);
});

test("pins: a stale registry pin, a changed policy and a changed asset are refused", () => {
  const dir = workspace();
  writeFileSync(path.join(dir, "index.html"), canonical);
  const stale = run(["check", "index.html", ...trust(f1Policy), "--registry-sha256", "0".repeat(64)], dir);
  assert.ok(stale.ids.includes("FORMA-P040"));
  const policy = JSON.parse(read(f1Policy));
  const widened = path.join(dir, "policy.json");
  writeFileSync(widened, JSON.stringify({ ...policy, stylesheets: [...policy.stylesheets, { href: "site.css", sha256: "" }] }));
  const original = execFileSync("sha256sum", [f1Policy], { encoding: "utf8" }).split(" ")[0];
  assert.ok(run(["check", "index.html", ...trust(widened), "--policy-sha256", original], dir).ids.includes("FORMA-P040"));
  const mismatched = path.join(dir, "mismatched.json");
  writeFileSync(mismatched, JSON.stringify({ ...policy, registry: { ...policy.registry, sha256: "1".repeat(64) } }));
  assert.ok(run(["check", "index.html", ...trust(mismatched)], dir).ids.includes("FORMA-P040"));
  mkdirSync(path.join(dir, "assets/forma"), { recursive: true });
  writeFileSync(path.join(dir, "assets/forma/forma-marketing.css"), ".forma-hero{color:red}");
  assert.ok(run(["check", "index.html", ...trust(pinnedF1Policy), "--asset-root", dir], dir).ids.includes("FORMA-P041"));
});

test("deploy directory: every page is checked and unlisted stylesheets are refused", () => {
  const dir = workspace();
  writeFileSync(path.join(dir, "index.html"), canonical);
  writeFileSync(path.join(dir, "other.html"), '<p class="made-up">x</p>');
  writeFileSync(path.join(dir, "site.css"), ".made-up{color:red}");
  const result = run(["check", dir, ...trust(f1Policy)], dir);
  assert.ok(result.ids.includes("FORMA-P002") && result.ids.includes("FORMA-P044"));
});

test("one pinned file is recognized from pages at every depth, and only that file", () => {
  const dir = workspace();
  const [sheet, script] = [".site{}", "export {};"];
  const digest = text => createHash("sha256").update(text).digest("hex");
  mkdirSync(path.join(dir, "assets"));
  mkdirSync(path.join(dir, "guides/first/assets"), { recursive: true });
  writeFileSync(path.join(dir, "assets/site.css"), sheet);
  writeFileSync(path.join(dir, "assets/runtime.js"), script);
  const policy = path.join(workspace(), "policy.json");
  writeFileSync(policy, JSON.stringify({ ...JSON.parse(read(f1Policy)), stylesheets: [{ href: "assets/site.css", sha256: digest(sheet) }], scripts: [{ href: "assets/runtime.js", sha256: digest(script) }] }));
  const bare = canonical.replace(/<link[^>]*rel="stylesheet"[^>]*>/g, "").replace(/<script[^>]*><\/script>/g, "");
  const put = (file, href, src) => { mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); writeFileSync(path.join(dir, file), bare.replace("</head>", `<link rel="stylesheet" href="${href}"><script type="module" src="${src}"></script></head>`)); };
  const assets = (target = dir, ...extra) => run(["check", target, ...trust(policy), ...extra], dir).ids.filter(id => /P006|P009|P041|P044/.test(id)).sort();
  put("index.html", "assets/site.css", "./assets/runtime.js");
  put("guides/index.html", "../assets/site.css", "../assets/runtime.js");
  put("guides/first/index.html", "../../assets/site.css", "../../assets/runtime.js");
  assert.deepEqual(assets(), []);
  // A single page is judged the same way when the site's folder is named.
  assert.deepEqual(assets(path.join(dir, "guides/first/index.html"), "--asset-root", dir), []);
  // From a nested page the policy's own spelling names another file; so do these. None is the pinned one.
  const refused = (href, src) => { put("guides/first/index.html", href, src); return assets(); };
  assert.deepEqual(refused("assets/site.css", "assets/runtime.js"), ["FORMA-P006", "FORMA-P009"]);
  assert.deepEqual(refused("../../assets/other.css", "../../assets/other.js"), ["FORMA-P006", "FORMA-P009"]);
  assert.deepEqual(refused(`../../../${path.basename(dir)}/assets/site.css`, "../../../assets/runtime.js"), ["FORMA-P006", "FORMA-P009"]);
  for (const spelling of ["//example.com/../../../assets/site.css", "https://example.com/assets/site.css", "../../assets/site.css?v=2", "../../assets/%73ite.css", "..\\..\\assets\\site.css", "../..//assets/site.css", "/assets/site.css", " ../../assets/site.css"])
    assert.deepEqual(refused(spelling, "../../assets/runtime.js"), ["FORMA-P009"], spelling);
  // A base element moves every address, so the page's own folder no longer says where they lead.
  put("guides/first/index.html", "../../assets/site.css", "../../assets/runtime.js");
  const page = path.join(dir, "guides/first/index.html");
  writeFileSync(page, read(page).replace("<head>", '<head><base href="https://example.com/">'));
  assert.deepEqual(assets(), ["FORMA-P006", "FORMA-P009"]);
  // The right address does not excuse the wrong contents.
  put("guides/first/index.html", "../../assets/site.css", "../../assets/runtime.js");
  writeFileSync(path.join(dir, "assets/site.css"), ".site{color:red}");
  assert.deepEqual(assets(), ["FORMA-P041", "FORMA-P041", "FORMA-P041"]);
});

test("exceptions: self-approved and expired exceptions are refused; a reviewed one is reported", () => {
  const policy = JSON.parse(read(f1Policy));
  const html = replace('<p class="forma-lead">', '<p class="forma-lead studio-grid-backdrop">')(canonical);
  const withException = exception => {
    const file = path.join(workspace(), "policy.json");
    writeFileSync(file, JSON.stringify({ ...policy, exceptions: [{ class: "studio-grid-backdrop", rule: "FORMA-P002", rationale: "brand backdrop", owner: "studio", ...exception }] }));
    return checkHtml(html, file);
  };
  assert.ok(withException({ approvedBy: "studio", expires: "2099-01-01" }).ids.includes("FORMA-P091"));
  assert.ok(withException({ approvedBy: "", expires: "2099-01-01" }).ids.includes("FORMA-P091"));
  assert.ok(withException({ approvedBy: "design-system", expires: "2020-01-01" }).ids.includes("FORMA-P092"));
  const reviewed = withException({ approvedBy: "design-system", expires: "2099-01-01" });
  assert.equal(reviewed.code, 0);
  assert.ok(reviewed.ids.includes("FORMA-P090"));
});

test("Limen: a contracted sign-in view passes; unknown names and malformed templates are refused", () => {
  const f2 = fixture("f2");
  const html = read(path.join(f2, "canonical/index.html"));
  const policy = unpinned(path.join(f2, "policy.json"));
  const check = text => { const dir = workspace(); writeFileSync(path.join(dir, "index.html"), text); return run(["check", "index.html", ...trust(policy)], dir); };
  assert.equal(check(html).code, 0, JSON.stringify(check(html).errors));
  assert.ok(check(replace('data-event="signin:retry"', 'data-event="signin:reset-password"')(html)).ids.includes("FORMA-P034"));
  assert.ok(check(replace('data-text="signInMessage"', 'data-text="secretToken"')(html)).ids.includes("FORMA-P034"));
  assert.ok(check(replace('data-each="providers" data-key="id"', 'data-each="providers"')(html)).ids.includes("FORMA-P031"));
  // Inside a list item Limen sees the item's fields only, so a page-level key there is refused by name.
  const scoped = check(replace('data-text="label"', 'data-text="signInMessage"')(html));
  assert.ok(scoped.ids.includes("FORMA-P037") && !scoped.ids.includes("FORMA-P034"), JSON.stringify(scoped.ids));
  assert.ok(check(replace('data-text="label"', 'data-text="label" data-bind-title="signInMessage"')(html)).ids.includes("FORMA-P037"));
  assert.ok(check(replace('<template data-if="checking">', '<template data-if="checking"><p>extra root</p>')(html)).ids.includes("FORMA-P032"));
  assert.ok(check(replace('data-text="label"', 'data-text="label" data-bind-class="look"')(html)).ids.includes("FORMA-P036"));
  const uncontracted = path.join(workspace(), "uncontracted.json");
  const { viewContract, ...rest } = JSON.parse(read(policy));
  writeFileSync(uncontracted, JSON.stringify(rest));
  const dir = workspace();
  writeFileSync(path.join(dir, "index.html"), html);
  const result = run(["check", "index.html", ...trust(uncontracted)], dir);
  assert.equal(result.code, 0);
  assert.ok(result.ids.includes("FORMA-P035"), "unverified bindings must be reported, not passed silently");
});

test("compositions: an application composition of Forma primitives passes; raw classes, cycles and bad calls are refused", () => {
  const dir = workspace();
  const app = path.join(dir, "app.forma");
  writeFileSync(app, '<composition name="feature-trio" version="1.0.0" params="label"><card-grid columns="3" label="{label}"><slot></slot></card-grid></composition>');
  const page = replace('<card-grid columns="3" label="What Forma Studio makes explicit">', '<feature-trio label="What Forma Studio makes explicit">')(source).replace("</card-grid>", "</feature-trio>");
  assert.equal(compile(page, { libs: [library, app] }).code, 0);
  const smuggle = path.join(dir, "smuggle.forma");
  writeFileSync(smuggle, '<composition name="glow" version="1.0.0" params=""><div class="app-glow" style="color:red"><slot></slot></div></composition>');
  const smuggled = compile(replace("<actions>", "<glow>x</glow><actions>")(source), { libs: [library, smuggle] });
  assert.ok(smuggled.ids.includes("FORMA-P002") && smuggled.ids.includes("FORMA-P004"));
  const cycle = path.join(dir, "cycle.forma");
  writeFileSync(cycle, '<composition name="loop-a" version="1.0.0" params=""><loop-b></loop-b></composition><composition name="loop-b" version="1.0.0" params=""><loop-a></loop-a></composition>');
  assert.ok(compile(replace("<actions>", "<loop-a></loop-a><actions>")(source), { libs: [library, cycle] }).ids.includes("FORMA-C006"));
  assert.ok(compile(replace('<card eyebrow="01"', '<card colour="red" eyebrow="01"')(source)).ids.includes("FORMA-C003"));
  assert.ok(compile(replace('<card eyebrow="01" title="Real components">', '<card eyebrow="01" title="Real components"><p slot="footer">x</p>')(source)).ids.includes("FORMA-C005"));
  const shadow = path.join(dir, "shadow.forma");
  writeFileSync(shadow, '<composition name="section" version="1.0.0" params=""><div></div></composition>');
  assert.ok(compile(source, { libs: [library, shadow] }).ids.includes("FORMA-C010"));
});

test("escaping: parameter text cannot inject markup", () => {
  const injected = compile(replace('title="Real components"', 'title="<img src=x onerror=alert(1)>"')(source));
  assert.equal(injected.code, 0);
  const html = read(path.join(injected.dir, "out/index.html"));
  assert.ok(html.includes("&lt;img src=x onerror=alert(1)&gt;") && !html.includes("<img src=x"));
});

// Found by the consumer audits (results/audit): both were false positives against real applications.
test("references: hash routes are not fragment references; ids repeated across Limen conditionals warn", () => {
  const routed = checkHtml(replace('href="#why"', 'href="#/why"')(canonical));
  assert.equal(routed.errors.length, 0);
  const branches = '<template data-if="a"><p id="dup">a</p></template><template data-if="b"><p id="dup">b</p></template>';
  const conditional = checkHtml(replace("</main>", `${branches}</main>`)(canonical));
  assert.ok(conditional.report.diagnostics.some(d => d.id === "FORMA-P022" && d.severity === "warning"));
  assert.ok(!conditional.errors.some(d => d.id === "FORMA-P022"));
  const unconditional = checkHtml(replace("</main>", '<p id="dup">a</p><p id="dup">b</p></main>')(canonical));
  assert.ok(unconditional.errors.some(d => d.id === "FORMA-P022"));
});

test("F2 sign-in: the application library compiles to the canonical Limen page", () => {
  const dir = workspace();
  writeFileSync(path.join(dir, "index.forma"), read(path.join(fixture("f2"), "source/index.forma")));
  const result = run(["compile", "index.forma", "--lib", path.join(experiment, "compositions/application.forma"), ...trust(unpinned(path.join(fixture("f2"), "policy.json"))), "--out", "out"], dir);
  assert.equal(result.code, 0, JSON.stringify(result.errors));
  const squash = text => text.replace(/\s+/g, "");
  assert.equal(squash(read(path.join(dir, "out/index.html"))), squash(read(path.join(fixture("f2"), "canonical/index.html"))));
});

test("real route: the full Forma Studio page compiles, verifies from its manifest alone, and a changed library is refused", () => {
  const dir = workspace();
  cpSync(path.join(fixture("route"), "source/index.forma"), path.join(dir, "index.forma"));
  cpSync(library, path.join(dir, "marketing.forma"));
  const built = run(["compile", "index.forma", "--lib", "marketing.forma", ...trust(f1Policy), "--out", "out"], dir);
  assert.equal(built.code, 0, JSON.stringify(built.errors));
  assert.equal(built.report.diagnostics.length, 0);
  const html = read(path.join(dir, "out/index.html"));
  assert.ok(!/ style=/.test(html) && !/<style/.test(html));
  const verify = () => run(["verify", "--manifest", "out/forma.build.json", ...trust(f1Policy)], dir);
  assert.equal(verify().code, 0);
  writeFileSync(path.join(dir, "marketing.forma"), read(library).replace("forma-skip-link", "forma-skip-link forma-visually-hidden"));
  assert.ok(verify().ids.includes("FORMA-P042"));
});

test("actions: an empty href is a dead link, except as the start-up screen's reload action", () => {
  const dead = checkHtml(replace("</main>", '<a class="forma-button" href="">Reload</a></main>')(canonical));
  assert.ok(dead.errors.some(d => d.id === "FORMA-P024"));
  // A button that declares the reload is accepted in the same place and nowhere else.
  const hostReload = inside => `<div class="forma-startup" data-forma-state="failed"><div class="${inside}" role="alert"><p>Could not start.</p><button type="button" data-forma-action="reload">Try again</button></div></div>`;
  assert.ok(!checkHtml(replace("</main>", `${hostReload("forma-startup__problem")}</main>`)(canonical)).ids.includes("FORMA-P024"));
  assert.ok(checkHtml(replace("</main>", `${hostReload("forma-startup__status")}</main>`)(canonical)).ids.includes("FORMA-P024"));
  const startup = '<div class="forma-startup" data-forma-state="failed"><div class="forma-startup__problem" role="alert"><p class="forma-startup__problem-title">Could not start.</p><a class="forma-button" href="">Reload</a></div></div>';
  const reload = checkHtml(replace("</main>", `${startup}</main>`)(canonical));
  assert.equal(reload.errors.length, 0, JSON.stringify(reload.errors));
});

test("FCR-002 HelixNote sign-in: start-up, session check and signed-out states compile against the engine's view contract", () => {
  const pilot = path.join(root, "experiments/FCR-002");
  const dir = workspace();
  cpSync(path.join(pilot, "source/index.forma"), path.join(dir, "index.forma"));
  const policy = unpinned(path.join(pilot, "policy.json"));
  const compile = () => run(["compile", "index.forma", "--lib", path.join(experiment, "compositions/application.forma"), ...trust(policy), "--out", "out"], dir);
  const built = compile();
  assert.equal(built.code, 0, JSON.stringify(built.errors));
  const html = read(path.join(dir, "out/index.html"));
  assert.ok(!/<style/.test(html) && !/class="[^"]*\bhn-/.test(html));
  assert.deepEqual([...new Set([...html.matchAll(/ style="([^"]*)"/g)].map(m => m[1]))], ["--forma-container-width: 28rem"]);
  const mutated = (from, to) => { writeFileSync(path.join(dir, "index.forma"), replace(from, to)(read(path.join(pilot, "source/index.forma")))); return compile().ids; };
  assert.ok(mutated('href-from="loginGoogleUrl"', 'href-from="loginGitHubUrl"').includes("FORMA-P034"));
  assert.ok(mutated('max="28rem"', 'max="28rem; position: fixed"').includes("FORMA-P004"));
});

test("check reports a missing input as FORMA-P045 instead of crashing", () => {
  const result = run(["check", path.join(workspace(), "absent.html"), ...trust(f1Policy)]);
  assert.deepEqual(result.ids, ["FORMA-P045"]);
  assert.equal(result.code, 3);
});

test("the primary variant is legal on a native button, as Forma's stylesheet defines it", () => {
  const directory = workspace();
  const file = path.join(directory, "index.html");
  writeFileSync(file, canonical.replace("</main>", '<button type="button" data-forma-variant="primary">Go</button><button type="button" data-forma-variant="loud">No</button><p data-forma-variant="primary">No</p></main>'));
  const result = run(["check", file, ...trust(f1Policy)]);
  const refused = result.errors.filter(d => d.id === "FORMA-P011");
  assert.equal(refused.length, 2);
  assert.match(refused[0].message, /loud/);
  assert.match(refused[1].message, /not defined for/);
});

test("a select with list-driven options and a bound value is warned about unless each option binds selected", () => {
  const directory = workspace();
  const page = options => canonical.replace("</main>", `<label>Room <select data-bind-value="room"><template data-each="rooms" data-key="id"><option ${options}></option></template></select></label></main>`);
  const check = (name, options) => { const file = path.join(directory, name); writeFileSync(file, page(options)); return run(["check", file, ...trust(f1Policy)]).ids.filter(id => id === "FORMA-P025").length; };
  assert.equal(check("value.html", 'data-bind-value="id" data-text="label"'), 1);
  assert.equal(check("selected.html", 'data-bind-value="id" data-bind-selected="chosen" data-text="label"'), 0);
});

test("a component accepts every input its own rules read, and still refuses design tokens", () => {
  const styles = declaration => checkHtml(canonical.replace("</main>", `<figure class="forma-diagram"><div class="forma-diagram__canvas"><article class="forma-diagram-node" style="${declaration}">x</article><div class="forma-diagram-group" style="${declaration}">x</div></div></figure></main>`)).ids.filter(id => id === "FORMA-P004").length;
  assert.equal(styles("--forma-diagram-x: 1rem; --forma-diagram-h: 5rem; --forma-diagram-stroke: #333333"), 0);
  assert.equal(styles("--forma-color-surface-primary: #ff0000"), 2);
  assert.equal(styles("--forma-tile-gap: 1rem"), 2);
});

test("a prefix match in the stylesheet does not limit an attribute to that prefix", () => {
  const values = value => checkHtml(canonical.replace("</main>", `<figure class="forma-diagram"><article class="forma-diagram-node" data-forma-diagram-fill="${value}">x</article></figure></main>`)).ids.filter(id => ["FORMA-P010", "FORMA-P011"].includes(id)).length;
  assert.equal(values("#e8f0ff"), 0);
  assert.equal(values("var(--forma-color-accent-primary)"), 0);
});

test("a control nobody can reach needs no label; either half alone still does", () => {
  const unlabelled = attributes => checkHtml(canonical.replace("</main>", `<textarea ${attributes}></textarea></main>`)).ids.filter(id => id === "FORMA-P021").length;
  assert.equal(unlabelled('aria-hidden="true" tabindex="-1"'), 0);
  assert.equal(unlabelled('aria-hidden="true"'), 1);
  assert.equal(unlabelled('tabindex="-1"'), 1);
  assert.equal(unlabelled('aria-hidden="true" tabindex="-1" data-bind-aria-hidden="closed"'), 1);
});

test("a radio group takes one answer: its radios share one name", () => {
  const refused = names => checkHtml(canonical.replace("</main>", `<div role="radiogroup" aria-label="Size">${names.map(name => `<label><input type="radio"${name}>x</label>`).join("")}</div></main>`)).ids.filter(id => id === "FORMA-P029").length;
  assert.equal(refused([' name="size"', ' name="size"']), 0);
  assert.equal(refused([' name="size"', ' name="sise"']), 1);
  assert.equal(refused([' name="size"', ' name="Size"']), 1);
  assert.equal(refused(["", ""]), 1);
  assert.equal(refused([' name="size"', ""]), 1);
  assert.equal(refused([' name="size"']), 0);
});

test("a form control may take its name from a binding, as a button may; a blank binding names nothing", () => {
  const unnamed = control => checkHtml(canonical.replace("</main>", `${control}</main>`)).ids.filter(id => id === "FORMA-P021").length;
  for (const control of [name => `<input type="text"${name}>`, name => `<select${name}></select>`, name => `<textarea${name}></textarea>`]) {
    assert.equal(unnamed(control(' data-bind-aria-label="searchLabel"')), 0);
    assert.equal(unnamed(control(' data-bind-aria-label=" "')), 1);
    assert.equal(unnamed(control(' data-bind-value="search"')), 1);
  }
});

test("layout classes fit any flow container; a class whose element carries meaning does not", () => {
  const misplaced = html => checkHtml(canonical.replace("</main>", `${html}</main>`)).report.diagnostics.filter(d => d.id === "FORMA-P012").map(d => d.message.match(/'([^']+)' is on <([^>]+)>/).slice(1).join(" on "));
  const allowed = [["stack", "form"], ["stack", "fieldset"], ["stack", "ul"], ["surface", "form"], ["surface", "div"], ["cluster", "form"], ["grid", "div"]];
  for (const [name, tag] of allowed) assert.deepEqual(misplaced(`<${tag} class="forma-${name}"></${tag}>`), [], `${name} on ${tag}`);
  const refused = [["stack", "table"], ["surface", "span"], ["alert", "aside"], ["toast", "aside"], ["empty-state", "div"], ["status-lozenge", "p"]];
  for (const [name, tag] of refused) assert.deepEqual(misplaced(`<${tag} class="forma-${name}"></${tag}>`), [`forma-${name} on ${tag}`]);
});

test("prose fits the containers a page writes running text in, not a list or a table", () => {
  const misplaced = tag => checkHtml(canonical.replace("</main>", `<${tag} class="forma-prose"></${tag}></main>`)).ids.includes("FORMA-P012");
  assert.deepEqual(["article", "div", "section", "header", "ul", "table", "form", "p"].map(misplaced), [false, false, false, false, true, true, true, true]);
});

test("every custom property a component documents and reads can be set on it", async () => {
  const { properties } = JSON.parse(read(registry));
  const css = ["dist/all.css", "dist/marketing.css"].map(file => read(path.join(root, file))).join("\n");
  const index = buildHookIndex(css);
  const pages = readdirSync(path.join(root, "catalog/components")).filter(file => file.endsWith(".mjs"));
  const entries = await Promise.all(pages.map(async file => ({ file, hooks: Object.keys((await import(path.join(root, "catalog/components", file))).default.api?.hooks ?? {}) })));
  const unknown = entries.flatMap(({ file, hooks }) => {
    const roots = hooks.filter(hook => index.byRoot.has(hook));
    return hooks.filter(hook => hook.startsWith("--") && !index.tokens.has(hook))
      .filter(hook => roots.some(name => index.byRoot.get(name).reads.includes(hook)) && !(properties[hook] ?? []).some(name => roots.includes(name)))
      .map(hook => `${file} ${hook}`);
  });
  assert.deepEqual(unknown, []);
  assert.ok(!checkHtml(canonical.replace("</main>", '<dl class="forma-key-value-list" data-forma-arrange="grid" style="--forma-key-value-min: 14rem"><div><dt>Pages</dt><dd>4</dd></div></dl></main>')).ids.includes("FORMA-P004"));
  // A design token is not a component's input, however often a component reads it.
  assert.ok(checkHtml(canonical.replace("</main>", '<dl class="forma-key-value-list" style="--forma-color-border-subtle: red"><div><dt>Pages</dt><dd>4</dd></div></dl></main>')).ids.includes("FORMA-P004"));
});

test("every class declared for any flow container exists, once, with a reason", () => {
  const { classes } = JSON.parse(read(path.join(root, "tools/presentation-registry/layout-elements.json")));
  const known = JSON.parse(read(registry)).classes;
  assert.equal(new Set(classes.map(item => item.class)).size, classes.length);
  for (const item of classes) { assert.ok(known[item.class], item.class); assert.ok(item.reason.length > 20, item.class); }
});

test("a part whose component class only arrives at run time is still refused", () => {
  const part = own => checkHtml(canonical.replace("</main>", `<figure class="forma-diagram"><div ${own}><p class="forma-diagram-node__kind">Task</p></div></figure></main>`)).ids;
  assert.ok(part('data-bind-class="classes"').includes("FORMA-P003"));
  assert.ok(!part('class="forma-diagram-node" data-bind-aria-pressed="pressed"').includes("FORMA-P003"));
});

test("content placed directly in main with no page frame is refused", () => {
  const directory = workspace();
  const check = (name, body) => { const file = path.join(directory, name); writeFileSync(file, canonical.replace(/<body[^>]*>[\s\S]*<\/body>/, `<body><main>${body}</main></body>`)); return run(["check", file, ...trust(f1Policy)]).ids.filter(id => id === "FORMA-P026").length; };
  assert.equal(check("bare.html", '<div class="forma-stack"><h1>Title</h1></div>'), 1);
  assert.equal(check("framed.html", '<div class="forma-container forma-stack"><h1>Title</h1></div>'), 0);
  // A class on main that only arranges its content adds no space at the edge; one that frames it does.
  const own = (name, classes) => { const file = path.join(directory, name); writeFileSync(file, canonical.replace(/<body[^>]*>[\s\S]*<\/body>/, `<body><main class="${classes}"><h1>Title</h1></main></body>`)); return run(["check", file, ...trust(f1Policy)]).ids.filter(id => id === "FORMA-P026").length; };
  assert.deepEqual(["forma-stack", "forma-grid forma-measure", "forma-container", "forma-container forma-stack"].map((classes, index) => own(`own-${index}.html`, classes)), [1, 1, 0, 0]);
});

// find searches the catalog's words, not only class names (WI-0095): round-3 authors
// substituted for capabilities that existed under a name they did not guess.
const find = (terms, extra = []) => spawnSync("dotnet", [dll, "find", ...terms, "--registry", registry, ...extra], { encoding: "utf8" });
const guide = () => {
  const file = path.join(workspace(), "guide.json");
  execFileSync("node", [path.join(root, "tools/presentation-registry/guide.mjs"), file]);
  return file;
};
const firstRoots = output => output.split("\n").filter(line => line && !line.startsWith(" ")).map(line => line.split(/\s+/)[0]);

test("find with a guide matches catalog wording and names the hook to write", () => {
  const file = guide();
  const expectations = [
    [["bar"], "forma-meter"], [["stacked"], "forma-table"], [["prefix"], "forma-field"], [["steps", "state"], "forma-wizard"],
    [["rules"], "forma-index"], [["price"], "forma-price"], [["fork"], "forma-fork"], [["total"], "forma-table"]
  ];
  const missing = expectations.filter(([terms, root]) => !firstRoots(find(terms, ["--guide", file]).stdout).slice(0, 8).includes(root));
  assert.deepEqual(missing, []);
  assert.match(find(["stacked"], ["--guide", file]).stdout, /^ {4}data-forma-narrow: /m, "the matching hook is listed under its component");
});

test("find matches where a word starts, and says so when nothing matches", () => {
  const file = guide();
  assert.ok(!firstRoots(find(["bar"], ["--guide", file]).stdout).includes("forma-collection-toolbar"), "'bar' must not match 'toolbar'");
  const none = find(["zzzqqq"], ["--guide", file]);
  assert.equal(none.status, 0);
  assert.match(none.stdout, /^No component mentions zzzqqq/);
  assert.match(none.stdout, /record it as a gap, do not approximate it/);
});

test("find states each component's capability status and never calls one certified", () => {
  const file = guide();
  const steps = find(["steps"], ["--guide", file]).stdout;
  assert.match(steps, /^ {4}status: experimental \(not certified\); known to split a word, cut text off or overflow .*240 px column/m);
  assert.match(find(["button"], ["--guide", file]).stdout, /^ {4}status: unverified \(not certified\)$/m);
  assert.doesNotMatch(find(["table"], ["--guide", file]).stdout, /status: (certified|supported)/);
});

test("find without a guide still lists root classes containing the term", () => {
  assert.ok(find(["table"]).stdout.split("\n").includes("forma-table"));
});
