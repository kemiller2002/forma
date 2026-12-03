// WI-0074: the last three requirement-defined P0 components: avatar,
// application shell and progress circle. Each is rendered with its canonical
// pattern and every catalog example at 320, 800 and 1280px and checked with
// axe (WCAG 2.2 AA) in light and dark themes, in right-to-left writing, at
// 200% text and under reduced motion, then for its own contract: the shell's
// three layouts, source order, skip link and 44px navigation targets; the
// ring's geometry against the reported value; and non-text contrast of the
// arc and the avatar border. Runs in Chromium, Firefox and WebKit.
import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const root = process.cwd();
const css = fs.readFileSync(path.join(root, "dist", "all.css"), "utf8");
const pattern = (slug) => fs.readFileSync(path.join(root, "patterns", `${slug}.html`), "utf8");
const entry = async (slug) => (await import(path.join(root, "catalog", "components", `${slug}.mjs`))).default;
const example = async (slug, id) => (await entry(slug)).examples.find((item) => item.id === id).html;
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const SLUGS = ["avatar", "app-shell", "progress-circle"];
const WIDTHS = [320, 800, 1280];
const THEMES = ["light", "dark", "high-contrast", "warm-earth"];

// The application shell's pattern contains the page's own main landmark, so
// the fixture wraps content in a plain div rather than a second main.
const page = (body, { theme = "light", dir = "ltr", rootSize = "" } = {}) => `<!doctype html>
<html lang="en" dir="${dir}" data-forma-theme="${theme}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Forma P0 components fixture</title>
<style>${css}</style><style>html { ${rootSize} } html, body { margin: 0; } body { padding: 1rem; } .fixture { min-inline-size: 0; }</style></head>
<body><div class="fixture">${body}</div></body></html>`;

const all = async (slug) => [pattern(slug), ...(await entry(slug)).examples.map((item) => item.html)].join("\n");

async function noOverflow(p) {
  const size = await p.evaluate(() => ({ viewport: window.innerWidth, scroll: document.documentElement.scrollWidth }));
  expect(size.scroll, "no page-level horizontal overflow").toBeLessThanOrEqual(size.viewport);
}

