"""Build outline.md and track.html from curriculum.json.

Usage (from the repo root):
    python3 courses/01-python-for-ai/track/build.py
    node courses/01-python-for-ai/track/render.js   # track.html -> track.pdf
"""
import json
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
COURSE_DIR = HERE.parent
data = json.loads((COURSE_DIR / "curriculum.json").read_text(encoding="utf-8"))
course, phases, chapters = data["course"], data["phases"], data["chapters"]

n_theory = sum(len(c["theory"]) for c in chapters)
n_practice = sum(len(c["practice"]) for c in chapters)
n_projects = len(chapters)
n_total = n_theory + n_practice + n_projects


def code(ch, kind, i=None):
    """Lesson code, e.g. 03-T2, 03-P1, 03-PR."""
    return f"{ch['n']}-{kind}{i if i is not None else ''}"


# ---------------------------------------------------------------- outline.md
md = []
md.append(f"# {course['number']} — {course['title']}")
md.append(f"**{course['title_en']}**\n")
md.append(f"{course['subtitle']}. كورس مدفوع.\n")
md.append(f"> **الحالة: {course['status']} {course['version']}.** المسؤول عن اعتماد المنهج وتعديله: محمد.")
md.append("> هذا الملف يُولَّد من `curriculum.json` بالأمر `python3 courses/01-python-for-ai/track/build.py`. عدّل `curriculum.json` ثم أعد التوليد، ولا تعدّل هذا الملف يدوياً.\n")
md.append("## كيف ينقسم الكورس")
md.append(f"{len(chapters)} شابتر في {len(phases)} مراحل. كل شابتر فيه ثلاثة أجزاء:\n")
md.append("| الجزء | الرمز | ماذا فيه |")
md.append("| --- | --- | --- |")
md.append("| شروحات نظرية | `T` | المفهوم والفكرة، مع أمثلة قصيرة |")
md.append("| تطبيق عملي | `P` | كتابة كود حي مع الطالب، وتمارين |")
md.append("| مشروع الشابتر | `PR` | برنامج كامل يجمع ما تعلمه في الشابتر |")
md.append(f"\nالمجموع: **{n_theory}** درساً نظرياً، **{n_practice}** درساً عملياً، **{n_projects}** مشاريع، أي **{n_total}** حلقة.\n")
md.append("رمز كل حلقة: رقم الشابتر ثم نوعها ثم رقمها، مثل `03-T2` (الشابتر 03، الدرس النظري الثاني) و `03-PR` (مشروع الشابتر 03).\n")

md.append("## لمن هذا الكورس")
md += [f"- {a}" for a in data["audience"]]
md.append("\n## ماذا يستطيع الطالب في النهاية")
md += [f"- {o}" for o in data["outcomes"]]
md.append("\n## لماذا يستحق الدفع")
md += [f"- **{w['title']}:** {w['body']}" for w in data["why_paid"]]
md.append("")
md.append("## خارطة الطريق")
for ph in phases:
    names = "، ".join(f"{c['n']} {c['title']}" for c in chapters if c["n"] in ph["chapters"])
    md.append(f"- **المرحلة {ph['n']}: {ph['title']}** ({names}). {ph['outcome']}")
md.append("\n**سلسلة المشاريع:** " + " ← ".join(f"{c['project']['title']}" for c in chapters) + "\n")

