import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";

// forma#223 (WI-0077, DF-FORMA-2026-0004): the opt-in theme bootstrap and the
// theme-choice control, in a real browser. Pages are generated here and served
// through request interception so each test controls the exact head, the
// Content-Security-Policy and a deliberately stalled resource; the bootstrap
// itself is the built release asset, served by the test server.
const ASSET = "/build/theme-bootstrap/forma-theme-bootstrap.js";
const source = () => fs.readFileSync(`.${ASSET}`, "utf8");
const manifest = () => JSON.parse(fs.readFileSync("dist/theme-bootstrap.json", "utf8"));
const ORIGIN = "http://127.0.0.1:4173";
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const selectControl = (labels = ["System", "Light", "Dark"], name = "Theme") => `<div class="forma-theme-choice" data-forma-theme-choice hidden>
        <label class="forma-theme-choice__label" for="theme-input">${name}</label>
        <select class="forma-theme-choice__input" id="theme-input">
          <option value="system">${labels[0]}</option>
          <option value="light">${labels[1]}</option>
          <option value="dark">${labels[2]}</option>
        </select>
      </div>`;

const radioControl = () => `<fieldset class="forma-theme-choice" data-forma-theme-choice hidden>
        <legend>Theme</legend>
        <label><input type="radio" name="theme" value="system"> System</label>
        <label><input type="radio" name="theme" value="light"> Light</label>
        <label><input type="radio" name="theme" value="dark"> Dark</label>
      </fieldset>`;

const pageHtml = ({ title = "Page A", bootstrap = "external", csp = null, control = selectControl(), slow = false, next = "/theme-test/b.html", rootAttributes = "" } = {}) => `<!doctype html>
<html lang="en"${rootAttributes}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">${csp ? `
  <meta http-equiv="Content-Security-Policy" content="${csp}">` : ""}
  <title>${title}</title>${bootstrap === "external" ? `
  <script src="${ASSET}"></script>` : bootstrap === "inline" ? `
  <script>${source()}</script>` : ""}
  <link rel="stylesheet" href="/dist/marketing/forma-marketing.css">
</head>
<body class="forma-site" data-forma-layout="marketing">
  <header class="forma-site-header">
    <div class="forma-site-header__inner">
      <div class="forma-site-header__identity"><a class="forma-site-header__brand" href="/theme-test/a.html"><span class="forma-site-header__name">Theme fixture</span></a></div>
      <div class="forma-site-header__utility">
      ${control}
      </div>
    </div>
  </header>${slow ? `
  <script src="/theme-test/slow.js"></script>` : ""}
  <main id="main-content" class="forma-section"><h1>${title}</h1><p><a href="${next}">Next page</a></p></main>
</body>
</html>`;

// Serves generated pages under /theme-test/. `pages` maps a file name to the
// options of document(); a stalled /theme-test/slow.js is released by the
// returned function.
async function serve(context, pages) {
  let release;
  const released = new Promise(resolve => { release = resolve; });
  await context.route("**/theme-test/**", async route => {
    const name = new URL(route.request().url()).pathname.replace("/theme-test/", "");
    if (name === "slow.js") {
      await released;
      return route.fulfill({ contentType: "text/javascript", body: "" });
    }
    const options = pages[name];
    return options ? route.fulfill({ contentType: "text/html; charset=utf-8", body: pageHtml(options) }) : route.fulfill({ status: 404, body: "" });
  });
  return release;
}

