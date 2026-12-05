import { loadFont as loadArabic } from "@remotion/google-fonts/IBMPlexSansArabic";
import { loadFont as loadInterTight } from "@remotion/google-fonts/InterTight";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

// Brand tokens (hq/brand/project/tokens.json). Gold marks FOR Academy; one accent moment per scene.
export const C = {
  graphite: "#121311",
  graphite2: "#1C1D1A",
  bone: "#F2EFE7",
  raised: "#FAF8F3",
  gold: "#E2A93B",
  goldText: "#80570A", // gold that is safe as text on bone
  goldOnDark: "#E8B653",
  ink: "#121311",
  muted: "#5E5B53",
  mutedDark: "#A3A094",
  line: "#D9D5CA",
  lineDark: "#34362F",
  stone: "#8B887E",
  mist: "#E8E4DA",
};

const ar = loadArabic("normal", { weights: ["400", "500", "600", "700"], subsets: ["arabic", "latin"] });
const en = loadInterTight("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });
const mono = loadMono("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });

export const F = {
  ar: `${ar.fontFamily}, ${en.fontFamily}, sans-serif`,
  en: `${en.fontFamily}, sans-serif`,
  mono: `${mono.fontFamily}, monospace`,
};

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const PAD_X = 120;
