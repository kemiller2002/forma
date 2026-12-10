import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// forma#224 (WI-0076): the opt-in editorial masthead on a whole marketing
// shell, for two distinct consumer identities built only from Forma's example
// brands and the documented custom properties:
//   - harbor:  example-harbor brand, start alignment, default name, utility region
//   - orchard: example-orchard brand, centered, a tracked uppercase display
//              wordmark in the accent color, utility region
const fixture = "/tests/browser/fixture/editorial-masthead.html";
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const wordmark = {
  "--forma-site-header-name-family": "var(--forma-type-family-display)",
  "--forma-site-header-name-size": "var(--forma-type-size-h2)",
  "--forma-site-header-name-weight": "var(--forma-type-weight-body)",
  "--forma-site-header-name-tracking": "0.16em",
  "--forma-site-header-name-transform": "uppercase",
  "--forma-site-header-name-color": "var(--forma-color-accent-primary)"
};
const identities = {
  harbor: { brand: "example-harbor", align: null, properties: {} },
  orchard: { brand: "example-orchard", align: "center", properties: wordmark }
};

async function open(page, { width, height = 800, theme = "light", identity = "harbor", utility = true }) {
  await page.setViewportSize({ width, height });
  await page.goto(fixture);
  const { brand, align, properties } = identities[identity];
  await page.evaluate(({ theme, brand, align, properties, utility }) => {
    const html = document.documentElement;
    html.setAttribute("data-forma-theme", theme);
    html.setAttribute("data-forma-brand", brand);
    for (const [name, value] of Object.entries(properties)) html.style.setProperty(name, value);
    const header = document.querySelector(".forma-site-header");
    if (align) header.setAttribute("data-forma-align", align);
    if (!utility) header.querySelector(".forma-site-header__utility").remove();
  }, { theme, brand, align, properties, utility });
  // Buttons transition color; measure settled colors.
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished)));
}

const overflow = page => page.evaluate(() =>
  Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth);

const box = locator => locator.boundingBox();

for (const identity of Object.keys(identities)) {
  for (const theme of ["light", "dark"]) {
    for (const width of [320, 390, 768, 1280, 1920]) {
      test(`${identity} ${theme} ${width}px: two bands, utility placement, targets, no overflow, axe`, async ({ page }, testInfo) => {
        await open(page, { width, theme, identity });
        const header = page.locator(".forma-site-header");
        const identityBox = await box(header.locator(".forma-site-header__identity"));
        const utilityBox = await box(header.locator(".forma-site-header__utility"));
        const navBox = await box(header.locator(".forma-site-nav"));
        const innerWidth = await header.locator(".forma-site-header__inner").evaluate(el => {
          const style = getComputedStyle(el);
          return el.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
        });

        expect(await overflow(page), "page scrolls sideways").toBeLessThanOrEqual(1);
        expect(await header.evaluate(el => getComputedStyle(el).position)).not.toBe("sticky");
        // The navigation band is below the identity band and below the utility region.
        expect(navBox.y).toBeGreaterThanOrEqual(identityBox.y + identityBox.height - 1);
        expect(navBox.y).toBeGreaterThanOrEqual(utilityBox.y + utilityBox.height - 1);
        expect(navBox.width, "the navigation band spans the header").toBeGreaterThanOrEqual(innerWidth - 1);
        // A fine rule divides the bands.
        const rule = await header.locator(".forma-site-nav").evaluate(el => {
          const style = getComputedStyle(el);
          return { style: style.borderBlockStartStyle, width: parseFloat(style.borderBlockStartWidth) };
        });
        expect(rule.style).toBe("solid");
        expect(rule.width).toBeGreaterThan(0);
        expect(rule.width).toBeLessThanOrEqual(2);

        if (innerWidth >= 40 * 16) {
          // Wide: the utility region shares the identity band, at its end, without overlap.
          expect(utilityBox.y).toBeLessThan(identityBox.y + identityBox.height);
          expect(utilityBox.x).toBeGreaterThanOrEqual(identityBox.x + identityBox.width - 1);
          const innerBox = await box(header.locator(".forma-site-header__inner"));
          const innerEnd = innerBox.x + innerBox.width - (innerBox.width - innerWidth) / 2;
          expect(Math.abs(utilityBox.x + utilityBox.width - innerEnd)).toBeLessThanOrEqual(1);
          const buttons = await header.locator(".forma-site-header__utility > *").evaluateAll(items => items.map(item => item.getBoundingClientRect().top));
          expect(new Set(buttons.map(Math.round)).size, "utility controls stay on one line beside the identity").toBe(1);
        } else {
          // Narrow: identity, utility, navigation stack in source order.
          expect(utilityBox.y).toBeGreaterThanOrEqual(identityBox.y + identityBox.height - 1);
          expect(utilityBox.width).toBeLessThanOrEqual(innerWidth + 1);
        }

        for (const control of await header.locator("a").all()) {
          await expect(control).toBeVisible();
          const controlBox = await box(control);
          expect(controlBox.height, `${await control.textContent()} is shorter than 44px`).toBeGreaterThanOrEqual(43.5);
          expect(controlBox.x).toBeGreaterThanOrEqual(-1);
          expect(controlBox.x + controlBox.width).toBeLessThanOrEqual(width + 1);
        }
        await expect(header.locator(".forma-site-header__name")).toBeVisible();

        const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
        expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
        await page.screenshot({ path: testInfo.outputPath(`editorial-${identity}-${theme}-${width}.png`) });
      });
    }
  }
}

