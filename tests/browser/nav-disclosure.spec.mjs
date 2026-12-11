import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// forma#229 (WI-0078): the opt-in collapsible site navigation. Two consumer
// compositions, both without script:
//   - compact:   the default header with a brand mark, tagline and action link
//   - editorial: a centered editorial masthead (1.4.0) whose utility region
//                holds the theme choice control (1.5.0)
// Below a 48rem header width the toggle is shown and the list is collapsed
// until opened; from 48rem the toggle is hidden and the list always shown.
const fixtures = {
  compact: "/tests/browser/fixture/nav-disclosure.html",
  editorial: "/tests/browser/fixture/nav-disclosure-editorial.html"
};
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const threshold = 48 * 16;

async function open(page, { width, height = 800, fixture = "compact", theme = "light" }) {
  await page.setViewportSize({ width, height });
  await page.goto(fixtures[fixture]);
  if (theme !== "light") await page.evaluate(theme => document.documentElement.setAttribute("data-forma-theme", theme), theme);
}

const overflow = page => page.evaluate(() =>
  Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth);

// The header's container width decides the mode, not the viewport.
const headerWidth = page => page.locator(".forma-site-header").evaluate(el => el.clientWidth);

// Whether a link is actually rendered: a box, visibility, and the link itself
// under its own center. Playwright's toBeVisible() is not enough here: in
// WebKit it does not consult rendering for <details> and reports everything
// inside a closed one as hidden, even when ::details-content is forced visible
// (it skips checkVisibility() on WebKit and applies a closed-details heuristic).
// Runs through locator evaluation, so it also works with page scripts disabled.
const rendered = locator => locator.evaluate(el => {
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0 || getComputedStyle(el).visibility !== "visible") return false;
  const hit = el.ownerDocument.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  return el === hit || el.contains(hit);
});

async function expectShown(locator, shown = true) {
  await expect.poll(() => rendered(locator), { message: `${await locator.textContent()} should${shown ? "" : " not"} be rendered` }).toBe(shown);
}

const linkNames = page => page.locator(".forma-site-nav__link").evaluateAll(links => links.map(link => link.textContent.trim()));

async function expectTargets(page, selector, width) {
  for (const control of await page.locator(selector).all()) {
    if (!(await control.isVisible())) continue;
    const box = await control.boundingBox();
    const name = (await control.textContent()).trim();
    expect(box.height, `${name} is shorter than 44px`).toBeGreaterThanOrEqual(43.5);
    expect(box.width, `${name} is narrower than 44px`).toBeGreaterThanOrEqual(43.5);
    expect(box.x, `${name} starts off screen`).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width, `${name} ends off screen`).toBeLessThanOrEqual(width + 1);
  }
}

