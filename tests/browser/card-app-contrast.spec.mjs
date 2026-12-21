import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// WI-0093 (holdout H6): a card used outside `.forma-site` sits on the secondary
// surface, where the application foundation's secondary paragraph colour fails AA.
// The card re-pairs its paragraphs with its own tone.
const fixture = "/tests/browser/fixture/card-app-contrast.html";
const colour = (page, id) => page.locator(`#${id}`).evaluate(el => getComputedStyle(el).color);

test("card paragraphs outside a site wrapper pass contrast", async ({ page }) => {
  await page.goto(fixture);
  const results = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  expect(results.violations).toEqual([]);
});

test("the re-pairing is limited to the card", async ({ page }) => {
  await page.goto(fixture);
  expect(await colour(page, "price")).toBe(await colour(page, "rating"));
  expect(await colour(page, "outside")).not.toBe(await colour(page, "rating"));
});
