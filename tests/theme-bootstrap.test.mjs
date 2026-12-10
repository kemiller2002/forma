// Unit tests for the opt-in theme bootstrap (DF-FORMA-2026-0004,
// docs/THEME-CHOICE.md). The script runs in a fresh vm context against small
// fakes of the few DOM and storage surfaces it touches; browser behavior
// (first paint, keyboard, accessibility, no-script) is covered by
// tests/browser/theme-bootstrap.spec.mjs.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { ASSET_NAME, SOURCE_PATH, checksumLine, integrityOf, manifestOf } from "../tools/theme-bootstrap/integrity.mjs";

const source = fs.readFileSync(SOURCE_PATH, "utf8");

// --- fakes -----------------------------------------------------------------

const listenersOf = () => {
  const listeners = {};
  return {
    listeners,
    addEventListener: (type, listener) => { listeners[type] = [...(listeners[type] ?? []), listener]; },
    fire: (type, event) => (listeners[type] ?? []).forEach(listener => listener(event))
  };
};

const element = (tag, attributes = {}) => {
  const attrs = new Map(Object.entries(attributes));
  const events = listenersOf();
  return {
    tagName: tag.toUpperCase(),
    hidden: attrs.has("hidden"),
    value: attrs.get("value") ?? "",
    checked: false,
    children: [],
    getAttribute: name => (attrs.has(name) ? attrs.get(name) : null),
    setAttribute: (name, value) => { attrs.set(name, String(value)); },
    removeAttribute: name => { attrs.delete(name); },
    hasAttribute: name => attrs.has(name),
    querySelectorAll() { return this.children; },
    addEventListener: events.addEventListener,
    fire: events.fire
  };
};

const memoryStorage = (initial = {}) => {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: key => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => { data.set(key, String(value)); },
    removeItem: key => { data.delete(key); }
  };
};

const throwing = () => { throw Object.assign(new Error("denied"), { name: "SecurityError" }); };

// Runs the bootstrap once. `storage` is a Storage-like object, null (absent)
// or "throws" (the localStorage getter throws, as with blocked site data).
const run = ({ storage = memoryStorage(), rootAttributes = {}, controls = [], readyState = "loading" } = {}) => {
  const root = element("html", rootAttributes);
  const doc = { ...listenersOf(), documentElement: root, readyState, querySelectorAll: () => controls };
  const win = listenersOf();
  Object.defineProperty(win, "localStorage", { get: () => (storage === "throws" ? throwing() : storage) });
  const errors = [];
  vm.runInNewContext(source, { window: win, document: doc, console: { error: (...args) => errors.push(args) } });
  return { root, doc, win, errors, theme: () => root.getAttribute("data-forma-theme") };
};

const selectControl = () => {
  const control = element("div", { "data-forma-theme-choice": "", hidden: "" });
  const select = element("select");
  control.children = [select];
  return { control, select };
};

const radioControl = () => {
  const control = element("fieldset", { "data-forma-theme-choice": "", hidden: "" });
  const radios = ["system", "light", "dark"].map(value => element("input", { type: "radio", value }));
  control.children = radios;
  return { control, radios };
};

// --- pre-paint application -----------------------------------------------------

test("a stored light or dark choice is applied to the root element synchronously", () => {
  for (const choice of ["light", "dark"]) {
    const { theme } = run({ storage: memoryStorage({ "forma-theme": choice }) });
    assert.equal(theme(), choice);
  }
});

test("no stored choice, or an unknown stored value, follows the system (no attribute)", () => {
  for (const initial of [{}, { "forma-theme": "sepia" }, { "forma-theme": "" }, { "forma-theme": "system" }, { "forma-theme": "DARK" }]) {
    const { theme } = run({ storage: memoryStorage(initial) });
    assert.equal(theme(), null, JSON.stringify(initial));
  }
});

test("the bootstrap owns the root attribute: a markup default is cleared when the choice is system", () => {
  assert.equal(run({ rootAttributes: { "data-forma-theme": "dark" } }).theme(), null);
});

test("data-forma-theme-key on the root element selects the storage key", () => {
  const storage = memoryStorage({ "forma-theme": "light", "site-a-theme": "dark" });
  assert.equal(run({ storage, rootAttributes: { "data-forma-theme-key": "site-a-theme" } }).theme(), "dark");
  assert.equal(run({ storage }).theme(), "light");
});

test("storage that throws, is absent, or throws on read is harmless and follows the system", () => {
  const readThrows = { getItem: throwing, setItem: throwing, removeItem: throwing };
  for (const storage of ["throws", null, readThrows]) {
    const { theme, errors } = run({ storage });
    assert.equal(theme(), null);
    assert.deepEqual(errors, []);
  }
});

// --- control wiring ------------------------------------------------------------

test("controls stay hidden until the document is parsed, then show the stored choice and are revealed", () => {
  const { control, select } = selectControl();
  const { doc } = run({ storage: memoryStorage({ "forma-theme": "dark" }), controls: [control] });
  assert.equal(control.hidden, true, "still hidden while parsing");
  doc.fire("DOMContentLoaded", {});
  assert.equal(control.hidden, false);
  assert.equal(select.value, "dark");
});

test("an already parsed document is enabled immediately", () => {
  const { control, select } = selectControl();
  run({ controls: [control], readyState: "interactive" });
  assert.equal(control.hidden, false);
  assert.equal(select.value, "system");
});

