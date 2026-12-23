import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { STATES, componentStatus, interfaceStatus, readSources, renderStatus } from "../tools/capability/status.mjs";

test("a component with rendered failures on record is experimental and names them; any other is unverified", () => {
  assert.deepEqual(componentStatus("steps", { steps: ["column-240", "phone-200"] }), {
    level: "component", status: "experimental", knownFailures: ["in a 240 px column on a wide screen", "on a 320 px screen at 200% text"]
  });
  assert.deepEqual(componentStatus("button", { steps: ["column-240"] }), { level: "component", status: "unverified", knownFailures: [] });
});

test("a holdout result never becomes certified or supported, and untested is unknown", () => {
  const derived = ["passed", "passed with gaps", "partly passed", "failed", "not tested", "blocked", "deferred", "something new"].map(status => interfaceStatus({ status }).status);
  assert.deepEqual(derived, ["unverified", "experimental", "experimental", "experimental", "unknown", "unknown", "unknown", "unknown"]);
});

test("the published status is current, covers every component, and certifies nothing", async () => {
  const sources = await readSources();
  const document = renderStatus(sources);
  assert.equal(fs.readFileSync("docs/CAPABILITY-STATUS.md", "utf8"), document, "run `npm run capability:status`");
  assert.deepEqual(Object.keys(STATES), ["certified", "supported", "experimental", "unverified", "unsupported", "unknown"]);
  const granted = sources.components.map(component => componentStatus(component.slug, sources.squeezeBaseline).status).filter(status => status === "certified" || status === "supported");
  assert.deepEqual(granted, [], "a derivation cannot grant certification");
  const missing = sources.components.filter(component => !document.includes(`\`${component.slug}\``) && !document.includes(`| ${component.name} |`));
  assert.deepEqual(missing.map(component => component.slug), []);
  const hidden = Object.keys(sources.squeezeBaseline).filter(slug => !sources.components.some(component => component.slug === slug));
  assert.deepEqual(hidden, [], "every known failure belongs to a catalog component");
});
