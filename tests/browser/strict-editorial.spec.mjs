// A strict page, rendered. Two pages compiled under the strict component-first profile from
// compositions/editorial-narrative.forma (experiments/strict/editorial): the default brand, and a second brand
// with long words, a long link, translated text, a four-column table and a preformatted line. Each is loaded as
// built, with Forma's real stylesheets, and held to the rendered invariants of LAY-EDITORIAL-NARRATIVE version 1
// (contracts/layouts). Runs in every browser the suite runs in; text at 200% and contrast are Chromium only,
// because those measures need the Chromium DevTools protocol or its screenshots.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { applyTextScale } from "../../tools/render-check/render-check.mjs";
import { clippedText, escapes, lowContrast, splitWords } from "../../tools/render-check/measures.mjs";

const PAGES = ["index", "harbor"];
const WIDTHS = [320, 390, 768, 1280];
// Words are judged against the reading column, not the window: a word wider than the column has to break,
// and how wide a word is depends on the browser's fonts (Firefox and WebKit set the long title wider than the
// column at 1280px, where Chromium fits it).
const COLUMN = "article[data-layout-id]";
const url = name => `/experiments/strict/editorial/out/${name}.html`;

// Pure, in the page: what the layout looks like, as numbers.
const geometry = () => {
  const article = document.querySelector("article[data-layout-id]");
  const box = element => { const r = element.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width }; };
  const probe = Object.assign(document.createElement("span"), { textContent: "0".repeat(65) });
  probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
  article.append(probe);
  const measure = probe.getBoundingClientRect().width;
  probe.remove();
  const regions = [...article.children].map(child => ({ tag: child.tagName.toLowerCase(), ...box(child) }));
  return {
    claims: document.querySelectorAll("[data-layout-id]").length,
    version: article.getAttribute("data-layout-version"),
    titles: document.querySelectorAll("h1").length,
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    article: box(article),
    measure,
    regions,
    outside: [...document.body.querySelectorAll("p, li, h1, h2, h3, h4, figure, table, pre, blockquote, dl")].filter(element => !article.contains(element)).map(element => element.tagName.toLowerCase()),
    media: [...article.querySelectorAll("img")].map(box),
    broken: [...document.images].filter(image => !(image.complete && image.naturalWidth > 0)).map(image => image.getAttribute("src")),
    captions: [...article.querySelectorAll("figure.forma-frame")].map(figure => ({ media: box(figure.querySelector(".forma-frame__media")), caption: box(figure.querySelector("figcaption")) })),
    styled: getComputedStyle(article).display
  };
};

for (const name of PAGES) {
  for (const width of WIDTHS) {
    test(`${name} at ${width}px keeps the editorial narrative's rendered invariants`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url(name), { waitUntil: "load" });
      const seen = await page.evaluate(geometry);
      expect(seen.styled, "Forma's stylesheet is applied").toBe("flex");
      expect([seen.claims, seen.version, seen.titles]).toEqual([1, "1", 1]);
      expect(seen.broken, "every image the page shows was carried by the build and loads").toEqual([]);
      expect(seen.outside, "nothing of the narrative sits outside the claimed article").toEqual([]);
      // EN-R2: nothing scrolls sideways, and the column stays within a reading measure.
      expect(seen.sideways, "the page does not scroll sideways").toBeLessThanOrEqual(0);
      expect(seen.article.width, "the column is no wider than 65 characters").toBeLessThanOrEqual(seen.measure + 1);
      expect(seen.article.left).toBeGreaterThanOrEqual(0);
      expect(seen.article.right).toBeLessThanOrEqual(width + 0.5);
      // EN-R1: source order is reading order. Each region starts at or below the end of the one before.
      seen.regions.slice(1).forEach((region, index) => expect(region.top, `${region.tag} follows ${seen.regions[index].tag}`).toBeGreaterThanOrEqual(seen.regions[index].bottom - 0.5));
      // EN-R3: media stays inside the column and its caption sits below it; nothing escapes, is cut off or split.
      seen.media.forEach(media => { expect(media.left).toBeGreaterThanOrEqual(seen.article.left - 0.5); expect(media.right).toBeLessThanOrEqual(seen.article.right + 0.5); });
      seen.captions.forEach(({ media, caption }) => expect(caption.top).toBeGreaterThanOrEqual(media.bottom - 0.5));
      expect(await escapes(page), "nothing reaches past the viewport").toEqual([]);
      expect(await clippedText(page), "no text is cut off").toEqual([]);
      expect(await splitWords(page, COLUMN), "no word that fits its line is split").toEqual([]);
    });
  }

  test(`${name} keeps focus order equal to source order and has no detectable accessibility violation`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(url(name));
    const links = await page.locator("article a[href]").evaluateAll(all => all.map(link => link.getAttribute("href")));
    const focused = [];
    for (const _ of links) {
      await page.keyboard.press("Tab");
      focused.push(await page.evaluate(() => document.activeElement?.getAttribute("href") ?? null));
    }
    expect(focused).toEqual(links);
    expect((await new AxeBuilder({ page }).analyze()).violations.map(violation => violation.id)).toEqual([]);
  });

  test(`${name} at 200% text still fits, and its text meets contrast`, async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium", "Text scaling and the contrast measure need Chromium.");
    // A page of its own for each width: the text size, once set, stays with the page.
    for (const width of [320, 1280]) {
      const scaled = await context.newPage();
      await scaled.setViewportSize({ width, height: 900 });
      await scaled.goto(url(name));
      const { blocked } = await applyTextScale(context, scaled, 2);
      expect(blocked, "200% text was applied").toBeNull();
      const seen = await scaled.evaluate(geometry);
      expect(seen.sideways, `no sideways scroll at ${width}px and 200% text`).toBeLessThanOrEqual(0);
      expect(await escapes(scaled)).toEqual([]);
      expect(await clippedText(scaled)).toEqual([]);
      expect(await splitWords(scaled, COLUMN)).toEqual([]);
      await scaled.close();
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(url(name));
    expect(await lowContrast(page)).toEqual([]);
  });
}