for (const fixture of Object.keys(fixtures)) {
  for (const theme of ["light", "dark"]) {
    for (const width of [320, 390, 767]) {
      test(`${fixture} ${theme} ${width}px: one row, collapsed, opens below the row; targets, no overflow, axe`, async ({ page }, testInfo) => {
        await open(page, { width, fixture, theme });
        expect(await headerWidth(page)).toBeLessThan(threshold);
        const header = page.locator(".forma-site-header");
        const toggle = page.locator(".forma-site-nav__toggle");
        const identity = await header.locator(".forma-site-header__identity").boundingBox();

        await expect(toggle).toBeVisible();
        await expect(page.locator(".forma-site-nav__link").first()).toBeHidden();
        await expectShown(page.locator(".forma-site-nav__link").first(), false);
        const closed = await header.boundingBox();
        expect(closed.height, "the collapsed masthead is one row").toBeLessThanOrEqual(80);
        // The toggle shares the identity row, at its inline end.
        const toggleBox = await toggle.boundingBox();
        expect(toggleBox.y).toBeLessThan(identity.y + identity.height);
        expect(toggleBox.x).toBeGreaterThanOrEqual(identity.x + identity.width - 1);
        expect(await overflow(page), "page scrolls sideways").toBeLessThanOrEqual(1);
        await expectTargets(page, ".forma-site-header a:visible, .forma-site-nav__toggle, .forma-theme-choice__input", width);
        let results = await new AxeBuilder({ page }).withTags(wcag).analyze();
        expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
        await page.screenshot({ path: testInfo.outputPath(`nav-${fixture}-${theme}-${width}-closed.png`) });

        await toggle.click();
        await expect(page.locator(".forma-site-nav__disclosure")).toHaveAttribute("open", "");
        const list = await page.locator(".forma-site-nav__list").boundingBox();
        const opened = await header.boundingBox();
        const innerWidth = await header.locator(".forma-site-header__inner").evaluate(el => {
          const style = getComputedStyle(el);
          return el.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
        });
        // The panel is in flow below the row, takes the full header width and
        // pushes the page down (no overlay).
        expect(list.y).toBeGreaterThanOrEqual(toggleBox.y + toggleBox.height - 1);
        expect(list.width).toBeGreaterThanOrEqual(innerWidth - 1);
        expect(opened.height).toBeGreaterThan(closed.height + list.height - 2);
        const main = await page.locator("main").boundingBox();
        expect(main.y).toBeGreaterThanOrEqual(opened.y + opened.height - 1);
        for (const link of await page.locator(".forma-site-nav__link").all()) {
          await expect(link).toBeVisible();
          await expectShown(link);
          const box = await link.boundingBox();
          expect(box.width, "each destination takes the panel width").toBeGreaterThanOrEqual(list.width - 1);
        }
        await expectTargets(page, ".forma-site-header a, .forma-site-nav__toggle", width);
        expect(await overflow(page)).toBeLessThanOrEqual(1);
        results = await new AxeBuilder({ page }).withTags(wcag).analyze();
        expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
        await page.screenshot({ path: testInfo.outputPath(`nav-${fixture}-${theme}-${width}-open.png`) });

        await toggle.click();
        await expect(page.locator(".forma-site-nav__link").first()).toBeHidden();
      });
    }

    for (const width of [768, 1024, 1280, 1920]) {
      test(`${fixture} ${theme} ${width}px: the list is always shown and the toggle hidden`, async ({ page }, testInfo) => {
        await open(page, { width, fixture, theme });
        if ((await headerWidth(page)) < threshold) test.skip(true, "a classic scrollbar leaves the header below 48rem at this viewport");
        await expect(page.locator(".forma-site-nav__toggle")).toBeHidden();
        // Closed (no open attribute) and still shown.
        await expect(page.locator(".forma-site-nav__disclosure")).not.toHaveAttribute("open", /.*/);
        for (const link of await page.locator(".forma-site-nav__link").all()) await expectShown(link);
        await expectTargets(page, ".forma-site-header a", width);
        expect(await overflow(page)).toBeLessThanOrEqual(1);
        const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
        expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
        await page.screenshot({ path: testInfo.outputPath(`nav-${fixture}-${theme}-${width}.png`) });
      });
    }
  }
}

