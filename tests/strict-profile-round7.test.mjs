// Seventh round of independent trials on a frozen tool (experiments/strict/trials-2026-12-22/ROUND-7.md).
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { SOURCE, compile, dll, refused, registry, replace, run } from "./strict-profile.shared.mjs";

const verify = (dir, ...args) => run(dir, "verify", "--manifest", "out/forma.build.json", "--profile", "strict", ...args);
const raw = (dir, ...args) => spawnSync("dotnet", [dll, ...args, "--registry", registry, "--policy", "policy.json"], { cwd: dir, encoding: "utf8" });
const inSection = text => ({ source: replace("<h3>Depth</h3>", `<h3>Depth</h3>${text}`)(SOURCE) });
const built = options => { const result = compile(options); assert.equal(result.code, 0, result.text); return result.dir; };

test("verify holds the output to its bytes, to real files, and to the manifest the build writes", () => {
  const page = dir => path.join(dir, "out/index.html");
  const encoded = [text => Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(text)]), text => Buffer.from("\uFEFF" + text, "utf16le")].map(encode => {
    const dir = built();
    writeFileSync(page(dir), encode(readFileSync(page(dir), "utf8")));
    return verify(dir);
  });
  encoded.forEach(result => assert.ok(result.code === 3 && result.ids.includes("FORMA-P042"), result.text));

  const linked = built();
  const elsewhere = path.join(linked, "elsewhere.html");
  writeFileSync(elsewhere, readFileSync(page(linked)));
  writeFileSync(page(linked), "");
  spawnSync("rm", [page(linked)]);
  symlinkSync(elsewhere, page(linked));
  const asLink = verify(linked);
  assert.ok(asLink.code === 3 && /is a link/.test(asLink.text), asLink.text);

  const padded = built();
  const manifestPath = path.join(padded, "out/forma.build.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  [{ ...manifest, note: "x".repeat(1000) }, { ...manifest, compiler: "9.9.9" }, { ...manifest, outputs: [...manifest.outputs, { path: "index.html", sha256: "0".repeat(64) }] }].forEach(forged => {
    writeFileSync(manifestPath, JSON.stringify(forged, null, 2) + "\n");
    const result = verify(padded);
    assert.ok(result.code === 3 && /not the one this build writes/.test(result.text), result.text);
  });
});

test("the tool refuses what it cannot read to the end, and says so with an exit code", () => {
  const deep = compile(inSection(`<p>${"<em>".repeat(10000)}x${"</em>".repeat(10000)}</p>`));
  assert.ok(deep.code === 3 && deep.ids.includes("FORMA-P045"), deep.text);
  const dir = built();
  const codes = [
    raw(dir, "verify", "--manifest", "out/forma.build.json", "--profile", "Strict"),
    raw(dir, "verify", "--manifest", "out/forma.build.json", "--profile=strict"),
    raw(dir, "verify", "--manifest", "out/forma.build.json", "--manifest", "out/forma.build.json"),
    raw(dir, "verify", "--manifest", "out/forma.build.json", "--surprise", "1"),
    raw(dir, "compile", "--out", "out"),
    raw(dir, "compile", "index.forma", "--out", "policy.json"),
    raw(dir, "compile", "index.forma", "--out", ".")
  ].map(result => result.status);
  assert.deepEqual(codes, [2, 2, 2, 2, 2, 2, 2]);
  // A strict build replaces a previous output, never a directory of something else.
  mkdirSync(path.join(dir, "notes"));
  writeFileSync(path.join(dir, "notes/keep.txt"), "mine");
  assert.equal(raw(dir, "compile", "index.forma", "--out", "notes").status, 2);
  assert.equal(readFileSync(path.join(dir, "notes/keep.txt"), "utf8"), "mine");
  // A source is UTF-8; anything else is refused, not read leniently.
  writeFileSync(path.join(dir, "latin.forma"), Buffer.from(SOURCE.replace("The survey", "Caf\u00e9"), "latin1"));
  assert.equal(raw(dir, "compile", "latin.forma", "--out", "out3").status, 2);
  spawnSync("mkfifo", [path.join(dir, "pipe.forma")]);
  const piped = spawnSync("dotnet", [dll, "compile", "pipe.forma", "--registry", registry, "--policy", "policy.json", "--out", "out2"], { cwd: dir, encoding: "utf8", timeout: 20000 });
  assert.equal(piped.status, 2, `a pipe as a source: ${piped.error ?? piped.stderr}`);
});

