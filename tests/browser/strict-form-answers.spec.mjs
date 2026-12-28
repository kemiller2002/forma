// Answers the application holds, put back into every kind of question: plot.html, one step of a form of several, with
// the real Limen kernel. Typing must survive the page being written again, and an emptied answer must empty.
import { expect, test } from "@playwright/test";

const open = async (page, query = "") => {
  await page.goto(`/experiments/strict/form/out/plot.html${query}`, { waitUntil: "load" });
  await expect.poll(() => page.evaluate(() => globalThis.formaFixture?.ready || globalThis.formaFixture?.error)).toBe(true);
};
const texts = { "Name of the plot": "Rosehip", "Telephone": "+15550100", "First day": "2027-04-03", "Side of the garden": "south", "Next to": "elm", "What you will grow": "Beans,\nthen leeks." };
const ticks = ["I bring my own", "Send me the seed list", "I water in the evening"];
const each = (items, run) => items.reduce((before, item) => before.then(() => run(item)), Promise.resolve());

test("a step opens with the answers the application holds, and an emptied step is empty", async ({ page }) => {
  await open(page, "?saved");
  await each(Object.entries(texts), ([label, value]) => expect(page.getByLabel(label)).toHaveValue(value));
  await each(ticks, label => expect(page.getByLabel(label)).toBeChecked());
  await expect(page.getByLabel("I borrow the shared ones")).not.toBeChecked();
  await page.getByRole("button", { name: "Next" }).click();
  await expect.poll(() => page.evaluate(() => globalThis.formaFixture.crossed.at(-1)?.state.sent)).toBe(1);
  const kept = await page.evaluate(() => globalThis.formaFixture.crossed.at(-1).state);
  expect(kept).toMatchObject({ name: "Rosehip", start: "2027-04-03", area: "south", neighbour: "elm", tools: "own", notes: "Beans,\nthen leeks.", news: true, rules: true });
  await page.getByRole("button", { name: "Empty this step" }).click();
  await each(Object.keys(texts), label => expect(page.getByLabel(label)).toHaveValue(""));
  await each(ticks, label => expect(page.getByLabel(label)).not.toBeChecked());
});

test("typing in the middle of an answer keeps its place while the page is written again at every key", async ({ page }) => {
  await open(page, "?saved");
  const caret = (label, place) => page.getByLabel(label).evaluate((control, at) => { control.focus(); if (at !== null) control.setSelectionRange(at, at); return control.selectionStart; }, place);
  await caret("Name of the plot", 4);
  await page.keyboard.type(" and wild ");
  await expect(page.getByLabel("Name of the plot")).toHaveValue("Rose and wild hip");
  expect(await caret("Name of the plot", null)).toBe(14);
  await caret("What you will grow", 5);
  await page.keyboard.type(" peas  and");
  await expect(page.getByLabel("What you will grow")).toHaveValue("Beans peas  and,\nthen leeks.");
  expect(await caret("What you will grow", null)).toBe(15);
  // An answer elsewhere writes the page again and changes nothing that was typed.
  await page.getByText("I borrow the shared ones").click();
  await expect(page.getByLabel("I borrow the shared ones")).toBeChecked();
  await expect(page.getByLabel("I bring my own")).not.toBeChecked();
  await expect(page.getByLabel("Name of the plot")).toHaveValue("Rose and wild hip");
  await page.getByLabel("Next to").selectOption("ash");
  await expect(page.getByLabel("Next to")).toHaveValue("ash");
  await expect.poll(() => page.evaluate(() => globalThis.formaFixture.crossed.at(-1).state.neighbour)).toBe("ash");
});

test("a step says where it is, and its title can take focus", async ({ page }) => {
  await open(page);
  await expect(page.getByText("Step 2 of 3: the plot")).toBeVisible();
  await expect(page).toHaveTitle("Your garden plot");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAttribute("data-focus-target", "title");
  await page.getByRole("heading", { level: 1 }).evaluate(heading => heading.focus());
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

test("a half-typed date nobody asked for still holds the form in the browser's hands", async ({ page, browserName }) => {
  await open(page);
  await page.getByLabel("I water in the evening").check();
  await page.getByLabel("First day").focus();
  await page.keyboard.type("04");
  const half = await page.getByLabel("First day").evaluate(input => input.validity.badInput);
  await page.getByRole("button", { name: "Next" }).click();
  // Limen asks the browser about the whole form. Docs: use type="text" where a half date must not hold it.
  await page.waitForTimeout(200);
  const sent = await page.evaluate(() => globalThis.formaFixture.crossed.some(({ event }) => event.name === "plot:next"));
  expect({ browserName, sent }).toEqual({ browserName, sent: !half });
});
