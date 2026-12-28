// The fixture's whole wiring layer: the Limen kernel, the test engine, and a record of what crossed the
// boundary for the browser test to read. The kernel is loaded from the installed package.
import { BrowserKernel } from "../../../../node_modules/@echelon-foundry/limen/dist/index.js";
import { focusCapability } from "../../../../node_modules/@echelon-foundry/limen/dist/capabilities/focus/index.js";
import { filesCapability } from "../../../../node_modules/@echelon-foundry/limen/dist/capabilities/files/index.js";
import { transferCapability } from "../../../../node_modules/@echelon-foundry/limen/dist/capabilities/transfer/index.js";
import { createTransport } from "./engine.js";
import * as trip from "./trip.js";
import * as plot from "./plot.js";
import * as archive from "./archive.js";

// trip.html and archive.html have engines of their own; their address may ask for a state to show.
const asked = new URLSearchParams(location.search);
const engine = location.pathname.endsWith("/trip.html")
  ? { ...trip, initial: { ...trip.initial, asked: { refuse: asked.get("refuse") ?? "", days: asked.get("days") ?? "", slow: asked.has("slow") } } }
  : location.pathname.endsWith("/archive.html")
    ? { ...archive, initial: { ...archive.initial, address: asked.get("to") ?? "/nowhere" } }
    : location.pathname.endsWith("/plot.html")
      ? { ...plot, initial: asked.has("saved") ? plot.saved : plot.initial }
      : undefined;
// The transfer pack sends a file by the id the files pack gave it, so it is handed that pack.
const files = filesCapability();

const crossed = [];
globalThis.formaFixture = { crossed, ready: false, error: "" };
try {
  await new BrowserKernel(createTransport((event, state) => crossed.push({ event, state }), engine), document, undefined, { capabilities: [focusCapability(), files, transferCapability({ files })] }).start();
  globalThis.formaFixture.ready = true;
} catch (error) { globalThis.formaFixture.error = String(error); }