md.append("## الفهرس الكامل")
for ch in chapters:
    md.append(f"\n### الشابتر {ch['n']} — {ch['title']}")
    md.append(f"`{ch['slug']}` · {ch['goal']}\n")
    md.append("| الرمز | النوع | الدرس | ماذا فيه | المجلد |")
    md.append("| --- | --- | --- | --- | --- |")
    for i, l in enumerate(ch["theory"], 1):
        md.append(f"| `{code(ch, 'T', i)}` | نظري | {l['title']} | {l['summary']} | `theory/{l['slug']}` |")
    for i, l in enumerate(ch["practice"], 1):
        md.append(f"| `{code(ch, 'P', i)}` | عملي | {l['title']} | {l['summary']} | `practice/{l['slug']}` |")
    pr = ch["project"]
    md.append(f"| `{code(ch, 'PR')}` | مشروع | **{pr['title']}** | {pr['summary']} | `project` |")
    md.append(f"\nالمهارات في المشروع: {'، '.join(pr['skills'])}. الربط بالـ AI: {ch['ai_link']}")
    if pr.get("options"):
        md.append("\nمسارات المشروع النهائي (يختار الطالب واحداً):")
        md += [f"{i}. {o}" for i, o in enumerate(pr["options"], 1)]

md.append("\n## ترتيب المجلدات")
md.append("```")
md.append(f"courses/{course['slug']}/")
md.append("├── curriculum.json        ← مصدر الفهرس (يُعدَّل هنا)")
md.append("├── outline.md             ← هذا الملف (مولَّد)")
md.append("├── track/                 ← دليل المسار PDF ومصدره")
md.append("└── 01-engineer-setup/     ← مجلد لكل شابتر")
md.append("    ├── theory/01-what-we-build/         ← lesson.md، code/، exercises.md")
md.append("    ├── practice/01-setup-python-uv-vscode/")
md.append("    └── project/                         ← brief.md، starter/، solution/")
md.append("```")
md.append("نفس المسارات بالضبط في `academy-videos`.\n")
md.append("## أسئلة مفتوحة (لم تُحسم)")
for q in data["open_questions"]:
    md.append(f"- [ ] {q}")
(COURSE_DIR / "outline.md").write_text("\n".join(md) + "\n", encoding="utf-8")

# ---------------------------------------------------------------- track.html
e = escape


def lat(text):
    return f'<span class="lat">{e(text)}</span>'


def head(label, dark=False):
    logo = "for-academy-bone.svg" if dark else "for-academy-graphite.svg"
    return f'<div class="head"><img src="assets/{logo}" alt="FOR Academy"><span class="label">{e(label)}</span></div>'


page_no = [0]


def foot():
    page_no[0] += 1
    return f'<div class="foot"><span class="label">FOR ACADEMY · COURSE {course["number"]}</span><span class="label">{page_no[0]:02d}</span></div>'


pages = []

# 1 cover
page_no[0] += 1
pages.append(f"""
<section class="page dark grid-bg cover">
  <div class="row-between"><img src="assets/for-academy-bone.svg" style="height:9mm" alt="FOR Academy"><span class="label">COURSE {course['number']} · DRAFT {course['version'].upper()}</span></div>
  <div style="margin:auto 0">
    <div class="label" style="margin-bottom:8mm">INDEX AND ROADMAP</div>
    <h1 style="font-size:40pt;line-height:1.3">{"<br>".join(e(t) for t in course["title_lines"])}</h1>
    <div style="margin-top:9mm"><span class="bar"></span></div>
    <p style="margin-top:9mm;font-size:13pt;max-width:140mm;color:#D9D5CA">{e(course["subtitle"])}. الفهرس الكامل وخارطة الطريق: {len(chapters)} شابتر في {len(phases)} مراحل.</p>
  </div>
  <div class="row-between" style="border-top:1px solid #34362F;padding-top:4mm">
    <span class="label">{len(chapters)} CHAPTERS · {n_theory} THEORY · {n_practice} PRACTICE · {n_projects} PROJECTS</span>
    <span class="label">{course['date']}</span>
  </div>
</section>""")

