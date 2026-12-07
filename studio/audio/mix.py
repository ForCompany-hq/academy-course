"""Final trailer mix: voice + music (ducked under the voice) + FOR Academy brand sounds → -14 LUFS stereo."""
import json, os, shutil, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import os
STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.environ.get("TRAILER_WORK", os.path.join(STUDIO, "out", "trailer-audio")) + "/"
B = os.environ.get("HQ", os.path.join(STUDIO, "..", "..", "hq")) + "/brand/motion/videos/academy/"
SR = 48000
tl = json.load(open(D + "timeline.json")); FPS = tl["fps"]
N = int(tl["total"] / FPS * SR)
voice, _ = sf.read(D + "voice_tight.wav", dtype="float32")
music, _ = sf.read(D + "music.wav", dtype="float32"); music = music.T[:, :N]
music = np.pad(music, ((0, 0), (0, N - music.shape[1])))
V = np.zeros(N, np.float32)
sp = int(tl["split"] * SR)
def place(x, t):
    i = int(t * SR); x = x[: N - i]; V[i:i + len(x)] += x
place(voice[:sp], tl["pre"]); place(voice[sp:], tl["split"] + tl["off2"])
# voice envelope → ducking gain for music (-9 dB under speech, smooth)
env = np.abs(V); win = int(0.05 * SR)
env = np.convolve(env, np.ones(win) / win, "same")
active = (env > 10 ** (-40 / 20)).astype(np.float32)
sm = int(0.25 * SR); k = np.hanning(2 * sm); k /= k.sum()
active = np.clip(np.convolve(active, k, "same") * 1.6, 0, 1)
gain = 10 ** ((-9.5 * active) / 20)
M = music * gain[None, :]
S = np.zeros((2, N), np.float32)
def sfx(path, t, g):
    x, sr = sf.read(path, dtype="float32")
    if x.ndim == 1: x = np.stack([x, x])
    else: x = x.T
    i = int(t * SR); x = x[:, : N - i]; S[:, i:i + x.shape[1]] += g * x
sfx(B + "01-intro/for-intro-sound-a.wav", tl["intro"] / FPS, 1.3)
sfx(B + "06-outro/for-outro-sound-a.wav", tl["outro"] / FPS, 1.2)
for s in tl["scenes"]:
    if s["trans"]:
        sfx(B + "05-transition/for-transition-sound-b.wav", s["from"] / FPS - 0.6, 0.55)
mix = np.stack([V, V]) + 0.55 * M + S
sf.write(D + "mix_pre.wav", mix.T, SR, subtype="FLOAT")
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", D + "mix_pre.wav", "-af", "loudnorm=I=-14:TP=-1:LRA=9:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex("{"): m.rindex("}") + 1])
af = (f"loudnorm=I=-14:TP=-1:LRA=9:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
      f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", D + "mix_pre.wav", "-af", af, "-ar", "48000", "-c:a", "pcm_s24le", D + "trailer_mix.wav"], check=True)
os.makedirs(os.path.join(STUDIO, "public", "audio"), exist_ok=True)
shutil.copy(D + "trailer_mix.wav", os.path.join(STUDIO, "public", "audio", "trailer-mix.wav"))
print("mix ok", N / SR)