// Records, in every document, the root theme at the moment <body> is inserted
// (before any body content exists, so before anything can be painted), and
// the theme and body background in each animation frame from the very first
// (a frame's callbacks run before that frame paints) until three frames have
// rendered a styled body. A frame is "styled" once Forma's tokens apply; an
// unstyled frame paints nothing themed. Engines differ in when the first frame
// runs (Firefox may run one before <head> is parsed; WebKit may run none while
// the parser is stalled), so assertions cover every styled frame recorded.
const recordFirstPaint = () => {
  window.__themeTrace = { bodyInserted: undefined, frames: [] };
  const theme = () => document.documentElement?.getAttribute("data-forma-theme") ?? null;
  new MutationObserver((records, observer) => {
    if (!document.body) return;
    window.__themeTrace.bodyInserted = theme();
    observer.disconnect();
  }).observe(document, { childList: true, subtree: true });
  const frame = () => {
    const root = document.documentElement;
    const styled = Boolean(root) && getComputedStyle(root).getPropertyValue("--forma-color-surface-primary").trim() !== "";
    const body = Boolean(document.body);
    window.__themeTrace.frames.push({ theme: theme(), styled, body, background: styled && body ? getComputedStyle(document.body).backgroundColor : null });
    if (window.__themeTrace.frames.filter(entry => entry.styled && entry.body).length < 3) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};

// Every themed frame, from the first, was in `theme` with `background`, and
// <body> was inserted with the theme already applied.
async function expectPaintedIn(page, theme, background) {
  await page.waitForFunction(() => window.__themeTrace.frames.some(entry => entry.styled && entry.body));
  const { bodyInserted, frames } = await page.evaluate(() => window.__themeTrace);
  expect(bodyInserted).toBe(theme);
  const styled = frames.filter(entry => entry.styled);
  expect(styled.length).toBeGreaterThan(0);
  for (const entry of styled) {
    expect(entry.theme).toBe(theme);
    if (entry.body) expect(entry.background).toBe(background);
  }
}

const storageState = value => ({ cookies: [], origins: value === null ? [] : [{ origin: ORIGIN, localStorage: [{ name: "forma-theme", value }] }] });
const rootTheme = page => page.evaluate(() => document.documentElement.getAttribute("data-forma-theme"));
const bodyBackground = page => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const stored = page => page.evaluate(() => localStorage.getItem("forma-theme"));

// The painted backgrounds of an explicit light and dark page, as references.
async function references(browser) {
  const context = await browser.newContext({ colorScheme: "light" });
  await serve(context, {
    "light.html": { bootstrap: "none", rootAttributes: ' data-forma-theme="light"' },
    "dark.html": { bootstrap: "none", rootAttributes: ' data-forma-theme="dark"' }
  });
  const page = await context.newPage();
  await page.goto("/theme-test/light.html");
  const light = await bodyBackground(page);
  await page.goto("/theme-test/dark.html");
  const dark = await bodyBackground(page);
  await context.close();
  expect(light).not.toBe(dark);
  return { light, dark };
}

const errorsOf = page => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  return errors;
};

