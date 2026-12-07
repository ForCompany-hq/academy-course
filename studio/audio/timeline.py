"""Build the trailer timeline (video seconds) from the tightened voice: timeline.json + studio timing JSON."""
import json
import os
STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.environ.get("TRAILER_WORK", os.path.join(STUDIO, "out", "trailer-audio")) + "/"
OUT_TS = os.path.join(STUDIO, "src", "data", "trailer-timing.json")
FPS = 30
words = json.load(open(D + "words_tight.json"))
sc = json.load(open(D + "scenes.json"))          # tight-voice seconds
PRE = 1.2                                          # dark lead-in before the first word
SPLIT = 5.30                                       # tight-voice time where the hook ends
INTRO_LEN, OUTRO_LEN, TAIL = 2.8, 2.0, 1.3
hook_end = max(w["e"] for s in words for w in s["words"] if w["s"] < SPLIT)
intro_at = PRE + hook_end + 0.35
OFF2 = intro_at + INTRO_LEN + 0.05 - sc["use-vs-build"]    # voice resumes as the intro window is fully open
def v2t(t): return t + (PRE if t < SPLIT else OFF2)
order = ["hook", "use-vs-build", "title", "demo", "pipeline", "roadmap", "projects", "arabic", "why", "who", "honest", "cta"]
DARK = {"hook": 1, "use-vs-build": 0, "title": 1, "demo": 0, "pipeline": 1, "roadmap": 0, "projects": 1, "arabic": 0, "why": 1, "who": 0, "honest": 1, "cta": 1}
TRANS = {"title": "cover", "demo": "cover", "pipeline": "bar", "roadmap": "cover", "projects": "bar", "arabic": "bar", "why": "cover", "who": "bar", "honest": "cover", "cta": "cover"}
last_word_end = max(w["e"] for s in words for w in s["words"])
outro_at = v2t(last_word_end) + 0.5
total = outro_at + OUTRO_LEN + TAIL
cuts = {}
for k in order:
    if k == "hook": cuts[k] = 0.0
    elif k == "use-vs-build": cuts[k] = intro_at + 1.9
    else: cuts[k] = v2t(sc[k]) - 0.3
fr = lambda t: round(t * FPS)
scenes = []
for i, k in enumerate(order):
    a = fr(cuts[k]); b = fr(cuts[order[i + 1]]) if i + 1 < len(order) else fr(total)
    vs, ve = sc[k], (sc[order[i + 1]] if i + 1 < len(order) else 1e9)
    ws = [{"w": w["w"].strip(), "f": fr(v2t(w["s"])) - a, "e": fr(v2t(w["e"])) - a}
          for s in words for w in s["words"] if vs - 0.01 <= w["s"] < ve - 0.01]
    scenes.append({"id": k, "dark": bool(DARK[k]), "from": a, "dur": b - a, "trans": TRANS.get(k), "words": ws})
tl = {"fps": FPS, "total": fr(total), "intro": fr(intro_at), "outro": fr(outro_at), "pre": PRE, "split": SPLIT, "off2": OFF2,
      "scenes": scenes}
json.dump(tl, open(OUT_TS, "w"), ensure_ascii=False, indent=1)
json.dump(tl, open(D + "timeline.json", "w"), ensure_ascii=False, indent=1)
print(f"intro {intro_at:.2f}s outro {outro_at:.2f}s total {total:.2f}s ({fr(total)} frames)")
for s in scenes:
    print(f"{s['id']:13} from {s['from']/FPS:7.2f}s dur {s['dur']/FPS:6.2f}s  " + " ".join(f"{j}:{w['w']}@{w['f']}" for j, w in enumerate(s["words"])))
