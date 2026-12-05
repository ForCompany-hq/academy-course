"""Render lesson slides (16:9) from a chapter's slides.py.

Usage (from the repo root):
    python3 courses/01-python-for-ai/slides/engine.py 01-engineer-setup
    node courses/01-python-for-ai/slides/render.js 01-engineer-setup

slides.py in the chapter folder defines DECKS: a list of decks, one per episode.
Each deck: {"code": "01-T1", "kind": "theory"|"practice"|"project", "slug": ..., "title": ..., "slides": [...]}
Slide types: cover, point, flow, code, terminal, compare, steps, summary, next.
In any title, wrap the highlighted phrase in [[ ]].
"""
import importlib.util
import json
import re
import sys
from html import escape as e
from pathlib import Path

HERE = Path(__file__).resolve().parent
COURSE = HERE.parent
LOGO = (COURSE / "track/assets/for-academy-graphite.svg").read_text(encoding="utf-8")
LOGO_BONE = (COURSE / "track/assets/for-academy-bone.svg").read_text(encoding="utf-8")
KIND = {"theory": ("THEORY", "شروحات نظرية"), "practice": ("PRACTICE", "تطبيق عملي"), "project": ("PROJECT", "مشروع الشابتر")}


def title_html(t, plain=False):
    t = e(t)
    return re.sub(r"\[\[(.+?)\]\]", r"\1" if plain else r'<span class="hl">\1</span>', t)


def rich(t):
    """Body text: `code` spans."""
    t = e(t)
    return re.sub(r"`(.+?)`", r'<code>\1</code>', t)


def frame(deck, i, n, inner, dark=False, cls=""):
    logo = LOGO_BONE if dark else LOGO
    return f"""
<section class="slide {'dark' if dark else ''} {cls}">
  <header><div class="logo">{logo}</div><span class="label">{e(deck['code'])} · {KIND[deck['kind']][0]}</span></header>
  <main>{inner}</main>
  <footer><span class="label">{e(deck['chapter_en'])}</span><span class="label">{i:02d} / {n:02d}</span></footer>
</section>"""


def render_slide(deck, s):
    t = s["t"]
    title = f'<h1>{title_html(s["title"])}</h1>' if "title" in s and t != "cover" else ""
    if t == "cover":
        en, ar = KIND[deck["kind"]]
        return f"""<div class="cover-body">
  <p class="cover-kicker">{e(ar)} · {e(deck['chapter_ar'])}</p>
  <h1 class="cover-title">{title_html(s['title'], plain=True)}</h1>
  <div class="bar"></div>
  <p class="cover-sub">{rich(s.get('sub', ''))}</p>
</div>"""
    if t == "point":
        items = "".join(f"<li>{rich(b)}</li>" for b in s["bullets"])
        return f'{title}<ul class="points">{items}</ul>'
    if t == "flow":
        boxes = []
        for k, step in enumerate(s["steps"]):
            label, sub = step if isinstance(step, (list, tuple)) else (step, "")
            last = " result" if k == len(s["steps"]) - 1 else ""
            boxes.append(f'<div class="box{last}"><div class="bt">{rich(label)}</div><div class="bs">{rich(sub)}</div></div>')
        cap = f'<p class="caption">{rich(s["caption"])}</p>' if s.get("caption") else ""
        return f'{title}<div class="flow">{"<div class=arrow></div>".join(boxes)}</div>{cap}'
    if t == "code":
        cap = f'<p class="caption">{rich(s["caption"])}</p>' if s.get("caption") else ""
        fname = f'<div class="fname">{e(s["file"])}</div>' if s.get("file") else ""
        dense = " dense" if s["code"].count("\n") >= 7 else ""
        return f'{title}<div class="codewrap">{fname}<pre class="code{dense}">{e(s["code"])}</pre></div>{cap}'
    if t == "terminal":
        lines = []
        for ln in s["lines"]:
            m = re.match(r"^(\$|PS>) (.*)$", ln)
            if m:
                lines.append(f'<span class="pr">{e(m.group(1))}</span> <span class="cmd">{e(m.group(2))}</span>')
            elif ln.startswith("# "):
                lines.append(f'<span class="cm">{e(ln)}</span>')
            else:
                lines.append(f'<span class="out">{e(ln)}</span>')
        cap = f'<p class="caption">{rich(s["caption"])}</p>' if s.get("caption") else ""
        dense = " dense" if len(s["lines"]) >= 8 else ""
        return f'{title}<div class="term{dense}"><div class="dots"><i></i><i></i><i></i></div><pre>{chr(10).join(lines)}</pre></div>{cap}'
    if t == "compare":
        cols = []
        for k, (head, items) in enumerate(s["cols"]):
            li = "".join(f"<li>{rich(x)}</li>" for x in items)
            cols.append(f'<div class="col{" strong" if k == len(s["cols"]) - 1 else ""}"><h2>{rich(head)}</h2><ul class="points small">{li}</ul></div>')
        return f'{title}<div class="compare">{"".join(cols)}</div>'
    if t == "steps":
        li = []
        for k, it in enumerate(s["items"], 1):
            head, desc = it if isinstance(it, (list, tuple)) else (it, "")
            li.append(f'<li><span class="num">{k:02d}</span><div><div class="st">{rich(head)}</div><div class="sd">{rich(desc)}</div></div></li>')
        dense = " dense" if len(s["items"]) >= 5 else ""
        return f'{title}<ol class="steps{dense}">{"".join(li)}</ol>'
    if t == "summary":
        li = "".join(f'<li><span class="num">{k:02d}</span><span>{rich(x)}</span></li>' for k, x in enumerate(s["items"], 1))
        return f'<h1>{title_html(s.get("title", "[[الخلاصة]]"))}</h1><ol class="summary">{li}</ol>'
    if t == "next":
        return f"""<div class="next-body"><div class="label">NEXT · {e(s['code'])}</div>
<h1 class="cover-title">{title_html(s['title'], plain=True)}</h1><p class="cover-sub">{rich(s.get('sub', ''))}</p></div>"""
    raise ValueError(f"unknown slide type {t}")


