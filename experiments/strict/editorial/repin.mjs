// Rewrites this fixture's policy pins, then recompiles and verifies it.
// Usage (from the repository root, after building tools/Presentation): node experiments/strict/editorial/repin.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";
import { repin } from "../pin.mjs";

repin({
  here: path.dirname(fileURLToPath(import.meta.url)),
  library: "../../../compositions/editorial-narrative.forma",
  sheets: ["all.css", "brands/example-harbor.css"],
  sources: ["source/index.forma", "source/harbor.forma"]
});
