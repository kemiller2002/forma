#!/usr/bin/env node
// The differential corpus: strict page sources the compiler accepts, each with the page it wrote and the tree it
// judged. tests/browser/strict-differential.spec.mjs gives every page to a real browser's parser and requires
// the same tree. Three rounds of adversarial trials each found a page whose bytes a browser read differently
// from the tree the rules had looked at; this looks for the next one mechanically, in every browser CI runs.
//
// Sources are made from a fixed seed by joining fragments: ordinary prose, the awkward tokens the trials used
// ('<' alone, stray and empty end tags, comments the writer drops, quotes in odd places, character references,
// unclosed elements, table and list structure), and the library's compositions. Most are refused; the ones the
// compiler accepts are the corpus. Deterministic: the same seed and tool give the same file, and
// tests/differential.test.mjs fails when the committed corpus is not what this script makes.
//
// Usage: node tests/differential/generate.mjs [--check]
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const corpusPath = path.join(root, "tests/differential/corpus.json");
const SEED = 20261222;
// Raised from 6000 in the sixth round: malformed markup is now refused, so fewer candidates are accepted.
const CANDIDATES = 24000;
const KEEP = 240;

// Pure. mulberry32: a small seeded generator, so the corpus does not depend on the machine.
const random = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  const t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  const u = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((u ^ (u >>> 14)) >>> 0) / 4294967296;
};

const WORDS = ["canal", "lock", "a < b", "x<3", "1 > 0", "AT&amp;T", "&lt;b&gt;", "caf&eacute;", "&#x3c;i&#62;", "tide&nbsp;table", "\"quoted\"", "it's", "a=b", "100%", "</", "<", "< ", "<>", "<!", "&", "&;", "&#;", "]]>", "-->", "--", "`"];
const OPEN = ["<p>", "<p id=\"p1\">", "<p lang=en>", "<p title='a \"b\" c'>", "<p title=\"x > y\">", "<p title=a&amp;b>", "<ul>", "<ol start=3>", "<li>", "<dl>", "<dt>", "<dd>", "<blockquote>", "<blockquote cite=\"https://example.org/q?a=1&amp;b=2\">",
  "<h3>", "<h4>", "<a href=\"https://example.org/\">", "<a href=https://example.org/a/>", "<a href='#/route'>", "<a HREF=\"https://example.org/U\">", "<b>", "<em>", "<strong>", "<code>", "<i>", "<q>", "<small>", "<sub>", "<time datetime=2026-01-01>", "<abbr title=\"x\">", "<kbd>", "<s>", "<cite>"];
const CLOSE = ["</p>", "</ul>", "</ol>", "</li>", "</dl>", "</dt>", "</dd>", "</blockquote>", "</h3>", "</h4>", "</a>", "</b>", "</em>", "</strong>", "</code>", "</i>", "</q>", "</small>", "</sub>", "</time>", "</abbr>", "</kbd>", "</s>", "</cite>",
  "</P>", "</p >", "</p x>", "</p/>", "</>", "</x>", "</3>", "</ p>", "</section>", "</article>", "</body>", "</br>"];
const VOID = ["<br>", "<br/>", "<hr>", "<BR>"];
const ODD = ["<!-- note -->", "<!-- a--b -->", "<!---->", "<!-->", "<!--->", "<!-- x --!>", "<!--<p>-->", "\n", "\t", "  ", "\u00a0", "\f"];
const TABLE = ["<narrative-table id=\"t1\" caption=\"Depths\">", "<narrative-table id=t2 caption='A \"b\" &amp; c'>", "</narrative-table>", "<thead>", "</thead>", "<tbody>", "</tbody>", "<tfoot>", "</tfoot>", "<tr>", "</tr>", "<th scope=col>", "<th>", "</th>", "<td>", "<td colspan=2>", "</td>"];
const PARTS = ["<narrative-figure src=\"depth.svg\" alt=\"A chart\" caption=\"Depth &amp; silt\"></narrative-figure>", "<narrative-figure src=lock.svg alt=\"\" caption=\"a < b\"></narrative-figure>",
  "<narrative-code id=\"c1\" caption=\"Notice\">", "<narrative-code id=c2 caption=x>", "</narrative-code>", "<narrative-figure src=\"depth.svg\" alt=\"x\" caption=\"y\" aria-label=\"z\"></narrative-figure>"];
