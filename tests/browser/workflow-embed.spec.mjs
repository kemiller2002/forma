import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The embeddable workflow component (@echelon-foundry/forma-workflow) in an
// ordinary host application outside Forma Studio (examples/workflow-embedding).
// Requires `npm run workflow:build`.
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
test.describe.configure({ timeout: 120_000 });

const open = async (page, width = 1400) => {
  await page.setViewportSize({ width, height: 1000 });
  const loaded = page.waitForEvent("console", { predicate: () => false, timeout: 1 }).catch(() => {});
  await page.goto("/examples/workflow-embedding/index.html");
  await loaded;
  await expect(page.locator("#designer .forma-workflow-editor")).toBeVisible({ timeout: 60_000 });
  await expect(page.locator("#host-status")).toContainText("Loaded");
};

test("same-page embedding works without an iframe and reports load to the host", async ({ page }) => {
  await open(page);
  await expect(page.locator("#designer iframe")).toHaveCount(0);
  await expect(page.locator("#designer .forma-diagram")).toBeVisible();
  await expect(page.locator("#host-status")).toContainText("supported-with-preserved-extensions");
});

test("editing through the toolbar and inspector emits validated changes; extensions survive", async ({ page }) => {
  await open(page);
  const designer = page.locator("#designer");
  await designer.getByRole("button", { name: "Add step" }).click();
  await expect(page.locator("#host-status")).toContainText("Added New task");
  const name = designer.getByLabel("Name", { exact: true });
  await name.fill("Safety board");
  await name.press("Tab");
  await expect(page.locator("#host-status")).toContainText("Renamed");
  const saved = JSON.parse(await page.locator("#host-document").textContent());
  expect(saved.nodes.map((n) => n.label)).toContain("Safety board");
  expect(saved.extensions["com.example.lab"]).toEqual({ proposalId: "MGR-77" });
  await designer.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator("#host-status")).toContainText("Undo");
});

test("keyboard: select from the object list, move with arrow keys, delete with Delete", async ({ page }) => {
  await open(page);
  const designer = page.locator("#designer");
  const item = designer.locator(".forma-workflow-editor__list button", { hasText: "Task: Peer review" });
  await item.focus();
  await page.keyboard.press("Enter");
  await expect(item).toHaveAttribute("aria-pressed", "true");
  const before = await designer.locator("article[data-fw-key='node:peer']").getAttribute("style");
  await designer.locator(".forma-workflow-editor__list button", { hasText: "Task: Peer review" }).press("ArrowDown");
  await expect(page.locator("#host-status")).toContainText("Moved Peer review");
  expect(await designer.locator("article[data-fw-key='node:peer']").getAttribute("style")).not.toBe(before);
  await expect(designer.locator(".forma-workflow-editor__list button", { hasText: "Task: Peer review" })).toBeFocused();
});

test("pointer: drag a selected step to move it in one change", async ({ page }) => {
  await open(page);
  const node = page.locator("#designer article[data-fw-key='node:draft']");
  await node.click();
  await expect(node).toHaveAttribute("data-fw-drag", "move");
  const box = await node.boundingBox();
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 60, box.y + 80, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator("#host-status")).toContainText("Moved Draft proposal");
});

