"""Clean + master the trailer voice: RNNoise -> spectral gate -> EQ/de-ess/compress -> 48k mono wav."""
import sys, subprocess, numpy as np, soundfile as sf, noisereduce as nr
from pyrnnoise import RNNoise
from pedalboard import (Pedalboard, HighpassFilter, LowShelfFilter, PeakFilter, HighShelfFilter,
                        Compressor, NoiseGate, Limiter, Gain)
src, out = sys.argv[1], sys.argv[2]
tmp = out + ".mono.wav"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", tmp], check=True)
x, sr = sf.read(tmp, dtype="float32")
# 1) neural denoise (RNNoise, 48k native)
dn = RNNoise(sr)
den = np.concatenate([f.reshape(-1) for _, f in dn.denoise_chunk((x * 32767).astype(np.int16)[None, :], partial=True)]).astype(np.float32) / 32767
den = den[: len(x)] if len(den) >= len(x) else np.pad(den, (0, len(x) - len(den)))
y = 0.92 * den + 0.08 * x                     # keep a touch of the natural signal (less "underwater")
# 2) gentle stationary gate using the lead-in silence as noise profile
noise = y[int(0.5 * sr): int(3.6 * sr)]
y = nr.reduce_noise(y=y, sr=sr, y_noise=noise, stationary=True, prop_decrease=0.85, n_fft=2048)
# 3) tone + dynamics
board = Pedalboard([
    HighpassFilter(cutoff_frequency_hz=85),
    LowShelfFilter(cutoff_frequency_hz=160, gain_db=1.5, q=0.7),       # a little chest
    PeakFilter(cutoff_frequency_hz=320, gain_db=-2.5, q=1.0),           # de-mud / room boxiness
    PeakFilter(cutoff_frequency_hz=3200, gain_db=2.5, q=0.9),           # presence / intelligibility
    PeakFilter(cutoff_frequency_hz=6800, gain_db=-2.0, q=3.0),          # tame sibilance
    HighShelfFilter(cutoff_frequency_hz=11000, gain_db=2.0, q=0.7),     # air
    NoiseGate(threshold_db=-48, ratio=3, attack_ms=2, release_ms=180),
    Compressor(threshold_db=-24, ratio=3.2, attack_ms=6, release_ms=120),
    Compressor(threshold_db=-12, ratio=6, attack_ms=1, release_ms=60),
    Gain(gain_db=4), Limiter(threshold_db=-1.5, release_ms=80),
])
y = board(y[None, :].astype(np.float32), sr)[0]
sf.write(tmp, y, sr, subtype="FLOAT")
# 4) ffmpeg de-esser + loudness to -16 LUFS (two-pass) for the voice stem
import json
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "deesser=i=0.5,loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
j = json.loads(m[m.rindex("{"): m.rindex("}") + 1])
af = (f"deesser=i=0.5,loudnorm=I=-16:TP=-1.5:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
      f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", af, "-ar", "48000", "-c:a", "pcm_s24le", out], check=True)
print("done", out)
