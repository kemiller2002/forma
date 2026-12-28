// The native input of a choice is unseen but is the control: whatever aims at it (a test, an agent, a screen
// reader's touch) must reach it, wherever fonts and widths put the card between two pixels.
import { expect, test } from "@playwright/test";

const card = (type, offset, index) => `<div style="padding-top:${offset}px;width:${300 + offset}px"><label class="forma-choice"><input type="${type}" name="n${index}" value="${index}"><span class="forma-choice__content"><strong>Choice ${index}</strong></span></label></div>`;
const offsets = Array.from({ length: 20 }, (_, index) => index / 20 + 0.03);

for (const dir of ["ltr", "rtl"]) {
  for (const type of ["radio", "checkbox"]) {
    test(`a ${type} in ${dir} text is reached at its own middle at every fraction of a pixel`, async ({ page }) => {
      await page.goto("/tests/browser/fixture/index.html");
      await page.evaluate(([html, direction]) => { document.documentElement.dir = direction; document.body.innerHTML = html; }, [offsets.map((offset, index) => card(type, offset, index)).join(""), dir]);
      const missed = await page.evaluate(() => [...document.querySelectorAll(".forma-choice input")].filter(input => {
        input.scrollIntoView({ block: "center" });
        const box = input.getBoundingClientRect();
        return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) !== input;
      }).map(input => input.value));
      expect(missed).toEqual([]);
      // It lies over the mark that stands for it, and never over the words, which may hold a link.
      const apart = await page.evaluate(() => [...document.querySelectorAll(".forma-choice")].filter(label => {
        const input = label.querySelector("input").getBoundingClientRect(), words = label.querySelector("strong").getBoundingClientRect();
        return input.right > words.left && input.left < words.right;
      }).length);
      expect(apart).toBe(0);
    });
  }
}

test("a click on the control itself chooses it at every fraction of a pixel, on a built form", async ({ page }) => {
  await page.goto("/experiments/strict/form/out/request.html");
  const names = offsets.map((_, index) => index % 2 ? "Access" : "Billing");
  const missed = await offsets.reduce(async (before, offset, index) => {
    const found = await before;
    await page.evaluate(space => { document.body.style.paddingTop = `${space}px`; }, index / offsets.length);
    const chosen = await page.getByRole("radio", { name: names[index], exact: true }).check({ timeout: 1000 }).then(() => true, () => false);
    return chosen ? found : [...found, `${names[index]} at ${offset}`];
  }, Promise.resolve([]));
  expect(missed).toEqual([]);
});
