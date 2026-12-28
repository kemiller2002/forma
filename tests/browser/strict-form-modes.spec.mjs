// A whole strict form page as people with other settings see it: text at twice the size, forced colors, and less
// motion (FCR-R16, FCR-R119, FS-R4). Each compiled page is loaded as built, in every browser the suite runs in.
import { expect, test } from "@playwright/test";

const PAGES = ["index", "saved", "request", "visit", "trip", "archive", "plot"];
const url = name => `/experiments/strict/form/out/${name}.html`;

// Pure, in the page: what does not fit, as names.
const misfits = () => {
  const root = document.querySelector("[data-layout-id]");
  const name = element => element.id || `${element.tagName.toLowerCase()}: ${element.textContent.trim().slice(0, 30)}`;
  const shown = [...root.querySelectorAll("*")].filter(element => element.checkVisibility() && element.getClientRects().length > 0);
  const edge = document.documentElement.clientWidth;
  const read = shown.filter(element => element.matches("h1, h2, p, label, legend, button, a[href], .forma-field__label"));
  return {
    sideways: document.documentElement.scrollWidth - edge,
    outside: shown.filter(element => !element.matches(".forma-visually-hidden, .forma-visually-hidden *")).filter(element => { const box = element.getBoundingClientRect(); return box.width > 1 && (box.right > edge + 0.5 || box.left < -0.5); }).map(name),
    cut: read.filter(element => element.scrollWidth > element.clientWidth + 1 && getComputedStyle(element).display !== "inline").map(name),
    // Two lines of the form never lie over each other: compare what follows with what is above it.
    covered: [...root.querySelectorAll(".forma-field, .forma-choice-group")].filter(element => element.checkVisibility()).flatMap((element, index, all) => index > 0 && !all[index - 1].contains(element) && element.getBoundingClientRect().left < all[index - 1].getBoundingClientRect().right - 0.5 && element.getBoundingClientRect().top < all[index - 1].getBoundingClientRect().bottom - 0.5 ? [name(element)] : []),
    small: [...root.querySelectorAll("button, a.forma-button, select, input:not([type=checkbox], [type=radio], [type=hidden])")].filter(element => element.checkVisibility() && element.getBoundingClientRect().height < 43.5).map(name)
  };
};

const NOTHING = { outside: [], cut: [], covered: [], small: [] };

for (const name of PAGES) {
  for (const width of [320, 390, 1280]) {
    test(`${name} at ${width}px with text at twice the size: nothing is cut off, covered or out of reach`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url(name), { waitUntil: "load" });
      await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
      expect(await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize))).toBeGreaterThanOrEqual(30);
      const { sideways, ...rest } = await page.evaluate(misfits);
      expect(sideways, "the page does not scroll sideways").toBeLessThanOrEqual(0);
      expect(rest).toEqual(NOTHING);
    });
  }

  test(`${name} in forced colors: every control keeps an edge, and a choice made can be told from one not made`, async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "WebKit has no forced colors.");
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto(url(name), { waitUntil: "load" });
    expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
    const seen = await page.evaluate(() => {
      const root = document.querySelector("[data-layout-id]");
      const edge = element => { const style = getComputedStyle(element); return parseFloat(style.borderTopWidth) > 0 && style.borderTopStyle !== "none" && style.borderTopColor !== getComputedStyle(document.body).backgroundColor; };
      const controls = [...root.querySelectorAll("button, a.forma-button, select, textarea, input:not([type=checkbox], [type=radio], [type=hidden])")].filter(element => element.checkVisibility());
      const ticks = [...root.querySelectorAll("input[type=checkbox], input[type=radio]")].filter(element => element.checkVisibility());
      const look = element => [element, element.nextElementSibling, element.closest("label, .forma-choice, .forma-checkbox")].filter(Boolean).flatMap(part => [null, "::before", "::after"].map(pseudo => { const style = getComputedStyle(part, pseudo); return [style.appearance, style.backgroundColor, style.borderColor, style.borderWidth, style.boxShadow, style.opacity, style.scale, style.transform, style.content, style.outlineStyle].join("|"); })).join("/");
      return {
        bare: controls.filter(element => !edge(element)).map(element => element.id || element.textContent.trim()),
        same: ticks.filter(tick => { const native = getComputedStyle(tick).appearance !== "none"; if (native) return false; tick.checked = false; const off = look(tick); tick.checked = true; const on = look(tick); return on === off; }).map(tick => tick.id)
      };
    });
    expect(seen).toEqual({ bare: [], same: [] });
  });

  test(`${name} with less motion: nothing moves`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url(name), { waitUntil: "load" });
    const moving = await page.evaluate(() => {
      const root = document.querySelector("[data-layout-id]");
      const seconds = value => Math.max(...value.split(",").map(part => parseFloat(part) * (part.trim().endsWith("ms") ? 0.001 : 1)));
      const MOVES = /all|transform|translate|scale|rotate|inset|top|left|right|bottom|margin|width|height|size/;
      return [...root.querySelectorAll("*")].flatMap(element => [null, "::before", "::after"].map(pseudo => ({ element, style: getComputedStyle(element, pseudo) })))
        .filter(({ style }) => (seconds(style.transitionDuration) > 0.05 && MOVES.test(style.transitionProperty)) || (style.animationName !== "none" && seconds(style.animationDuration) > 0.05))
        .map(({ element, style }) => `${element.id || element.className}: ${style.transitionProperty} ${style.transitionDuration} ${style.animationName}`);
    });
    expect(moving).toEqual([]);
  });
}
