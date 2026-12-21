// Experimental CLI tests. Build tools/PresentationCompiler first.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";

const compiler = "tools/PresentationCompiler/bin/Release/net10.0/PresentationCompiler.dll";
const read = p => JSON.parse(fs.readFileSync(p, "utf8"));
const valid = read("examples/design/valid/customer-form.forma-design.json");
const current = read("package.json").version;
valid.compatibility.forma = current;
function trial(t, document) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "forma-compiler-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const input = path.join(dir, "source.json");
  const output = path.join(dir, "result.html");
  fs.writeFileSync(input, typeof document === "string" ? document : JSON.stringify(document));
  const run = () => spawnSync("dotnet", [compiler, "form", input, output], { encoding: "utf8" });
  return { run, output };
}
test("strict compiler reuses native renderer and is deterministic", t => {
  const a = trial(t, valid), b = trial(t, valid);
  for (const x of [a,b]) { const result = x.run(); assert.equal(result.status, 0, result.stderr); }
  assert.deepEqual(fs.readFileSync(a.output), fs.readFileSync(b.output));
  assert.equal(fs.readFileSync(a.output, "utf8"), fs.readFileSync("patterns/form.html", "utf8"));
  const before = fs.readFileSync(a.output);
  assert.notEqual(a.run().status, 0);
  assert.deepEqual(fs.readFileSync(a.output), before, "existing artifact must not be overwritten");
});
for (const [name, mutate, diagnostic] of [
  ["stale compatibility", d => d.compatibility.forma = ">=0.8.0 <1.0.0", "FCR_PIN_MISMATCH"],
  ["custom mode", d => d.mode = "custom", "FCR_STANDARD_ONLY"],
  ["raw style", d => d.root.overrides = {style:"color:red"}, "DBC_STANDARD_OVERRIDE"],
  ["unknown field", d => d.root.children[0].children[0].className = "foreign", "DBC_UNKNOWN_MEMBER"],
  ["unknown native action", d => d.root.children.find(x=>x.kind==="actions").children[0].binding = "run-code", "DBC_ACTION_BINDING"],
  ["unsafe action URL", d => d.root.action = "javascript:alert(1)", "DBC_FORM_ACTION"],
  ["unsafe rows", d => Object.assign(d.root.children[0].children[0].control,{kind:"textarea",rows:'4" onfocus="alert(1)'}), "DBC_CONTROL_ROWS"]
]) {
  test("rejects " + name + " with no artifact", t => {
    const d = structuredClone(valid); mutate(d);
    const x = trial(t,d), result = x.run();
    assert.notEqual(result.status,0); assert.match(result.stderr,new RegExp(diagnostic));
    assert.equal(fs.existsSync(x.output),false);
  });
}
test("rejects duplicate JSON member without output", t => {
  const x = trial(t, JSON.stringify(valid).replace('"mode":"standard"', '"mode":"custom","mode":"standard"'));
  const result = x.run();
  assert.notEqual(result.status,0); assert.match(result.stderr,/FCR_DUPLICATE_MEMBER/);
  assert.equal(fs.existsSync(x.output),false);
});
test("authored markup remains text", t => {
  const d = structuredClone(valid); d.root.title = '<script>alert(1)</script>';
  const x = trial(t,d), result = x.run(); assert.equal(result.status,0,result.stderr);
  const html=fs.readFileSync(x.output,"utf8");
  assert.match(html,/&lt;script&gt;/); assert.doesNotMatch(html,/<script>/);
});