# 2 idea + chapter anatomy
pages.append(f"""
<section class="page">
  {head('01 · THE IDEA')}
  <h2>الفكرة</h2>
  <p style="font-size:12.5pt;max-width:165mm">أول كورس مدفوع في FOR Academy. يبدأ من أول سطر كود، وينتهي بتطبيق ذكاء اصطناعي منشور على الإنترنت، مبني بممارسات المهندسين المحترفين.</p>
  <p class="muted" style="margin-top:3mm;max-width:165mm">ليس كورس «مقدمة». الطالب يمر بالمسار كاملاً: اللغة، ثم هندسة البرمجيات، ثم البيانات وتعلم الآلة، ثم هندسة تطبيقات الـ AI: RAG و Agents و Evals والنشر.</p>

  <h2 style="margin-top:8mm">كيف ينقسم كل شابتر</h2>
  <div class="anatomy">
    <div class="part"><div class="label">T · THEORY</div><div class="t">شروحات نظرية</div><div class="s">المفهوم والفكرة، بأمثلة قصيرة وواضحة. لماذا نحتاجه وكيف يعمل.</div></div>
    <div class="arrow">←</div>
    <div class="part"><div class="label">P · PRACTICE</div><div class="t">تطبيق عملي</div><div class="s">نكتب الكود مباشرة مع الطالب، ثم تمارين يحلّها بنفسه.</div></div>
    <div class="arrow">←</div>
    <div class="part dark"><div class="label">PR · PROJECT</div><div class="t">مشروع الشابتر</div><div class="s">برنامج كامل يجمع كل ما في الشابتر، يحتفظ به الطالب في ملفه.</div></div>
  </div>
  <p class="muted" style="font-size:10pt;margin-top:3mm">رمز كل حلقة: رقم الشابتر ثم النوع ثم الرقم. مثال: {lat('03-T2')} الدرس النظري الثاني في الشابتر 03، و {lat('03-PR')} مشروعه.</p>

  <div class="stats">
    <div><div class="big">{len(chapters)}</div><div class="s">شابتر</div></div>
    <div><div class="big">{n_theory}</div><div class="s">درس نظري</div></div>
    <div><div class="big">{n_practice}</div><div class="s">درس عملي</div></div>
    <div><div class="big">{n_projects}</div><div class="s">مشاريع</div></div>
    <div><div class="big">{n_total}</div><div class="s">حلقة في المجموع</div></div>
  </div>

  <div class="card" style="margin-top:7mm"><div class="label" style="margin-bottom:2mm">WHO IT IS FOR</div><h3>لمن هذا الكورس (مقترح)</h3>
    <ul class="clean">{''.join(f'<li>{e(a)}</li>' for a in data['audience'])}</ul></div>
  {foot()}
</section>""")

# why paid + outcomes
cards = "".join(f'<div class="why"><div class="label">{i:02d}</div><h3>{e(w["title"])}</h3><p>{e(w["body"])}</p></div>' for i, w in enumerate(data["why_paid"], 1))
outs = "".join(f'<tr><td class="n">{i:02d}</td><td>{e(o)}</td></tr>' for i, o in enumerate(data["outcomes"], 1))
pages.append(f"""
<section class="page">
  {head('02 · WHY IT IS WORTH IT')}
  <h2>لماذا يستحق الدفع</h2>
  <div class="why-grid">{cards}</div>
  <h2 style="margin-top:8mm">في النهاية يستطيع الطالب أن:</h2>
  <table>{outs}</table>
  {foot()}
</section>""")

# 3 roadmap
phase_html = []
for ph in phases:
    chs = [c for c in chapters if c["n"] in ph["chapters"]]
    nodes = "".join(
        f'<div class="rm-node"><span class="k">{c["n"]}</span><div><div class="t">{e(c["title"])}</div>'
        f'<div class="s">{len(c["theory"])} نظري · {len(c["practice"])} عملي · {e(c["project"]["title"])}</div></div></div>'
        for c in chs)
    phase_html.append(f"""
    <div class="phase">
      <div class="phase-head"><span class="label">PHASE {ph['n']} · {e(ph['title_en'])}</span><h3>المرحلة {ph['n']}: {e(ph['title'])}</h3><p class="muted s">{e(ph['outcome'])}</p></div>
      <div class="phase-nodes">{nodes}</div>
    </div>""")