// Character references as a browser reads them and the tool's decoder did not (fourth round): legacy names
// with no semicolon, numeric ones with none, a carriage return, a NUL, and values that hold them.
const REFS = ["R&D", "AT&T", "a & b", "&amp;copy 2026", "&amp;amp;", "&amp;#34;", "&#233;", "&#xE9;", "&hellip;", "a&#10;b", "&#x26;lt;", "&ampx", "a\rb", "a\r\nb",
  "<p title=\"R&D &amp;lt;\">", "<p title=\"&amp;copy &quot;q&quot;\">", "<p title=\"a&#10;b\">", "<a href=\"https://example.org/?a=1&b=2\">",
  // Refused since the fifth round (they read differently as HTML); kept so that stays true.
  "&copy 2026", "&#34 q", "a&#13;b"];
const POOLS = [[WORDS, 30], [OPEN, 26], [CLOSE, 22], [VOID, 3], [ODD, 7], [TABLE, 7], [PARTS, 5], [REFS, 10]];
const WEIGHT = POOLS.reduce((sum, [, weight]) => sum + weight, 0);

// Pure. One fragment, chosen by pool weight.
const fragment = next => {
  const pick = next() * WEIGHT;
  const pool = POOLS.reduce((found, [items, weight]) => found.pool ? found : (found.left < weight ? { pool: items } : { left: found.left - weight }), { left: pick }).pool;
  return pool[Math.floor(next() * pool.length)];
};

// Pure. Well-formed structure as a list of tokens: lists with items, tables with row groups, rows and cells,
// description lists, quotations, figures and code, nested a few levels. Joined fragments alone almost never
// produce a row inside a table or an item inside a list, and those are where a browser rebuilds trees.
const pick = (next, items) => items[Math.floor(next() * items.length)];
const times = (next, most, make) => Array.from({ length: 1 + Math.floor(next() * most) }, make).flat();
const inline = next => times(next, 3, () => next() < 0.6 ? [pick(next, WORDS)] : (wrap => [wrap[0], pick(next, WORDS), wrap[1]])(pick(next, [["<b>", "</b>"], ["<em>", "</em>"], ["<a href=\"https://example.org/x\">", "</a>"], ["<code>", "</code>"], ["<strong>", "</strong>"], ["<q>", "</q>"]])));
const cells = next => times(next, 3, () => next() < 0.3 ? ["<th scope=row>", ...inline(next), "</th>"] : ["<td>", ...inline(next), "</td>"]);
const rows = next => times(next, 3, () => ["<tr>", ...cells(next), "</tr>"]);
const table = (next, n) => [`<narrative-table id="t${n}-${Math.floor(next() * 1e6)}" caption="Table">`,
  ...(next() < 0.5 ? ["<thead>", "<tr>", "<th scope=col>", "A", "</th>", "<th>", "B", "</th>", "</tr>", "</thead>"] : []),
  ...(next() < 0.7 ? ["<tbody>", ...rows(next), "</tbody>"] : rows(next)),
  ...(next() < 0.2 ? ["<tfoot>", ...rows(next), "</tfoot>"] : []), "</narrative-table>"];
const block = (next, n, depth) => {
  const kind = Math.floor(next() * (depth > 2 ? 3 : 9));
  const inner = () => times(next, 2, () => block(next, n, depth + 1));
  return kind === 0 ? ["<p>", ...inline(next), "</p>"]
    : kind === 1 ? ["<h3>", ...inline(next), "</h3>"]
    : kind === 2 ? [pick(next, PARTS.filter(part => part.includes("narrative-figure")))]
    : kind === 3 ? [pick(next, ["<ul>", "<ol>"]), ...times(next, 3, () => ["<li>", ...(next() < 0.5 ? inline(next) : inner()), "</li>"]), "</CLOSE-LIST>"]
    : kind === 4 ? ["<dl>", ...times(next, 2, () => ["<dt>", ...inline(next), "</dt>", "<dd>", ...(next() < 0.6 ? inline(next) : inner()), "</dd>"]), "</dl>"]
    : kind === 5 ? ["<blockquote>", ...inner(), "</blockquote>"]
    : kind === 6 ? table(next, n)
    : kind === 7 ? [`<narrative-code id="c${n}-${Math.floor(next() * 1e6)}" caption="Code">`, ...inline(next), "</narrative-code>"]
    : ["<p>", ...inline(next), "</p>"];
};
// Pure. Closes each list with the tag that opened it.
const closeLists = tokens => tokens.reduce((state, token) =>
  token === "<ul>" || token === "<ol>" ? { out: [...state.out, token], open: [token, ...state.open] }
    : token === "</CLOSE-LIST>" ? { out: [...state.out, state.open[0] === "<ol>" ? "</ol>" : "</ul>"], open: state.open.slice(1) }
    : { out: [...state.out, token], open: state.open }, { out: [], open: [] }).out;