test("from 48rem the opted-in header lays out exactly as the same header without the opt-in", async ({ page }) => {
  for (const fixture of Object.keys(fixtures)) {
    for (const width of [800, 1280]) {
      await open(page, { width, fixture });
      const geometry = () => page.locator(".forma-site-header").evaluate(header => {
        const boxes = [header, ...header.querySelectorAll(".forma-site-header__inner, .forma-site-header__identity, .forma-site-header__utility, .forma-site-nav, .forma-site-nav__list, a, select")];
        return boxes.map(el => {
          const r = el.getBoundingClientRect();
          return [el.className, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(" ");
        });
      });
      const opted = await geometry();
      // The 1.5.0 markup: no attribute, the list directly in the nav.
      await page.evaluate(() => {
        const header = document.querySelector(".forma-site-header");
        header.removeAttribute("data-forma-nav");
        const details = header.querySelector(".forma-site-nav__disclosure");
        details.replaceWith(details.querySelector(".forma-site-nav__list"));
      });
      expect(await geometry(), `${fixture} ${width}px`).toEqual(opted);
    }
  }
});

test("a header without the opt-in is unchanged: a details in the nav stays a plain native disclosure and the list wraps", async ({ page }) => {
  await open(page, { width: 390 });
  await page.evaluate(() => document.querySelector(".forma-site-header").removeAttribute("data-forma-nav"));
  const inner = page.locator(".forma-site-header__inner");
  expect(await inner.evaluate(el => getComputedStyle(el).display)).toBe("flex");
  // No Forma toggle styling applies without the attribute.
  const toggle = await page.locator(".forma-site-nav__toggle").evaluate(el => {
    const style = getComputedStyle(el);
    return { display: style.display, border: style.borderTopStyle, height: el.getBoundingClientRect().height };
  });
  expect(toggle.display).toBe("list-item");
  expect(toggle.border).toBe("none");
  expect(toggle.height, "no 44px toggle target without the opt-in").toBeLessThan(40);
  // The 1.5.0 markup at a phone width: every link shown, wrapping.
  await page.evaluate(() => {
    const details = document.querySelector(".forma-site-nav__disclosure");
    details.replaceWith(details.querySelector(".forma-site-nav__list"));
  });
  for (const link of await page.locator(".forma-site-nav__link").all()) await expect(link).toBeVisible();
  expect(await page.locator(".forma-site-nav__list").evaluate(el => getComputedStyle(el).flexWrap)).toBe("wrap");
  expect(await page.locator(".forma-site-nav__list").evaluate(el => getComputedStyle(el).flexDirection)).toBe("row");
});

test("keyboard: focus order follows the source; Enter and Space toggle the summary; focus is visible", async ({ page }) => {
  for (const fixture of Object.keys(fixtures)) {
    await open(page, { width: 390, fixture });
    const focused = () => page.evaluate(() => {
      const el = document.activeElement;
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return { name: el.textContent.trim().split("\n")[0].trim(), tag: el.tagName, outline: style.outlineStyle, width: parseFloat(style.outlineWidth), unobscured: el === hit || el.contains(hit) };
    });
    await page.keyboard.press("Tab"); // skip link
    await page.keyboard.press("Tab"); // brand
    if (fixture === "editorial") await page.keyboard.press("Tab"); // theme choice
    await page.keyboard.press("Tab");
    let state = await focused();
    expect(state.tag, fixture).toBe("SUMMARY");
    expect(state.outline).toBe("solid");
    expect(state.width).toBeGreaterThanOrEqual(2);
    expect(state.unobscured).toBe(true);

    await page.keyboard.press("Enter");
    await expect(page.locator(".forma-site-nav__disclosure")).toHaveAttribute("open", "");
    await expect(page.locator(".forma-site-nav__toggle")).toBeFocused();
    const expected = await linkNames(page);
    const names = [];
    for (let i = 0; i < expected.length; i += 1) {
      await page.keyboard.press("Tab");
      state = await focused();
      expect(state.outline, state.name).toBe("solid");
      expect(state.unobscured, `${state.name} is covered`).toBe(true);
      names.push(state.name);
    }
    expect(names).toEqual(expected);

    await page.keyboard.press("Shift+Tab");
    for (let i = 1; i < expected.length; i += 1) await page.keyboard.press("Shift+Tab");
    await expect(page.locator(".forma-site-nav__toggle")).toBeFocused();
    await page.keyboard.press("Space");
    await expect(page.locator(".forma-site-nav__disclosure")).not.toHaveAttribute("open", /.*/);
    await expectShown(page.locator(".forma-site-nav__link").first(), false);
    // Closed, the links are out of the tab order: the next stop is the first
    // link in main. (Each fixture has one. With nothing focusable after the
    // navigation, Tab leaves the page, and Firefox then keeps
    // document.activeElement on the toggle while Chromium reports body.)
    await page.keyboard.press("Tab");
    const next = await page.evaluate(() => {
      const el = document.activeElement;
      return `${el.tagName} ${el.textContent.trim().slice(0, 40)}`;
    });
    expect(next, fixture).toBe(`A ${await page.locator("main a").first().textContent()}`);
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press(" ");
    await expect(page.locator(".forma-site-nav__disclosure")).toHaveAttribute("open", "");
  }
});

test("wide: the links stay in the tab order with the disclosure closed", async ({ page }) => {
  await open(page, { width: 1280 });
  await page.keyboard.press("Tab"); // skip link
  await page.keyboard.press("Tab"); // brand
  const names = [];
  for (let i = 0; i < 5; i += 1) {
    await page.keyboard.press("Tab");
    names.push(await page.evaluate(() => document.activeElement.textContent.trim()));
  }
  expect(names).toEqual(await linkNames(page));
});

test("the expanded state and the links are exposed to assistive technology", async ({ page, browserName }) => {
  await open(page, { width: 390 });
  const toggle = page.getByRole("group").getByText("Menu");
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await expect(page.locator(".forma-site-nav__toggle")).toHaveAccessibleName("Menu");
  await expect(page.getByRole("link", { name: "Product", exact: true })).toBeHidden();
  await toggle.click();
  await expect(page.getByRole("link", { name: "Product", exact: true })).toBeVisible();
  await expect(page.locator(".forma-site-nav__link[aria-current=page]")).toHaveText("Overview");
  if (browserName === "chromium") {
    // The browser's own accessibility tree (Chromium DevTools protocol).
    const tree = async () => {
      const client = await page.context().newCDPSession(page);
      const { nodes } = await client.send("Accessibility.getFullAXTree");
      await client.detach();
      return nodes.filter(node => !node.ignored);
    };
    let nodes = await tree();
    const summary = nodes.find(node => node.name?.value === "Menu");
    expect(summary.properties.find(p => p.name === "expanded")?.value.value).toBe(true);
    await page.locator(".forma-site-nav__toggle").click();
    nodes = await tree();
    expect(nodes.find(node => node.name?.value === "Menu").properties.find(p => p.name === "expanded")?.value.value).toBe(false);
    expect(nodes.some(node => node.role?.value === "link" && node.name?.value === "Product")).toBe(false);
    // Wide, the closed disclosure's links are in the tree.
    await page.setViewportSize({ width: 1280, height: 800 });
    nodes = await tree();
    expect(nodes.some(node => node.role?.value === "link" && node.name?.value === "Product")).toBe(true);
  }
});

test("the current page keeps its non-color rule in the open panel", async ({ page }) => {
  await open(page, { width: 390 });
  await page.locator(".forma-site-nav__toggle").click();
  const rule = await page.locator(".forma-site-nav__link[aria-current=page]").evaluate(el => {
    const style = getComputedStyle(el);
    return { style: style.borderBottomStyle, width: parseFloat(style.borderBottomWidth), color: style.borderBottomColor };
  });
  const other = await page.locator(".forma-site-nav__link").nth(1).evaluate(el => getComputedStyle(el).borderBottomColor);
  expect(rule.style).toBe("solid");
  expect(rule.width).toBeGreaterThanOrEqual(2);
  expect(rule.color).not.toBe(other);
});

test("forced colors: the toggle stays delineated and the current link uses Highlight", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await open(page, { width: 390 });
  const toggle = page.locator(".forma-site-nav__toggle");
  expect(await toggle.evaluate(el => getComputedStyle(el).borderTopStyle)).toBe("solid");
  await toggle.click();
  const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test("print drops the navigation, toggle included", async ({ page }) => {
  await open(page, { width: 390 });
  await page.emulateMedia({ media: "print" });
  expect(await page.locator(".forma-site-nav").evaluate(el => getComputedStyle(el).display)).toBe("none");
});

test("right-to-left mirrors the row without reordering", async ({ page }) => {
  await open(page, { width: 390 });
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  const identity = await page.locator(".forma-site-header__identity").boundingBox();
  const toggle = await page.locator(".forma-site-nav__toggle").boundingBox();
  expect(toggle.x + toggle.width).toBeLessThanOrEqual(identity.x + 1);
  expect(await overflow(page)).toBeLessThanOrEqual(1);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const fixture of Object.keys(fixtures)) {
    test(`${fixture}: the disclosure opens and closes natively, by pointer and keyboard`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 800 });
      await page.goto(fixtures[fixture]);
      const toggle = page.locator(".forma-site-nav__toggle");
      const first = page.locator(".forma-site-nav__link").first();
      await expect(toggle).toBeVisible();
      await expect(first).toBeHidden();
      await expectShown(first, false);
      await toggle.click();
      await expectShown(first);
      await toggle.click();
      await expectShown(first, false);
      await toggle.focus();
      await page.keyboard.press("Enter");
      await expectShown(first);
      await page.keyboard.press("Space");
      await expectShown(first, false);
      // Locator evaluation runs in the automation's own world, which works with page scripts disabled.
      expect(await page.locator("html").evaluate(html => html.scrollWidth - html.clientWidth)).toBeLessThanOrEqual(1);

      await page.setViewportSize({ width: 1280, height: 800 });
      await expect(toggle).toBeHidden();
      await expectShown(first);
    });
  }
});