test("an image has one name, and a build can be made again into the same place", () => {
  assert.deepEqual(refused([
    ["an image by ./", "FORMA-P047", /not a plain file name/, { source: replace('src="lock.svg"', 'src="./lock.svg"')(SOURCE) }],
    ["an image by a doubled slash", "FORMA-P047", /not a plain file name/, { source: replace('src="lock.svg"', 'src="sub//lock.svg"')(SOURCE) }],
    ["an image under a directory named like a page", "FORMA-P047", /not a plain file name/, { source: replace('src="lock.svg"', 'src="other.html/a.svg"')(SOURCE) }]
  ]), []);
  const dir = built();
  mkdirSync(path.join(dir, "sub"));
  writeFileSync(path.join(dir, "sub/a.svg"), '<svg xmlns="http://www.w3.org/2000/svg"/>');
  writeFileSync(path.join(dir, "index.forma"), replace('src="lock.svg"', 'src="sub/a.svg"')(SOURCE));
  const again = [1, 2].map(() => run(dir, "compile", "index.forma", "--out", "out").code);
  assert.deepEqual([...again, verify(dir).code], [0, 0, 0]);
});

test("an address is written plainly or refused, and a name is something a reader can see", () => {
  const link = href => inSection(`<p><a href="${href}">go</a></p>`);
  const image = src => ({ source: replace('src="lock.svg"', `src="${src}"`)(SOURCE) });
  assert.deepEqual(refused([
    ["an image behind a no-break space and a scheme", "FORMA-P008", /./, image("&nbsp;https://x/../../../../outside.svg")],
    ["an image by telephone", "FORMA-P008", /no browser can show it/, image("tel:1")],
    ["a host of numbers no browser parses", "FORMA-P008", /named host/, link("https://1.2.3.4.5/")],
    ["an invisible character in a host", "FORMA-P008", /not part of an address/, link("https://a\u200db.example/")],
    ["a space in a host", "FORMA-P008", /./, link("https://exa mple.org/")],
    ["a host with a letter browsers delete", "FORMA-P008", /./, link("https://\u3164192.\u3164168.\u31641.\u31641/admin")],
    ["a host in fullwidth letters", "FORMA-P008", /./, link("https://\uff58\uff4e--80ak6aa92e.com/")],
    ["an id no link could name", "FORMA-P022", /nothing could point at it/, inSection('<p id="a|b">x</p>')],
    ["a host in two scripts no browser parses", "FORMA-P008", /./, link("https://a\u05d0.com/")],
    ["a host that claims an ASCII form and has none", "FORMA-P008", /./, link("https://xn--a/")],
    ["a host in its encoded form", "FORMA-P008", /./, link("https://xn--bcher-kva.example/")],
    ["a path from the site's root", "FORMA-P008", /relative path/, link("/about")],
    ["an item opened inside an open item", "FORMA-S001", /<li> opens while <li> is still open/, inSection("<ul><li>a<ul><li>b<li>c</li></li><li>d</li></ul></li></ul>")],
    ["a composition written as if it closed itself", "FORMA-S001", /closed itself/, { source: replace("</narrative-figure>", "")(SOURCE).replace(/(<narrative-figure[^>]*)>/, "$1/>") }],
    ["mail to nobody", "FORMA-P008", /./, link("mailto:")],
    ["a telephone with no number", "FORMA-P008", /./, link("tel:")],
    ["a fragment a browser cuts", "FORMA-P008", /directive/, inSection('<p id="x">a</p><p><a href="#x:~:text=lock">go</a></p>')],
    ["a heading of an unassigned blank character", "FORMA-S003", /./, { source: replace('heading="The survey"', 'heading="\u2065"')(SOURCE) }],
    ["a parameter written twice", "FORMA-S003", /written twice/, { source: replace('heading="The survey"', 'heading="The survey" heading="Other"')(SOURCE) }],
    ["a label beside a reference to one", "FORMA-C003", /only the reference would be read/, { source: replace('heading="The survey"', 'heading="The survey" aria-labelledby="n" aria-label="Other"')(SOURCE) }]
  ]), []);
  [link("https://example.org/a/b?c=1&amp;d=2#e"), link("mailto:a@example.org"), link("tel:+15551234"), link("notes.html")]
    .forEach((options, index) => { const result = compile(options); assert.equal(result.code, 0, `case ${index}: ${result.text}`); });
});
