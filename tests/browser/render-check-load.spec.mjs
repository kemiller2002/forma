// The rendered gate must not report a page as clean when the page, or a style sheet it needs, did not load.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

test.skip(({ browserName }) => browserName !== "chromium", "the gate renders in Chromium itself");
test.describe.configure({ timeout: 120_000 });

const page = head => `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><title>Orders</title>${head}</head><body><main><h1>Orders</h1></main></body></html>`;
const check = (testInfo, files) => {
  const site = testInfo.outputPath("site");
  mkdirSync(path.join(site, "states"), { recursive: true });
  const all = { "states/listing.json": "{}", ...files };
  for (const [name, content] of Object.entries(all)) writeFileSync(path.join(site, name), content);
  const run = spawnSync(process.execPath, ["tools/render-check/render-check.mjs", site, "--limen", "node_modules/@echelon-foundry/limen/dist", "--json"], { encoding: "utf8" });
  expect(run.stderr).toBe("");
  return { exit: run.status, findings: JSON.parse(run.stdout).findings.map(({ kind, detail }) => `${kind}: ${detail}`) };
};

test("a folder without index.html is a finding", ({}, testInfo) => {
  expect(check(testInfo, {})).toEqual({ exit: 1, findings: ["not loaded: the page answered HTTP 404"] });
});

test("a missing style sheet is a finding that names it", ({}, testInfo) => {
  expect(check(testInfo, { "index.html": page('<link rel="stylesheet" href="/missing.css">') }))
    .toEqual({ exit: 1, findings: ["not loaded: style sheet /missing.css answered HTTP 404"] });
});

test("a page that loads is clean, with or without a favicon", ({}, testInfo) => {
  expect(check(testInfo, { "index.html": page('<link rel="stylesheet" href="/site.css"><link rel="icon" href="/missing.ico">'), "site.css": "h1 { margin: 0; }" })).toEqual({ exit: 0, findings: [] });
});

test("a page that shows nothing once the kernel has run is a finding", ({}, testInfo) => {
  const blank = { exit: 1, findings: ["nothing shown: the page shows no text and no element with a size"] };
  const bodies = ["<body></body>", "<body><main></main></body>", "<body><h1 hidden>Orders</h1></body>", '<body><div style="visibility:hidden"><img alt="" width="40" height="40" src="data:,"></div></body>'];
  for (const body of bodies) expect(check(testInfo, { "index.html": `<!doctype html><html lang="en"><title>Orders</title>${body}</html>` }), body).toEqual(blank);
  expect(check(testInfo, { "index.html": "" })).toEqual(blank);
  // A page of images only shows something.
  expect(check(testInfo, { "index.html": '<!doctype html><html lang="en"><title>Orders</title><body><img alt="Map" width="40" height="40" src="data:,"></body></html>' })).toEqual({ exit: 0, findings: [] });
});

test("a style sheet at an address that cannot be reached is a finding", ({}, testInfo) => {
  const { exit, findings } = check(testInfo, { "index.html": page('<link rel="stylesheet" href="http://127.0.0.1:1/x.css">') });
  expect([exit, findings.length]).toEqual([1, 1]);
  expect(findings[0]).toMatch(/^not loaded: style sheet http:\/\/127\.0\.0\.1:1\/x\.css could not be reached \(net::ERR_/);
});

test("a style sheet the browser refuses for its type is a finding, linked or imported", ({}, testInfo) => {
  const refused = { exit: 1, findings: ["not loaded: style sheet /a.pcss was refused: its type is application/octet-stream, not text/css"] };
  const files = { "a.pcss": "h1 { margin: 0; }", "site.css": '@import "/a.pcss";' };
  expect(check(testInfo, { ...files, "index.html": page('<link rel="stylesheet" href="/a.pcss">') })).toEqual(refused);
  expect(check(testInfo, { ...files, "index.html": page('<link rel="stylesheet" href="/site.css">') })).toEqual(refused);
  // Without a doctype the browser applies it.
  expect(check(testInfo, { ...files, "index.html": page('<link rel="stylesheet" href="/a.pcss">').replace("<!doctype html>", "") })).toEqual({ exit: 0, findings: [] });
});
