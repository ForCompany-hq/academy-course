"""Procedural score for the trailer, locked to timeline.json (100 BPM, D minor: Dm Bb F C)."""
import json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
from pedalboard import Pedalboard, Reverb, Delay, Compressor, Limiter, HighpassFilter, LowShelfFilter, PeakFilter, Chorus
import os
STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.environ.get("TRAILER_WORK", os.path.join(STUDIO, "out", "trailer-audio")) + "/"
SR = 48000
tl = json.load(open(D + "timeline.json")); FPS = tl["fps"]
T = tl["total"] / FPS
cut = {s["id"]: s["from"] / FPS for s in tl["scenes"]}
INTRO = tl["intro"] / FPS; DROP = INTRO + 2.8; OUTRO = tl["outro"] / FPS
BEAT = 0.6; BAR = 4 * BEAT; S16 = BEAT / 4
N = int(T * SR) + SR
rng = np.random.default_rng(7)
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def add(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += g * x
def saw(f, n, ph=0.0):
    t = np.arange(n) / SR; return 2 * ((f * t + ph) % 1) - 1
CH = [("Dm", 38, [50, 53, 57, 62], [62, 65, 69, 74]), ("Bb", 34, [50, 53, 58, 62], [62, 65, 70, 74]),
      ("F", 41, [48, 53, 57, 60], [60, 65, 69, 72]), ("C", 36, [48, 52, 55, 60], [60, 64, 67, 72])]
def chord_at(t):  # grid anchored on DROP (bars counted from there; before DROP use Dm)
    if t < DROP: return CH[0]
    return CH[int((t - DROP) // BAR) % 4]
snap = lambda t: DROP + round((t - DROP) / BEAT) * BEAT
# ---- arrangement: section → layers
SEC = [  # (start, layers)
    (0.0, {"drone"}), (1.2, {"drone", "tick"}),
    (INTRO, set()),
    (DROP, {"pad", "bass", "kick", "pluck"}),
    (snap(cut["title"]), {"pad", "bass", "kick", "pluck", "hat"}),
    (snap(cut["demo"]), {"pad", "bass", "pluck", "softkick"}),
    (snap(cut["pipeline"]), {"pad", "bass", "kick", "pluck", "hat", "clap"}),
    (snap(cut["projects"]), {"pad", "bass", "kick", "pluck", "pluck2", "hat", "clap"}),
    (snap(cut["arabic"]), {"pad", "pluck", "bass"}),
    (snap(cut["why"]), {"pad", "bass", "kick", "pluck", "hat", "clap"}),
    (snap(cut["who"]), {"pad", "bass", "kick", "pluck", "hat"}),
    (snap(cut["honest"]), {"pad", "sub"}),
    (snap(cut["cta"]), {"pad", "bass", "kick", "pluck", "pluck2", "hat", "clap", "wide"}),
    (OUTRO, {"final"}),
]
def layers_at(t):
    cur = set()
    for s, l in SEC:
        if t >= s: cur = l
    return cur
pad = np.zeros(N); pluck = np.zeros(N); bass = np.zeros(N); drums = np.zeros(N); fx = np.zeros(N)
# ---- drone (hook): low D + A fifth, slowly opening filter
n = int(INTRO * SR) + SR // 2
t = np.arange(n) / SR
dr = sum(np.sin(2 * np.pi * mtof(m) * t + k) for k, m in enumerate([38, 45, 50])) / 3
dr += 0.25 * lp(sum(saw(mtof(50) * d, n) for d in (0.997, 1.003)), 600)
env = np.clip(t / 1.2, 0, 1) * np.clip((INTRO + 0.15 - t) / 0.15, 0, 1)
add(pad, dr * env * 0.55, 0.0)
# ---- grid events
t16 = DROP - 16 * 4 * S16  # let ticking run before the drop on the same grid
grid = np.arange(t16, T, S16)
hat_proto = lambda n, d: hp(rng.standard_normal(n), 7000, 4) * np.exp(-np.arange(n) / SR / d)
kick_n = int(0.45 * SR); kt = np.arange(kick_n) / SR
kick = np.sin(2 * np.pi * (45 * kt + (120 - 45) * 0.04 * (1 - np.exp(-kt / 0.04)))) * np.exp(-kt / 0.22)
kick += 0.3 * hp(rng.standard_normal(kick_n), 2000) * np.exp(-kt / 0.004)
clap_n = int(0.25 * SR); ct = np.arange(clap_n) / SR
clap = bp(rng.standard_normal(clap_n), 900, 3500) * (np.exp(-ct / 0.06) + 0.5 * np.exp(-((ct - 0.012) % 0.011) / 0.003) * (ct < 0.035))
duck = np.ones(N)
for i, g in enumerate(grid):
    if g < 0: continue
    L = layers_at(g); k16 = int(round((g - DROP) / S16)) % 16
    if g < DROP and g < INTRO and "tick" in L:
        add(drums, hat_proto(int(0.03 * SR), 0.008), g, 0.10 if k16 % 2 else 0.16)
        if k16 % 4 == 0: add(drums, np.sin(2 * np.pi * 1800 * np.arange(600) / SR) * np.exp(-np.arange(600) / SR / 0.004), g, 0.05)
        continue
    if g < DROP: continue
    if ("kick" in L and k16 % 4 == 0) or ("softkick" in L and k16 in (0, 10)):
        add(drums, kick, g, 0.9 if "kick" in L else 0.6)
        j = int(g * SR); m = min(N - j, int(0.25 * SR))
        duck[j:j + m] = np.minimum(duck[j:j + m], 1 - 0.75 * np.exp(-np.arange(m) / SR / 0.08))
    if "hat" in L:
        add(drums, hat_proto(int(0.05 * SR), 0.012 if k16 % 4 == 2 else 0.006), g, 0.22 if k16 % 4 == 2 else 0.09)
    if "clap" in L and k16 in (4, 12):
        add(drums, clap, g, 0.35)
    ch = chord_at(g + 1e-4)
    if "pluck" in L:
        seq = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 1, 3, 2, 1, 3, 2]
        f = mtof(ch[3][seq[k16]]); pn = int(0.35 * SR); pt = np.arange(pn) / SR
        p = (0.6 * saw(f, pn) + 0.4 * np.sign(np.sin(2 * np.pi * f * pt))) * np.exp(-pt / 0.11)
        add(pluck, lp(p, 2600), g, 0.20 if k16 % 4 == 0 else 0.13)
        if "pluck2" in L and k16 % 2 == 0:
            f2 = mtof(ch[3][(seq[k16] + 2) % 4] + 12)
            add(pluck, lp(saw(f2, pn) * np.exp(-pt / 0.07), 3200), g + S16 * 0.5, 0.06)
    if ("bass" in L or "sub" in L) and k16 % 2 == 0:
        f = mtof(ch[1] + 12 if "bass" in L else ch[1]); bn = int(S16 * 2 * SR * 0.95); bt = np.arange(bn) / SR
        b = np.sin(2 * np.pi * f * bt) + 0.35 * np.sin(2 * np.pi * 2 * f * bt)
        b = np.tanh(1.6 * b) * np.minimum(1, bt / 0.005) * np.exp(-bt / (0.5 if "sub" in L else 0.18))
        add(bass, b, g, 0.42 if k16 % 4 == 0 else 0.30)
# ---- pad: one chord per bar, long crossfades
bar0 = DROP
for b in np.arange(bar0, OUTRO + BAR, BAR):
    L = layers_at(b + 0.01)
    if "pad" not in L and "final" not in L: continue
    ch = chord_at(b + 0.01)
    final = b >= OUTRO - 0.01 or "final" in L
    dur = BAR + 0.8 if not final else (T - b)
    n = int(dur * SR); t = np.arange(n) / SR
    voices = ch[2] if not final else [38, 50, 53, 57, 62, 69]
    x = sum(saw(mtof(m) * d, n, ph) for m in voices for d, ph in ((0.996, .1), (1.0, .5), (1.004, .8)))
    if "wide" in L: x += 0.5 * sum(saw(mtof(m + 12) * d, n) for m in ch[2][1:] for d in (0.995, 1.005))
    x = lp(x / (3 * len(voices)), 1400 if not final else 1100, 4)
    env = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.8)
    if final: env = np.minimum(1, t / 0.05) * np.exp(-t / 1.6)
    add(pad, x * env, b, 0.55)
# ---- the outro hit: final chord + low boom, drums stop
# ---- risers + impacts
def riser(len_s, g):
    n = int(len_s * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); out = np.zeros(n); seg = 2400
    for k in range(0, n, seg):
        f = 400 + 5000 * (k / n) ** 2; out[k:k + seg] = bp(x[k:k + seg], f, f * 1.6)[: len(out[k:k + seg])]
    return out * (t / len_s) ** 2 * g
def impact():
    n = int(2.2 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (38 * t + 60 * 0.05 * (1 - np.exp(-t / 0.05)))) * np.exp(-t / 0.7)
            + 0.25 * lp(rng.standard_normal(n), 900) * np.exp(-t / 0.25))