async function axe(p) {
  const results = await new AxeBuilder({ page: p }).withTags(WCAG).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

const settle = (p) => p.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

// WCAG relative-luminance contrast between two computed colours, in the page.
const contrastScript = `(a, b) => {
  const parse = (value) => value.match(/[\\d.]+/g).slice(0, 3).map(Number);
  const lum = (rgb) => rgb.map((c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const [x, y] = [lum(parse(a)), lum(parse(b))].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}`;

for (const slug of SLUGS) {
  for (const width of WIDTHS) {
    test(`${slug}: pattern and every example fit and pass axe at ${width}px`, async ({ page: p }, testInfo) => {
      await p.setViewportSize({ width, height: 900 });
      await p.setContent(page(await all(slug)));
      await noOverflow(p);
      await axe(p);
      await testInfo.attach(`${slug}-${width}.png`, { body: await p.screenshot({ fullPage: true }), contentType: "image/png" });
    });
  }

  test(`${slug}: dark theme passes axe`, async ({ page: p }) => {
    await p.setViewportSize({ width: 1280, height: 900 });
    await p.setContent(page(await all(slug), { theme: "dark" }));
    await axe(p);
  });

  test(`${slug}: right-to-left writing fits and passes axe`, async ({ page: p }) => {
    await p.setViewportSize({ width: 320, height: 900 });
    await p.setContent(page(await all(slug), { dir: "rtl" }));
    await noOverflow(p);
    await axe(p);
  });

  test(`${slug}: 200% text at 320px does not overflow the page`, async ({ page: p }) => {
    await p.setViewportSize({ width: 320, height: 900 });
    await p.setContent(page(await all(slug), { rootSize: "font-size: 200%;" }));
    await noOverflow(p);
  });

  test(`${slug}: respects reduced motion and defines no animation`, async ({ page: p }) => {
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.setContent(page(await all(slug)));
    await settle(p);
    const moving = await p.evaluate(() => [...document.querySelectorAll(".fixture *")]
      .filter((el) => !el.matches(".forma-skip-link"))
      .map((el) => {
        const s = getComputedStyle(el);
        return { tag: el.getAttribute("class") || el.tagName, animation: s.animationName, durations: s.transitionDuration.split(",").map((value) => parseFloat(value)) };
      })
      .filter((item) => item.animation !== "none" || item.durations.some((value) => value > 0.001)));
    expect(moving).toEqual([]);
  });
}

// Playwright emulates forced colours in Chromium; in Firefox and WebKit the
// same assertions check the non-forced borders and widths, which must hold too.
test("forced colours keep every new component's borders and states", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.setContent(page((await Promise.all(SLUGS.map(all))).join("\n")));
  await p.emulateMedia({ forcedColors: "active" });
  const style = (selector, property) => p.locator(selector).first().evaluate((el, prop) => getComputedStyle(el)[prop], property);
  expect(await style(".forma-avatar", "borderTopStyle")).toBe("solid");
  expect(await style(".forma-app-shell__nav", "borderInlineEndStyle")).toBe("solid");
  expect(await style(".forma-app-shell__header", "borderBottomStyle")).toBe("solid");
  expect(await style(".forma-app-shell__nav a[aria-current='page']", "borderInlineStartWidth")).toBe("4px");
  const [track, arc] = await Promise.all([style(".forma-progress-circle__track", "stroke"), style(".forma-progress-circle__arc", "stroke")]);
  expect(track).not.toBe(arc);
  expect(parseFloat(await style(".forma-progress-circle__arc", "strokeWidth"))).toBeGreaterThan(parseFloat(await style(".forma-progress-circle__track", "strokeWidth")));
});

// --- avatar ---------------------------------------------------------------

test("avatars are square boxes at the three sizes, never shrink, and are named or hidden", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 900 });
  await p.setContent(page(await all("avatar")));
  const boxes = await p.locator(".forma-avatar").evaluateAll((els) => els.map((el) => {
    const { width, height } = el.getBoundingClientRect();
    return { width, height, size: el.dataset.formaSize ?? "default" };
  }));
  const expected = { small: 24, default: 40, large: 64 };
  for (const box of boxes) {
    expect(Math.abs(box.width - box.height), "an avatar is square").toBeLessThan(0.5);
    expect(box.width).toBeCloseTo(expected[box.size], 0);
  }
  await expect(p.getByRole("img", { name: "Marcus Okafor" }).first()).toBeVisible();
  await expect(p.getByRole("img", { name: "5 more reviewers" })).toHaveCount(1);
  await expect(p.getByRole("img", { name: "Priya Raman" }).first()).toBeVisible();
  // Avatars beside a written name are hidden, so the name is read once.
  await expect(p.getByRole("list", { name: "Assignees" }).getByRole("img")).toHaveCount(0);
});

test("a long name beside an avatar wraps and the avatar keeps its size", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 900 });
  await p.setContent(page(await example("avatar", "phone-comment"), { rootSize: "font-size: 200%;" }));
  await noOverflow(p);
  const box = await p.locator(".forma-avatar").boundingBox();
  expect(box.width).toBeCloseTo(80, 0);
});

test("organisation avatars are rounded squares, people are circles", async ({ page: p }) => {
  await p.setContent(page(await example("avatar", "sizes-and-shapes")));
  const radius = (selector) => p.locator(selector).first().evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius));
  expect(await radius(".forma-avatar[data-forma-shape='square']")).toBeLessThan(16);
  expect(await radius(".forma-avatar:not([data-forma-shape])")).toBeGreaterThanOrEqual(12);
});