test("without a utility region no space is reserved for it", async ({ page }) => {
  for (const identity of ["harbor", "orchard"]) {
    for (const width of [390, 1280]) {
      await open(page, { width, identity, utility: false });
      const header = page.locator(".forma-site-header");
      const inner = await box(header.locator(".forma-site-header__inner"));
      const identityBox = await box(header.locator(".forma-site-header__identity"));
      const navBox = await box(header.locator(".forma-site-nav"));
      if (identity === "harbor") {
        // Start alignment: the identity area runs the full width of the navigation band.
        expect(Math.abs(identityBox.width - navBox.width), `${identity} ${width}px`).toBeLessThanOrEqual(1);
      } else {
        // Centered: the identity sits on the page axis, not pushed by an empty column.
        expect(Math.abs(identityBox.x + identityBox.width / 2 - (inner.x + inner.width / 2)), `${identity} ${width}px`).toBeLessThanOrEqual(1);
      }
      expect(await overflow(page)).toBeLessThanOrEqual(1);
    }
  }
});

test("centered alignment keeps the identity on the page axis and centers the navigation", async ({ page }) => {
  await open(page, { width: 1280, identity: "orchard", utility: false });
  const header = page.locator(".forma-site-header");
  const inner = await box(header.locator(".forma-site-header__inner"));
  const name = await box(header.locator(".forma-site-header__name"));
  const list = header.locator(".forma-site-nav__list");
  expect(Math.abs(name.x + name.width / 2 - (inner.x + inner.width / 2))).toBeLessThanOrEqual(2);
  expect(await list.evaluate(el => getComputedStyle(el).justifyContent)).toBe("center");
  // With the default name and the utility region present, the identity still centers.
  await open(page, { width: 1280, identity: "harbor" });
  await page.locator(".forma-site-header").evaluate(el => el.setAttribute("data-forma-align", "center"));
  const centered = await box(page.locator(".forma-site-header__name"));
  const innerAgain = await box(page.locator(".forma-site-header__inner"));
  expect(Math.abs(centered.x + centered.width / 2 - (innerAgain.x + innerAgain.width / 2))).toBeLessThanOrEqual(2);
});

