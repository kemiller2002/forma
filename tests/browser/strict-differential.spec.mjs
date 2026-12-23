// The compiler judges a tree and writes bytes; a browser reads the bytes. This holds the two together. Every case
// in tests/differential/corpus.json is a strict page the compiler accepted, with the tree it judged
// (`forma-presentation probe`). Each page is given to this browser's own HTML parser, and the tree it builds
// must be that tree: the same elements, attributes and words in the same places. Runs in every browser the
// suite runs in, because the three rounds of adversarial trials compared against Chromium alone.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const corpus = JSON.parse(readFileSync(new URL("../differential/corpus.json", import.meta.url), "utf8"));

// In the page. The same canonical form as `canonical` in tools/Presentation/Html.fs.
const canonicalIn = pages => {
  const collapse = text => text.replace(/[ \t\n\r\f]+/g, " ").replace(/^ +| +$/g, "");
  const quote = text => `"${text.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  const walk = node => {
    const pieces = [...node.childNodes].reduce((all, child) => {
      if (child.nodeType === Node.TEXT_NODE) return typeof all.at(-1) === "string" ? [...all.slice(0, -1), all.at(-1) + child.data] : [...all, child.data];
      return child.nodeType === Node.ELEMENT_NODE ? [...all, child] : all;
    }, []);
    return pieces.map(piece => {
      if (typeof piece === "string") { const words = collapse(piece); return words === "" ? "" : quote(words); }
      const attributes = [...piece.attributes].map(attribute => ` ${attribute.name}=${quote(attribute.value)}`).join("");
      // A <template>'s children live in its content; none is expected, and one would show as a difference.
      return `<${piece.localName}${attributes}>${walk(piece)}</>`;
    }).join("");
  };
  return pages.map(html => walk(new DOMParser().parseFromString(html, "text/html")));
};

test("the corpus is what the generator makes and is large enough to mean something", () => {
  expect(corpus.schema).toBe("forma.differential-corpus/1");
  expect(corpus.cases.length).toBeGreaterThanOrEqual(200);
});

test("every accepted page reads back in this browser as the tree the compiler judged", async ({ page }) => {
  await page.goto("about:blank");
  const seen = await page.evaluate(canonicalIn, corpus.cases.map(entry => entry.html));
  const different = corpus.cases
    .map((entry, index) => ({ name: entry.name, source: entry.source, judged: entry.tree, browser: seen[index] }))
    .filter(entry => entry.judged !== entry.browser)
    .map(entry => {
      const at = [...entry.judged].findIndex((character, index) => character !== entry.browser[index]);
      return { name: entry.name, source: entry.source, judged: entry.judged.slice(Math.max(0, at - 60), at + 120), browser: entry.browser.slice(Math.max(0, at - 60), at + 120) };
    });
  expect(different.slice(0, 5), `${different.length} of ${corpus.cases.length} pages are read differently`).toEqual([]);
});

// The comparison has to be able to fail. These are the bytes the compiler wrote before each fix, with the tree
// it had judged: this browser must disagree with every one.
test("the comparison catches the differences the adversarial trials found", async ({ page }) => {
  await page.goto("about:blank");
  const wrap = body => `<!doctype html><html><head><title>t</title></head><body><main><article>${body}</article></main></body></html>`;
  const shell = inner => `<html><head><title>"t"</></><body><main><article>${inner}</></></></>`;
  const known = [
    { name: "a bare < joined with the next words", html: wrap("<p>one <button onclick=\"alert(1)\">go</button></p>"), judged: shell('<p>"one <button onclick=\\"alert(1)\\">go</button>"</>') },
    { name: "a comment a browser ends early", html: wrap("<p>a</p><!-- x --!><button>b</button><!-- y -->"), judged: shell('<p>"a"</>') },
    { name: "a button hidden in an attribute name", html: wrap('<figure aria-a="1&quot;" aria-x><button>q"><img src="s.svg" alt="a"></figure>'), judged: shell('<figure aria-a="1\\"" aria-x><button>q\\"=""><img src="s.svg" alt="a"></></>') },
    { name: "an unclosed declaration", html: wrap('<section><p>Text <a href="https://example.org/x">link<!x</a></p></section><footer><p>end</p></footer>'), judged: shell('<section><p>"Text "<a href="https://example.org/x">"link"</></></><footer><p>"end"</></>') },
    { name: "words directly in a table", html: wrap("<table>words<tbody><tr><td>x</td></tr></tbody></table>"), judged: shell('<table>"words"<tbody><tr><td>"x"</></></></>') },
    { name: "a link inside a link", html: wrap('<p><a href="https://example.org/1">x<a href="https://example.org/2">y</a>z</a></p>'), judged: shell('<p><a href="https://example.org/1">"x"<a href="https://example.org/2">"y"</>"z"</></>') },
    { name: "a row with no row group", html: wrap("<table><tr><td>x</td></tr></table>"), judged: shell('<table><tr><td>"x"</></></>') }
  ];
  const seen = await page.evaluate(canonicalIn, known.map(entry => entry.html));
  expect(known.filter((entry, index) => seen[index] === entry.judged).map(entry => entry.name), "differences the comparison failed to see").toEqual([]);
});
