// The parts of the form library that depend on the application, run: trip.html with the real Limen kernel and the
// test engine of experiments/strict/form/app/trip.js. What is typed, shown, counted and refused here went through both.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const open = async (page, query = "") => {
  await page.goto(`/experiments/strict/form/out/trip.html${query}`, { waitUntil: "load" });
  await expect.poll(() => page.evaluate(() => globalThis.formaFixture?.ready || globalThis.formaFixture?.error)).toBe(true);
};
const events = page => page.evaluate(() => globalThis.formaFixture.crossed.map(({ event }) => event.name));
const state = page => page.evaluate(() => globalThis.formaFixture.crossed.at(-1).state);
const book = page => page.getByRole("button", { name: "Book the outing" });
const complete = async page => {
  await page.getByLabel("Your name").fill("Ida Holm");
  await page.getByLabel("Wednesday 6 May").check();
  await page.getByLabel("Children").fill("12");
  await page.getByLabel("An adult stays with every group").check();
};
const accessible = async page => {
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(" ")}`)).toEqual([]);
};

test("a question is asked only while its state is true, and its answer reaches the engine", async ({ page }) => {
  await open(page);
  await expect(page.getByLabel("Where should the coach stop?")).toHaveCount(0);
  await page.getByLabel("By coach").check();
  await expect(page.getByLabel("Where should the coach stop?")).toBeVisible();
  await expect(page.getByLabel("Minutes on foot")).toHaveCount(0);
  await page.getByLabel("Where should the coach stop?").selectOption({ label: "Swimming pool" });
  await expect.poll(async () => (await state(page)).answers["trip:stop"]).toBe("pool");
  await page.getByLabel("On foot").check();
  await expect(page.getByLabel("Where should the coach stop?")).toHaveCount(0);
  // Beside the question, a message that interrupts, with somewhere to go. It appears when the answer is finished.
  await page.getByLabel("Minutes on foot").fill("50");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.getByLabel("Minutes on foot").blur();
  await expect(page.getByRole("alert")).toContainText("speak to us before you set out");
  await expect(page.getByRole("alert").getByRole("link")).toHaveAttribute("href", "tel:+15550100");
});

test("the application answers an unfinished form with its own summary, though the questions are marked required", async ({ page }) => {
  await open(page);
  await expect(page.getByLabel("Your name")).toHaveAttribute("aria-required", "true");
  await page.getByRole("button", { name: "Add a group" }).click();
  await book(page).click();
  const summary = page.getByRole("alert");
  await expect(summary).toBeFocused();
  await expect(summary.getByRole("link")).toHaveText(["Enter your name.", "Choose a day.", "Group 1: Enter how many children, in digits.", "Group 2: Enter how many children, in digits.", "Tell us that an adult stays with every group."]);
  await expect(page.getByLabel("Your name")).toHaveAccessibleDescription(/Enter your name/);
  // A row's own message belongs to the row's own control, and its item leads there.
  const second = page.getByRole("group", { name: "Group 2" }).getByLabel("Children");
  await expect(second).toHaveAttribute("aria-invalid", "true");
  await expect(second).toHaveAccessibleDescription(/Enter how many children/);
  await summary.getByRole("link", { name: /Group 2/ }).click();
  await expect.poll(() => page.evaluate(() => document.activeElement.id)).toBe("g2-count");
  // So does the item for a question whose choices the application supplied.
  await summary.getByRole("link", { name: "Choose a day." }).click();
  await expect(page).toHaveURL(/#day$/);
  await accessible(page);
});

test("rows come and go, each with its own label, id and answers, and the total follows", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("button", { name: "Remove Group 1" })).toBeDisabled();
  await page.getByRole("group", { name: "Group 1" }).getByLabel("Children").fill("12");
  await page.getByRole("button", { name: "Add a group" }).click();
  await page.getByRole("button", { name: "Add a group" }).click();
  const at = name => page.getByRole("group", { name });
  // Focus went into the new row, and on removal goes to a button that stays.
  await expect(at("Group 3").getByLabel("Group name")).toBeFocused();
  await at("Group 2").getByLabel("Children").fill("20");
  await at("Group 3").getByLabel("Group name").fill("Otters");
  // The name is written back by the application. An answer that arrives while it is typed does not undo it.
  await at("Group 3").getByLabel("Lunch").evaluate(select => { select.value = "ours"; select.dispatchEvent(new Event("change", { bubbles: true })); });
  await expect(at("Group 3").getByLabel("Group name")).toHaveValue("Otters");
  await at("Group 3").getByLabel("Children").fill("8");
  await at("Group 3").getByLabel("Children").blur();
  await at("Group 3").getByLabel("Lunch").selectOption("ours");
  await expect(page.getByLabel("Seats needed")).toHaveText("40");
  await at("Group 2").getByRole("button", { name: "Remove Group 2" }).click();
  await expect(page.getByLabel("Seats needed")).toHaveText("20");
  await expect(page.getByRole("button", { name: "Add a group" })).toBeFocused();
  await expect(page.locator("[role=status]").filter({ hasText: "Group 2 removed." })).toHaveCount(1);
  // The third group is now the second, with what was typed, and nothing shares an id.
  await expect(at("Group 2").getByLabel("Group name")).toHaveValue("Otters");
  await expect(at("Group 2").getByLabel("Lunch")).toHaveValue("ours");
  expect(await page.evaluate(() => { const ids = [...document.querySelectorAll("[id]")].map(({ id }) => id); return ids.length - new Set(ids).size; })).toBe(0);
  await expect(page.getByRole("button", { name: "Add a group" })).toBeEnabled();
  // A total that is too high is refused beside the total.
  await at("Group 2").getByLabel("Children").fill("70");
  await book(page).click();
  await page.getByRole("alert").getByRole("link", { name: /You asked for 82 seats/ }).click();
  await expect(page.locator("#seats")).toBeFocused();
  await expect(page.locator("#seats-refused")).toContainText("One outing has 60");
});

test("choices are the application's: asked for again they replace the old ones and clear the answer, and none is said", async ({ page }) => {
  await open(page);
  await page.getByLabel("Friday 8 May").check();
  await expect.poll(async () => (await state(page)).answers["trip:day"]).toBe("fri");
  await expect(page.getByLabel("Friday 8 May")).toBeChecked();
  await page.getByRole("button", { name: "Look for days again" }).click();
  await expect(page.getByRole("radiogroup", { name: "Which day suits you?" }).getByRole("radio")).toHaveCount(1);
  await expect(page.getByLabel("Tuesday 12 May")).not.toBeChecked();
  expect((await state(page)).answers["trip:day"]).toBe("");
  await open(page, "?days=none");
  await expect(page.getByRole("radiogroup", { name: "Which day suits you?" })).toContainText("No day is free just now.");
});

test("the count keeps up at every key and is not announced; the limit is", async ({ page }) => {
  await open(page);
  const remarks = page.getByLabel("Remarks");
  await remarks.pressSequentially("Hello");
  await expect(page.locator("#remarks-count")).toHaveText("5 of 200 characters");
  await expect(remarks).toHaveAccessibleDescription("5 of 200 characters");
  expect(await page.locator("#remarks-count").evaluate(element => element.closest("[role=status], [aria-live], output"))).toBe(null);
  const said = page.locator("#remarks-count + [role=status]");
  await expect(said).toHaveText("");
  await remarks.fill("x".repeat(190));
  await expect(said).toHaveText("Fewer than 20 characters left.");
});

// Limen 0.9.1 asks the browser whether the form is valid at every submit, whatever the form or button says about
// validation (kernel #fire: reportValidity). So keeping an unfinished form is an event and not a submit.
test("a half-typed date stops the booking and not keeping the form for later", async ({ page, browserName }) => {
  await open(page);
  await page.getByLabel("Your name").fill("Ida");
  await page.getByLabel("Date you asked the parents").focus();
  await page.keyboard.type("12");
  const partial = await page.getByLabel("Date you asked the parents").evaluate(input => input.validity.badInput);
  if (browserName === "chromium") expect(partial, "the date is half typed").toBe(true);
  // Made required as well, so that every browser has something it would hold the form for.
  await page.getByLabel("Room").evaluate(input => { input.required = true; });
  await book(page).evaluate(button => { button.formNoValidate = true; button.form.noValidate = true; });
  await book(page).click();
  await page.waitForTimeout(200);
  expect(await events(page), "neither novalidate nor formnovalidate changes what Limen does").not.toContain("trip:send");
  await page.getByRole("button", { name: "Keep for later" }).click();
  await expect.poll(() => events(page)).toContain("trip:keep");
  expect((await state(page)).answers["trip:teacher"]).toBe("Ida");
  // Said beside the button that was pressed.
  const kept = page.getByRole("status").filter({ hasText: "Your answers are kept for a week." });
  await expect(kept).toBeVisible();
  const gap = (await book(page).boundingBox()).y - (await kept.boundingBox()).y;
  expect(gap).toBeGreaterThan(0);
  expect(gap).toBeLessThan(200);
});

test("while it is being sent, the button says so and cannot be pressed again", async ({ page }) => {
  await open(page, "?slow");
  await complete(page);
  await book(page).click();
  await expect(page.getByRole("button", { name: "Booking…" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Keep for later" })).toBeDisabled();
});

test("each refusal has a heading of its own, and the answers stay", async ({ page }) => {
  for (const [refuse, heading] of [["full", "That day is full"], ["closed", "Bookings are closed"], ["broken", "We could not reach the booking desk"]]) {
    await open(page, `?refuse=${refuse}`);
    await complete(page);
    await book(page).click();
    await expect(page.getByRole("alert")).toHaveCount(1);
    await expect(page.getByRole("alert").getByRole("heading", { name: heading })).toBeVisible();
    // The button is at the end of a long page and the message at its top: focus brings the reader to it.
    await expect(page.getByRole("alert")).toBeFocused();
    await expect(page.getByRole("alert")).toBeInViewport();
    await expect(page.getByLabel("Your name")).toHaveValue("Ida Holm");
  }
});

test("when it is done, what happened and what comes next take the form's place", async ({ page }) => {
  await open(page);
  await complete(page);
  await book(page).click();
  const done = page.getByRole("region", { name: "Thank you, Ida Holm" });
  await expect(done).toBeVisible();
  await expect(page.locator("form")).toBeHidden();
  await expect(done.getByRole("status")).toContainText("We have kept the seats");
  // What was said for the questions goes with them; what the application has nothing for has no row and no step.
  await expect(page.getByText("Questions marked *")).toBeHidden();
  await expect(page.getByText("Before you begin")).toBeHidden();
  await expect(done.getByRole("heading", { level: 3 })).toHaveText("What happens next");
  await expect(done.getByRole("listitem")).toHaveText(["Bring the reference with you."]);
  await expect(done.locator("dt, dd")).toHaveText(["Reference", "OUT-2041", "Seats", "12"]);
  await expect(done.getByRole("link", { name: "Go to your settings" })).toBeVisible();
  await expect(done).toBeFocused();
  await accessible(page);
});

test("a short answer has a short field, a question is nearer its own control than its neighbour, and the column is centred", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page);
  const measured = await page.evaluate(() => {
    const box = selector => document.querySelector(selector).getBoundingClientRect();
    const root = box("[data-layout-id]");
    return {
      room: box("#room").width, name: box("#teacher").width, margins: [root.left, document.documentElement.clientWidth - root.right],
      own: box("#g1-count").top - box("label[for=g1-count]").bottom, next: box("label[for=g1-count]").top - box("#g1-name").bottom,
    };
  });
  expect(measured.room).toBeLessThan(measured.name);
  expect(measured.name).toBeLessThan(400);
  expect(Math.abs(measured.margins[0] - measured.margins[1])).toBeLessThanOrEqual(1);
  expect(measured.next).toBeGreaterThanOrEqual(measured.own * 1.9);
  await page.setViewportSize({ width: 390, height: 900 });
  expect(await page.evaluate(() => document.querySelector("#room").getBoundingClientRect().width / document.querySelector("form").getBoundingClientRect().width)).toBeGreaterThan(0.98);
});

test("a form that can no longer be sent says so beside its buttons and has no Send; a message there may offer an action", async ({ page }) => {
  await open(page, "?refuse=closed");
  await complete(page);
  await page.getByRole("button", { name: "Keep for later" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Kept for later" })).toBeVisible();
  await page.getByRole("button", { name: "Forget them" }).click();
  await expect(page.getByText("Kept for later")).toHaveCount(0);
  await book(page).click();
  await expect(page.getByText("Bookings are closed, so this cannot be sent.")).toBeVisible();
  await expect(book(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Keep for later" })).toBeVisible();
});

test("the summary's title counts what is wrong", async ({ page }) => {
  await open(page);
  await book(page).click();
  await expect(page.getByRole("alert").getByRole("heading")).toHaveText("4 answers need another look");
  await expect(page.getByRole("alert")).toContainText("Each line leads to its question.");
});
