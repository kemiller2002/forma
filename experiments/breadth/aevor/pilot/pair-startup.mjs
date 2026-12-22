import { chromium } from "playwright";
import fs from "node:fs";
const dir = process.argv[2];
const uri = file => `data:image/png;base64,${fs.readFileSync(`${dir}/${file}`).toString("base64")}`;
const browser = await chromium.launch();
for (const [name, view, width] of [["loading", "390", 390], ["start-failed", "390", 390], ["fault-stand-in", "390", 390], ["start-failed", "320-200", 320], ["loading", "1280", 640]]) {
  const page = await browser.newPage({ viewport: { width: width * 2 + 60, height: 600 }, deviceScaleFactor: 1 });
  await page.setContent(`<body style="margin:0;padding:12px;background:#888;font:600 14px DejaVu Sans"><div style="display:flex;gap:12px;align-items:flex-start">${["baseline", "candidate"].map(label => `<div><p style="margin:0 0 6px;color:#fff">${label === "baseline" ? "Aevor today" : "Rebuilt with Forma 2.0.0"}</p><img style="width:${width}px;display:block" src="${uri(`${label}-${name}-${view}.png`)}"></div>`).join("")}</div></body>`);
  await page.screenshot({ path: `${dir}/pair-${name}-${view}.png`, fullPage: true });
  await page.close();
}
await browser.close();
