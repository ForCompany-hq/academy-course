# Trailer audio pipeline

The trailer video follows the founder's voice. These scripts turn a raw recording into a clean voice, a score, a final mix, and the timing file the Remotion trailer reads (`src/data/trailer-timing.json`).

Working files go to `studio/out/trailer-audio/` (git-ignored; override with `TRAILER_WORK`). Brand sounds come from the `hq` repo (`HQ=/path/to/hq`, default `../../hq`).

```bash
pip install -r audio/requirements.txt
W=out/trailer-audio; mkdir -p $W
cp /path/to/recording.m4a $W/raw.m4a
ffmpeg -i $W/raw.m4a -ac 1 -ar 16000 $W/raw16k.wav
python audio/transcribe.py  $W/raw16k.wav $W/words.json   # word timestamps (Arabic)
python audio/clean_voice.py $W/raw.m4a $W/voice_clean.wav # RNNoise + spectral gate + EQ, de-ess, compression, -16 LUFS
python audio/tighten.py      # shortens long pauses → voice_tight.wav, words_tight.json, scenes.json
python audio/timeline.py     # scene cuts, brand intro/outro, word frames → src/data/trailer-timing.json
python audio/music.py        # original score locked to the timeline (100 BPM, D minor) → music.wav
python audio/mix.py          # voice + ducked music + brand sounds → -14 LUFS → public/audio/trailer-mix.wav
scripts/brand-frames.sh /path/to/hq                       # brand intro/outro/transitions as PNG frames
node scripts/render.mjs trailer                           # → out/trailer.mp4
```

Notes
- `tighten.py` holds the scene start times of the recording (`SCENES`). A new recording needs these updated from its `words.json`.
- Scene visuals read word indices from the timing file (`wordAt(scene)(i)` in `Trailer.tsx`). If a new take says different words, check those indices.
- The score is generated here, so the company owns it outright. No third-party music.
- No audio or video files are committed (see `.gitignore`).
