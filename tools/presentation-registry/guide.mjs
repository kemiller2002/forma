// Dumps the words of the component catalog (catalog/components/*.mjs) as JSON so
// `forma-presentation find` can match what an author is looking for ("bar",
// "stacked", "price") and not only class names. A thin adapter: it adds no
// knowledge of its own. Usage: node tools/presentation-registry/guide.mjs <out.json>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { componentStatus } from "../capability/status.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const directory = path.join(root, "catalog/components");
const squeezeBaseline = JSON.parse(fs.readFileSync(path.join(root, "tests/conformance/squeeze-baseline.json"), "utf8"));
const plain = text => String(text ?? "").replace(/\[\[([^\]]+)\]\]/g, "$1").replace(/`/g, "");

const describe = async file => {
  const { default: component } = await import(pathToFileURL(path.join(directory, file)).href);
  return {
    slug: file.replace(/\.mjs$/, ""),
    name: component.name,
    summary: plain(component.summary),
    owns: component.owns ?? [],
    useWhen: (component.purpose?.useWhen ?? []).map(plain),
    states: (component.states ?? []).map(state => plain(`${state.name}: ${state.how}. ${state.description}`)),
    hooks: Object.entries(component.api?.hooks ?? {}).map(([name, description]) => ({ name, description: plain(description) })),
    // Capability status (FCR-R109): derived, never certified by this file. See docs/CAPABILITY-STATUS.md.
    status: componentStatus(file.replace(/\.mjs$/, ""), squeezeBaseline).status,
    knownFailures: componentStatus(file.replace(/\.mjs$/, ""), squeezeBaseline).knownFailures
  };
};

const components = await Promise.all(fs.readdirSync(directory).filter(file => file.endsWith(".mjs")).sort().map(describe));
const document = {
  schema: "forma.presentation-guide/1",
  forma: JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version,
  components
};

fs.writeFileSync(process.argv[2], `${JSON.stringify(document, null, 2)}\n`);
