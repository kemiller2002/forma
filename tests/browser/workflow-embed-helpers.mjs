import { expect } from "@playwright/test";

// Shared steps for the workflow-embed specs.

export const open = async (page, width = 1400) => {
  await page.setViewportSize({ width, height: 1000 });
  const loaded = page.waitForEvent("console", { predicate: () => false, timeout: 1 }).catch(() => {});
  await page.goto("/examples/workflow-embedding/index.html");
  await loaded;
  await expect(page.locator("#designer .forma-workflow-editor")).toBeVisible({ timeout: 60_000 });
  await expect(page.locator("#host-status")).toContainText("Loaded");
};

// Adds one more editor to the page, as an application would, and waits until it is ready.
export const small = {
  format: "forma-workflow", formatVersion: "1.0.0", id: "small", title: "Small", forma: { version: "0.4.0" },
  nodes: [{ id: "a", kind: "task", label: "Draft" }, { id: "b", kind: "task", label: "Review" }],
  edges: [{ id: "e1", source: { node: "a" }, target: { node: "b" } }]
};
export const add = (page, id, document) => page.evaluate(async ([id, source]) => {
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
export const labels = (page, id) => page.evaluate(async (id) => (await document.getElementById(id).getWorkflow())?.nodes.map((n) => n.label) ?? null, id);
export const selectStep = (editor, name) => editor.locator(".forma-workflow-editor__list button", { hasText: name }).click();