test("avatar initials meet 4.5:1 and the border meets 3:1 against the page in every theme", async ({ page: p }) => {
  for (const theme of THEMES) {
    await p.setContent(page(await example("avatar", "sizes-and-shapes"), { theme }));
    const ratios = await p.locator(".forma-avatar").first().evaluate((el, script) => {
      const contrast = eval(script);
      const s = getComputedStyle(el);
      return { text: contrast(s.color, s.backgroundColor), border: contrast(s.borderTopColor, getComputedStyle(document.body).backgroundColor) };
    }, contrastScript);
    expect(ratios.text, `${theme} initials`).toBeGreaterThanOrEqual(4.5);
    expect(ratios.border, `${theme} border`).toBeGreaterThanOrEqual(3);
  }
});

test("an avatar group overlaps its members and wraps instead of overflowing", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 900 });
  await p.setContent(page(await example("avatar", "reviewer-group")));
  const boxes = await p.locator(".forma-avatar-group .forma-avatar").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
  expect(boxes[1].left, "members overlap").toBeLessThan(boxes[0].right);
  await p.setContent(page((await example("avatar", "reviewer-group")).repeat(1).replace(/(<li>[\s\S]*<\/li>)/, "$1$1$1"), { rootSize: "font-size: 200%;" }));
  await noOverflow(p);
});

// --- application shell ----------------------------------------------------

const areas = (p) => p.evaluate(() => Object.fromEntries(["header", "alerts", "nav", "main", "rail", "footer"].map((name) => {
  const el = document.querySelector(`.forma-app-shell__${name}`);
  return [name, el ? el.getBoundingClientRect().toJSON() : null];
})));

test("at 1280px navigation, main and rail sit side by side under the header", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.setContent(page(pattern("app-shell")));
  const a = await areas(p);
  expect(a.nav.top).toBeCloseTo(a.main.top, 0);
  expect(a.main.top).toBeCloseTo(a.rail.top, 0);
  expect(a.nav.right).toBeLessThanOrEqual(a.main.left + 1);
  expect(a.main.right).toBeLessThanOrEqual(a.rail.left + 1);
  expect(a.header.bottom).toBeLessThanOrEqual(a.nav.top + 1);
  expect(a.footer.top).toBeGreaterThanOrEqual(a.main.bottom - 1);
  expect(a.alerts.height, "an empty alerts region takes no space").toBe(0);
});

test("from 48 to 64rem the rail moves under the main region", async ({ page: p }) => {
  await p.setViewportSize({ width: 900, height: 800 });
  await p.setContent(page(pattern("app-shell")));
  const a = await areas(p);
  expect(a.nav.top).toBeCloseTo(a.main.top, 0);
  expect(a.rail.top).toBeGreaterThanOrEqual(a.main.bottom - 1);
  expect(a.rail.left).toBeCloseTo(a.main.left, 0);
});

test("below 48rem every region is full width in source order", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 800 });
  await p.setContent(page(pattern("app-shell")));
  const a = await areas(p);
  const order = ["header", "nav", "main", "rail", "footer"];
  for (let i = 1; i < order.length; i += 1) expect(a[order[i]].top, `${order[i]} follows ${order[i - 1]}`).toBeGreaterThanOrEqual(a[order[i - 1]].bottom - 1);
  for (const name of order) expect(a[name].width).toBeCloseTo(a.header.width, 0);
  await noOverflow(p);
});

test("the shell mirrors in right-to-left writing", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.setContent(page(pattern("app-shell"), { dir: "rtl" }));
  const a = await areas(p);
  expect(a.nav.left, "navigation is at the inline start (right)").toBeGreaterThan(a.main.left);
  expect(a.rail.right).toBeLessThanOrEqual(a.main.left + 1);
});

test("a missing rail or navigation takes no space", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.setContent(page(await example("app-shell", "without-rail")));
  const a = await areas(p);
  expect(a.rail).toBeNull();
  expect(a.main.right).toBeCloseTo(a.header.right, 0);
  const noNav = pattern("app-shell").replace(/<nav[\s\S]*?<\/nav>/, "");
  await p.setContent(page(noNav));
  const b = await areas(p);
  expect(b.main.left).toBeCloseTo(b.header.left, 0);
});