pages.append(f"""
<section class="page grid-bg-light">
  {head('03 · ROADMAP')}
  <h2>خارطة الطريق</h2>
  <p class="muted" style="max-width:165mm;margin-bottom:5mm">{len(phases)} مراحل بالترتيب. كل شابتر يبني على الذي قبله، وكثير من المشاريع تطوّر مشروعاً سابقاً بدل أن تبدأ من الصفر.</p>
  {''.join(phase_html)}
  {foot()}
</section>""")

# 4 projects (split over two pages)
def prow(c):
    return (f'<tr><td class="n">{c["n"]}-PR</td><td><b>{e(c["project"]["title"])}</b> <span class="en">{e(c["project"]["title_en"])}</span>'
            f'<div class="sum">{e(c["project"]["summary"])}</div></td>'
            f'<td class="skills">{"، ".join(e(s) for s in c["project"]["skills"])}</td></tr>')
half = (len(chapters) + 1) // 2
for part, chunk in enumerate([chapters[:half], chapters[half:]], 1):
    intro = (f'<p class="muted" style="max-width:165mm;margin-bottom:5mm">في نهاية كل شابتر مشروع يُرفع على GitHub. ينتهي الكورس والطالب يملك portfolio من {n_projects} مشروعاً، آخرها تطبيق منشور على الإنترنت.</p>'
             if part == 1 else '')
    pages.append(f"""
<section class="page">
  {head(f'04 · THE PROJECTS · {part}/2')}
  <h2>المشاريع ({chunk[0]['n']}–{chunk[-1]['n']})</h2>
  {intro}
  <table class="projects"><tr><th style="width:15mm">الرمز</th><th>المشروع</th><th style="width:44mm">المهارات</th></tr>{''.join(prow(c) for c in chunk)}</table>
  {foot()}
</section>""")

# chapter pages
for ch in chapters:
    def lrows(items, kind):
        return "".join(
            f'<tr><td class="n">{code(ch, kind, i)}</td><td><b>{e(l["title"])}</b><div class="sum">{e(l["summary"])}</div></td>'
            f'<td class="slug">{"theory" if kind == "T" else "practice"}/{e(l["slug"])}</td></tr>'
            for i, l in enumerate(items, 1))
    pr = ch["project"]
    pages.append(f"""
<section class="page">
  {head(f"CHAPTER {ch['n']} · {ch['title_en']}")}
  <div class="ch-title"><span class="ch-num">{ch['n']}</span><div><h2 style="margin:0">{e(ch['title'])}</h2><div class="label" style="margin-top:1mm">{e(ch['slug'])}</div></div></div>
  <p class="goal">{e(ch['goal'])}</p>

  <div class="sec"><span class="label">T · THEORY</span><h3>شروحات نظرية</h3></div>
  <table class="lessons">{lrows(ch['theory'], 'T')}</table>

  <div class="sec"><span class="label">P · PRACTICE</span><h3>تطبيق عملي</h3></div>
  <table class="lessons">{lrows(ch['practice'], 'P')}</table>

  <div class="project-card">
    <div class="row-between"><span class="label">{ch['n']}-PR · CHAPTER PROJECT</span><span class="label">project/</span></div>
    <h3 style="margin-top:2mm">{e(pr['title'])} <span class="en">{e(pr['title_en'])}</span></h3>
    <p>{e(pr['summary'])}</p>
    <div class="tags">{''.join(f'<span class="tag">{e(s)}</span>' for s in pr['skills'])}</div>
    {('<ol class="options">' + ''.join(f'<li>{e(o)}</li>' for o in pr['options']) + '</ol><p class="closing">' + e(ch['ai_link']) + '</p>') if pr.get('options') else ''}
  </div>

  {'' if pr.get('options') else f'<div class="ai-link"><span class="label">AI LINK</span><p>{e(ch["ai_link"])}</p></div>'}
  {foot()}
</section>""")

