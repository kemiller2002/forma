// The rendered gate's contrast measure, in a real page. The case it exists for was found in the Aevor Virtual
// pilot: a consumer's unlayered `a { color }` beat Forma's layered button colour and made the label invisible,
// and no test, axe run or measure noticed.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { lowContrast } from "../../tools/render-check/measures.mjs";

test.skip(({ browserName }) => browserName !== "chromium", "The gate runs in Chromium.");

const forma = readFileSync(new URL("../../dist/all.css", import.meta.url), "utf8");
const found = async (page, body, extra = "") => {
  await page.setContent(`<!doctype html><html lang="en"><head><style>${forma}</style><style>${extra}</style></head><body>${body}</body></html>`);
  return lowContrast(page);
};
const BUTTON = '<main><div class="forma-container"><a class="forma-button" data-forma-variant="primary" href="#">Create a room</a><p>Plain text</p></div></main>';

test("a Forma page has no low-contrast text, and a consumer rule that hides a button label is found", async ({ page }) => {
  expect(await found(page, BUTTON)).toEqual([]);
  const hidden = await found(page, BUTTON, "a { color: var(--forma-color-accent-primary); }");
  expect(hidden).toHaveLength(1);
  expect(hidden[0]).toMatch(/^a\.forma-button "Create a room" is 1\.00:1 against its background; text this size needs 4\.5:1$/);
});

test("translucent backgrounds are composed, and unmeasurable text is left out rather than guessed", async ({ page }) => {
  const layered = '<div style="background:#000"><div style="background:rgb(255 255 255 / 0.5)"><p style="color:#fff">Faint</p></div></div>';
  expect((await found(page, layered))[0]).toMatch(/^p "Faint" is 3\.9\d:1/);
  const skipped = ['<div style="background-image:linear-gradient(#fff,#000)"><p style="color:#fff">On a gradient</p></div>',
    '<button disabled style="color:#eee;background:#fff">Disabled</button>', '<div style="opacity:0.5"><p style="color:#ddd">Faded</p></div>',
    '<p style="color:#fff;background:#fff" hidden>Hidden</p>', '<p style="color:transparent">Replaced</p>'].join("");
  expect(await found(page, skipped)).toEqual([]);
});

test("a background drawn by a pseudo-element or a sibling is seen, so it is not reported as a failure", async ({ page }) => {
  const pseudo = '<div style="position:relative;isolation:isolate"><style>.chip::before{content:"";position:absolute;inset:0;z-index:-1;background:#232323}</style><span class="chip" style="position:relative;color:#fafafa">Selected</span></div>';
  expect(await found(page, pseudo)).toEqual([]);
  // Forma's own segmented control paints its selected segment this way.
  const segmented = '<div class="forma-segmented" role="radiogroup" aria-label="Density"><label class="forma-segment"><input type="radio" name="d" checked><span>Comfortable</span></label><label class="forma-segment"><input type="radio" name="d"><span>Compact</span></label></div>';
  expect(await found(page, segmented)).toEqual([]);
  const stillFails = '<div style="position:relative;isolation:isolate"><style>.dim::before{content:"";position:absolute;inset:0;z-index:-1;background:#fafafa}</style><span class="dim" style="position:relative;color:#eee">Faint</span></div>';
  expect(await found(page, stillFails)).toHaveLength(1);
});
