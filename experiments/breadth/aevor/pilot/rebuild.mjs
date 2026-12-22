// Builds the pilot page: Aevor Virtual's own index.html with its four entry screens replaced by the Forma
// versions in screens/. Everything else in the file (start-up, the table, the print view) is untouched.
// Usage: node rebuild.mjs <aevor index.html> <out index.html>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const SCREENS = [["screenLanding", "landing"], ["screenCreate", "create"], ["screenJoin", "join"], ["screenProblem", "problem"]];

// Pure: the span of the top-level template for one screen, from its opening line to its closing line.
export const screenSpan = (lines, condition) => {
  const start = lines.findIndex(line => line === `  <template data-if="${condition}">`);
  const end = lines.findIndex((line, index) => index > start && line === "  </template>");
  if (start < 0 || end < 0) throw new Error(`screen ${condition} not found: the source page has changed`);
  return [start, end];
};

// Pure: the source with each screen replaced.
export const rebuild = (source, replacements) =>
  replacements.reduce((lines, [condition, fragment]) => {
    const [start, end] = screenSpan(lines, condition);
    return [...lines.slice(0, start), ...fragment.replace(/\n$/, "").split("\n"), ...lines.slice(end + 1)];
  }, source.split("\n")).join("\n");

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [input, output] = process.argv.slice(2);
  const fragments = SCREENS.map(([condition, name]) => [condition, fs.readFileSync(path.join(here, "screens", `${name}.html`), "utf8")]);
  fs.writeFileSync(output, rebuild(fs.readFileSync(input, "utf8"), fragments));
}
