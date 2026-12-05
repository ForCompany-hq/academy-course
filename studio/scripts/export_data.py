"""Export slide decks and the curriculum to JSON for the Remotion studio.

Usage (from the repo root):  python3 studio/scripts/export_data.py [chapter-slug ...]
With no argument, every chapter that has a slides.py is exported.
"""
import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
COURSE = ROOT / "courses" / "01-python-for-ai"
OUT = ROOT / "studio" / "src" / "data"


def load(path: Path):
    spec = importlib.util.spec_from_file_location("slides", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def main() -> None:
    (OUT / "decks").mkdir(parents=True, exist_ok=True)
    curriculum = json.loads((COURSE / "curriculum.json").read_text(encoding="utf-8"))
    (OUT / "curriculum.json").write_text(json.dumps(curriculum, ensure_ascii=False, indent=1), encoding="utf-8")

    slugs = sys.argv[1:] or [p.parent.name for p in sorted(COURSE.glob("*/slides.py"))]
    for slug in slugs:
        mod = load(COURSE / slug / "slides.py")
        decks = []
        for d in mod.DECKS:
            decks.append({**d, "chapter_en": mod.CHAPTER_EN, "chapter_ar": mod.CHAPTER_AR})
        (OUT / "decks" / f"{slug}.json").write_text(json.dumps(decks, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"{slug}: {len(decks)} decks, {sum(len(d['slides']) for d in decks)} slides")


if __name__ == "__main__":
    main()