# production
pages.append(f"""
<section class="page">
  {head('HOW WE MAKE EACH EPISODE')}
  <h2>خطة الإنتاج</h2>
  <div class="flow">
    <div class="step us"><div class="label">01 · SCRIPT</div><div class="t">النص والكود والتمارين</div><div class="who">Claude يكتب، محمد يراجع ويعتمد</div></div>
    <div class="step"><div class="label">02 · RECORD</div><div class="t">تسجيل الشرح والشاشة</div><div class="who">الفريق</div></div>
    <div class="step"><div class="label">03 · UPLOAD</div><div class="t">رفع التسجيل الخام</div><div class="who">Google Drive</div></div>
    <div class="step us"><div class="label">04 · DESIGN</div><div class="t">الشرائح، الـ Thumbnail، نص يوتيوب</div><div class="who">Claude يجهّز، الـ CEO يعتمد</div></div>
    <div class="step"><div class="label">05 · PUBLISH</div><div class="t">المونتاج النهائي والنشر</div><div class="who">academy-videos ثم يوتيوب</div></div>
  </div>

  <h2 style="margin-top:8mm">ماذا في كل مجلد</h2>
  <table>
    <tr><th style="width:42mm">المجلد</th><th>الملفات</th></tr>
    <tr><td class="code">theory/&lt;slug&gt;/</td><td>{lat('lesson.md')} خطة الدرس ونصّه، {lat('code/')} الأمثلة، {lat('exercises.md')} أسئلة مراجعة قصيرة.</td></tr>
    <tr><td class="code">practice/&lt;slug&gt;/</td><td>{lat('lesson.md')} خطوات الكتابة الحية، {lat('code/')} الكود النهائي، {lat('exercises.md')} تمارين بمستويات مع الحلول.</td></tr>
    <tr><td class="code">project/</td><td>{lat('brief.md')} وصف المشروع والمتطلبات، {lat('starter/')} نقطة البداية للطالب، {lat('solution/')} الحل الكامل.</td></tr>
  </table>

  <div class="tree">courses/{course['slug']}/
├── curriculum.json
├── outline.md
├── track/
└── 01-getting-started/
    ├── theory/01-why-python-for-ai/
    ├── practice/01-setup/
    └── project/</div>
  <p class="muted" style="font-size:10pt">نفس المسارات بالضبط في {lat('academy-videos')}. التسجيلات الخام على Google Drive، لا على GitHub.</p>
  {foot()}
</section>""")

# open questions
qs = "".join(f'<li><span class="box"></span>{e(q)}</li>' for q in data["open_questions"])
pages.append(f"""
<section class="page dark grid-bg">
  {head('OPEN QUESTIONS', dark=True)}
  <h2>ما لم يُحسم بعد</h2>
  <p style="color:#D9D5CA;max-width:165mm;margin-bottom:8mm">هذا الفهرس مسودة. القرار في المنهج لمحمد. هذه الأسئلة تحتاج جواباً قبل تسجيل أول حلقة أو أثناءه.</p>
  <ul class="q">{qs}</ul>
  <div style="margin-top:auto;margin-bottom:12mm"><div class="label" style="margin-bottom:4mm">NEXT</div>
  <p style="font-size:14pt;font-weight:600">الخطوة التالية: نص الحلقة الأولى <span class="code" style="color:var(--gold)">01-T1 what-we-build</span></p></div>
  {foot()}
</section>""")

css = (HERE / "track.css").read_text(encoding="utf-8")
html = f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>FOR Academy — {e(course['title'])}</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
{css}
</style>
</head>
<body>
{''.join(pages)}
</body>
</html>
"""
(HERE / "track.html").write_text(html, encoding="utf-8")
print(f"chapters={len(chapters)} theory={n_theory} practice={n_practice} projects={n_projects} pages={len(pages)}")
