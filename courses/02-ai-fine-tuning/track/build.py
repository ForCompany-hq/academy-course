"""Build outline.md from curriculum.json.

Usage (from the repo root):
    python3 courses/02-ai-fine-tuning/track/build.py
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
COURSE_DIR = HERE.parent
data = json.loads((COURSE_DIR / "curriculum.json").read_text(encoding="utf-8"))
course, phases, chapters = data["course"], data["phases"], data["chapters"]

n_theory = sum(len(c["theory"]) for c in chapters)
n_practice = sum(len(c["practice"]) for c in chapters)
n_projects = len(chapters)
n_total = n_theory + n_practice + n_projects
paid = {True: "كورس مدفوع.", False: "كورس مجاني.", None: "مدفوع أم مجاني: لم يُحسم."}[course["paid"]]


def code(ch, kind, i=None):
    """Lesson code, e.g. 03-T2, 03-P1, 03-PR."""
    return f"{ch['n']}-{kind}{i if i is not None else ''}"


md = []
md.append(f"# {course['number']} — {course['title']}")
md.append(f"**{course['title_en']}**\n")
md.append(f"{course['subtitle']}. {paid}\n")
md.append(f"> **الحالة: {course['status']} {course['version']} ({course['date']}).** {course['note']}")
md.append(f"> هذا الملف يُولَّد من `curriculum.json` بالأمر `python3 courses/{course['slug']}/track/build.py`. عدّل `curriculum.json` ثم أعد التوليد، ولا تعدّل هذا الملف يدوياً.\n")
md.append("## كيف ينقسم الكورس")
ph_word = "مرحلتين" if len(phases) == 2 else f"{len(phases)} مراحل"
md.append(f"{len(chapters)} شباتر في {ph_word}. كل شابتر فيه ثلاثة أجزاء:\n")
md.append("| الجزء | الرمز | ماذا فيه |")
md.append("| --- | --- | --- |")
md.append("| شروحات نظرية | `T` | المفهوم والفكرة، مع أمثلة قصيرة |")
md.append("| تطبيق عملي | `P` | كتابة كود حي مع الطالب، وتمارين |")
md.append("| مشروع الشابتر | `PR` | عمل كامل يجمع ما تعلمه في الشابتر |")
md.append(f"\nالمجموع: **{n_theory}** درساً نظرياً، **{n_practice}** درساً عملياً، **{n_projects}** مشاريع، أي **{n_total}** حلقة.\n")
md.append("رمز كل حلقة: رقم الشابتر ثم نوعها ثم رقمها، مثل `03-T2` و `03-PR`، كما في كورس 01.\n")

md.append("## المتطلبات")
md += [f"- {p}" for p in data["prerequisites"]]
md.append("\n## لمن هذا الكورس")
md += [f"- {a}" for a in data["audience"]]
md.append("\n## ماذا يستطيع الطالب في النهاية")
md += [f"- {o}" for o in data["outcomes"]]
md.append("\n## لماذا يستحق التسجيل")
md += [f"- **{w['title']}:** {w['body']}" for w in data["why_paid"]]
md.append("")
md.append("## خارطة الطريق")
for ph in phases:
    names = "، ".join(f"{c['n']} {c['title']}" for c in chapters if c["n"] in ph["chapters"])
    md.append(f"- **المرحلة {ph['n']}: {ph['title']}** ({names}). {ph['outcome']}")
md.append("\n**سلسلة المشاريع:** " + " ← ".join(c["project"]["title"] for c in chapters) + "\n")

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
    md.append(f"\nالمهارات في المشروع: {'، '.join(pr['skills'])}. لماذا يهم: {ch['ai_link']}")
    if pr.get("options"):
        md.append("\nمسارات المشروع النهائي (يختار الطالب واحداً):")
        md += [f"{i}. {o}" for i, o in enumerate(pr["options"], 1)]

md.append("\n## أسئلة مفتوحة (لم تُحسم)")
md += [f"- [ ] {q}" for q in data["open_questions"]]
(COURSE_DIR / "outline.md").write_text("\n".join(md) + "\n", encoding="utf-8")
print(f"outline.md: {len(chapters)} chapters, {n_total} episodes")