for k in ("title", "roadmap", "why", "cta"):
    add(fx, riser(1.6, 0.05), cut[k] - 1.6); add(fx, impact(), cut[k], 0.5)
add(fx, riser(2.0, 0.05), INTRO - 2.0)
add(fx, impact(), DROP, 0.55); add(fx, impact(), OUTRO, 0.6)
# ---- process + sum
rev = Pedalboard([Reverb(room_size=0.75, damping=0.6, wet_level=0.35, dry_level=0.75, width=1.0)])
padS = rev(np.stack([pad, pad]).astype(np.float32), SR)
pl = Pedalboard([Delay(delay_seconds=BEAT * 0.75, feedback=0.3, mix=0.25), Chorus(rate_hz=0.4, depth=0.15, mix=0.3),
                 Reverb(room_size=0.5, wet_level=0.25, dry_level=0.8, width=1.0)])(np.stack([pluck, pluck]).astype(np.float32), SR)
fxS = Pedalboard([Reverb(room_size=0.9, wet_level=0.3, dry_level=0.8)])(np.stack([fx, fx]).astype(np.float32), SR)
dr = np.stack([drums, drums]).astype(np.float32)
mix = padS * duck * 0.9 + pl * duck + np.stack([bass * duck, bass * duck]) + dr + fxS
mix = Pedalboard([HighpassFilter(30), PeakFilter(2500, -3.0, 0.8), Compressor(-18, 2.5, 10, 150), Limiter(-1.0)])(mix.astype(np.float32), SR)
mix = mix[:, : int(T * SR)]
fade = int(0.8 * SR); mix[:, -fade:] *= np.linspace(1, 0, fade)
sf.write(D + "music.wav", mix.T, SR, subtype="PCM_24")
print("music", round(mix.shape[1] / SR, 2), "s; drop", round(DROP, 2))
