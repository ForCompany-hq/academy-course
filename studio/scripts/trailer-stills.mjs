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
  : JSON.parse(fs.readFileSync(path.join(studio, "src", "data", "trailer-timing.json"), "utf8")).scenes.map((s) => [s.id, s.dur - 20]);

const serveUrl = await bundle({ entryPoint: path.join(studio, "src", "index.ts") });
for (const [scene, at] of shots) {
  const inputProps = { scene, at: Number(at) };
  const composition = await selectComposition({ serveUrl, id: "trailer-still", inputProps, ...chromeOpts });
  await renderStill({ serveUrl, composition, inputProps, output: path.join(out, `${scene}@${at}.png`), ...chromeOpts });
  console.log("✓", scene);
}
