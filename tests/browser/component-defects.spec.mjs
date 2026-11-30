// WI-0013: rendered behaviour of the documentation-discovered component
// defects (catalog/known-issues.json). Each test fails on the pre-fix CSS.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const css = fs.readFileSync(path.join(process.cwd(), "dist", "all.css"), "utf8");
const doc = (body, { dir = "ltr", attrs = "" } = {}) => `<!doctype html>
<html lang="en" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Forma component defects fixture</title><style>${css}</style><style>html, body { margin: 0; } body { padding: 1rem; }</style></head>
<body ${attrs}>${body}</body></html>`;

const marker = (p, selector) => p.evaluate((sel) => {
  const el = document.querySelector(sel);
  return getComputedStyle(el, "::after").content;
}, selector);

test.describe("disclosure markers on flex summaries", () => {
  const cases = [
    ["overflow-command-disclosure", `<details class="forma-overflow-commands"><summary>More</summary><div role="group" aria-label="More commands"><button type="button">Archive</button></div></details>`, ".forma-overflow-commands > summary", ".forma-overflow-commands"],
    ["hierarchy-tree", `<nav class="forma-hierarchy-tree" aria-label="Tree"><ul><li><details><summary>Billing</summary><ul><li><a href="#a">Invoices</a></li></ul></details></li></ul></nav>`, ".forma-hierarchy-tree summary", ".forma-hierarchy-tree details"],
    ["hierarchical-choice", `<div class="forma-hierarchy"><details><summary>Region</summary><label><input type="checkbox"> North</label></details></div>`, ".forma-hierarchy summary", ".forma-hierarchy details"],
    ["navigation-shell", `<div class="forma-navigation-shell"><details class="forma-navigation-shell__compact"><summary>Menu</summary><nav aria-label="Compact"><a href="#a">A</a></nav></details></div>`, ".forma-navigation-shell__compact > summary", ".forma-navigation-shell__compact"],
    ["fault-details", `<details class="forma-fault-details"><summary>Details</summary><div class="forma-fault-details__content">Text</div></details>`, ".forma-fault-details > summary", ".forma-fault-details"]
  ];
  for (const [name, html, summary, details] of cases) {
    test(`${name}: collapsed and expanded states are visibly different`, async ({ page }) => {
      await page.setViewportSize({ width: 400, height: 700 });
      await page.setContent(doc(html));
      const closed = await marker(page, summary);
      expect(closed, "a marker is drawn while collapsed").not.toBe("none");
      await page.evaluate((sel) => { document.querySelector(sel).open = true; }, details);
      const open = await marker(page, summary);
      expect(open, "a marker is drawn while expanded").not.toBe("none");
      expect(open).not.toBe(closed);
    });
  }
});

test.describe("popover and menu placement", () => {
  const html = `<div style="padding: 300px 200px"><button id="t" type="button" popovertarget="p">Open</button>
    <div class="forma-popover" id="p" popover>Surface</div></div>`;

  test("opens beside its invoker where anchor positioning exists", async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 700 });
    await page.setContent(doc(html));
    test.skip(!(await page.evaluate(() => CSS.supports("position-area", "block-end"))), "no anchor positioning");
    await page.click("#t");
    await page.waitForTimeout(400);
    const [pop, trigger] = await page.evaluate(() => [document.querySelector("#p"), document.querySelector("#t")]
      .map((el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, bottom: r.bottom }; }));
    expect(Math.abs(pop.x - trigger.x)).toBeLessThan(2);
    expect(pop.y).toBeGreaterThanOrEqual(trigger.bottom - 1);
    expect(pop.y - trigger.bottom).toBeLessThan(40);
  });

  test("without anchor positioning it is centred in the viewport, not at the top-left", async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 700 });
    await page.setContent(doc(`${html}<style>.forma-popover, .forma-menu { position-area: none !important; }</style>`));
    await page.click("#t");
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => { const b = document.querySelector("#p").getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
    expect(r.x).toBeGreaterThan(100);
    expect(r.y).toBeGreaterThan(100);
    expect(Math.abs(r.x + r.w / 2 - 500)).toBeLessThan(2);
  });

  test("a popover opened from script (no invoker) is still centred", async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 700 });
    await page.setContent(doc(`<div class="forma-menu" id="m" popover><ul class="forma-menu__list"><li><button type="button">One</button></li></ul></div>`));
    await page.evaluate(() => document.querySelector("#m").showPopover());
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => { const b = document.querySelector("#m").getBoundingClientRect(); return { x: b.x, y: b.y }; });
    expect(r.x).toBeGreaterThan(100);
    expect(r.y).toBeGreaterThan(100);
  });
});

