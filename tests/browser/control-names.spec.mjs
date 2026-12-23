// A control is named by its label's words. Forma's select, checkbox and switch patterns wrap the control and
// its description in one <label>; before 2026-12-23 the description was read as part of the name and then
// again as the description. Each pattern is loaded as shipped and asked for its controls by role and name.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const CASES = [
  ["select", "combobox", "Deployment region", "Choose where this workload will run."],
  ["checkbox", "checkbox", "Record audit events", "Include this action in the audit trail."],
  ["switch", "switch", "Notifications", "Receive operational updates."]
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