test("the alerts region gains space only when it holds a message and is a polite live region", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.setContent(page(await example("app-shell", "alert-present")));
  const alerts = p.getByRole("region", { name: "Notifications" });
  await expect(alerts).toHaveAttribute("aria-live", "polite");
  expect((await alerts.boundingBox()).height).toBeGreaterThan(40);
});

test("the skip link moves focus to the main region and navigation links are 44px", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.setContent(page(pattern("app-shell")));
  await p.keyboard.press("Tab");
  await expect(p.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await p.keyboard.press("Enter");
  await expect(p.locator("main.forma-app-shell__main")).toBeFocused();
  await p.keyboard.press("Tab");
  await expect(p.getByRole("link", { name: "Reports" }), "focus continues after main in source order").not.toBeFocused();
  for (const box of await p.locator(".forma-app-shell__nav a").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))) expect(box).toBeGreaterThanOrEqual(44);
  const current = await p.locator(".forma-app-shell__nav a[aria-current='page']").evaluate((el) => ({ edge: getComputedStyle(el).borderInlineStartWidth, weight: Number(getComputedStyle(el).fontWeight) }));
  expect(current.edge).toBe("4px");
  expect(current.weight).toBeGreaterThanOrEqual(700);
});

test("landmarks are exposed for every region", async ({ page: p }) => {
  await p.setContent(page(pattern("app-shell")));
  await expect(p.getByRole("banner")).toHaveCount(1);
  await expect(p.getByRole("navigation", { name: "Primary" })).toHaveCount(1);
  await expect(p.getByRole("main")).toHaveCount(1);
  await expect(p.getByRole("complementary", { name: "Case details" })).toHaveCount(1);
  await expect(p.getByRole("contentinfo")).toHaveCount(1);
  await expect(p.getByRole("region", { name: "Notifications" })).toHaveCount(1);
});

test("a wide table scrolls inside the main region and never widens the shell", async ({ page: p }) => {
  for (const width of [320, 1280]) {
    await p.setViewportSize({ width, height: 800 });
    await p.setContent(page(await example("app-shell", "wide-content")));
    await noOverflow(p);
    const main = await p.locator(".forma-app-shell__main").boundingBox();
    const shell = await p.locator(".forma-app-shell").boundingBox();
    expect(main.x + main.width).toBeLessThanOrEqual(shell.x + shell.width + 1);
  }
});

