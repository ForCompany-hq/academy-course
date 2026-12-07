"""Shorten long pauses in the cleaned voice; write voice_tight.wav + words_tight.json + scenes.json (new times)."""
import json, re, subprocess, numpy as np, soundfile as sf
import os
STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.environ.get("TRAILER_WORK", os.path.join(STUDIO, "out", "trailer-audio")) + "/"
x, sr = sf.read(D + "voice_clean.wav", dtype="float32")
log = subprocess.run(["ffmpeg", "-hide_banner", "-i", D + "voice_clean.wav", "-af", "silencedetect=n=-50dB:d=0.4", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
st = [float(v) for v in re.findall(r"silence_start: ([\d.]+)", log)]
en = [float(v) for v in re.findall(r"silence_end: ([\d.]+)", log)]
sil = list(zip(st, en))
SCENES = {"hook": 4.11, "use-vs-build": 9.33, "title": 26.19, "demo": 39.75, "pipeline": 68.32, "roadmap": 79.30,
          "projects": 98.83, "arabic": 122.69, "why": 136.29, "who": 159.17, "honest": 175.63, "cta": 186.23}
bounds = sorted(SCENES.values())[1:]
def cap(a, b):
    near = min(bounds, key=lambda t: abs(t - b))
    if abs(near - b) < 0.6:  # pause right before a new scene
        return {175.63: 1.0, 186.23: 1.3, 39.75: 0.8}.get(near, 0.75)
    if abs(b - 53.33) < 0.6: return 0.8      # "وإذا المعلومة مش موجودة" — let the first answer land
    return 0.45
keep, removed, t0 = [], [], 0.0
lead_start = max(0.0, SCENES["hook"] - 0.15)
keep_from = lead_start
for a, b in sil:
    if a < lead_start: continue
    c = cap(a, b)
    if b - a > c + 0.05:
        cut_a = a + c * 0.45; cut_b = b - c * 0.55          # keep a bit of tail and a bit of pre-breath
        keep.append((keep_from, cut_a)); removed.append((cut_a, cut_b)); keep_from = cut_b
end = 194.41 + 0.6
keep.append((keep_from, min(end, len(x) / sr)))
keep = [(a, b) for a, b in keep if b - a > 0.05]
print('silences', len(sil), sil[:5])
F = int(0.012 * sr)
parts = []
for a, b in keep:
    seg = x[int(a * sr): int(b * sr)].copy()
    seg[:F] *= np.linspace(0, 1, F); seg[-F:] *= np.linspace(1, 0, F)
    parts.append(seg)
y = np.concatenate(parts)
sf.write(D + "voice_tight.wav", y, sr, subtype="PCM_24")
def m(t):
    out = 0.0
    for a, b in keep:
        if t <= a: return out
        if t <= b: return out + t - a
        out += b - a
    return out
words = json.load(open(D + "words.json"))
for s in words:
    s["start"], s["end"] = round(m(s["start"]), 3), round(m(s["end"]), 3)
    for w in s["words"]: w["s"], w["e"] = round(m(w["s"]), 3), round(m(w["e"]), 3)
json.dump(words, open(D + "words_tight.json", "w"), ensure_ascii=False, indent=0)
json.dump({k: round(m(v), 3) for k, v in SCENES.items()} | {"end": round(len(y) / sr, 3)}, open(D + "scenes.json", "w"), indent=1)
print("old", round(end - lead_start, 2), "new", round(len(y) / sr, 2), "cuts", len(removed))
print(json.load(open(D + "scenes.json")))
