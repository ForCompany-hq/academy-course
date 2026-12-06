// Render one still per trailer scene (near its end) to check layouts: out/trailer/<scene>.png
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const studio = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(studio, "out", "trailer");
fs.mkdirSync(out, { recursive: true });
const BROWSER = process.env.REMOTION_CHROME ?? (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const chromeOpts = BROWSER ? { browserExecutable: BROWSER } : {};

// scene id → frame to capture (default: late in the scene, after its animations)
const shots = process.argv.slice(2).length
  ? process.argv.slice(2).map((a) => a.split("@"))
  : [["hook", 230], ["use-vs-build", 300], ["title", 200], ["demo", 420], ["pipeline", 320], ["roadmap", 290], ["projects", 320], ["arabic", 290], ["why", 350], ["who", 260], ["honest", 200], ["cta", 230]];

const serveUrl = await bundle({ entryPoint: path.join(studio, "src", "index.ts") });
for (const [scene, at] of shots) {
  const inputProps = { scene, at: Number(at) };
  const composition = await selectComposition({ serveUrl, id: "trailer-still", inputProps, ...chromeOpts });
  await renderStill({ serveUrl, composition, inputProps, output: path.join(out, `${scene}.png`), ...chromeOpts });
  console.log("✓", scene);
}