test("name custom properties apply, and default to the compact header's name", async ({ page }) => {
  const read = () => page.locator(".forma-site-header__name").evaluate(el => {
    const style = getComputedStyle(el);
    return {
      family: style.fontFamily, size: style.fontSize, weight: style.fontWeight,
      tracking: style.letterSpacing, transform: style.textTransform, color: style.color
    };
  });
  await open(page, { width: 1280, identity: "harbor" });
  const editorialDefault = await read();
  await page.locator(".forma-site-header").evaluate(el => el.removeAttribute("data-forma-variant"));
  const compact = await read();
  expect(editorialDefault).toEqual(compact);

  await open(page, { width: 1280, identity: "orchard" });
  const styled = await read();
  const expected = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.cssText = "font-family: var(--forma-type-family-display); font-size: var(--forma-type-size-h2); font-weight: var(--forma-type-weight-body); color: var(--forma-color-accent-primary)";
    document.querySelector(".forma-site-header__brand").append(probe);
    const style = getComputedStyle(probe);
    const result = { family: style.fontFamily, size: style.fontSize, weight: style.fontWeight, color: style.color };
    probe.remove();
    return result;
  });
  expect(styled.family).toBe(expected.family);
  expect(styled.size).toBe(expected.size);
  expect(styled.weight).toBe(expected.weight);
  expect(styled.color).toBe(expected.color);
  expect(styled.transform).toBe("uppercase");
  expect(parseFloat(styled.tracking)).toBeCloseTo(parseFloat(styled.size) * 0.16, 1);
  expect(parseFloat(styled.size)).toBeGreaterThan(parseFloat(editorialDefault.size) * 1.5);
});

test("keyboard order follows the source and focus is visible and unobscured", async ({ page }) => {
  for (const identity of ["harbor", "orchard"]) {
    await open(page, { width: 1280, identity });
    const names = [];
    await page.keyboard.press("Tab"); // skip link
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press("Tab");
      const state = await page.evaluate(() => {
        const el = document.activeElement;
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        return { name: el.textContent.trim(), outline: style.outlineStyle, width: parseFloat(style.outlineWidth), unobscured: el === hit || el.contains(hit) };
      });
      expect(state.outline, state.name).toBe("solid");
      expect(state.width).toBeGreaterThanOrEqual(2);
      expect(state.unobscured, `${state.name} is covered`).toBe(true);
      names.push(state.name);
    }
    expect(names).toEqual(["The Meridian Review", "Search", "Subscribe", "Current issue", "Essays", "Places", "Archive", "About"]);
  }
});

test("the masthead scrolls away and anchored targets land at the top, unobscured", async ({ page }) => {
  await open(page, { width: 1280, height: 700 });
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingBlockStart)).toBe("auto");
  await page.locator('.forma-site-nav__link[href="#about"]').click();
  await expect(page).toHaveURL(/#about$/);
  const header = await box(page.locator(".forma-site-header"));
  const heading = await box(page.locator("#about-title"));
  expect(header.y + header.height, "the masthead scrolled away").toBeLessThanOrEqual(heading.y + 1);
  expect(heading.y).toBeGreaterThanOrEqual(0);
  // The compact header keeps its sticky behavior and scroll padding on the same page.
  await page.locator(".forma-site-header").evaluate(el => el.removeAttribute("data-forma-variant"));
  expect(await page.locator(".forma-site-header").evaluate(el => getComputedStyle(el).position)).toBe("sticky");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingBlockStart)).toBe("96px");
});

test("forced colors keep the band rule and utility controls delineated", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await open(page, { width: 1280, identity: "orchard" });
  const rule = await page.locator(".forma-site-nav").evaluate(el => getComputedStyle(el).borderBlockStartStyle);
  expect(rule).toBe("solid");
  for (const control of await page.locator(".forma-site-header__utility > a").all()) {
    expect(await control.evaluate(el => getComputedStyle(el).borderTopStyle)).toBe("solid");
  }
  const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test("reduced motion removes utility control transitions, and print drops the utility region", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, { width: 1280 });
  const durations = await page.locator(".forma-site-header__utility > a").evaluateAll(items => items.map(item => getComputedStyle(item).transitionDuration));
  // Core Forma foundations clamp durations to 0.01ms (an earlier-layer !important).
  for (const duration of durations) expect(duration.split(",").every(part => parseFloat(part) * (part.trim().endsWith("ms") ? 1 : 1000) < 1)).toBe(true);
  await page.emulateMedia({ media: "print" });
  expect(await page.locator(".forma-site-header__utility").evaluate(el => getComputedStyle(el).display)).toBe("none");
});

test("right-to-left mirrors the bands without reordering", async ({ page }) => {
  await open(page, { width: 1280 });
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  const identityBox = await box(page.locator(".forma-site-header__identity"));
  const utilityBox = await box(page.locator(".forma-site-header__utility"));
  expect(utilityBox.x + utilityBox.width).toBeLessThanOrEqual(identityBox.x + 1);
  expect(await overflow(page)).toBeLessThanOrEqual(1);
});
