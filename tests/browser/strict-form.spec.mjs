// A strict form, rendered. Two pages compiled under the strict component-first profile from
// compositions/form-sectioned.forma (experiments/strict/form): the default brand, a second brand in French with
// long labels, a long action and a word that cannot break, and a request with groups of choices. Each is loaded as built, with Forma's real stylesheets, and held to the
// rendered invariants of LAY-FORM-SECTIONED version 1 (contracts/layouts), in every browser the suite runs in.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["index", "saved", "request"];
const WIDTHS = [320, 390, 768, 1280, 1440];
const url = name => `/experiments/strict/form/out/${name}.html`;

// Pure, in the page: what the form looks like, as numbers and names.
const geometry = () => {
  const root = document.querySelector("[data-layout-id]");
  const box = element => { const r = element.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
  const controls = [...root.querySelectorAll("input, select, textarea, button, a[href]")];
  return {
    claim: [document.querySelectorAll("[data-layout-id]").length, root.getAttribute("data-layout-id"), root.getAttribute("data-layout-version")],
    styled: getComputedStyle(root).display,
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    root: box(root),
    // FS-R1: the label a control is named by, where it sits, and the control it sits by.
    fields: [...root.querySelectorAll("input:not([type=checkbox], [type=radio]), select, textarea")].map(control => {
      const label = control.labels[0];
      const words = label.querySelector(".forma-field__label") ?? label;
      return { id: control.id, named: control.labels.length, label: box(words), control: box(control), visible: words.getBoundingClientRect().height > 0 };
    }),
    checks: [...root.querySelectorAll("input[type=checkbox], input[type=radio]")].map(control => ({ id: control.id, named: control.labels.length, row: box(control.labels[0]), spill: control.labels[0].scrollWidth - control.labels[0].clientWidth })),
    groups: [...root.querySelectorAll("fieldset")].map(group => ({ id: group.id, legend: box(group.querySelector("legend")), wordsAt: (range => { range.selectNodeContents(group.querySelector("legend")); return range.getClientRects()[0].left; })(document.createRange()), rows: [...group.querySelectorAll("label")].map(box) })),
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
      seen.checks.forEach(check => {
        expect([check.id, check.named]).toEqual([check.id, 1]);
        expect(check.row.right, `${check.id}: the row stays in the column`).toBeLessThanOrEqual(seen.root.right + 0.5);
        expect(check.spill, `${check.id}: its words stay in the row`).toBeLessThanOrEqual(1);
      });
      // A group's question is above its choices, which are one below another.
      seen.groups.forEach(group => {
        expect(Math.abs(group.wordsAt - group.rows[0].left), `${group.id}: the question lines up with its choices`).toBeLessThanOrEqual(0.5);
        expect(group.legend.bottom, `${group.id}: the question is above its choices`).toBeLessThanOrEqual(group.rows[0].top + 0.5);
        group.rows.slice(1).forEach((row, index) => expect(row.top, `${group.id}: one choice to a row`).toBeGreaterThanOrEqual(group.rows[index].bottom - 0.5));
      });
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
    // A date field is several stops of one control, so repeats are one visit, and the walk ends at the last control.
    const visited = [];
    for (let step = 0; step < seen.order.length + 12 && visited.at(-1) !== seen.order.at(-1); step += 1) {
      await page.keyboard.press("Tab");
      const at = await page.evaluate(() => document.activeElement === document.body ? "" : document.activeElement.id || document.activeElement.textContent.trim());
      if (at && at !== visited.at(-1)) visited.push(at);
    }
    const expected = seen.order.filter(item => visited.includes(item));
    expect(visited, "focus order is source order").toEqual(expected);
    // A radio group is one stop, not one for each radio; every other control is its own.
    const radios = await page.evaluate(() => [...document.querySelectorAll("input[type=radio]")].map(({ id, name }) => ({ id, name })));
    const passed = radios.filter(({ id }) => !visited.includes(id)).map(({ id }) => id);
    [...new Set(radios.map(radio => radio.name))].forEach(group => expect(radios.some(({ id, name }) => name === group && visited.includes(id)), `the ${group} group is reached`).toBe(true));
    if (browserName !== "webkit") expect(visited).toEqual(seen.order.filter(item => !passed.includes(item)));
    // FS-R1 by the accessibility tree: each control is found by the words of its label.
    const labels = await page.evaluate(() => [...document.querySelectorAll("input, select, textarea")].map(control => (control.labels[0].querySelector(".forma-field__label, .forma-checkbox__label, .forma-choice__content > strong") ?? control.labels[0]).textContent.trim()));
    for (const label of labels) await expect(page.getByLabel(label, { exact: true }).first()).toBeVisible();
  });
}

for (const scheme of ["light", "dark"]) {
  for (const name of PAGES) {
    test(`${name} in ${scheme}: no automatically detectable accessibility violations`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(url(name), { waitUntil: "load" });
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map(violation => `${violation.id}: ${violation.nodes.map(node => node.target).join(" ")}`)).toEqual([]);
    });
  }
}
