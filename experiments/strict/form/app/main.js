// The fixture's whole wiring layer: the Limen kernel, the test engine, and a record of what crossed the
// boundary for the browser test to read. The kernel is loaded from the installed package.
import { BrowserKernel } from "../../../../node_modules/@echelon-foundry/limen/dist/index.js";
import { focusCapability } from "../../../../node_modules/@echelon-foundry/limen/dist/capabilities/focus/index.js";
import { createTransport } from "./engine.js";
import * as trip from "./trip.js";

// trip.html has an engine of its own; its address may ask for a state to show.
const asked = new URLSearchParams(location.search);
const engine = location.pathname.endsWith("/trip.html")
  ? { ...trip, initial: { ...trip.initial, asked: { refuse: asked.get("refuse") ?? "", days: asked.get("days") ?? "", slow: asked.has("slow") } } }
  : undefined;

const crossed = [];
globalThis.formaFixture = { crossed, ready: false, error: "" };
try {
  await new BrowserKernel(createTransport((event, state) => crossed.push({ event, state }), engine), document, undefined, { capabilities: [focusCapability()] }).start();
  globalThis.formaFixture.ready = true;
} catch (error) { globalThis.formaFixture.error = String(error); }
