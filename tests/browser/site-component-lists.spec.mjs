// A site's prose list defaults (an indent, a gap between items, a reading measure) stop at the lists Forma's own
// components lay out. Every pattern and catalog example with a list is measured inside and outside a site.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const html = directory => fs.readdirSync(directory).filter(file => file.endsWith(".html")).map(file => [file, fs.readFileSync(path.join(directory, file), "utf8")]);
const examples = async () => (await Promise.all(fs.readdirSync("catalog/components").filter(file => file.endsWith(".mjs")).map(file => import(path.resolve("catalog/components", file)))))
  .flatMap(module => module.default.examples.map(example => [`${module.default.name}, ${example.id}`, example.html]));

test("a component's list has the same indent, gaps and width inside a site as outside", async ({ page }) => {
  test.setTimeout(180_000);
  const fragments = [...html("patterns"), ...html("patterns/variants"), ...await examples()].filter(([, text]) => /<[uo]l\b/.test(text) && !/forma-site\b/.test(text));
  expect(fragments.length).toBeGreaterThan(100);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/tests/browser/fixture/documentation-site.html");
  const moved = await page.evaluate(fragments => {
    const measure = (text, className) => {
      const host = document.createElement("div");
      host.className = className;
      host.innerHTML = text;
      document.body.replaceChildren(host);
      const read = (el, ...names) => names.map(name => getComputedStyle(el)[name]).join(" ");
      return [...host.querySelectorAll("ul, ol")].map(list => {
        const [box, items] = [list.getBoundingClientRect(), [...list.children].filter(el => el.tagName === "LI")];
        const first = items[0]?.getBoundingClientRect();
        return {
          name: `${list.tagName.toLowerCase()}.${list.className || `(in ${list.closest("[class]")?.className})`}`,
          // The browser's own indent: no component lays this list out, so the site's prose defaults are right for it.
          plain: getComputedStyle(list).paddingInlineStart === "40px",
          values: [read(list, "marginBlockStart", "marginBlockEnd", "paddingInlineStart"), ...items.map(item => read(item, "marginBlockStart", "marginBlockEnd", "maxInlineSize")), first ? Math.round(first.left - box.left) : 0].join(" | ")
        };
      });
    };
    document.body.className = "";
    return fragments.flatMap(([source, text]) => {
      const [outside, inside] = [measure(text, ""), measure(text, "forma-site")];
      return outside.flatMap((list, index) => (list.plain || list.values === inside[index].values ? [] : [`${source}: ${list.name}`]));
    });
  }, fragments);
  expect([...new Set(moved)]).toEqual([]);
});

test("a plain list, a list with an application's class and a layout list keep the site's defaults", async ({ page }) => {
  await page.goto("/tests/browser/fixture/documentation-site.html");
  const values = await page.evaluate(() => {
    const host = document.createElement("div");
    host.innerHTML = ["", ' class="notes"', ' class="forma-stack"'].map(own => `<ul${own}><li>One</li><li>Two</li></ul>`).join("") + '<ul class="forma-grid"><li>Card<ul id="inner"><li>One</li><li>Two</li></ul></li></ul>';
    document.querySelector("main").append(host);
    return [...host.querySelectorAll(":scope > ul:not(.forma-grid), #inner")].map(list => [getComputedStyle(list).paddingInlineStart, parseFloat(getComputedStyle(list.children[1]).marginBlockStart) > 5]);
  });
  expect(values.map(([indent]) => indent)).toEqual(["20px", "20px", "20px", "20px"]);
  expect([values[0][1], values[1][1], values[3][1]]).toEqual([true, true, true]);
});
