// What two held-out forms could not say (FCR-004, 2026-12-28) and the form library now can: conditional questions,
// repeated rows, choices from the application, a total, a count, notices, messages, keeping a form, and what follows it.
// Their behaviour is in tests/browser/strict-form-parts.spec.mjs; here is what the compiler takes and refuses.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { compile, dll, refused, replace, root, run } from "./strict-profile.shared.mjs";

const read = file => readFileSync(path.join(root, file), "utf8");
const LIBRARY = read("compositions/form-sectioned.forma");
const TRIP = read("experiments/strict/form/source/trip.forma");
const bound = { library: LIBRARY, extra: { "form.view.json": read("experiments/strict/form/form.view.json") }, policy: { viewContract: "form.view.json" } };
const trip = change => ({ ...bound, source: change(TRIP) });
const without = pattern => text => { assert.match(text, pattern); return text.replace(pattern, ""); };
const COACH = '<form-when when-from="byCoach">';
const FOOT = '<form-when when-from="onFoot">';
const field = (id, event, extra = "") => `<form-field id="${id}" event="${event}" name="${id}" label="${id}" ${extra}></form-field>`;

test("the page that uses every part compiles, verifies and passes Limen's own check", async () => {
  const built = compile(trip(text => text));
  assert.equal(built.code, 0, built.text);
  assert.equal(run(built.dir, "verify", "--manifest", "out/forma.build.json", "--profile", "strict").code, 0);
  const html = readFileSync(path.join(built.dir, "out/index.html"), "utf8");
  const { parseViewContract, checkPage } = await import(path.join(root, "node_modules/@echelon-foundry/limen/dist/tooling/view-contract.js"));
  const parsed = parseViewContract(JSON.parse(bound.extra["form.view.json"]));
  assert.equal(parsed.ok, true, JSON.stringify(parsed.errors));
  assert.deepEqual(checkPage("trip.html", html, parsed.contract), []);
  // The mark and the word "required" without the browser's own check.
  assert.match(html, /<input id="teacher"[^>]* aria-required="true"/);
  assert.doesNotMatch(html, / required[ >]/);
});

test("questions of conditionals are compared with what is on the page beside them, and not with the other branch", () => {
  const both = (first, second) => trip(text => replace(FOOT, `${FOOT}${second}`)(replace(COACH, `${COACH}${first}`)(text)));
  assert.equal(compile(both(field("one", "trip:walk"), field("two", "trip:stop"))).code, 0, "two branches may use one event: they answer the same thing");
  assert.deepEqual(refused([
    ["a conditional question with the event of one that is always there", "FORMA-P039", /send 'trip:teacher'/, trip(replace(COACH, `${COACH}${field("one", "trip:teacher")}`))],
    ["two conditionals on one state", "FORMA-P039", /send 'trip:walk'/, trip(replace(COACH, `<form-when when-from="onFoot">${field("one", "trip:walk")}</form-when>${COACH}`))],
    ["a conditional group that clears another's answer", "FORMA-P029", /name their radios 'travel'/, trip(replace(COACH, `${COACH}<form-radio-group id="again" legend="Again?"><form-radio id="a1" event="trip:room" name="travel" value="a" label="A"></form-radio><form-radio id="a2" event="trip:room" name="travel" value="b" label="B"></form-radio></form-radio-group>`))],
    ["a conditional question the summary does not know", "FORMA-P051", /'walkRefused'\) and the form's summary has no item/, trip(without(/<form-summary-item for="walk-minutes"[^>]*><\/form-summary-item>/))],
    ["a state the application does not project", "FORMA-P034", /'byBoat'/, trip(replace('when-from="byCoach"', 'when-from="byBoat"'))]
  ]), []);
});

test("rows carry fields of their item, and the summary has a list for them", () => {
  assert.deepEqual(refused([
    ["a page's own key in a row", "FORMA-P037", /'teacherMessage'/, trip(replace('error-from="countMessage"', 'error-from="teacherMessage"'))],
    ["an id that is no field of the item", "FORMA-P034", /'rowId'/, trip(replace('id-from="nameId"', 'id-from="rowId"'))],
    ["a refusal in a row that no item announces", "FORMA-P051", /'countRefused'\) and the form's summary has no item/, trip(without(/<form-summary-list [^>]*><\/form-summary-list>/))],
    ["a list the application does not project", "FORMA-P034", /'teams'/, trip(replace('<form-rows each="groups"', '<form-rows each="teams"'))],
    ["a question outside a row's kinds", "FORMA-S001", /<form-field> is not a composition/, trip(replace("<form-row-select", `${field("x", "trip:room")}<form-row-select`))],
    ["a row's control whose label is another's", "FORMA-P021", /has no label/, { ...trip(text => text), library: replace('<input type="{type}" inputmode="{inputmode}" name="{name}" data-bind-value="{value-from}" data-on="input" when-data-on="value-from" data-event="{event}" data-bind-id="{id-from}"', '<input type="{type}" inputmode="{inputmode}" name="{name}" data-bind-value="{value-from}" data-on="input" when-data-on="value-from" data-event="{event}" data-bind-id="{event}"')(LIBRARY) }]
  ]), []);
});

