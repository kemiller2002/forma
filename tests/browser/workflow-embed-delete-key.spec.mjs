import { expect, test } from "@playwright/test";
import { add, labels, open, small } from "./workflow-embed-helpers.mjs";

// Delete and Backspace remove the selection only while an object has focus: a button in the Objects or
// connection list, or a step on the canvas. On any other button, and on links, they do nothing.
// Requires `npm run workflow:build`.
test.describe.configure({ timeout: 120_000 });

const document = {
  ...small,
  nodes: [
    { id: "a", kind: "task", label: "Draft", metadata: { owner: "Ops" }, ports: [{ id: "out", label: "Out" }],
      interaction: { action: "command", command: "com.example.lab:open", label: "Open review" } },
    { id: "b", kind: "task", label: "Review", interaction: { action: "navigate", target: { url: "https://example.org/record" }, label: "Open record" } },
    { id: "c", kind: "task", label: "Publish" }
  ],
  groups: [{ id: "g", kind: "group", label: "Phase", members: ["b"] }]
};
const ids = (page) => page.evaluate(async () => {
  const { nodes = [], edges = [], groups = [] } = await window.document.getElementById("small").getWorkflow();
  return [...nodes, ...edges, ...groups].map((item) => item.id).join(" ");
});
const everything = "a b c e1 g";
const start = async (page) => {
  await open(page);
  await add(page, "small", document);
  await expect.poll(() => ids(page)).toBe(everything);
  await page.evaluate(() => {
    window.keyEvents = [];
    for (const type of ["change", "refused"]) window.document.getElementById("small").addEventListener(`forma-workflow-${type}`, () => window.keyEvents.push(type));
  });
  return page.locator("#small");
};
const item = (editor, name) => editor.locator(".forma-workflow-editor__list button", { hasText: name });
// Waits for the redraw: until then the inspector still shows the workflow, which has a metadata section too.
const select = async (editor, name) => {
  await item(editor, name).click();
  await expect(item(editor, name)).toHaveAttribute("aria-pressed", "true");
};
// A section that already has rows starts open; a click would close it.
const openSection = async (editor, name) => {
  const section = editor.locator("details", { has: editor.page().locator("summary", { hasText: name }) });
  if (!(await section.evaluate((details) => details.open))) await section.locator("summary").click();
  await expect(section).toHaveJSProperty("open", true);
};

for (const [name, section] of [["Remove owner", "Metadata"], ["Add field", "Metadata"], ["Add reference", "References"], ["Remove port out", "Ports"], ["Move right", "Position and size"], ["Open review", null], ["Add step", null]]) {
  test(`Delete and Backspace do nothing on the button "${name}"`, async ({ page }) => {
    const editor = await start(page);
    await select(editor, "Task: Draft");
    if (section) await openSection(editor, section);
    const button = editor.getByRole("button", { name, exact: true });
    for (const key of ["Delete", "Backspace"]) {
      await button.press(key);
      expect(await ids(page), key).toBe(everything);
      await expect(button).toBeFocused();
    }
    expect(await page.evaluate(() => window.keyEvents)).toEqual([]);
    await expect(item(editor, "Task: Draft")).toHaveAttribute("aria-pressed", "true");
  });
}

test("Delete does nothing on a link inside a step", async ({ page }) => {
  const editor = await start(page);
  await select(editor, "Task: Draft");
  const link = editor.locator("article a");
  await link.press("Delete");
  expect(await ids(page)).toBe(everything);
  await expect(link).toBeFocused();
});

test("the buttons themselves still work by keyboard, and Escape still clears the selection from them", async ({ page }) => {
  const editor = await start(page);
  await select(editor, "Task: Draft");
  await openSection(editor, "Metadata");
  const remove = editor.getByRole("button", { name: "Remove owner" });
  await remove.press("Escape");
  await expect(item(editor, "Task: Draft")).toHaveAttribute("aria-pressed", "false");
  await select(editor, "Task: Draft");
  await openSection(editor, "Metadata");
  await remove.press("Enter");
  await expect(remove).toHaveCount(0);
  expect(await ids(page)).toBe(everything);
});

for (const [name, left] of [["Task: Publish", "a b e1 g"], ["Group: Phase", "a b c e1"], [/Draft.*Review/, "a b c g"]]) {
  test(`Delete removes the selected object from the Objects list: ${name}`, async ({ page }) => {
    const editor = await start(page);
    await select(editor, name);
    await item(editor, name).press("Delete");
    await expect.poll(() => ids(page)).toBe(left);
    await editor.getByRole("button", { name: "Undo" }).click();
    await expect.poll(() => ids(page)).toBe(everything);
  });
}

test("Delete and Backspace remove the selection from the canvas and the connection list", async ({ page }) => {
  const editor = await start(page);
  await editor.locator("article[data-fw-key='node:c']").click();
  await page.keyboard.press("Backspace");
  await expect.poll(() => ids(page)).toBe("a b e1 g");
  const relation = editor.locator(".forma-workflow-editor__relation");
  await relation.click();
  await relation.press("Delete");
  await expect.poll(() => ids(page)).toBe("a b g");
});

test("Delete removes every selected step at once", async ({ page }) => {
  const editor = await start(page);
  await select(editor, "Task: Draft");
  await item(editor, "Task: Publish").click({ modifiers: ["Shift"] });
  await item(editor, "Task: Publish").press("Delete");
  await expect.poll(() => labels(page, "small")).toEqual(["Review"]);
});
