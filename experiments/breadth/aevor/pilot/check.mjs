// Assembles the rebuilt start-up states and the four rebuilt screens into one page with Forma, Aevor's brand and the aevor-identity
// extension, writes a policy that pins all of them, and runs the Forma checker over it.
// Usage: node check.mjs <out dir> <forma root> <aevor checkout> [--approve-for-test]
// --approve-for-test writes a throwaway approval into the copied manifest to show what the checker says once
// an extension is in force when the committed manifest carries no approval. It approves nothing.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const [out, forma, aevor] = process.argv.slice(2);
const sha = file => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const copy = (from, to) => { fs.mkdirSync(path.dirname(path.join(out, to)), { recursive: true }); fs.copyFileSync(from, path.join(out, to)); return to; };

const sheets = [
  copy(path.join(forma, "dist/all.css"), "assets/forma/all.css"),
  copy(path.join(aevor, "src/kernel/brand/aevor.css"), "assets/brand/aevor.css")
];
copy(path.join(here, "extension/aevor-identity.css"), "assets/extension/aevor-identity.css");
copy(path.join(here, "extension/aevor-identity.css"), "aevor-identity.css");
const manifest = JSON.parse(fs.readFileSync(path.join(here, "extension/aevor-identity.extension.json"), "utf8"));
const approved = process.argv.includes("--approve-for-test")
  ? { ...manifest, approval: { ...manifest.approval, approvedBy: "TEST ONLY, not an approval", approvedOn: "2026-12-22", expires: "2027-06-30" } }
  : manifest;
fs.writeFileSync(path.join(out, "aevor-identity.extension.json"), `${JSON.stringify(approved, null, 2)}\n`);

const screens = ["startup", "landing", "create", "join", "problem"].map(name => fs.readFileSync(path.join(here, "screens", `${name}.html`), "utf8")).join("\n");
const emblem = `<svg width="0" height="0" aria-hidden="true" focusable="false"><symbol id="aevor-emblem" viewBox="0 0 48 48"><path d="M15 2h18l13 13v18L33 46H15L2 33V15z"/></symbol></svg>`;
fs.writeFileSync(path.join(out, "index.html"), `<!doctype html>
<html lang="en" data-forma-brand="aevor">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Aevor Virtual</title>
${[...sheets, "assets/extension/aevor-identity.css"].map(href => `<link rel="stylesheet" href="${href}">`).join("\n")}
</head>
<body>
${emblem}
${screens}
</body>
</html>
`);
const registry = path.join(forma, "experiments/FCR-001/registry/presentation-registry.json");
fs.writeFileSync(path.join(out, "policy.json"), `${JSON.stringify({
  schema: "forma.presentation-policy/1",
  registry: { forma: JSON.parse(fs.readFileSync(path.join(forma, "package.json"), "utf8")).version, sha256: sha(registry) },
  stylesheets: sheets.map(href => ({ href, sha256: sha(path.join(out, href)) })),
  scripts: [], exceptions: [],
  extensions: [{ href: "aevor-identity.extension.json", sha256: sha(path.join(out, "aevor-identity.extension.json")) }]
}, null, 2)}\n`);
try {
  process.stdout.write(execFileSync("dotnet", [path.join(forma, "tools/Presentation/bin/Release/net10.0/forma-presentation.dll"), "check", "index.html", "--registry", registry, "--policy", "policy.json"], { cwd: out, encoding: "utf8" }));
} catch (error) {
  process.stdout.write(error.stdout ?? "");
  process.exitCode = error.status ?? 1;
}