test("touch and non-drag paths: connect by choosing the target, move with buttons", async ({ page }) => {
  await open(page, 390);
  const designer = page.locator("#designer");
  await designer.locator(".forma-workflow-editor__list button", { hasText: "Task: Draft proposal" }).click();
  await designer.locator("summary", { hasText: "Position and size" }).click();
  await designer.getByRole("button", { name: "Move right" }).click();
  await expect(page.locator("#host-status")).toContainText("Moved Draft proposal");
  await designer.getByRole("button", { name: "Connect", exact: true }).first().click();
  await designer.locator(".forma-workflow-editor__list button", { hasText: "End: Schedule on station" }).click();
  await expect(page.locator("#host-status")).toContainText("Connected Draft proposal to Schedule on station");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("metadata is editable and unknown metadata types are kept", async ({ page }) => {
  await open(page);
  const designer = page.locator("#designer");
  await designer.locator(".forma-workflow-editor__list button", { hasText: "Task: Peer review" }).click();
  await designer.locator("summary", { hasText: "Metadata" }).click();
  await designer.getByLabel("Field key").fill("reviewer");
  await designer.getByLabel("Field value").fill("Dr. Ochoa");
  await designer.getByRole("button", { name: "Add field" }).click();
  await expect(page.locator("#host-status")).toContainText("Set reviewer on Peer review");
  const saved = JSON.parse(await page.locator("#host-document").textContent());
  expect(saved.nodes.find((n) => n.id === "peer").metadata).toEqual({ reviewer: "Dr. Ochoa" });
});

test("intents go to the host; the workflow never executes them", async ({ page }) => {
  await open(page);
  await page.locator("#designer").getByRole("button", { name: "Open review" }).click();
  await expect(page.locator("#host-intent")).toContainText("com.example.lab:open-review");
});

test("modes: view is read-only, pick reports a selection", async ({ page }) => {
  await open(page);
  await page.locator("#mode").selectOption("view");
  await expect(page.locator("#designer .forma-workflow-editor")).toHaveAttribute("data-mode", "view");
  await expect(page.locator("#designer").getByRole("button", { name: "Add step" })).toHaveCount(0);
  await page.locator("#mode").selectOption("pick");
  await page.locator("#designer .forma-workflow-editor__list button", { hasText: "Task: Draft proposal" }).click();
  await page.locator("#designer").getByRole("button", { name: /Use selection/ }).click();
  await expect(page.locator("#host-intent")).toContainText("Picked draft");
});

test("runtime mode shows host-projected state without changing the workflow", async ({ page }) => {
  await open(page);
  const live = page.locator("#live");
  await expect(live.locator("article[data-forma-status='active']")).toHaveCount(1);
  await page.getByRole("button", { name: "Advance mission" }).click();
  await expect(live.locator("article[data-forma-status='complete']")).toHaveCount(3);
});

test("isolated mode loads through the versioned message contract", async ({ page }) => {
  await open(page);
  await expect(page.locator("#isolated-status")).toContainText("fully-supported", { timeout: 60_000 });
});

test("embedded component passes automated accessibility checks in edit mode", async ({ page }) => {
  await open(page);
  await page.locator("#designer .forma-workflow-editor__list button", { hasText: "Task: Peer review" }).click();
  const result = await new AxeBuilder({ page }).include("#designer").withTags(wcag).analyze();
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
});

test("reduced motion and forced colours keep the editor usable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  await open(page);
  await page.locator("#designer article[data-fw-key='node:draft']").click();
  await expect(page.locator("#designer article[data-fw-key='node:draft']")).toHaveClass(/forma-workflow-editor__selected/);
});

test.describe("touch input", () => {
  test.use({ hasTouch: true });
  test("tap to select, tap Connect, tap the target: no drag needed", async ({ page, browserName }) => {
    test.skip(browserName === "firefox", "Firefox does not support touch emulation");
    await open(page, 390);
    const designer = page.locator("#designer");
    await designer.locator(".forma-workflow-editor__list button", { hasText: "Task: Peer review" }).tap();
    await expect(designer.locator(".forma-workflow-editor__list button", { hasText: "Task: Peer review" })).toHaveAttribute("aria-pressed", "true");
    await designer.getByRole("button", { name: "Connect", exact: true }).first().tap();
    await designer.locator("article[data-fw-key='node:schedule']").tap();
    await expect(page.locator("#host-status")).toContainText("Connected Peer review to Schedule on station");
  });
});

// Adds one more editor to the page, as an application would, and waits until it is ready.
const small = {
  format: "forma-workflow", formatVersion: "1.0.0", id: "small", title: "Small", forma: { version: "0.4.0" },
  nodes: [{ id: "a", kind: "task", label: "Draft" }, { id: "b", kind: "task", label: "Review" }],
  edges: [{ id: "e1", source: { node: "a" }, target: { node: "b" } }]
};
const add = (page, id, document) => page.evaluate(async ([id, source]) => {
  const element = window.document.createElement("forma-workflow");
  element.id = id;
  element.setAttribute("mode", "edit");
  if (source) {
    const script = window.document.createElement("script");
    script.type = "application/json";
    script.className = "forma-workflow-source";
    script.textContent = JSON.stringify(source);
    element.append(script);
  }
  const ready = new Promise((resolve) => element.addEventListener("forma-workflow-ready", resolve, { once: true }));
  window.document.querySelector("main, body").append(element);
  await ready;
}, [id, document ?? null]);
const labels = (page, id) => page.evaluate(async (id) => (await document.getElementById(id).getWorkflow())?.nodes.map((n) => n.label) ?? null, id);
const selectStep = (editor, name) => editor.locator(".forma-workflow-editor__list button", { hasText: name }).click();

test.describe("typing survives a redraw", () => {
  const reference = { "System (namespace)": "SAP", "Reference key": "PO-1234", "Reference label": "Purchase order" };
  const fillReference = async (editor) => {
    await editor.locator("summary", { hasText: "References" }).click();
    for (const [label, value] of Object.entries(reference)) await editor.getByLabel(label).fill(value);
  };
  const expectReference = async (editor, values) => {
    for (const [label, value] of Object.entries(values)) await expect(editor.getByLabel(label)).toHaveValue(value);
  };

  test("a refused form keeps every field; an accepted one is cleared", async ({ page }) => {
    await open(page);
    await add(page, "small", small);
    const editor = page.locator("#small");
    await selectStep(editor, "Task: Draft");
    await fillReference(editor);
    await editor.getByRole("button", { name: "Add reference" }).click();
    await expect(editor.locator("[aria-live]")).toContainText("must be a namespace");
    await expectReference(editor, reference);
    await expect(editor.getByLabel("Reference key")).toBeVisible();
    await editor.getByLabel("System (namespace)").fill("com.example.erp");
    await editor.getByRole("button", { name: "Add reference" }).click();
    await expect(editor.locator("summary", { hasText: "References (1)" })).toBeVisible();
    await expectReference(editor, { "System (namespace)": "", "Reference key": "", "Reference label": "" });
  });

  test("a form keeps its fields while other controls and the host redraw", async ({ page }) => {
    await open(page);
    await add(page, "small", small);
    const editor = page.locator("#small");
    await selectStep(editor, "Task: Draft");
    await fillReference(editor);
    await editor.getByRole("button", { name: "Zoom in" }).click();
    await expect(editor.getByText("125%", { exact: true })).toBeVisible();
    await expectReference(editor, reference);
    await page.evaluate(() => document.getElementById("small").setRuntimeState({ b: { state: "active" } }));
    await expectReference(editor, reference);
  });

  test("typed values do not follow to another step or another document, and do not hide an undo", async ({ page }) => {
    await open(page);
    await add(page, "small", small);
    const editor = page.locator("#small");
    const name = editor.getByLabel("Name", { exact: true });
    await selectStep(editor, "Task: Draft");
    await fillReference(editor);
    await name.fill("Renamed");
    await selectStep(editor, "Task: Review");
    await expect(name).toHaveValue("Review");
    await expect(editor.getByLabel("Reference key")).toHaveValue("");
    await selectStep(editor, "Task: Renamed");
    await expect(name).toHaveValue("Renamed");
    await editor.getByRole("button", { name: "Undo" }).click();
    await expect(name).toHaveValue("Draft");
    // Typing in progress belongs to the document it was typed for.
    await editor.getByRole("button", { name: "Task: Draft" }).focus();
    await page.evaluate(() => document.getElementById("small").select([]));
    const title = editor.getByLabel("Workflow title");
    await title.focus();
    await page.keyboard.type("Half typed");
    await page.evaluate((other) => document.getElementById("small").load(other), { ...small, title: "Another" });
    await expect(title).toHaveValue("Another");
    expect(await page.evaluate(async () => (await document.getElementById("small").getWorkflow()).title)).toBe("Another");
  });

  test("a refused value in a field of the document goes back to the document's value", async ({ page }) => {
    await open(page);
    await add(page, "small", small);
    const editor = page.locator("#small");
    await selectStep(editor, "Task: Draft");
    const name = editor.getByLabel("Name", { exact: true });
    await name.fill("");
    await name.press("Tab");
    await expect(name).toHaveValue("Draft");
  });
});

test.describe("place is kept after a redraw", () => {
  const start = async (page) => {
    await open(page);
    await add(page, "small", small);
    const editor = page.locator("#small");
    await selectStep(editor, "Task: Draft");
    await page.evaluate(() => {
      window.changes = [];
      document.getElementById("small").addEventListener("forma-workflow-change", (e) => window.changes.push(e.detail.description));
    });
    return { editor, name: editor.getByLabel("Name", { exact: true }) };
  };
  const changes = (page) => page.evaluate(() => window.changes);

  test("Tab after an edit reaches the next control, and the edit is sent once", async ({ page }) => {
    const { editor, name } = await start(page);
    await name.fill("Renamed");
    await name.press("Tab");
    await expect(editor.getByRole("button", { name: "Task: Renamed" })).toBeVisible();
    await expect(editor.locator("#small-i-kind")).toBeFocused();
    expect(await changes(page)).toHaveLength(1);
  });

  test("a section stays open and its button keeps focus", async ({ page }) => {
    const { editor } = await start(page);
    await editor.locator("summary", { hasText: "Position and size" }).click();
    const right = editor.getByRole("button", { name: "Move right" });
    await right.press("Enter");
    await expect.poll(() => changes(page)).toHaveLength(1);
    await expect(right).toBeFocused();
    await right.press("Enter");
    await expect.poll(() => changes(page)).toHaveLength(2);
  });

  test("a host update does not disturb or save a half-typed name", async ({ page }) => {
    const { editor, name } = await start(page);
    await name.fill("");
    await page.keyboard.type("Fuel ");
    await page.evaluate(() => document.getElementById("small").setRuntimeState({ b: { state: "active" } }));
    expect(await changes(page)).toEqual([]);
    await page.keyboard.type("check");
    await expect(name).toHaveValue("Fuel check");
    await name.press("Tab");
    await expect(editor.getByRole("button", { name: "Task: Fuel check" })).toBeVisible();
    expect(await changes(page)).toHaveLength(1);
  });

  test("a mouse click that ends an edit still works", async ({ page }) => {
    const { editor, name } = await start(page);
    await name.fill("Renamed");
    const box = await editor.getByRole("button", { name: "Add step" }).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(editor.getByRole("button", { name: "Task: Renamed" })).toBeVisible();
    await page.mouse.up();
    await expect(editor.getByRole("button", { name: "Task: New task" })).toBeVisible();
    expect(await changes(page)).toHaveLength(2);
  });

  test("when the host shows another object, focus goes from the old inspector to the new one's heading", async ({ page }) => {
    const { editor, name } = await start(page);
    const heading = (text) => editor.locator(".forma-workflow-editor__inspector").getByRole("heading", { name: text });
    const show = (objects) => page.evaluate((objects) => document.getElementById("small").select(objects), objects);
    await name.focus();
    await show(["node:b"]);
    await expect(heading("Review")).toBeFocused();
    // A later redraw keeps it there, and Tab goes on to the first field.
    await page.evaluate(() => document.getElementById("small").setRuntimeState({ b: { state: "active" } }));
    await expect(heading("Review")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(name).toBeFocused();
    await editor.locator("summary", { hasText: "Metadata" }).focus();
    await show([]);
    await expect(heading("Workflow")).toBeFocused();
    // Focus elsewhere is not taken.
    await editor.getByRole("button", { name: "Add step" }).focus();
    await show(["node:a"]);
    await expect(editor.getByRole("button", { name: "Add step" })).toBeFocused();
  });

  test("when the focused button becomes disabled, focus goes to its group", async ({ page }) => {
    const { editor, name } = await start(page);
    await name.fill("Renamed");
    await name.press("Tab");
    await editor.getByRole("button", { name: "Undo" }).press("Enter");
    await expect(editor.getByRole("button", { name: "Undo" })).toBeDisabled();
    await expect(editor.getByRole("group", { name: "History" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(editor.getByRole("button", { name: "Redo" })).toBeFocused();
    const zoomIn = editor.getByRole("button", { name: "Zoom in" });
    await zoomIn.focus();
    for (const _ of Array(8)) await page.keyboard.press("Enter");
    await expect(zoomIn).toBeDisabled();
    await expect(editor.getByRole("group", { name: "Zoom" })).toBeFocused();
  });

  test("typing in a metadata row survives when an earlier row is removed", async ({ page }) => {
    const { editor } = await start(page);
    const run = (command) => page.evaluate((command) => document.getElementById("small").execute(command), command);
    for (const key of ["owner", "cost", "site"]) await run({ name: "setMetadata", object: "node:a", key, value: "old" });
    await editor.locator("summary", { hasText: "Metadata" }).click();
    const cost = editor.getByLabel("cost", { exact: true });
    await cost.fill("");
    await page.keyboard.type("Half ");
    await run({ name: "setMetadata", object: "node:a", key: "owner", value: null });
    await expect(editor.getByLabel("owner", { exact: true })).toHaveCount(0);
    await page.keyboard.type("typed");
    await expect(cost).toHaveValue("Half typed");
    await expect(editor.getByLabel("site", { exact: true })).toHaveValue("old");
    await cost.press("Tab");
    await expect.poll(() => page.evaluate(async () => (await document.getElementById("small").getWorkflow()).nodes[0].metadata)).toEqual({ cost: "Half typed", site: "old" });
  });

  test("when the focused control is gone, focus goes to its section", async ({ page }) => {
    const { editor } = await start(page);
    await editor.locator("summary", { hasText: "Metadata" }).click();
    await editor.getByLabel("Field key").fill("owner");
    await editor.getByRole("button", { name: "Add field" }).click();
    await editor.getByRole("button", { name: "Remove owner" }).press("Enter");
    await expect(editor.getByRole("button", { name: "Remove owner" })).toHaveCount(0);
    await expect(editor.locator("summary", { hasText: "Metadata" })).toBeFocused();
  });
});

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