test("as the body's direct child the shell fills the viewport so the footer sits at the bottom", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Shell</title><style>${css}</style><style>body { margin: 0; }</style></head><body>${pattern("app-shell")}</body></html>`);
  const footer = await p.locator(".forma-app-shell__footer").boundingBox();
  expect(footer.y + footer.height).toBeCloseTo(800, 0);
});

// --- progress circle ------------------------------------------------------

test("the native progress element is the only progressbar and carries the value", async ({ page: p }) => {
  await p.setContent(page(pattern("progress-circle")));
  const bar = p.getByRole("progressbar", { name: "Syncing mailbox" });
  await expect(bar).toHaveCount(1);
  expect(await bar.evaluate((el) => [el.value, el.max])).toEqual([420, 1000]);
  const hidden = await bar.evaluate((el) => el.getBoundingClientRect().width);
  expect(hidden).toBeLessThanOrEqual(1);
  expect(await p.locator(".forma-progress-circle__ring").getAttribute("aria-hidden")).toBe("true");
});

test("the arc's drawn length equals the reported share and starts at the top", async ({ page: p }) => {
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.setContent(page(await all("progress-circle")));
  const circles = await p.locator(".forma-progress-circle").evaluateAll((els) => els.map((el) => {
    const native = el.querySelector(".forma-progress-circle__native");
    const arc = el.querySelector(".forma-progress-circle__arc");
    const dash = getComputedStyle(arc).strokeDasharray;
    return { indeterminate: native.matches(":indeterminate"), share: native.value / native.max, dash, arcShown: getComputedStyle(arc).display !== "none", cap: getComputedStyle(arc).strokeLinecap };
  }));
  for (const circle of circles) {
    if (circle.indeterminate) {
      expect(circle.arcShown, "no arc when the total is unknown").toBe(false);
      continue;
    }
    const drawn = parseFloat(circle.dash.split(/[ ,]+/)[0]);
    expect(drawn).toBeCloseTo(circle.share * 100, 0);
    expect(circle.cap, "square ends never draw past the value").toBe("butt");
  }
  const rotation = await p.locator(".forma-progress-circle__ring").first().evaluate((el) => getComputedStyle(el).transform);
  expect(rotation, "rotated a quarter turn back so the arc starts at the top").toMatch(/matrix\(\s*0(\.0+)?(e-?\d+)?,\s*-1/);
});

test("the indeterminate circle shows a dashed track and says the total is unknown", async ({ page: p }) => {
  await p.setContent(page(await example("progress-circle", "total-unknown")));
  const track = await p.locator(".forma-progress-circle__track").evaluate((el) => getComputedStyle(el).strokeDasharray);
  expect(track).not.toBe("none");
  await expect(p.locator(".forma-progress-circle__value")).toHaveText("Total not yet known");
  expect(await p.getByRole("progressbar").evaluate((el) => el.matches(":indeterminate"))).toBe(true);
});

test("an application update redraws the ring at once, with no interpolation", async ({ page: p }) => {
  await p.setContent(page(pattern("progress-circle")));
  await p.evaluate(() => {
    document.querySelector(".forma-progress-circle__native").value = 900;
    document.querySelector(".forma-progress-circle__arc").setAttribute("stroke-dasharray", "90 100");
  });
  const dash = await p.locator(".forma-progress-circle__arc").evaluate((el) => getComputedStyle(el).strokeDasharray);
  expect(parseFloat(dash)).toBe(90);
  expect(await p.locator(".forma-progress-circle__arc").evaluate((el) => getComputedStyle(el).transitionDuration)).toMatch(/^0s/);
});

test("the arc meets 3:1 against its track and the page in every theme, and is thicker than the track", async ({ page: p }) => {
  for (const theme of THEMES) {
    await p.setContent(page(pattern("progress-circle"), { theme }));
    const result = await p.locator(".forma-progress-circle").evaluate((el, script) => {
      const contrast = eval(script);
      const arc = getComputedStyle(el.querySelector(".forma-progress-circle__arc"));
      const track = getComputedStyle(el.querySelector(".forma-progress-circle__track"));
      const surface = getComputedStyle(document.body).backgroundColor;
      return { track: contrast(arc.stroke, track.stroke), page: contrast(arc.stroke, surface), arcWidth: parseFloat(arc.strokeWidth), trackWidth: parseFloat(track.strokeWidth) };
    }, contrastScript);
    expect(result.track, `${theme} arc against track`).toBeGreaterThanOrEqual(3);
    expect(result.page, `${theme} arc against page`).toBeGreaterThanOrEqual(3);
    expect(result.arcWidth).toBeGreaterThanOrEqual(2 * result.trackWidth);
  }
});

test("ring sizes are fixed squares and the text wraps beside them at 320px and 200% text", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 900 });
  await p.setContent(page(await all("progress-circle"), { rootSize: "font-size: 200%;" }));
  await noOverflow(p);
  const rings = await p.locator(".forma-progress-circle__ring").evaluateAll((els) => els.map((el) => ({ large: el.closest("[data-forma-size='large']") !== null, ...el.getBoundingClientRect().toJSON() })));
  for (const ring of rings) {
    expect(Math.abs(ring.width - ring.height)).toBeLessThan(0.5);
    expect(ring.width).toBeCloseTo(ring.large ? 128 : 80, 0);
  }
});
