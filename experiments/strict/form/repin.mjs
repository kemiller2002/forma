// Rewrites this fixture's policy pins, then recompiles and verifies it.
// Usage (from the repository root, after building tools/Presentation): node experiments/strict/form/repin.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";
import { repin } from "../pin.mjs";

repin({
  here: path.dirname(fileURLToPath(import.meta.url)),
  library: "../../../compositions/form-sectioned.forma",
  sheets: ["all.css", "brands/example-harbor.css"],
  view: "form.view.json",
  scripts: ["app/main.js"],
  sources: ["source/index.forma", "source/saved.forma", "source/request.forma", "source/visit.forma", "source/trip.forma", "source/archive.forma", "source/plot.forma"]
});
