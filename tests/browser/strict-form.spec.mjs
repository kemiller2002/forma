// A strict form, rendered. Two pages compiled under the strict component-first profile from
// compositions/form-sectioned.forma (experiments/strict/form): the default brand, and a second brand in French
// with long labels and a long action. Each is loaded as built, with Forma's real stylesheets, and held to the
// rendered invariants of LAY-FORM-SECTIONED version 1 (contracts/layouts), in every browser the suite runs in.
import { expect, test } from "@playwright/test";

const PAGES = ["index", "saved"];
const WIDTHS = [320, 390, 768, 1280];
const url = name => `/experiments/strict/form/out/${name}.html`;

// Pure, in the page: what the form looks like, as numbers and names.
const geometry = () => {
  const root = document.querySelector("[data-layout-id]");
  const box = element => { const r = element.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
  const controls = [...root.querySelectorAll("input, select, button, a[href]")];
  return {
    claim: [document.querySelectorAll("[data-layout-id]").length, root.getAttribute("data-layout-id"), root.getAttribute("data-layout-version")],
    styled: getComputedStyle(root).display,
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    root: box(root),
    // FS-R1: the label a control is named by, where it sits, and the control it sits by.
    fields: [...root.querySelectorAll("input:not([type=checkbox]), select")].map(control => {
      const label = control.labels[0];
      const words = label.querySelector(".forma-field__label") ?? label;
      return { id: control.id, named: control.labels.length, label: box(words), control: box(control), visible: words.getBoundingClientRect().height > 0 };
    }),
    checks: [...root.querySelectorAll("input[type=checkbox]")].map(control => ({ id: control.id, named: control.labels.length, row: box(control.labels[0]) })),
    order: controls.map(control => control.id || control.textContent.trim()),
    regions: [...root.querySelector("form").children].map(child => ({ tag: child.tagName.toLowerCase(), ...box(child) }))
  };
};

for (const name of PAGES) {
  for (const width of WIDTHS) {
    test(`${name} at ${width}px keeps the sectioned form's rendered invariants`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url(name), { waitUntil: "load" });
      const seen = await page.evaluate(geometry);
      expect(seen.styled, "Forma's stylesheet is applied").toBe("flex");
      expect(seen.claim).toEqual([1, "LAY-FORM-SECTIONED", "1"]);
      // FS-R2: one column inside the measure, and nothing scrolls sideways.
      expect(seen.sideways, "the page does not scroll sideways").toBeLessThanOrEqual(0);
      expect(seen.root.left).toBeGreaterThanOrEqual(0);
      expect(seen.root.right).toBeLessThanOrEqual(width + 0.5);
      seen.fields.forEach(field => {
        expect([field.id, field.named, field.visible], "each control has one visible label").toEqual([field.id, 1, true]);
        expect(field.label.bottom, `${field.id}: the label is above its control`).toBeLessThanOrEqual(field.control.top + 0.5);
        expect(field.control.left, `${field.id}: the control stays in the column`).toBeGreaterThanOrEqual(seen.root.left - 0.5);
        expect(field.control.right, `${field.id}: the control stays in the column`).toBeLessThanOrEqual(seen.root.right + 0.5);
      });
      seen.checks.forEach(check => expect([check.id, check.named]).toEqual([check.id, 1]));
      // One column: no field starts beside another, and each region starts below the one before.
      [...seen.fields].sort((a, b) => a.control.top - b.control.top).slice(1).forEach((field, index, rest) => {
        const before = index === 0 ? null : rest[index - 1];
        if (before) expect(field.label.top, `${field.id} is below ${before.id}`).toBeGreaterThanOrEqual(before.control.bottom - 0.5);
      });
      seen.regions.slice(1).forEach((region, index) => expect(region.top, `${region.tag} follows ${seen.regions[index].tag}`).toBeGreaterThanOrEqual(seen.regions[index].bottom - 0.5));
    });
  }

  test(`${name}: focus moves through the form in source order, and every control is named`, async ({ page, browserName }) => {
    // WebKit leaves links and checkboxes out of the Tab order unless the system setting is on; the order of
    // what it does visit is still checked.
    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto(url(name), { waitUntil: "load" });
    const seen = await page.evaluate(geometry);
    const visited = [];
    for (let step = 0; step < seen.order.length; step += 1) {
      await page.keyboard.press("Tab");
      visited.push(await page.evaluate(() => document.activeElement === document.body ? "" : document.activeElement.id || document.activeElement.textContent.trim()));
    }
    const reached = visited.filter(Boolean);
    const expected = seen.order.filter(item => reached.includes(item));
    expect(reached.slice(0, expected.length), "focus order is source order").toEqual(expected);
    if (browserName !== "webkit") expect(reached).toEqual(seen.order);
    // FS-R1 by the accessibility tree: each control is found by the words of its label.
    const labels = await page.evaluate(() => [...document.querySelectorAll("input, select")].map(control => (control.labels[0].querySelector(".forma-field__label, .forma-checkbox__label") ?? control.labels[0]).textContent.trim()));
    for (const label of labels) await expect(page.getByLabel(label, { exact: true }).first()).toBeVisible();
  });
}