test.describe("theme bootstrap", () => {
  test("cold load with a stored choice applies it before first paint and while the body is still parsing", async ({ browser }) => {
    const colors = await references(browser);
    for (const [system, choice] of [["light", "dark"], ["dark", "light"]]) {
      const context = await browser.newContext({ colorScheme: system, storageState: storageState(choice) });
      await context.addInitScript(recordFirstPaint);
      const releaseSlow = await serve(context, { "a.html": { slow: true } });
      const page = await context.newPage();
      const errors = errorsOf(page);

      await page.goto("/theme-test/a.html", { waitUntil: "commit" });
      // The parser is stalled on slow.js at the end of the header: the page can
      // paint the header, never the rest. Whatever paints is in the stored theme.
      await page.waitForFunction(() => document.querySelector(".forma-site-header") !== null);
      expect(await page.evaluate(() => document.querySelector("main"))).toBeNull();
      expect(await rootTheme(page)).toBe(choice);
      expect(await bodyBackground(page)).toBe(colors[choice]);
      const { bodyInserted, frames } = await page.evaluate(() => window.__themeTrace);
      expect(bodyInserted).toBe(choice);
      for (const entry of frames.filter(entry => entry.styled)) expect(entry).toMatchObject({ theme: choice });

      releaseSlow();
      await page.waitForLoadState("load");
      await expectPaintedIn(page, choice, colors[choice]);
      await expect(page.getByRole("combobox", { name: "Theme" })).toHaveValue(choice);
      expect(errors).toEqual([]);
      await context.close();
    }
  });

  test("a choice persists across reload and navigation and is applied before first paint on each page", async ({ browser }) => {
    const colors = await references(browser);
    const context = await browser.newContext({ colorScheme: "light" });
    await context.addInitScript(recordFirstPaint);
    await serve(context, { "a.html": { title: "Page A", next: "/theme-test/b.html" }, "b.html": { title: "Page B", next: "/theme-test/a.html" } });
    const page = await context.newPage();

    await page.goto("/theme-test/a.html");
    const theme = page.getByRole("combobox", { name: "Theme" });
    await expect(theme).toHaveValue("system");
    expect(await rootTheme(page)).toBeNull();

    await theme.selectOption("dark");
    expect(await rootTheme(page)).toBe("dark");
    expect(await stored(page)).toBe("dark");
    expect(await bodyBackground(page)).toBe(colors.dark);

    await page.reload();
    await expectPaintedIn(page, "dark", colors.dark);
    await expect(theme).toHaveValue("dark");

    await page.getByRole("link", { name: "Next page" }).click();
    await expect(page).toHaveTitle("Page B");
    await expectPaintedIn(page, "dark", colors.dark);
    await expect(page.getByRole("combobox", { name: "Theme" })).toHaveValue("dark");

    // Returning to System removes the override and the stored key.
    await page.getByRole("combobox", { name: "Theme" }).selectOption("system");
    expect(await rootTheme(page)).toBeNull();
    expect(await stored(page)).toBeNull();
    await page.reload();
    await expectPaintedIn(page, null, colors.light);
    await context.close();
  });

  test("storage that throws or refuses writes is harmless: the choice still applies to the page and nothing errors", async ({ browser }) => {
    const blockers = {
      "localStorage getter throws": () => Object.defineProperty(window, "localStorage", { configurable: true, get() { throw new DOMException("blocked", "SecurityError"); } }),
      "writes throw": () => { Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); }; }
    };
    for (const [name, blocker] of Object.entries(blockers)) {
      const context = await browser.newContext({ colorScheme: "light" });
      await context.addInitScript(blocker);
      await serve(context, { "a.html": {} });
      const page = await context.newPage();
      const errors = errorsOf(page);
      await page.goto("/theme-test/a.html");
      const theme = page.getByRole("combobox", { name: "Theme" });
      await expect(theme, name).toBeVisible();
      await theme.selectOption("dark");
      expect(await rootTheme(page), name).toBe("dark");
      await page.reload();
      expect(await rootTheme(page), name).toBeNull();
      await expect(theme, name).toHaveValue("system");
      expect(errors, name).toEqual([]);
      await context.close();
    }
  });

  test("the select is operable from the keyboard alone", async ({ page }) => {
    await serve(page.context(), { "a.html": { control: selectControl(), next: "#main-content" } });
    await page.goto("/theme-test/a.html");
    await page.keyboard.press("Tab"); // brand link
    await page.keyboard.press("Tab");
    const theme = page.getByRole("combobox", { name: "Theme" });
    await expect(theme).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(theme).toHaveValue("light");
    expect(await rootTheme(page)).toBe("light");
    await page.keyboard.press("ArrowDown");
    await expect(theme).toHaveValue("dark");
    expect(await rootTheme(page)).toBe("dark");
    await page.reload();
    expect(await rootTheme(page)).toBe("dark");
  });

  test("a radio group inside the control is kept in step and operable with arrow keys", async ({ page }) => {
    await serve(page.context(), { "a.html": { control: radioControl() } });
    await page.goto("/theme-test/a.html");
    const group = page.getByRole("group", { name: "Theme" });
    await expect(group).toBeVisible();
    await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
    await page.getByRole("radio", { name: "System" }).focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("radio", { name: "Light" })).toBeChecked();
    expect(await rootTheme(page)).toBe("light");
    await page.reload();
    await expect(page.getByRole("radio", { name: "Light" })).toBeChecked();
  });

  test("the enabled control has an accessible name, announces its state and passes axe in both themes", async ({ page }) => {
    await serve(page.context(), { "a.html": { control: selectControl(["Match my device", "Daylight", "Nightfall"], "Appearance") } });
    await page.goto("/theme-test/a.html");
    const theme = page.getByRole("combobox", { name: "Appearance" });
    await expect(theme).toBeVisible();
    for (const [value, label] of [["light", "Daylight"], ["dark", "Nightfall"]]) {
      await theme.selectOption(value);
      const snapshot = await page.locator(".forma-theme-choice").ariaSnapshot();
      expect(snapshot).toContain('combobox "Appearance"');
      expect(snapshot).toContain(`option "${label}" [selected]`);
      const results = await new AxeBuilder({ page }).include(".forma-site-header").withTags(wcag).analyze();
      expect(results.violations.map(violation => violation.id), value).toEqual([]);
      // The native control follows the explicit theme, not the operating system.
      expect(await theme.evaluate(element => getComputedStyle(element).colorScheme)).toBe(value);
    }
  });

  test("inline in the page under a Content-Security-Policy that allows only its published hash", async ({ browser }) => {
    const { csp } = manifest();
    for (const [policy, applied] of [[csp, true], ["'sha256-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='", false]]) {
      const context = await browser.newContext({ storageState: storageState("dark") });
      await serve(context, { "a.html": { bootstrap: "inline", csp: `default-src 'self'; script-src ${policy}; style-src 'self'` } });
      const page = await context.newPage();
      await page.goto("/theme-test/a.html");
      expect(await rootTheme(page), policy).toBe(applied ? "dark" : null);
      await expect(page.locator(".forma-theme-choice"), policy).toBeVisible({ visible: applied });
      await context.close();
    }
  });

  test("without script the operating-system preference applies and no control is shown", async ({ browser }) => {
    const colors = await references(browser);
    for (const system of ["light", "dark"]) {
      // No stored state and no request interception: Playwright seeds storage
      // and routes through page script, which Firefox cannot run with
      // JavaScript disabled. Without script nothing reads storage anyway.
      const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: system });
      const page = await context.newPage();
      await page.goto("/tests/browser/fixture/theme-choice.html");
      await expect(page.locator(".forma-theme-choice")).toBeHidden();
      await expect(page.getByRole("combobox")).toHaveCount(0);
      const painted = await page.locator("body").evaluate(body => [body.ownerDocument.documentElement.getAttribute("data-forma-theme"), getComputedStyle(body).backgroundColor]);
      expect(painted).toEqual([null, colors[system]]);
      await context.close();
    }
  });
});
