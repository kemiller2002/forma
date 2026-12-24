#!/usr/bin/env node
// forma-presentation: runs the F# presentation tool that ships with this package as source.
// It needs the .NET SDK (10.0). The first run builds the tool; later runs use the build.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dll = path.join(here, "bin/Release/net10.0/forma-presentation.dll");
const environment = { ...process.env, DOTNET_NOLOGO: "1", DOTNET_CLI_TELEMETRY_OPTOUT: "1" };

if (!existsSync(dll)) {
  try {
    execFileSync("dotnet", ["build", path.join(here, "Presentation.fsproj"), "-c", "Release", "--nologo", "-v", "q"], { stdio: ["ignore", "ignore", "inherit"], env: environment });
  } catch {
    console.error("forma-presentation could not be built. It needs the .NET SDK 10.0 on PATH.");
    process.exit(6);
  }
}
const result = spawnSync("dotnet", [dll, ...process.argv.slice(2)], { stdio: "inherit", env: environment });
// The tool could not be started at all (no `dotnet` on PATH, or it was killed): say so. Exit 6 is
// "the tool did not run", so a caller never mistakes it for a finding in the page.
if (result.error || result.status === null) {
  console.error(`forma-presentation could not run: ${result.error?.message ?? `stopped by ${result.signal}`}. It needs the .NET SDK 10.0 on PATH.`);
  process.exit(6);
}
process.exit(result.status);
