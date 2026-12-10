// Pure description of the opt-in theme bootstrap release asset
// (DF-FORMA-2026-0004, docs/THEME-CHOICE.md). The build CLI only reads and
// writes files around these functions.
import crypto from "node:crypto";

export const ASSET_NAME = "forma-theme-bootstrap.js";
export const SOURCE_PATH = "src/theme-bootstrap/forma-theme-bootstrap.js";
export const CHOICES = Object.freeze(["light", "dark", "system"]);

const digest = (algorithm, bytes, encoding) => crypto.createHash(algorithm).update(bytes).digest(encoding);

// Hashes a consumer needs: sha256 to pin the downloaded file, an SRI value
// for an external <script integrity>, and a CSP source for the same bytes
// placed inline between <script> and </script>.
export const integrityOf = bytes => ({
  bytes: bytes.length,
  sha256: digest("sha256", bytes, "hex"),
  integrity: `sha384-${digest("sha384", bytes, "base64")}`,
  csp: `'sha256-${digest("sha256", bytes, "base64")}'`
});

export const manifestOf = ({ version, bytes }) => ({
  schemaVersion: 1,
  formaVersion: version,
  asset: ASSET_NAME,
  ...integrityOf(bytes),
  attribute: "data-forma-theme",
  choices: CHOICES,
  storageKeyAttribute: "data-forma-theme-key",
  defaultStorageKey: "forma-theme",
  controlAttribute: "data-forma-theme-choice",
  documentation: "docs/THEME-CHOICE.md"
});

// The checksum file format `sha256sum -c` reads.
export const checksumLine = manifest => `${manifest.sha256}  ${manifest.asset}\n`;
