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
  expect(state.saved).toBe(1);
  expect(state.fields).toMatchObject({
    "settings:first-name": "Ada", "settings:email": "ada@example.org", "settings:region": "na",
    "settings:notice-product": true, "settings:notice-security": true, "settings:new-password": "correct horse battery"
  });
  // The submit event comes after every control's value.
  const names = (await crossed(page)).map(([name]) => name);
  expect(names.at(-1)).toBe("settings:save");
});

test("a refusal is the application's: the engine projects it, the page shows it, and a correction clears it", async ({ page }) => {
  await ready(page);
  await page.getByLabel("First name", { exact: true }).fill("Ada");
  const email = page.getByLabel("Email", { exact: true });
  // Bypass the browser's own check so that the engine is the one that refuses.
  await email.evaluate(input => { input.type = "text"; });
  await email.fill("not an address");
  await page.getByRole("button", { name: "Save changes" }).click();
  const alert = page.getByRole("alert");
  await expect(alert).toContainText("Not saved");
  await expect(alert).toContainText("Enter an email address such as name@example.org.");
  expect((await lastState(page)).saved).toBe(0);
  await email.fill("ada@example.org");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(alert).toHaveCount(0);
  expect((await lastState(page)).saved).toBe(1);
});

test("the browser's own validation still stands in front: a required field left empty sends nothing", async ({ page }) => {
  await ready(page);
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.waitForTimeout(200);
  expect((await crossed(page)).filter(([name]) => name === "settings:save")).toEqual([]);
});