test("a form that is over gives way to something, and no two messages speak at once", () => {
  const alerts = states => states.map(state => `<form-alert when-from="${state}" title="T" text-from="fullText"></form-alert>`).join("");
  const first = '<form-alert when-from="full"';
  assert.equal(compile(trip(replace(first, `${alerts(["sending"])}${first}`))).code, 0, "five messages with five states");
  assert.deepEqual(refused([
    ["nothing after the form", "FORMA-P050", /hidden for 'booked' and nothing takes its place/, trip(without(/<form-confirmation[\s\S]*<\/form-confirmation>/))],
    ["a confirmation that never shows", "FORMA-P050", /Nothing says when this part shows/, trip(replace(' done-from="booked"', ""))],
    ["two messages for one state", "FORMA-P050", /Two messages of this form show for 'full'/, trip(replace('when-from="closed"', 'when-from="full"'))],
    ["nine messages", "FORMA-P062", /9 'message' region/, trip(replace(first, `${alerts(["sending", "kept", "noDays", "byCoach", "onFoot"])}${first}`))],
    ["an agreement that cannot be refused", "FORMA-C004", /needs 'error-when'/, trip(replace(' error-when="rulesRefused"', ""))]
  ]), []);
});

test("a hand-written form may share an event between two branches, and may keep a template a script fills", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-parts-"));
  const label = event => `<label>Q<input type="text" data-event="${event}"></label>`;
  writeFileSync(path.join(dir, "policy.json"), JSON.stringify({ schema: "forma.presentation-policy/1", registry: {}, stylesheets: [], scripts: [], exceptions: [] }));
  const check = body => { writeFileSync(path.join(dir, "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>T</title></head><body>${body}</body></html>`); return run(dir, "check", "index.html").diagnostics.filter(d => /FORMA-P0(29|39|5\d)/.test(d.id)).map(d => `${d.severity} ${d.id}`); };
  assert.deepEqual(check(`<form data-event="a"><template data-if="x">${label("q")}</template><template data-if="y">${label("q")}</template><template><p>later</p></template></form>`), []);
  assert.deepEqual(check(`<form data-event="a">${label("q")}<template data-if="x">${label("q")}</template></form>`), ["warning FORMA-P039"]);
});

const ARCHIVE = read("experiments/strict/form/source/archive.forma");
const archive = (change = text => text, library = LIBRARY) => ({ ...bound, library, source: change(ARCHIVE) });
test("a file question reaches the application, and the page does not claim a file the application has not listed", () => {
  const built = compile(archive());
  assert.equal(built.code, 0, built.text);
  const html = readFileSync(path.join(built.dir, "out/index.html"), "utf8");
  assert.match(html, /<input type="file" id="pictures"[^>]* multiple/);
  assert.doesNotMatch(html.match(/<input type="file" id="permission"[^>]*>/)[0], / multiple| data-event| name=/);
  const library = (from, to) => archive(text => text, replace(from, to)(LIBRARY));
  assert.deepEqual(refused([
    ["an input the files capability does not know", "FORMA-P056", /never reaches the engine/, library(' data-files-input="{id}"', "")],
    ["an event with the browser's made-up path", "FORMA-P056", /made-up path as its value/, library('data-files-input="{id}"', 'data-files-input="{id}" data-event="archive:place"')],
    ["a browser's own claim", "FORMA-P056", /goes on naming a chosen file/, library('data-files-input="{id}" data-focus-target="{id}" data-bind-value="{clear-from}"', 'data-files-input="{id}" data-focus-target="{id}"')],
    ["a required input that is always emptied", "FORMA-P056", /can never be sent/, library('<input type="file"', '<input type="file" required')],
    ["two inputs with one name", "FORMA-P056", /both called 'one'/, archive(text => replace("</form-when>", "")(replace('<form-when when-from="othersPictures">', "")(text)), replace('data-files-input="{id}"', 'data-files-input="one"')(LIBRARY))],
    ["a refused file question with no item", "FORMA-P051", /'permissionRefused'\) and the form's summary has no item/, archive(without(/<form-summary-item for="permission"[^>]*><\/form-summary-item>/))],
    ["no list", "FORMA-C004", /needs 'each'/, archive(replace(' each="pictures"', ""))],
    ["a limit that is no number", "FORMA-P052", /'many' is not a whole number/, archive(replace('maxlength="60"', 'maxlength="many"'))],
    ["a limit on a date", "FORMA-P052", /'date' has no length/, archive(replace('maxlength="60"', 'maxlength="60" type="date"'))]
  ]), []);
});

test("a hand-written form is warned of a file its events cannot carry, and a plain upload form is not", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-files-"));
  writeFileSync(path.join(dir, "policy.json"), JSON.stringify({ schema: "forma.presentation-policy/1", registry: {}, stylesheets: [], scripts: [], exceptions: [] }));
  const check = body => { writeFileSync(path.join(dir, "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>T</title></head><body>${body}</body></html>`); return run(dir, "check", "index.html").diagnostics.filter(d => /FORMA-P0(38|52|56)/.test(d.id)).map(d => `${d.severity} ${d.id}`); };
  assert.deepEqual(check('<form action="/up" method="post" enctype="multipart/form-data"><label>F<input type="file" name="f" required></label></form>'), []);
  assert.deepEqual(check('<form data-event="a"><label>F<input type="file" name="f" data-files-input="f"></label></form>'), []);
  assert.deepEqual(check('<form data-event="a"><label>F<input type="file" name="f"></label></form>'), ["warning FORMA-P056"]);
});

const PLOT = read("experiments/strict/form/source/plot.forma");
const plot = change => ({ ...bound, source: change(PLOT) });
test("every kind of question can show an answer the application holds, and none is written over while someone types", () => {
  const built = compile(plot(text => text));
  assert.equal(built.code, 0, built.text);
  const html = readFileSync(path.join(built.dir, "out/index.html"), "utf8");
  const tag = id => html.match(new RegExp(`<(?:input|textarea|select)[^>]* id="${id}"[^>]*>`))[0];
  assert.deepEqual(["plot-name", "plot-start", "plot-notes"].filter(id => !/data-on="input"/.test(tag(id)) || !/data-bind-value=/.test(tag(id))), []);
  assert.deepEqual(["plot-own", "plot-news", "plot-rules"].filter(id => !/data-bind-checked=/.test(tag(id))), []);
  // A question with nothing to bring back is written as before.
  assert.doesNotMatch(html.match(/<input[^>]* id="plot-name"[^>]*>/)[0], /maxlength| value=/);
  assert.deepEqual(refused([
    ["a text area that reports only when it is left", "FORMA-P057", /can be overwritten/, plot(replace(" live value-from", " value-from"))],
    ["a stored answer the application does not project", "FORMA-P034", /'plotColour'/, plot(replace('value-from="plotName"', 'value-from="plotColour"'))],
    ["a choice of a list told by a key of the page", "FORMA-P037", /'plotOwn'/, plot(replace('chosen-from="chosen"', 'chosen-from="plotOwn"'))]
  ]), []);
});

// Three authors were sent to `find` and `describe`; without --registry both printed the usage text and nothing else.
const tool = (...args) => spawnSync("dotnet", [dll, ...args], { encoding: "utf8", cwd: os.tmpdir() });
test("find and describe work with no registry named, and say what a strict page can have", () => {
  assert.match(tool("find", "file").stdout, /^ {4}strict profile: .*form-files/m);
  assert.match(tool("find", "slider").stdout, /strict profile: no composition writes this/);
  assert.match(tool("find", "select").stdout, /^ {4}strict profile: .*form-select-list/m);
  assert.match(tool("find", "each", "item").stdout, /^form-rows {2}\(strict composition, compositions\/form-sectioned\.forma\)/m, "a composition is found by what the library says of it");
  assert.match(tool("find", "zzzqqq").stdout, /^No component mentions zzzqqq/);
  assert.match(tool("find", "zzzqqq", "--registry", path.join(root, "dist/presentation/registry.json")).stdout, /^No component mentions zzzqqq/, "nor is nothing said with a registry and no guide");
  const field = JSON.parse(tool("describe", "form-field").stdout);
  assert.equal(field.parameters.size, "optional: full | medium | short");
  assert.equal(field.parameters.label, "required: text");
  assert.equal(field.parameters["app-required"], "optional: flag");
  assert.ok(JSON.parse(tool("describe", "form-section").stdout).slots["(default)"].includes("form-rows"));
  assert.ok(JSON.parse(tool("describe", "forma-field").stdout).strict.includes("form-field"));
});