// Pure. Zero to three faults: an awkward token put in, or an end tag taken out.
const mutate = (next, tokens) => Array.from({ length: Math.floor(next() * 4) }).reduce(current => {
  const at = Math.floor(next() * (current.length + 1));
  return next() < 0.3 && current[at]?.startsWith("</") ? [...current.slice(0, at), ...current.slice(at + 1)]
    : [...current.slice(0, at), pick(next, pick(next, [ODD, CLOSE, WORDS, OPEN, VOID])), ...current.slice(at)];
}, tokens);

// Pure. Candidate n: one or two sections, sometimes a closing. Even candidates are joined fragments; odd ones are
// well-formed structure with faults put in.
export const candidate = n => {
  const next = random(SEED + n * 7919);
  const joined = () => Array.from({ length: 1 + Math.floor(next() * 9) }, () => fragment(next)).join(next() < 0.5 ? "" : " ");
  const structured = () => mutate(next, closeLists(times(next, 3, () => block(next, n, 0)))).join("");
  const body = n % 2 === 0 ? joined : structured;
  const sections = Array.from({ length: 1 + Math.floor(next() * 2) }, (_, index) => `<narrative-section heading="Part ${index + 1}">${body()}</narrative-section>`).join("\n");
  const closing = next() < 0.3 ? `\n<narrative-closing>${body()}</narrative-closing>` : "";
  const end = next() < 0.9 ? "\n</editorial-narrative>\n" : "";
  return `<editorial-narrative lang="en" title="Case ${n} &amp; ${n % 5 === 0 ? "<more>" : "more"}" summary="A &lt;summary&gt;">\n${sections}${closing}${end}`;
};

const sha = file => createHash("sha256").update(readFileSync(file)).digest("hex");

export const generate = () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-differential-"));
  const library = path.join(root, "compositions/editorial-narrative.forma");
  const registry = path.join(root, "experiments/FCR-001/registry/presentation-registry.json");
  const forma = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).version;
  writeFileSync(path.join(dir, "library.forma"), readFileSync(library));
  ["depth.svg", "lock.svg"].forEach(name => writeFileSync(path.join(dir, name), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 5"/>'));
  writeFileSync(path.join(dir, "policy.json"), JSON.stringify({ schema: "forma.presentation-policy/1", profile: "forma-strict-source/1",
    registry: { forma, sha256: sha(registry) }, libraries: [{ href: "library.forma", sha256: sha(library) }], stylesheets: [], scripts: [], exceptions: [] }));
  const names = Array.from({ length: CANDIDATES }, (_, n) => { const name = `c${String(n).padStart(4, "0")}.forma`; writeFileSync(path.join(dir, name), candidate(n)); return name; });
  const probe = spawnSync("dotnet", [path.join(root, "tools/Presentation/bin/Release/net10.0/forma-presentation.dll"), "probe", ...names, "--registry", registry, "--policy", "policy.json"], { cwd: dir, encoding: "utf8", maxBuffer: 1 << 28 });
  if (probe.status !== 0) throw new Error(`probe failed: ${probe.stderr}`);
  const passed = JSON.parse(probe.stdout);
  // Keep the cases with the most awkward source first: a page of plain words tests little.
  const awkward = source => (source.slice(source.indexOf("\n")).match(/<[^a-zA-Z/!]|<\/[^a-z]|<!--|&|["'=`]|<\/(x|p )/g) ?? []).length;
  const cases = passed
    .map(entry => ({ name: entry.source, source: readFileSync(path.join(dir, entry.source), "utf8"), html: entry.html, tree: entry.tree }))
    .sort((one, other) => awkward(other.source) - awkward(one.source) || one.name.localeCompare(other.name))
    // Half from each kind of candidate, the most awkward of each.
    .filter((entry, index, all) => all.filter((other, before) => before < index && (Number(other.name.slice(1, 5)) % 2) === (Number(entry.name.slice(1, 5)) % 2)).length < KEEP / 2)
    .sort((one, other) => one.name.localeCompare(other.name));
  return { schema: "forma.differential-corpus/1", seed: SEED, candidates: CANDIDATES, accepted: passed.length, cases };
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const made = JSON.stringify(generate(), null, 1) + "\n";
  if (process.argv.includes("--check")) {
    const current = readFileSync(corpusPath, "utf8");
    if (current !== made) { console.error("tests/differential/corpus.json is out of date. Run node tests/differential/generate.mjs."); process.exit(1); }
    console.log("tests/differential/corpus.json is current.");
  } else {
    writeFileSync(corpusPath, made);
    const corpus = JSON.parse(made);
    console.log(`Wrote ${corpus.cases.length} cases (${corpus.accepted} of ${corpus.candidates} candidates accepted).`);
  }
}
