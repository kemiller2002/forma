// The fixture's whole wiring layer: the Limen kernel, the test engine, and a record of what crossed the
// boundary for the browser test to read. The kernel is loaded from the installed package.
import { BrowserKernel } from "../../../../node_modules/@echelon-foundry/limen/dist/index.js";
import { createTransport } from "./engine.js";

const crossed = [];
globalThis.formaFixture = { crossed, ready: false, error: "" };
try {
  await new BrowserKernel(createTransport((event, state) => crossed.push({ event, state })), document).start();
  globalThis.formaFixture.ready = true;
} catch (error) { globalThis.formaFixture.error = String(error); }
