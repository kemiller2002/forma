import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const forma = "dist/marketing/forma-marketing.css";

function check(css, options = ["--forma", forma]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "forma-policy-"));
  const file = path.join(dir, "site.css");
  fs.writeFileSync(file, css);
  const result = spawnSync("dotnet", ["run", "--project", "tools/SiteCssPolicy/SiteCssPolicy.fsproj", "--", ...options, file], { encoding: "utf8" });
  return { status: result.status, output: result.stdout + result.stderr };
}

test("site-specific content styling is allowed", () => {
  const result = check(`.dk-chart { display: grid; }\n.dk-chart svg { max-inline-size: 100%; }\n@media (min-width: 40rem) { .dk-readout > p { margin: 0; } }\n`);
  assert.equal(result.status, 0, result.output);
});

test("restyling a Forma component is a violation", () => {
  const result = check(".forma-card { padding: 3rem; }\n");
  assert.equal(result.status, 1);
  assert.match(result.output, /FORMA-COMPONENT/);
});

test("redefining global typography, reset, or navigation is a violation", () => {
  for (const css of ["body { font-family: serif; }", "h1, h2 { letter-spacing: 0; }", "nav a { padding: 0; }", "*, *::before { box-sizing: border-box; }", "@media (max-width: 40rem) { p { margin: 0; } }"]) {
    const result = check(css);
    assert.equal(result.status, 1, `${css} should be rejected`);
    assert.match(result.output, /GLOBAL-ELEMENT/);
  }
});

test("overriding Forma tokens is a violation outside the identity allowlist", () => {
  const result = check(":root { --forma-layout-gutter: 2rem; }");
  assert.equal(result.status, 1);
  assert.match(result.output, /TOKEN-OVERRIDE/);
});

test("identity tokens may be retargeted only to other Forma tokens", () => {
  assert.equal(check(":root { --forma-color-accent-primary: var(--forma-color-accent-secondary); }").status, 0);
  assert.equal(check('[data-forma-layout="product"] { --forma-color-accent-primary: var(--forma-color-accent-secondary); --forma-color-accent-hover: var(--forma-color-text-primary); }').status, 0);
  const literal = check(":root { --forma-color-accent-primary: #336699; }");
  assert.equal(literal.status, 1);
  assert.match(literal.output, /IDENTITY-VALUE/);
});

test("the editorial masthead name is set through allowlisted identity properties (forma#224)", () => {
  const wordmark = `:root {
  --forma-site-header-name-family: var(--forma-type-family-display);
  --forma-site-header-name-size: var(--forma-type-size-h2);
  --forma-site-header-name-weight: var(--forma-type-weight-body);
  --forma-site-header-name-color: var(--forma-color-accent-primary);
  --forma-site-header-name-tracking: 0.18em;
  --forma-site-header-name-transform: uppercase;
}`;
  assert.equal(check(wordmark).status, 0, check(wordmark).output);
  assert.equal(check(":root { --forma-site-header-name-tracking: var(--forma-type-tracking-label); }").status, 0);
  for (const css of [
    ":root { --forma-site-header-name-color: #6a2f7a; }",
    ":root { --forma-site-header-name-size: 3rem; }",
    ":root { --forma-site-header-name-tracking: 4px; }",
    ":root { --forma-site-header-name-transform: full-width; }"
  ]) {
    const result = check(css);
    assert.equal(result.status, 1, `${css} should be rejected`);
    assert.match(result.output, /IDENTITY-VALUE/);
  }
  const restyle = check(".forma-site-header__name { letter-spacing: 0.2em; }");
  assert.equal(restyle.status, 1);
  assert.match(restyle.output, /FORMA-COMPONENT/);
});

test("copying Forma palette values instead of using tokens is a violation", () => {
  const result = check(".dk-panel { background: #FAFAFA; }");
  assert.equal(result.status, 1);
  assert.match(result.output, /PALETTE-COPY/);
});

test("the action's default palette file is one the current release installs", () => {
  const action = fs.readFileSync("actions/check-site-css/action.yml", "utf8");
  const palette = action.match(/^  forma:\n(?:    .*\n)*?    default: (\S+)/m)[1];
  const release = path.join("dist/marketing", path.basename(palette));
  assert.ok(fs.existsSync(release), `${palette} is not a release asset`);
  assert.match(check(".dk-panel { background: #FAFAFA; }", ["--forma", release]).output, /PALETTE-COPY/);
});

test("a named palette file that does not exist is an input error; leaving the option out is allowed", () => {
  const css = ".dk-panel { background: #FAFAFA; }";
  const missing = check(css, ["--forma", "no-such-forma.css"]);
  assert.equal(missing.status, 2, missing.output);
  assert.match(missing.output, /no-such-forma\.css does not exist/);
  assert.equal(check(css, []).status, 0);
});

test("the action skips the palette check, and says so, when its forma input is empty", () => {
  const script = fs.readFileSync("actions/check-site-css/action.yml", "utf8").split("      run: |\n")[1].replace(/^ {8}/gm, "");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "forma-policy-"));
  const file = path.join(dir, "site.css");
  fs.writeFileSync(file, ".dk-panel { background: #FAFAFA; }");
  const act = palette => {
    const env = { ...process.env, GITHUB_ACTION_PATH: path.resolve("actions/check-site-css"), SITE_CSS: file, FORMA_CSS: palette };
    const run = spawnSync("bash", ["--noprofile", "--norc", "-eo", "pipefail", "-c", script], { encoding: "utf8", env });
    return { status: run.status, output: run.stdout + run.stderr };
  };
  const empty = act("");
  assert.equal(empty.status, 0, empty.output);
  assert.match(empty.output, /::notice::.*palette/);
  assert.match(act(path.resolve(forma)).output, /PALETTE-COPY/);
  assert.equal(act("no-such-forma.css").status, 2);
});

test("a documented forma-exception exempts a rule and is counted", () => {
  const result = check("/* forma-exception: GAP-MKT-06 data tables pending in Forma */\n.forma-card table { inline-size: 100%; }\n");
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /1 documented exception/);
});

test("a legacy hand-rolled site stylesheet pattern is detected as duplicate presentation", () => {
  const legacy = `:root { --forma-paper: #fafafa; --forma-text-primary: var(--forma-ink); }
body { margin: 0; background: var(--forma-surface-primary); }
h1, h2 { font-family: var(--display); }
.site-header { position: sticky; }
nav a { padding: .55rem .7rem; }
@media (max-width: 680px) { .grid { grid-template-columns: 1fr; } }`;
  const result = check(legacy);
  assert.equal(result.status, 1);
  for (const code of ["TOKEN-OVERRIDE", "GLOBAL-ELEMENT", "PALETTE-COPY"]) assert.match(result.output, new RegExp(code));
});
