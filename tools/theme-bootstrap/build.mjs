// Builds the opt-in theme bootstrap release asset (DF-FORMA-2026-0004).
//
//   build/theme-bootstrap/forma-theme-bootstrap.js      the asset, byte-identical to the source
//   build/theme-bootstrap/forma-theme-bootstrap.sha256  `sha256sum -c` checksum
//   build/theme-bootstrap/forma-theme-bootstrap.json    integrity manifest (sha256, SRI, CSP)
//   dist/theme-bootstrap.json                           the same manifest, shipped in the package
//
// The JavaScript never enters dist/ or the npm package; only its hashes do,
// so a change to the bootstrap changes the package and needs a version bump.
import fs from "node:fs";
import path from "node:path";
import { ASSET_NAME, SOURCE_PATH, checksumLine, manifestOf } from "./integrity.mjs";

const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
const bytes = fs.readFileSync(SOURCE_PATH);
const manifest = manifestOf({ version, bytes });
const json = `${JSON.stringify(manifest, null, 2)}\n`;
const outDir = path.join("build", "theme-bootstrap");

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync(path.join(outDir, ASSET_NAME), bytes);
fs.writeFileSync(path.join(outDir, "forma-theme-bootstrap.sha256"), checksumLine(manifest));
fs.writeFileSync(path.join(outDir, "forma-theme-bootstrap.json"), json);
fs.writeFileSync(path.join("dist", "theme-bootstrap.json"), json);
console.log(`theme bootstrap: ${ASSET_NAME} ${manifest.bytes} bytes sha256 ${manifest.sha256} csp ${manifest.csp}`);
