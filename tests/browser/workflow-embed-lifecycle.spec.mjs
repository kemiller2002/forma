import { expect, test } from "@playwright/test";
import { add, labels, open, small } from "./workflow-embed-helpers.mjs";

// Moving, replacing and naming an embedded workflow element.
// Requires `npm run workflow:build`.
test.describe.configure({ timeout: 120_000 });

test.describe("moving and replacing the element", () => {
  const edit = (page, id) => page.evaluate((id) => document.getElementById(id).execute({ name: "setLabel", object: "node:a", value: "Edited" }), id);

  test("moving the element keeps the edited document and its history", async ({ page }) => {
    await open(page);
    await add(page, "inline", small);
    await add(page, "loaded");
    await page.evaluate((doc) => document.getElementById("loaded").load(doc), small);
    for (const id of ["inline", "loaded"]) {
      await edit(page, id);
      await page.evaluate((id) => {
        const pane = document.createElement("section");
        document.body.append(pane);
        pane.append(document.getElementById(id));
      }, id);
      await page.waitForTimeout(200);
      expect(await labels(page, id)).toEqual(["Edited", "Review"]);
      await expect(page.locator(`#${id}`).getByRole("button", { name: "Task: Edited" })).toBeVisible();
      await page.locator(`#${id}`).getByRole("button", { name: "Undo" }).click();
      await expect(page.locator(`#${id}`).getByRole("button", { name: "Task: Draft" })).toBeVisible();
    }
  });

  test("an element put back later still has the edited document, not the inline one", async ({ page }) => {
    await open(page);
    await add(page, "small", small);
    await edit(page, "small");
    await page.evaluate(() => { window.out = document.getElementById("small"); window.out.remove(); });
    await page.waitForTimeout(200);
    expect(await page.evaluate(async () => (await window.out.getWorkflow()).nodes[0].label)).toBe("Edited");
    await page.evaluate(() => document.body.append(window.out));
    await expect(page.locator("#small").getByRole("button", { name: "Task: Edited" })).toBeVisible();
    expect(await labels(page, "small")).toEqual(["Edited", "Review"]);
  });

  test("an inline document changed while the element is out of the page is shown when it returns", async ({ page }) => {
    await open(page);
    await add(page, "small", small);
    const button = (name) => page.locator("#small").getByRole("button", { name });
    const other = (label) => ({ ...small, nodes: [{ id: "a", kind: "task", label }], edges: [] });
    const away = (inline, loaded) => page.evaluate(async ([inline, loaded]) => {
      const element = document.getElementById("small");
      element.remove();
      await new Promise((resolve) => setTimeout(resolve, 100));
      if (inline) element.querySelector("script").textContent = JSON.stringify(inline);
      if (loaded) await element.load(loaded);
      document.body.append(element);
    }, [inline, loaded ?? null]);
    await edit(page, "small");
    await away(other("New inline"));
    await expect(button("Task: New inline")).toBeVisible();
    // Not changed again: the edited document is kept.
    await edit(page, "small");
    await away(null);
    await expect(button("Task: Edited")).toBeVisible();
    // A document given to load() wins over an inline one changed before it.
    await away(other("Third inline"), other("Loaded"));
    await expect(button("Task: Loaded")).toBeVisible();
  });

  test("removal always disposes, and a document that cannot be kept is reported", async ({ page }) => {
    await open(page);
    const removed = await page.evaluate(async () => {
      const reply = JSON.stringify({ html: "<p>Engine</p>", events: [] });
      const run = async (name, extra) => {
        const calls = [];
        const element = document.createElement("forma-workflow");
        element.id = name;
        element.transport = { dispatch: async () => reply, dispose: async (id) => { calls.push(`dispose ${id}`); }, ...extra };
        element.addEventListener("forma-workflow-error", (e) => calls.push(`error ${e.detail.message}`));
        const ready = () => new Promise((resolve) => element.addEventListener("forma-workflow-ready", resolve, { once: true }));
        const started = ready();
        document.body.append(element);
        await started;
        element.remove();
        await new Promise((resolve) => setTimeout(resolve, 100));
        const again = ready();
        document.body.append(element);
        await again;
        return { calls, marked: "fwError" in element.dataset };
      };
      return [
        await run("none", {}),
        await run("fails", { document: async () => { throw new Error("lost"); } }),
        await run("stuck", { document: async () => "{}", dispose: async () => { throw new Error("busy"); } })
      ];
    });
    expect(removed[0].calls).toEqual([expect.stringMatching(/^error .*document is not a function/), "dispose none"]);
    expect(removed[1].calls).toEqual(["error lost", "dispose fails"]);
    expect(removed[2].calls).toEqual(["error busy"]);
    // The element works again, so it is no longer marked as failed.
    expect(removed.map(({ marked }) => marked)).toEqual([false, false, false]);
  });

  test("a document loaded while the element is out of the page is shown when it returns", async ({ page }) => {
    await open(page);
    await add(page, "small", small);
    await page.evaluate(async (doc) => {
      const element = document.getElementById("small");
      element.remove();
      await Promise.resolve();
      await element.load(doc);
      document.body.append(element);
    }, { ...small, nodes: [{ id: "a", kind: "task", label: "Loaded outside" }], edges: [] });
    await expect(page.locator("#small").getByRole("button", { name: "Task: Loaded outside" })).toBeVisible();
  });

  test("a new element that reuses the id gets its own document and keeps it", async ({ page }) => {
    await open(page);
    await add(page, "small", small);
    const second = { ...small, nodes: [{ id: "a", kind: "task", label: "Second" }], edges: [] };
    // Removed first, then replaced; and the other order, where both are in the page for a moment.
    for (const order of ["remove-first", "add-first"]) {
      await page.evaluate(async ([doc, order]) => {
        const old = document.getElementById("small");
        const next = document.createElement("forma-workflow");
        next.id = "small";
        next.setAttribute("mode", "edit");
        const ready = new Promise((resolve) => next.addEventListener("forma-workflow-ready", resolve, { once: true }));
        if (order === "remove-first") { old.remove(); document.body.append(next); }
        else { document.body.append(next); old.remove(); }
        window.empty = ready.then(() => next.getWorkflow());
        await next.load(doc);
        await window.empty;
      }, [second, order]);
      await page.waitForTimeout(200);
      expect(await labels(page, "small")).toEqual(["Second"]);
      if (order === "remove-first") await expect(page.locator("#small-n-a")).toBeVisible();
    }
  });
});

test("any element id works; an id the engine accepts is kept", async ({ page }) => {
  await open(page);
  const ids = ["plan", "plan.v2", ":r1:", "2026-plan", "plan v2"];
  for (const id of ids) {
    await add(page, id, small);
    const editor = page.locator(`forma-workflow[id="${id}"]`);
    await expect(editor.getByRole("button", { name: "Task: Draft" })).toBeVisible();
  }
  const roots = await page.locator("[data-fw-root]").evaluateAll((all) => all.map((root) => root.dataset.fwRoot));
  expect(roots).toEqual(expect.arrayContaining(["designer", "live", "plan"]));
  expect(new Set(roots).size).toBe(roots.length);
});