test("choosing applies, persists and synchronizes every control; system removes the stored key", () => {
  const storage = memoryStorage();
  const first = selectControl();
  const second = radioControl();
  const { theme } = run({ storage, controls: [first.control, second.control], readyState: "complete" });

  first.select.value = "dark";
  first.control.fire("change", { target: first.select });
  assert.equal(theme(), "dark");
  assert.equal(storage.data.get("forma-theme"), "dark");
  assert.deepEqual(second.radios.map(radio => radio.checked), [false, false, true]);

  second.radios[1].checked = true;
  second.control.fire("change", { target: second.radios[1] });
  assert.equal(theme(), "light");
  assert.equal(first.select.value, "light");
  assert.equal(storage.data.get("forma-theme"), "light");

  first.select.value = "system";
  first.control.fire("change", { target: first.select });
  assert.equal(theme(), null);
  assert.equal(storage.data.has("forma-theme"), false);
});

test("a change to an unknown value is ignored", () => {
  const storage = memoryStorage({ "forma-theme": "light" });
  const { control } = selectControl();
  const { theme } = run({ storage, controls: [control], readyState: "complete" });
  control.fire("change", { target: { value: "sepia" } });
  assert.equal(theme(), "light");
  assert.equal(storage.data.get("forma-theme"), "light");
});

test("without working storage a choice still applies to the current page and nothing throws", () => {
  const quota = { getItem: () => null, setItem: throwing, removeItem: throwing };
  for (const storage of ["throws", null, quota]) {
    const { control, select } = selectControl();
    const { theme } = run({ storage, controls: [control], readyState: "complete" });
    assert.equal(control.hidden, false);
    select.value = "dark";
    assert.doesNotThrow(() => control.fire("change", { target: select }));
    assert.equal(theme(), "dark");
  }
});

test("a choice made in another tab (storage event) or a page restored from the back-forward cache resynchronizes", () => {
  const storage = memoryStorage();
  const { control, select } = selectControl();
  const { win, theme } = run({ storage, controls: [control], readyState: "complete" });

  storage.setItem("forma-theme", "dark");
  win.fire("storage", { key: "unrelated" });
  assert.equal(theme(), null, "unrelated keys are ignored");
  win.fire("storage", { key: "forma-theme" });
  assert.equal(theme(), "dark");
  assert.equal(select.value, "dark");

  storage.setItem("forma-theme", "light");
  win.fire("pageshow", { persisted: false });
  assert.equal(theme(), "dark", "an ordinary load was already applied");
  win.fire("pageshow", { persisted: true });
  assert.equal(theme(), "light");

  storage.removeItem("forma-theme");
  win.fire("storage", { key: null });
  assert.equal(theme(), null, "storage.clear() in another tab returns to system");
});

// --- the artifact's boundary ---------------------------------------------------

test("the bootstrap is a self-contained classic script with no network, navigation, code evaluation or HTML injection", () => {
  const forbidden = [
    /\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /EventSource/, /sendBeacon/, /\bimport\b/, /\bexport\b/,
    /\blocation\b/, /\bwindow\.open\b/, /sessionStorage|indexedDB|document\.cookie/,
    /\beval\s*\(/, /\bnew\s+Function\b/, /setTimeout|setInterval/, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/,
    /\bstyle\b\s*[.=[]/, /classList|className/
  ];
  for (const pattern of forbidden) assert.doesNotMatch(source, pattern, `the bootstrap uses ${pattern}`);
  assert.match(source, /^\/\*[^\n]*\*\/\n\(function \(win, doc\) \{\n/, "one leading comment, then one IIFE");
  assert.ok(source.endsWith("})(window, document);\n"), "the IIFE closes the file with a single newline");
  assert.doesNotThrow(() => new vm.Script(source), "parses as a classic (non-module) script");
});

test("the bootstrap stays small and names no brand or product", () => {
  assert.ok(Buffer.byteLength(source) <= 3072, `bootstrap is ${Buffer.byteLength(source)} bytes; the budget is 3072`);
  assert.doesNotMatch(source, /echelon|aevor|midnight|archive/i);
});

test("integrity values describe the exact bytes for pinning, SRI and an inline CSP hash", () => {
  const bytes = Buffer.from("console.log(1);\n");
  const result = integrityOf(bytes);
  assert.equal(result.bytes, 16);
  assert.match(result.sha256, /^[0-9a-f]{64}$/);
  assert.match(result.integrity, /^sha384-[A-Za-z0-9+/]{64}$/);
  assert.match(result.csp, /^'sha256-[A-Za-z0-9+/]{43}='$/);
  assert.equal(Buffer.from(result.csp.slice(8, -1), "base64").toString("hex"), result.sha256);
  const manifest = manifestOf({ version: "9.9.9", bytes });
  assert.equal(manifest.asset, ASSET_NAME);
  assert.equal(manifest.formaVersion, "9.9.9");
  assert.deepEqual(manifest.choices, ["light", "dark", "system"]);
  assert.equal(checksumLine(manifest), `${result.sha256}  ${ASSET_NAME}\n`);
});

test("the build writes the release asset byte-for-byte and the packaged manifest matches it", () => {
  execFileSync(process.execPath, ["tools/theme-bootstrap/build.mjs"], { stdio: "pipe" });
  const asset = fs.readFileSync(`build/theme-bootstrap/${ASSET_NAME}`);
  assert.ok(asset.equals(fs.readFileSync(SOURCE_PATH)));
  const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
  const packaged = JSON.parse(fs.readFileSync("dist/theme-bootstrap.json", "utf8"));
  assert.deepEqual(packaged, JSON.parse(JSON.stringify(manifestOf({ version, bytes: asset }))));
  assert.deepEqual(JSON.parse(fs.readFileSync("build/theme-bootstrap/forma-theme-bootstrap.json", "utf8")), packaged);
  assert.equal(fs.readFileSync("build/theme-bootstrap/forma-theme-bootstrap.sha256", "utf8"), checksumLine(packaged));
});
