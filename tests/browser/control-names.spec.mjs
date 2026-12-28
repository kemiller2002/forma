// A control is named by its label's words. Forma's select, checkbox, switch and choice patterns wrap the control and
// its description in one <label>; before 2026-12-23 the description was read as part of the name and then
// again as the description. Each pattern is loaded as shipped and asked for its controls by role and name.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const CASES = [
  ["select", "combobox", "Deployment region", "Choose where this workload will run."],
  ["checkbox", "checkbox", "Record audit events", "Include this action in the audit trail."],
  ["switch", "switch", "Notifications", "Receive operational updates."],
  // The choice card's supporting text was read as part of each option's name until 2.2.0.
  ["choice-group", "radio", "Hybrid", "Cloud and on-premises infrastructure."],
  ["image-choice", "radio", "Spacious layout", "More separation and larger grouping regions."],
  ["multi-choice", "checkbox", "None of these", "Exclusive option"]
];

for (const [pattern, role, name, description] of CASES) {
  test(`${pattern}: the control is named '${name}' and described separately`, async ({ page }) => {
    await page.setContent(`<!doctype html><html lang="en"><body>${readFileSync(`patterns/${pattern}.html`, "utf8")}</body></html>`);
    const control = page.getByRole(role, { name, exact: true });
    await expect(control).toHaveCount(1);
    await expect(control).toHaveAccessibleDescription(description);
    // The label still works as a label: clicking its words reaches the control.
    await page.getByText(name, { exact: true }).click();
    await expect(control).toBeFocused();
  });
}

// What a browser does with a written value, against what the checker says it does (FORMA-P028).
test("a field keeps exactly the written values the checker accepts", async ({ page }) => {
  const { VALUES } = await import("../strict-form.values.mjs");
  await page.setContent(VALUES.map(([type, value], index) => `<input id="v${index}" type="${type}" value="${value}">`).join(""));
  const kept = await page.evaluate(() => [...document.querySelectorAll("input")].map(input => input.value === input.getAttribute("value")));
  expect(VALUES.map(([type, value], index) => [type, value, kept[index]])).toEqual(VALUES);
});
