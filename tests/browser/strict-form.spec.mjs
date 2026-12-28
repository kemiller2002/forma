// A strict form, rendered. Two pages compiled under the strict component-first profile from
// compositions/form-sectioned.forma (experiments/strict/form): the default brand, a second brand in French with
// long labels, a long action and a word that cannot break, and a request with groups of choices. Each is loaded as built, with Forma's real stylesheets, and held to the
// rendered invariants of LAY-FORM-SECTIONED version 1 (contracts/layouts), in every browser the suite runs in.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["index", "saved", "request", "visit", "trip", "archive", "plot"];
const WIDTHS = [320, 390, 768, 1280, 1440];
const url = name => `/experiments/strict/form/out/${name}.html`;

// Pure, in the page: what the form looks like, as numbers and names.
const geometry = () => {
  const root = document.querySelector("[data-layout-id]");
  const box = element => { const r = element.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
  // What a conditional has not shown, or is hidden, is not on the page; a disabled button takes no focus.
  const controls = [...root.querySelectorAll("input, select, textarea, button:enabled, a[href]")];
  // A radio the application supplies has no id of its own: it is known by its question.
  const known = control => control.id || (control.type === "radio" ? control.name : "") || control.textContent.trim();
  return {
    claim: [document.querySelectorAll("[data-layout-id]").length, root.getAttribute("data-layout-id"), root.getAttribute("data-layout-version")],
    styled: getComputedStyle(root).display,
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    root: box(root),
    // FS-R1: the label a control is named by, where it sits, and the control it sits by.
    fields: [...root.querySelectorAll("input:not([type=checkbox], [type=radio]), select, textarea")].map(control => {
      // A file question has the question above and the words of its button around it.
      const label = control.labels[0];
      const words = label.querySelector(".forma-field__label") ?? label;
      return { id: control.id, named: control.type === "file" ? control.labels.length - 1 : control.labels.length, label: box(words), control: box(control), paired: control.closest(".forma-form-row") !== null, visible: words.getBoundingClientRect().height > 0 };
    }),
    checks: [...root.querySelectorAll("input[type=checkbox], input[type=radio]")].map(control => ({ id: control.id, named: control.labels.length, row: box(control.labels[0]), spill: control.labels[0].scrollWidth - control.labels[0].clientWidth })),
    groups: [...root.querySelectorAll("fieldset.forma-choice-group")].map(group => ({ id: group.id, legend: box(group.querySelector("legend")), indent: (range => { range.selectNodeContents(group.querySelector("legend")); const [words, row] = [range.getClientRects()[0], group.querySelector("label").getBoundingClientRect()]; return document.dir === "rtl" ? row.right - words.right : words.left - row.left; })(document.createRange()), rows: [...group.querySelectorAll("label")].map(box) })),
    order: controls.map(known),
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
        expect(Math.abs(group.indent), `${group.id}: the question lines up with its choices`).toBeLessThanOrEqual(0.5);
        expect(group.legend.bottom, `${group.id}: the question is above its choices`).toBeLessThanOrEqual(group.rows[0].top + 0.5);
        group.rows.slice(1).forEach((row, index) => expect(row.top, `${group.id}: one choice to a row`).toBeGreaterThanOrEqual(group.rows[index].bottom - 0.5));
      });
      // One column: no field starts beside another, and each region starts below the one before.
      [...seen.fields].sort((a, b) => a.control.top - b.control.top).slice(1).forEach((field, index, rest) => {
        const before = index === 0 ? null : rest[index - 1];
        // Two fields of a pair may stand side by side.
        if (before && !(before.paired && field.paired)) expect(field.label.top, `${field.id} is below ${before.id}`).toBeGreaterThanOrEqual(before.control.bottom - 0.5);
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
      const at = await page.evaluate(() => document.activeElement === document.body ? "" : document.activeElement.id || (document.activeElement.type === "radio" ? document.activeElement.name : "") || document.activeElement.textContent.trim());
      if (at && at !== visited.at(-1)) visited.push(at);
    }
    const expected = seen.order.filter((item, index, all) => visited.includes(item) && all.indexOf(item) === index);
    expect(visited, "focus order is source order").toEqual(expected);
    // A radio group is one stop, not one for each radio; every other control is its own.
    const radios = await page.evaluate(() => [...document.querySelectorAll("input[type=radio]")].map(({ id, name }) => ({ id: id || name, name })));
    const passed = radios.filter(({ id }) => !visited.includes(id)).map(({ id }) => id);
    [...new Set(radios.map(radio => radio.name))].forEach(group => expect(radios.some(({ id, name }) => name === group && visited.includes(id)), `the ${group} group is reached`).toBe(true));
    if (browserName !== "webkit") expect(visited).toEqual(seen.order.filter((item, index, all) => !passed.includes(item) && all.indexOf(item) === index));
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

// After the attack round of 2026-12-27: what marks a required control, a consent's message, the direction of a
// page, and a long action.
test("a required control is marked beside its label, and its name is not changed by the mark", async ({ page }) => {
  await page.goto(url("visit"), { waitUntil: "load" });
  const marked = await page.evaluate(() => [...document.querySelectorAll(".forma-field__label, .forma-choice-group__legend, .forma-checkbox__label")]
    .map(label => [label.textContent.trim(), getComputedStyle(label, "::after").content.includes("*")]));
  expect(marked.filter(([, mark]) => mark).map(([words]) => words)).toEqual(["الاسم الكامل", "المكتب", "نوع الزيارة", "أوافق على سياسة الخصوصية"]);
  expect(marked.filter(([, mark]) => !mark).length).toBe(4);
  await expect(page.getByRole("textbox", { name: "الاسم الكامل", exact: true })).toHaveAttribute("required", "");
  await expect(page.getByRole("checkbox", { name: "أوافق على سياسة الخصوصية", exact: true })).toHaveCount(1);
  await expect(page.getByRole("radiogroup", { name: "نوع الزيارة", exact: true })).toHaveCount(1);
});

test("consent is asked for only when the form is sent without it", async ({ page }) => {
  await page.goto(url("visit"), { waitUntil: "load" });
  await page.getByLabel("الاسم الكامل").fill("سلمى");
  await page.getByLabel("المكتب").selectOption("north");
  await page.getByLabel("طلب جديد").check();
  await expect(page.locator("#visit-consent-error")).toBeHidden();
  await page.getByRole("button", { name: "احجز" }).click();
  await expect(page.locator("#visit-consent-error")).toBeVisible();
  await page.getByRole("checkbox").check();
  await expect(page.locator("#visit-consent-error")).toBeHidden();
});

test("a right-to-left page starts every line at the right", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto(url("visit"), { waitUntil: "load" });
  const seen = await page.evaluate(() => {
    const start = element => { const range = document.createRange(); range.selectNodeContents(element); return range.getBoundingClientRect().right; };
    const edge = document.querySelector("form").getBoundingClientRect().right;
    const [box, words] = [".forma-checkbox__box", ".forma-checkbox__label"].map(name => document.querySelector(name).getBoundingClientRect());
    // The mark of a choice is drawn 1rem from its card's edge and is 1.125rem wide; its words start after it.
    const cards = [...document.querySelectorAll(".forma-choice")].map(card => card.getBoundingClientRect().right - start(card.querySelector("strong")));
    const chevron = getComputedStyle(document.querySelector(".forma-select__indicator"));
    const [select, arrow] = [".forma-select__input", ".forma-select__indicator"].map(name => document.querySelector(name).getBoundingClientRect());
    const [send, cancel] = [...document.querySelectorAll(".forma-actions > *")].map(element => element.getBoundingClientRect());
    return {
      starts: [...document.querySelectorAll("h1, h2, .forma-field__label, legend")].map(element => Math.abs(start(element) - edge)),
      cards, chevron: [chevron.borderRightWidth, chevron.borderLeftWidth],
      box: box.left >= words.right, arrow: arrow.left + arrow.width / 2 < select.left + select.width / 2, order: send.left > cancel.left
    };
  });
  expect(Math.max(...seen.starts), "headings, labels and questions start at the right edge").toBeLessThanOrEqual(1);
  expect(Math.min(...seen.cards), "a choice's words start after its mark").toBeGreaterThanOrEqual(34);
  expect(seen.chevron, "the select's arrow points down, not sideways").toEqual(["2px", "0px"]);
  expect([seen.box, seen.arrow, seen.order]).toEqual([true, true, true]);
});

test("a long word in a link button wraps inside the page, and an ordinary word stays whole", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(url("index"), { waitUntil: "load" });
  const measure = words => page.evaluate(text => {
    const link = document.querySelector("a.forma-button");
    link.textContent = text;
    const range = document.createRange();
    range.selectNodeContents(link);
    return { sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, spill: link.scrollWidth - link.clientWidth, lines: new Set([...range.getClientRects()].map(rect => rect.top)).size, height: link.getBoundingClientRect().height };
  }, words);
  const whole = await measure("Cancel");
  expect(whole).toMatchObject({ sideways: 0, lines: 1 });
  expect(whole.height).toBeGreaterThanOrEqual(44);
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  const long = await measure("Zur Grundstücksverkehrsgenehmigungsübersicht");
  expect([long.sideways, long.spill].every(over => over <= 0)).toBe(true);
  expect(long.lines).toBeGreaterThan(1);
});
