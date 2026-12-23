// Confirms that the rebuilt failed-start state's "Try again" reloads the page and keeps the address, room
// included. Usage: node reload-check.mjs <candidate origin>
// First run with Forma's reload link (href=""): the page reloaded but the address lost "#/room/table-9", with
// and without Aevor's script. The rebuild therefore uses a button that declares the reload, which Aevor's
// start-up script performs.
import { chromium } from "playwright";

const [origin] = process.argv.slice(2);
const browser = await chromium.launch();
const attempt = async () => {
  const page = await browser.newPage();
  await page.route("**/_framework/dotnet.js", route => route.abort());
  await page.goto(`${origin}/src/kernel/index.html?practice#/room/table-9`);
  const link = page.locator("#load-failed").getByRole("button", { name: "Try again" });
  await link.waitFor();
  const [navigated] = await Promise.all([page.waitForEvent("load", { timeout: 10_000 }).then(() => true, () => false), link.click()]);
  const url = page.url();
  await page.close();
  return { reloaded: navigated, sameUrl: url.endsWith("?practice#/room/table-9"), url: url.replace(origin, "") };
};
const results = [await attempt()];
await browser.close();
console.log(JSON.stringify(results));
process.exitCode = results.every(result => result.reloaded && result.sameUrl) ? 0 : 1;