def deck_html(deck, css):
    n = len(deck["slides"])
    body = []
    for i, s in enumerate(deck["slides"], 1):
        dark = s["t"] in ("cover", "next")
        body.append(frame(deck, i, n, render_slide(deck, s), dark=dark, cls=f"t-{s['t']}"))
    return f"""<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<title>{e(deck['code'])} — {e(deck['title'])}</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter+Tight:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<style>{css}</style></head><body>{''.join(body)}</body></html>"""


def main(chapter_slug):
    chapter_dir = COURSE / chapter_slug
    spec = importlib.util.spec_from_file_location("slides", chapter_dir / "slides.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    css = (HERE / "slides.css").read_text(encoding="utf-8")
    out = HERE / "build" / chapter_slug
    out.mkdir(parents=True, exist_ok=True)
    manifest = []
    for deck in mod.DECKS:
        deck.setdefault("chapter_en", mod.CHAPTER_EN)
        deck.setdefault("chapter_ar", mod.CHAPTER_AR)
        html_path = out / f"{deck['code']}.html"
        html_path.write_text(deck_html(deck, css), encoding="utf-8")
        target = chapter_dir / ("project" if deck["kind"] == "project" else f"{deck['kind']}/{deck['slug']}") / "slides.pdf"
        manifest.append({"html": str(html_path), "pdf": str(target), "code": deck["code"], "slides": len(deck["slides"])})
    # one file with every deck, for review
    all_body = "".join(re.search(r"<body>(.*)</body>", (Path(m["html"])).read_text(encoding="utf-8"), re.S).group(1) for m in manifest)
    all_html = out / "all.html"
    all_html.write_text(deck_html({"code": "", "title": mod.CHAPTER_AR, "kind": "theory", "slides": []}, css).replace("<body></body>", f"<body>{all_body}</body>"), encoding="utf-8")
    (out / "manifest.json").write_text(json.dumps({"decks": manifest, "all_html": str(all_html), "all_pdf": str(chapter_dir / "slides-all.pdf")}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(manifest)} decks, {sum(m['slides'] for m in manifest)} slides -> {out}")


if __name__ == "__main__":
    main(sys.argv[1])
