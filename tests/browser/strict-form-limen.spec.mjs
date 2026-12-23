// The strict form, run. The page compiled from compositions/form-sectioned.forma is loaded as built, with the
// real Limen kernel (the installed package) and the fixture's test engine. Nothing here is simulated: what the
// engine receives is what the kernel sent, and what the page shows is what the engine projected.
import { expect, test } from "@playwright/test";

const url = "/experiments/strict/form/out/index.html";
const ready = async page => {
  await page.goto(url, { waitUntil: "load" });
  await expect.poll(() => page.evaluate(() => globalThis.formaFixture?.ready ?? globalThis.formaFixture?.error)).toBe(true);
};
const crossed = page => page.evaluate(() => globalThis.formaFixture.crossed.map(({ event }) => [event.name, event.checked ?? event.value ?? null]));
const lastState = page => page.evaluate(() => globalThis.formaFixture.crossed.at(-1).state);

test("the kernel starts on the compiled page: every binding the page carries is one Limen accepts", async ({ page }) => {
  const failures = [];
  page.on("pageerror", error => failures.push(String(error)));
  await ready(page);
  expect(failures).toEqual([]);
  // Nothing is refused before the application says so: the alert is not in the page until it is projected.
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Save changes" })).toBeEnabled();
});

test("what is typed reaches the engine through each control's own event, and the form does not leave the page", async ({ page }) => {
  await ready(page);
  await page.getByLabel("First name", { exact: true }).fill("Ada");
  await page.getByLabel("Email", { exact: true }).fill("ada@example.org");
  await page.getByLabel("Region", { exact: true }).selectOption("na");
  await page.getByLabel("Product news", { exact: true }).check();
  await page.getByLabel("New password", { exact: true }).fill("correct horse battery");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect.poll(async () => (await crossed(page)).some(([name]) => name === "settings:save")).toBe(true);
  expect(new URL(page.url()).pathname, "the browser did not send the form itself").toBe(url);
  const state = await lastState(page);
  expect(state.saves).toBe(1);
  expect(state.fields).toMatchObject({
    "settings:first-name": "Ada", "settings:email": "ada@example.org", "settings:region": "na",
    "settings:notice-product": true, "settings:notice-security": true, "settings:new-password": "correct horse battery"
  });
  // The submit event comes after every control's value.
  const names = (await crossed(page)).map(([name]) => name);
  expect(names.at(-1)).toBe("settings:save");
});

test("a refusal is the application's: the engine projects it on the form and on the field, and a correction clears both", async ({ page }) => {
  await ready(page);
  await page.getByLabel("First name", { exact: true }).fill("Ada");
  const email = page.getByLabel("Email", { exact: true });
  // Bypass the browser's own check so that the engine is the one that refuses.
  await email.evaluate(input => { input.type = "text"; });
  await email.fill("not an address");
  await page.getByRole("button", { name: "Save changes" }).click();
  const alert = page.getByRole("alert");
  await expect(alert).toContainText("Not saved");
  await expect(alert).toContainText("One field needs your attention.");
  // The field carries its own message, and a reader of the field is told: invalid, and described by the refusal.
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription(/This address has no @ sign/);
  await expect(page.locator("#email-refused")).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(0);
  expect((await lastState(page)).saves).toBe(0);
  await email.fill("ada@example.org");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(alert).toHaveCount(0);
  await expect(page.locator("#email-refused")).toHaveCount(0);
  await expect(email).not.toHaveAttribute("aria-invalid", "true");
  expect((await lastState(page)).saves).toBe(1);
});

test("an outcome is the application's: saved is announced as a status, and the next change withdraws it", async ({ page }) => {
  await ready(page);
  await expect(page.getByRole("status")).toHaveCount(0);
  await page.getByLabel("First name", { exact: true }).fill("Ada");
  await page.getByLabel("Email", { exact: true }).fill("ada@example.org");
  await page.getByRole("button", { name: "Save changes" }).click();
  const status = page.getByRole("status");
  await expect(status).toContainText("Saved");
  await expect(status).toContainText("Your settings were saved.");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.getByLabel("First name", { exact: true }).fill("Grace");
  await page.getByLabel("First name", { exact: true }).blur();
  await expect(status).toHaveCount(0);
});

// Forma associates the message from first render (src/styles/components.css says so): it is in the field's
// description before it is shown. What changes when the browser marks the field invalid is that it is seen.
test("the browser's own message is the field's: described from the start, shown only once a submit finds the field invalid", async ({ page }) => {
  await ready(page);
  const first = page.getByLabel("First name", { exact: true });
  const message = page.locator("#first-name-error");
  await expect(message).toBeHidden();
  await expect(first).toHaveAccessibleDescription(/Enter your first name\./);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(message).toBeVisible();
  await expect(first).toHaveAccessibleDescription("Enter your first name.");
  await first.pressSequentially("Ada");
  await first.blur();
  await expect(message).toBeHidden();
});

test("the browser's own validation still stands in front: a required field left empty sends nothing", async ({ page }) => {
  await ready(page);
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.waitForTimeout(200);
  expect((await crossed(page)).filter(([name]) => name === "settings:save")).toEqual([]);
});

// A select sits inside .forma-select, one level below the field; its message is the field's all the same.
test("a select's message is shown once a submit finds the select invalid, and hidden again once a choice is made", async ({ page }) => {
  await page.goto("/experiments/strict/form/out/saved.html", { waitUntil: "load" });
  const select = page.getByLabel("Pays", { exact: true });
  const message = page.locator("#pays-error");
  await expect(message).toBeHidden();
  await page.locator("button[type=submit]").click();
  await expect(message).toBeVisible();
  await expect(select).toHaveAccessibleDescription(/Choisissez le pays/);
  await select.selectOption("be");
  await select.blur();
  await expect(message).toBeHidden();
});
