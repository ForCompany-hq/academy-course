// Render episodes to MP4 and their slides to a PDF handout.
//   node scripts/render.mjs roadmap            → out/roadmap.mp4
//   node scripts/render.mjs trailer            → out/trailer.mp4 (needs public/audio/trailer-mix.wav and public/brand/)
//   node scripts/render.mjs 01-T1 01-T2        → out/<chapter>/<code>.mp4 + <code>-slides.pdf
//   node scripts/render.mjs 01-T1 --pdf-only   → PDF only (fast)
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const studio = path.resolve(here, "..");
const OUT = path.join(studio, "out");
// Use a local Chromium when one is installed (cloud sessions); otherwise Remotion downloads its own.
const BROWSER = process.env.REMOTION_CHROME ?? (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const chromeOpts = BROWSER ? { browserExecutable: BROWSER } : {};

// Playwright (for the PDF step) may be installed globally rather than in this folder.
const require = createRequire(import.meta.url);
const loadPlaywright = () => {
  for (const p of ["playwright", "/opt/node-tools/node_modules/playwright"]) {
    try { return require(p); } catch {}
  }
  throw new Error("playwright not found: npm i -D playwright");
};

const args = process.argv.slice(2);
const pdfOnly = args.includes("--pdf-only");
const videoOnly = args.includes("--video-only");
const targets = args.filter((a) => !a.startsWith("--"));
if (!targets.length) {
  console.log("usage: node scripts/render.mjs <roadmap | 01-T1 ...> [--pdf-only|--video-only]");
  process.exit(1);
}

const decksDir = path.join(studio, "src", "data", "decks");
const allDecks = fs.readdirSync(decksDir).flatMap((f) =>
  JSON.parse(fs.readFileSync(path.join(decksDir, f), "utf-8")).map((d) => ({ ...d, chapter: f.replace(/\.json$/, "") })),
);

console.log("bundling…");
const serveUrl = await bundle({ entryPoint: path.join(studio, "src", "index.ts") });

for (const t of targets) {
  if (t === "roadmap") {
    const comp = await selectComposition({ serveUrl, id: "roadmap", ...chromeOpts });
    fs.mkdirSync(OUT, { recursive: true });
    const out = path.join(OUT, "roadmap.mp4");
    await renderMedia({ serveUrl, composition: comp, codec: "h264", crf: 16, outputLocation: out, ...chromeOpts });
    await renderStill({ serveUrl, composition: comp, frame: comp.durationInFrames - 1, output: path.join(OUT, "roadmap.png"), ...chromeOpts });
    console.log("✓", out);
    continue;
  }
  if (t === "trailer") {
    const comp = await selectComposition({ serveUrl, id: "trailer", ...chromeOpts });
    fs.mkdirSync(OUT, { recursive: true });
    const out = path.join(OUT, "trailer.mp4");
    let last = -1;
    await renderMedia({
      serveUrl, composition: comp, codec: "h264", crf: 16, audioCodec: "aac", audioBitrate: "320k", outputLocation: out, ...chromeOpts,
      onProgress: ({ progress }) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; console.log(`${p * 5}%`); } },
    });
    console.log("✓", out);
    continue;
  }
  const deck = allDecks.find((d) => d.code === t);
  if (!deck) throw new Error(`unknown deck ${t}`);
  const dir = path.join(OUT, deck.chapter);
  fs.mkdirSync(dir, { recursive: true });

  if (!pdfOnly) {
    const comp = await selectComposition({ serveUrl, id: `ep-${t}`, ...chromeOpts });
    const out = path.join(dir, `${t}.mp4`);
    await renderMedia({
      serveUrl, composition: comp, codec: "h264", crf: 16, outputLocation: out, ...chromeOpts,
      onProgress: ({ progress }) => process.stdout.write(`\r${t} ${(progress * 100).toFixed(0)}%   `),
    });
    console.log("\n✓", out, `${(comp.durationInFrames / comp.fps).toFixed(1)}s`);
  }

  if (!videoOnly) {
    const pngs = [];
    for (let i = 0; i < deck.slides.length; i++) {
      const inputProps = { code: t, index: i };
      const comp = await selectComposition({ serveUrl, id: "still", inputProps, ...chromeOpts });
      const png = path.join(dir, `${t}-${String(i + 1).padStart(2, "0")}.png`);
      await renderStill({ serveUrl, composition: comp, inputProps, output: png, ...chromeOpts });
      pngs.push(png);
    }
    const html = `<html><body style="margin:0">${pngs
      .map((p) => `<img src="data:image/png;base64,${fs.readFileSync(p).toString("base64")}" style="width:1920px;height:1080px;display:block;page-break-after:always">`)
      .join("")}</body></html>`;
    const browser = await loadPlaywright().chromium.launch();
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    const pdf = path.join(dir, `${t}-slides.pdf`);
    await page.pdf({ path: pdf, width: "1920px", height: "1080px", printBackground: true });
    await browser.close();
    console.log("✓", pdf);
  }
}
