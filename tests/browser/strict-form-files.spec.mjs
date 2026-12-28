// The file question of the form library, run: archive.html with the real Limen kernel, its files and transfer
// capabilities and the test engine of experiments/strict/form/app/archive.js. The files are real and the server that
// takes them is too, so what is called sent here has arrived.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import http from "node:http";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const picture = (name, buffer = PNG) => ({ name, mimeType: "image/png", buffer });
const letter = name => ({ name, mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 a letter") });

// A server for one test: it answers each upload when, and as, the test says.
const server = async (answer = async () => 200) => {
  const received = [];
  const listener = http.createServer((request, response) => {
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
    const chunks = [];
    request.on("data", chunk => chunks.push(chunk)).on("error", () => {}).on("end", async () => {
      if (request.method === "OPTIONS") return response.writeHead(204, headers).end();
      received.push(Buffer.concat(chunks));
      const status = await answer(received.length);
      return status === "none" ? undefined : response.writeHead(status, headers).end();
    });
  });
  await new Promise(done => listener.listen(0, "127.0.0.1", done));
  return { received, address: `http://127.0.0.1:${listener.address().port}/files`, close: () => { listener.closeAllConnections(); listener.close(); } };
};
const open = async (page, to) => {
  await page.goto(`/experiments/strict/form/out/archive.html?to=${encodeURIComponent(to.address)}`, { waitUntil: "load" });
  await expect.poll(() => page.evaluate(() => globalThis.formaFixture?.ready || globalThis.formaFixture?.error)).toBe(true);
};
const chooser = page => page.locator("#pictures");
const row = (page, name) => page.getByRole("listitem").filter({ hasText: name });
const mark = (page, name) => row(page, name).locator(".forma-status-lozenge");
const lend = page => page.getByRole("button", { name: "Lend the pictures" });
const own = (page, id = "pictures") => page.evaluate(wanted => { const input = document.getElementById(wanted); return [input.value, input.files.length]; }, id);
const accessible = async page => {
  await page.evaluate(() => Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(" ")}`)).toEqual([]);
};
const using = answer => async run => { const to = await server(answer); try { await run(to); } finally { to.close(); } };

test("several files are chosen, listed with name, size and state, and arrive whole", ({ page }) => using()(async to => {
  await open(page, to);
  await expect(chooser(page)).toHaveAccessibleName("Copies of the pictures Choose pictures");
  await expect(chooser(page)).toHaveAccessibleDescription("PNG or JPEG, up to 1 MB each. At most four.");
  const opened = page.waitForEvent("filechooser");
  await page.getByText("Choose pictures").click();
  const window = await opened;
  expect(window.isMultiple()).toBe(true);
  await window.setFiles([picture("harbour.png"), picture("mill.png")]);
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(row(page, "harbour.png")).toContainText(`${PNG.length} bytes`);
  await expect(mark(page, "harbour.png")).toHaveText("Sent");
  await expect(mark(page, "mill.png")).toHaveText("Sent");
  expect(to.received).toHaveLength(2);
  expect(to.received.every(body => body.includes(PNG))).toBe(true);
  expect(to.received[0].includes('filename="harbour.png"')).toBe(true);
  expect(await page.locator(".forma-field__label", { hasText: "Copies" }).evaluate(label => getComputedStyle(label, "::after").content)).toContain("*");
  // The browser's own control holds nothing: only the list says what is attached.
  expect(await own(page)).toEqual(["", 0]);
  await accessible(page);
}));

test("nothing looks attached until the engine says so, and what it removes can be chosen again", ({ page }) => using()(async to => {
  await open(page, to);
  // The engine never hears of this choice: the page must not claim it.
  await page.evaluate(() => { globalThis.deaf = event => event.stopImmediatePropagation(); globalThis.addEventListener("change", globalThis.deaf, true); });
  const before = await page.locator("form").innerText();
  await chooser(page).setInputFiles(picture("unheard.png"));
  await expect(page.getByRole("listitem")).toHaveCount(0);
  expect(await page.locator("form").innerText()).toBe(before);
  expect(await chooser(page).evaluate(input => getComputedStyle(input).opacity)).toBe("0");
  await page.evaluate(() => globalThis.removeEventListener("change", globalThis.deaf, true));
  await chooser(page).setInputFiles(picture("harbour.png"));
  await expect(mark(page, "harbour.png")).toHaveText("Sent");
  await page.getByRole("button", { name: "Remove harbour.png" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(0);
  await expect(chooser(page)).toBeFocused();
  await expect(page.getByText("harbour.png removed.")).toBeAttached();
  expect(await own(page)).toEqual(["", 0]);
  await chooser(page).setInputFiles(picture("harbour.png"));
  await expect(mark(page, "harbour.png")).toHaveText("Sent");
}));

test("a file is waiting, then sending with its progress, and one removed on the way is stopped", ({ page }) => {
  const held = {};
  const released = new Promise(resolve => { held.release = resolve; });
  return using(async number => { if (number === 1) await released; return 200; })(async to => {
    await open(page, to);
    await chooser(page).setInputFiles([picture("large.png", Buffer.concat([PNG, Buffer.alloc(900_000, 7)])), picture("mill.png")]);
    await expect(mark(page, "large.png")).toHaveText("Sending");
    await expect(mark(page, "mill.png")).toHaveText("Waiting");
    const progress = page.getByRole("progressbar", { name: "large.png" });
    await expect(progress).toBeVisible();
    // Everything has left the browser and nothing has been answered: full, and still not "Sent".
    await expect.poll(() => progress.evaluate(element => element.value)).toBe(100);
    await expect(mark(page, "large.png")).toHaveText("Sending");
    await lend(page).click();
    await expect(page.getByRole("alert")).toContainText("Wait until every picture has been sent.");
    await page.getByRole("button", { name: "Remove large.png" }).click();
    await expect(mark(page, "mill.png")).toHaveText("Sent");
    held.release();
    await expect(row(page, "large.png")).toHaveCount(0);
  });
});

test("a file refused, failed or uncertain says so in its row, and the question in the summary", ({ page }) => using(async number => ({ 1: 500, 2: 200, 3: "none" })[number] ?? 200)(async to => {
  await open(page, to);
  await lend(page).click();
  const summary = page.getByRole("alert");
  await expect(summary.getByRole("link")).toHaveText(["Say where the pictures were taken.", "Choose at least one picture."]);
  await summary.getByRole("link", { name: "Choose at least one picture." }).click();
  await expect.poll(() => page.evaluate(() => document.activeElement.id)).toBe("pictures");
  await expect(chooser(page)).toHaveAttribute("aria-invalid", "true");
  await expect(chooser(page)).toHaveAccessibleDescription(/Choose at least one picture/);
  // `accept` only sorts the browser's window. The engine refuses the file, and sends nothing.
  await chooser(page).setInputFiles([{ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("notes") }, picture("harbour.png")]);
  await expect(mark(page, "notes.txt")).toHaveText("Not accepted");
  await expect(row(page, "notes.txt")).toContainText("This is not a PNG or JPEG picture.");
  await expect(mark(page, "harbour.png")).toHaveText("Not sent");
  await expect(page.getByRole("button", { name: "Send again notes.txt" })).toHaveCount(0);
  await accessible(page);
  await page.getByRole("button", { name: "Send again harbour.png" }).click();
  await expect(mark(page, "harbour.png")).toHaveText("Sent");
  await page.getByRole("button", { name: "Remove notes.txt" }).click();
  expect(to.received.some(body => body.includes("notes"))).toBe(false);
  await chooser(page).setInputFiles(picture("mill.png"));
  await expect(row(page, "mill.png")).toContainText("We cannot tell whether this file arrived.", { timeout: 9000 });
}));

test("at most as many as the engine takes; the button is off when the list is full", ({ page }) => using()(async to => {
  await open(page, to);
  await chooser(page).setInputFiles(["a", "b", "c", "d", "e"].map(name => picture(`${name}.png`)));
  await expect(page.getByRole("listitem")).toHaveCount(4);
  await expect(chooser(page)).toBeDisabled();
}));

test("a file question in a conditional part: one file, replaced by the next, kept while the part is away", ({ page }) => using()(async to => {
  await open(page, to);
  await page.getByLabel("Where were they taken?").fill("At the harbour");
  await expect(page.getByLabel("Where were they taken?")).toHaveAttribute("maxlength", "60");
  await expect(page.locator("#permission")).toHaveCount(0);
  await page.getByText("They belong to someone else").click();
  const one = page.locator("#permission");
  await expect(one).not.toHaveAttribute("multiple");
  await chooser(page).setInputFiles(picture("harbour.png"));
  await expect(mark(page, "harbour.png")).toHaveText("Sent");
  await lend(page).click();
  await page.getByRole("alert").getByRole("link", { name: "Add the owner's letter." }).click();
  await expect.poll(() => page.evaluate(() => document.activeElement.id)).toBe("permission");
  await one.setInputFiles(letter("first.pdf"));
  await expect(mark(page, "first.pdf")).toHaveText("Sent");
  await one.setInputFiles(letter("second.pdf"));
  await expect(mark(page, "second.pdf")).toHaveText("Sent");
  await expect(row(page, "first.pdf")).toHaveCount(0);
  await page.getByText("Yes, they are mine").click();
  await expect(one).toHaveCount(0);
  await page.getByText("They belong to someone else").click();
  await expect(mark(page, "second.pdf")).toHaveText("Sent");
  await lend(page).click();
  await expect(page.getByRole("heading", { name: "Thank you for the loan" })).toBeVisible();
}));

test("the chooser is a stop for the keyboard, shows where focus is and is large enough to press", ({ page }) => using()(async to => {
  await open(page, to);
  await page.getByLabel("Where were they taken?").focus();
  await page.keyboard.press("Tab");
  await expect(chooser(page)).toBeFocused();
  const button = page.locator(".forma-file-upload__choose").first();
  expect(await button.evaluate(element => getComputedStyle(element).outlineStyle)).toBe("solid");
  expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
}));