test.describe("layout primitives", () => {
  const gaps = (p, sel) => p.evaluate((s) => {
    const kids = [...document.querySelector(s).children].map((el) => el.getBoundingClientRect());
    return kids.slice(1).map((r, i) => Math.round(r.top - kids[i].bottom));
  }, sel);

  test("stack spacing is applied once, and follows data-density", async ({ page }) => {
    await page.setContent(doc(`<div class="forma-stack" id="a"><p>1</p><p>2</p><p>3</p></div>
      <div class="forma-stack" id="b" data-density="compact"><p>1</p><p>2</p></div>`));
    expect(await gaps(page, "#a")).toEqual([16, 16]);
    expect(await gaps(page, "#b")).toEqual([8]);
  });

  test("--forma-cluster-gap sets the cluster gap", async ({ page }) => {
    await page.setContent(doc(`<div class="forma-cluster" id="c" style="--forma-cluster-gap: 2rem"><span>a</span><span>b</span></div>`));
    expect(await page.evaluate(() => getComputedStyle(document.querySelector("#c")).columnGap)).toBe("32px");
  });

  test("definition values carry no inherited inline-start margin", async ({ page }) => {
    await page.setContent(doc(`<dl class="forma-key-value-list"><div><dt>Owner</dt><dd>Billing</dd></div></dl>
      <section class="forma-diff-viewer"><dl><dt>Before</dt><dd>One</dd></dl></section>`));
    const margins = await page.evaluate(() => [...document.querySelectorAll("dd")].map((d) => getComputedStyle(d).marginInlineStart));
    expect(margins).toEqual(["0px", "0px"]);
  });
});

test.describe("native fields and buttons", () => {
  test("disabled, read-only and invalid fields are visibly different from a normal field", async ({ page }) => {
    await page.setContent(doc(`<input id="n" type="text"><input id="d" type="text" disabled><input id="r" type="text" readonly>
      <input id="i" type="text" aria-invalid="true"><textarea id="t" disabled></textarea><select id="s" disabled><option>One</option></select>`));
    const look = (id) => page.evaluate((i) => { const s = getComputedStyle(document.getElementById(i)); return { style: s.borderTopStyle, opacity: s.opacity, bg: s.backgroundColor, left: s.borderInlineStartWidth }; }, id);
    const normal = await look("n");
    for (const id of ["d", "t", "s"]) {
      const disabled = await look(id);
      expect(disabled.style, `${id} border`).toBe("dashed");
      expect(Number(disabled.opacity)).toBeLessThan(1);
      expect(disabled.bg).not.toBe(normal.bg);
    }
    expect((await look("r")).style).toBe("dashed");
    expect(parseFloat((await look("i")).left)).toBeGreaterThan(parseFloat(normal.left));
  });

  test("a link styled as a button meets the 44px target and a disabled button reads as disabled", async ({ page }) => {
    await page.setContent(doc(`<a id="a" class="forma-button" href="#x">Go</a><button id="b" type="button">Run</button><button id="d" type="button" disabled>Off</button>
      <div class="forma-actions" id="act"><button type="button">One</button><button type="button">Two</button></div>`));
    expect((await page.locator("#a").boundingBox()).height).toBeGreaterThanOrEqual(44);
    expect((await page.locator("#b").boundingBox()).height).toBeGreaterThanOrEqual(44);
    const [disabled, normal] = await page.evaluate(() => ["d", "b"].map((i) => { const s = getComputedStyle(document.getElementById(i)); return { style: s.borderTopStyle, opacity: s.opacity }; }));
    expect(disabled.style).toBe("dashed");
    expect(Number(disabled.opacity)).toBeLessThan(Number(normal.opacity));
    expect(await page.evaluate(() => getComputedStyle(document.querySelector("#act")).display)).toBe("flex");
  });
});

test("flyout slides toward its own edge in a right-to-left page", async ({ page }) => {
  const read = async (dir, side) => {
    await page.setContent(doc(`<dialog class="forma-flyout" id="f" data-forma-side="${side}"><p>Panel</p></dialog>`, { dir }));
    return page.evaluate(() => {
      const el = document.querySelector("#f");
      el.show();
      const rect = el.getBoundingClientRect();
      el.close();
      return { closedX: getComputedStyle(el).getPropertyValue("--forma-flyout-closed-x").trim(), nearRight: rect.right > innerWidth / 2 };
    });
  };
  // Closed, the panel sits beyond the edge it is anchored to: positive x
  // moves toward the physical right, so it is right only when anchored right.
  expect((await read("ltr", "right")).closedX).toBe("100%");
  expect((await read("ltr", "left")).closedX).toBe("-100%");
  expect((await read("rtl", "right")).closedX).toBe("-100%");
  expect((await read("rtl", "left")).closedX).toBe("100%");
});
