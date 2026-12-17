// Renders the profile images (header, section heads, avatar) with the site's
// own fonts and tokens so GitHub shows the same type as trevinalonzo.com.
// Run: node scripts/render.mjs  (resolves playwright from the site repo)
import { createRequire } from "node:module";
const require = createRequire("/Users/trevin/code/experiential-portfolio-trevin-wt/package.json");
const { chromium } = require("playwright");
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = resolve(ROOT, "assets");
const font = (name) =>
  `url("data:font/woff2;base64,${readFileSync(resolve(ASSETS, "fonts", name)).toString("base64")}")`;

const CSS = `
@font-face { font-family: "Barlow Condensed"; font-weight: 700; font-display: block; src: ${font("barlow-condensed-latin-700-normal.woff2")} format("woff2"); }
@font-face { font-family: "IBM Plex Mono"; font-weight: 400; font-display: block; src: ${font("ibm-plex-mono-latin-400-normal.woff2")} format("woff2"); }
@font-face { font-family: "IBM Plex Mono"; font-weight: 500; font-display: block; src: ${font("ibm-plex-mono-latin-500-normal.woff2")} format("woff2"); }
@font-face { font-family: "Instrument Sans"; font-weight: 400 700; font-display: block; src: ${font("instrument-sans-latin-wght-normal.woff2")} format("woff2"); }

:root {
  --ink: #0a0a0a;
  --bone: #ffffff;
  --bone-2: rgba(255, 255, 255, 0.8);
  --bone-dim: rgba(255, 255, 255, 0.5);
  --accent: #6799fe;
  --hair: rgba(255, 255, 255, 0.08);
  --mono: "IBM Plex Mono", ui-monospace, Menlo, monospace;
  --display: "Barlow Condensed", "Arial Narrow", sans-serif;
  --body: "Instrument Sans", system-ui, sans-serif;
}

* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { background: var(--ink); }
.stage {
  position: relative;
  width: 1280px;
  overflow: hidden;
  background: var(--ink);
  color: var(--bone);
}
.ticker {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: baseline;
  font-family: var(--mono);
  font-size: 11px;
  line-height: 1.4;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--bone-dim);
  padding-bottom: 12px;
  border-bottom: 1px solid var(--hair);
}
.ticker span:nth-child(2) { text-align: center; }
.ticker span:nth-child(3) { text-align: right; color: var(--bone-2); }
`;

const HEADER = `
<div class="stage" style="padding: 44px 48px 40px">
  <div class="ticker">
    <span>Software · Automations · Interactives</span>
    <span>Software Engineer · Chicago</span>
    <span>2026</span>
  </div>
  <div style="display:flex;align-items:flex-end;gap:0.08em;margin-top:30px;font-family:var(--display);font-weight:700;text-transform:uppercase;font-size:176px;line-height:0.8;letter-spacing:-0.01em;white-space:nowrap">
    <span>Trevin Alonzo</span><span style="display:block;width:0.055em;height:0.68em;background:var(--accent)"></span>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--hair);margin-top:32px;padding-top:16px">
    <p style="font-family:var(--body);font-size:15px;color:var(--bone-2)">I build software, automations, and interactives.</p>
    <p style="font-family:var(--mono);font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:var(--bone-dim)">trevinalonzo.com ↗</p>
  </div>
</div>`;

const sectionHead = (index, title, meta) => `
<div class="stage" style="padding: 8px 48px 24px">
  <div class="ticker">
    <span>( ${index} )</span>
    <span></span>
    <span>( ${meta} )</span>
  </div>
  <h2 style="font-family:var(--display);font-weight:700;text-transform:uppercase;font-size:92px;line-height:0.82;letter-spacing:-0.015em;margin-top:16px;white-space:nowrap">${title}</h2>
</div>`;

const BADGE = `
<div class="stage" style="position:relative;width:80px;height:80px;background:var(--ink);border:1px solid var(--hair);display:flex;align-items:center;justify-content:center">
  <span style="font-family:var(--display);font-weight:700;font-size:38px;line-height:1;letter-spacing:-0.01em;color:var(--bone);margin-top:2px">TA</span>
  <span style="position:absolute;right:10px;bottom:10px;width:6px;height:6px;background:var(--accent)"></span>
</div>`;

const JOBS = [
  ["header.png", HEADER, 1280, 2],
  ["sect-01.png", sectionHead("01", "Selected work", "Seven builds"), 1280, 2],
  ["sect-02.png", sectionHead("02", "Workbench", "Small tools"), 1280, 2],
  ["sect-03.png", sectionHead("03", "Colophon", "Note"), 1280, 2],
  ["ta-badge.png", BADGE, 80, 2],
];

const browser = await chromium.launch();
for (const [name, markup, width, scale] of JOBS) {
  const page = await browser.newPage({ viewport: { width, height: 200 }, deviceScaleFactor: scale });
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS}</style>${markup}`);
  await page.evaluate(() => document.fonts.ready);
  const el = await page.$(".stage");
  await el.screenshot({ path: resolve(ASSETS, name), omitBackground: false });
  await page.close();
  console.log("wrote", name);
}
await browser.close();
