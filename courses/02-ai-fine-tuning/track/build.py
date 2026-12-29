"""Build outline.md and track.html from curriculum.json.

Usage (from the repo root):
    python3 courses/02-ai-fine-tuning/track/build.py
    node courses/02-ai-fine-tuning/track/render.js   # track.html -> track.pdf
"""
import json
from html import escape as e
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
ph_word = "مرحلتين" if len(phases) == 2 else f"{len(phases)} مراحل"


def items(ch):
    return ch["theory"] + ch["practice"] + [ch["project"]]


def ch_min(ch):
    return sum(i["minutes"] for i in items(ch))


total_min = sum(ch_min(c) for c in chapters)


def rng(lst):
    lo, hi = min(lst), max(lst)
    return f"{lo}" if lo == hi else f"{lo}–{hi}"


all_min = [i["minutes"] for c in chapters for i in items(c)]
r_all = rng(all_min)
r_t = rng([l["minutes"] for c in chapters for l in c["theory"]])
r_p = rng([l["minutes"] for c in chapters for l in c["practice"]])
r_pr = rng([c["project"]["minutes"] for c in chapters])


def hm(m):
    h, r = divmod(m, 60)
    if not h:
        return f"{m} دقيقة"
    hs = "ساعة" if h == 1 else ("ساعتين" if h == 2 else f"{h} ساعات")
    return hs if not r else f"{hs} و {r} دقيقة"


def code(ch, kind, i=None):
    return f"{ch['n']}-{kind}{i if i is not None else ''}"


# ---------------------------------------------------------------- outline.md
md = []
md.append(f"# {course['number']} — {course['title']}")
md.append(f"**{course['title_en']}**\n")
md.append(f"{course['subtitle']}. {paid}\n")
md.append(f"> **الحالة: {course['status']} {course['version']} ({course['date']}).** {course['note']}")
md.append(f"> هذا الملف يُولَّد من `curriculum.json` بالأمر `python3 courses/{course['slug']}/track/build.py`. عدّل `curriculum.json` ثم أعد التوليد، ولا تعدّل هذا الملف يدوياً.\n")
md.append("## الكورس بالأرقام")
md.append(f"- {len(chapters)} شباتر في {ph_word}، {n_total} حلقة: {n_theory} نظري، {n_practice} عملي، {n_projects} مشاريع.")
md.append(f"- مدة الفيديو: حوالي **{hm(total_min)}** (تقدير). الحلقة {r_all} دقائق.")
md.append(f"- مدة الدراسة المقترحة: **{len(data['schedule']['plan'])} أسابيع**. {data['schedule']['note']}\n")
md.append("| الجزء | الرمز | ماذا فيه |")
md.append("| --- | --- | --- |")
md.append("| شروحات نظرية | `T` | الفكرة بكلام بسيط، بأمثلة |")
md.append("| تطبيق عملي | `P` | نشغّل الدفتر الجاهز خطوة بخطوة مع الطالب |")
md.append("| مشروع الشابتر | `PR` | الطالب يطبّق على مهمته وبياناته هو |")
md.append("\nرمز كل حلقة: رقم الشابتر ثم نوعها ثم رقمها، مثل `03-T2` و `03-PR`.\n")
md.append("## المتطلبات")
md += [f"- {p}" for p in data["prerequisites"]]
md.append("\n## لمن هذا الكورس")
md += [f"- {a}" for a in data["audience"]]
md.append("\n## ماذا يستطيع الطالب في النهاية")
md += [f"- {o}" for o in data["outcomes"]]
md.append("\n## لماذا يستحق التسجيل")
md += [f"- **{w['title']}:** {w['body']}" for w in data["why_paid"]]
md.append("\n## خارطة الطريق")
for ph in phases:
    names = "، ".join(f"{c['n']} {c['title']}" for c in chapters if c["n"] in ph["chapters"])
    md.append(f"- **المرحلة {ph['n']}: {ph['title']}** ({names}). {ph['outcome']}")
md.append("\n**خطة الدراسة:**\n")
md.append("| متى | ماذا | الوقت |")
md.append("| --- | --- | --- |")
md += [f"| {s['when']} | {s['what']} | {s['hours']} |" for s in data["schedule"]["plan"]]
md.append("\n**الأدوات (كلها مجانية):** " + "، ".join(f"{t['name']} ({t['why']})" for t in data["tools"]) + "\n")
md.append("## المشاريع")
md.append("| الرمز | المشروع | ماذا يسلّم الطالب |")
md.append("| --- | --- | --- |")
md += [f"| `{code(c, 'PR')}` | **{c['project']['title']}** | {c['project']['summary']} |" for c in chapters]
md.append("\n## الفهرس الكامل: ماذا نشرح في كل حلقة")
for ch in chapters:
    md.append(f"\n### الشابتر {ch['n']} — {ch['title']} (حوالي {hm(ch_min(ch))})")
    md.append(f"`{ch['slug']}` · {ch['goal']}\n")
    md.append("| الرمز | النوع | الدرس | المدة | ماذا نشرح |")
    md.append("| --- | --- | --- | --- | --- |")
    rows = [(code(ch, "T", i), "نظري", l) for i, l in enumerate(ch["theory"], 1)]
    rows += [(code(ch, "P", i), "عملي", l) for i, l in enumerate(ch["practice"], 1)]
    rows += [(code(ch, "PR"), "مشروع", ch["project"])]
    for c, k, l in rows:
        title = f"**{l['title']}**" if k == "مشروع" else l["title"]
        md.append(f"| `{c}` | {k} | {title} | {l['minutes']} د | {' · '.join(l['points'])} |")
    if ch["project"].get("options"):
        md.append("\nمسارات المشروع النهائي (يختار الطالب واحداً):")
        md += [f"{i}. {o}" for i, o in enumerate(ch["project"]["options"], 1)]
md.append("\n## أسئلة مفتوحة (لم تُحسم)")
md += [f"- [ ] {q}" for q in data["open_questions"]]
(COURSE_DIR / "outline.md").write_text("\n".join(md) + "\n", encoding="utf-8")

# ---------------------------------------------------------------- track.html
def lat(t):
    return f'<span class="lat">{e(t)}</span>'


def head(label, dark=False):
    logo = "for-academy-bone.svg" if dark else "for-academy-graphite.svg"
    return f'<div class="head"><img src="assets/{logo}" alt="FOR Academy"><span class="label">{e(label)}</span></div>'


page_no = [0]


def foot():
    page_no[0] += 1
    return f'<div class="foot"><span class="label">FOR ACADEMY · AI ع مقاسك · {course["version"].upper()}</span><span class="label">{page_no[0]:02d}</span></div>'


def pts(p):
    return '<ul class="pts">' + "".join(f"<li>{e(x)}</li>" for x in p) + "</ul>"


hours_txt = hm(total_min)
weeks = len(data["schedule"]["plan"])
pages = []

page_no[0] += 1
pages.append(f"""
<section class="page dark grid-bg cover">
  <div class="row-between"><img src="assets/for-academy-bone.svg" style="height:9mm" alt="FOR Academy"><span class="label">COURSE PLAN · DRAFT {course['version'].upper()}</span></div>
  <div style="margin:auto 0">
    <div class="label" style="margin-bottom:8mm">FINE-TUNING FOR EVERYONE</div>
    <h1 style="font-size:54pt;line-height:1.25">AI ع مقاسك</h1>
    <div style="margin-top:9mm"><span class="bar"></span></div>
    <p style="margin-top:9mm;font-size:14pt;max-width:140mm;color:#D9D5CA">موديل جاهز + بياناتك = موديلك الخاص.</p>
    <p style="margin-top:2mm;font-size:11.5pt;max-width:140mm;color:#A3A094">الخطة، المدة، ماذا نشرح في كل حلقة، والمشاريع. كورس قصير للجميع، بلا خبرة برمجة.</p>
  </div>
  <div class="row-between" style="border-top:1px solid #34362F;padding-top:4mm">
    <span class="label">{len(chapters)} CHAPTERS · {n_total} EPISODES · ~{total_min} MIN VIDEO · {weeks} WEEKS</span>
    <span class="label">{course['date']}</span>
  </div>
</section>""")

pages.append(f"""
<section class="page">
  {head('01 · THE PLAN AT A GLANCE')}
  <h2>الفكرة</h2>
  <p style="font-size:12.5pt;max-width:165mm">أول كورس يُطلق في FOR Academy. الطالب يأخذ موديل ذكاء اصطناعي جاهزاً ومفتوحاً، ويعلّمه من أمثلته هو، فيخرج بموديل يفهم شغله ويرد بأسلوبه.</p>
  <p class="muted" style="margin-top:3mm;max-width:165mm">بلا برمجة: كل خطوة بدفتر {lat('Colab')} جاهز، والطالب يغيّر الإعدادات ويضغط تشغيل. نشرح ماذا يحدث، ولا نطلب منه كتابة الكود.</p>

  <div class="stats">
    <div><div class="big">{len(chapters)}</div><div class="s">شباتر</div></div>
    <div><div class="big">{n_total}</div><div class="s">حلقة</div></div>
    <div><div class="big">{n_projects}</div><div class="s">مشاريع</div></div>
    <div><div class="big">~{total_min}</div><div class="s">دقيقة فيديو</div></div>
    <div><div class="big">{weeks}</div><div class="s">أسابيع دراسة</div></div>
  </div>
  <p class="muted s" style="margin-top:2mm">الحلقة {r_all} دقائق. {e(data["schedule"]["note"])}</p>

  <h2 style="margin-top:7mm">كيف ينقسم كل شابتر</h2>
  <div class="anatomy">
    <div class="part"><div class="label">T · THEORY</div><div class="t">شرح</div><div class="s">الفكرة بكلام بسيط وأمثلة من الحياة. {r_t} دقائق.</div></div>
    <div class="arrow">←</div>
    <div class="part"><div class="label">P · PRACTICE</div><div class="t">تطبيق</div><div class="s">نشغّل الدفتر الجاهز خطوة بخطوة مع الطالب. {r_p} دقائق.</div></div>
    <div class="arrow">←</div>
    <div class="part dark"><div class="label">PR · PROJECT</div><div class="t">مشروع</div><div class="s">الطالب يطبّق على مهمته وبياناته هو. {r_pr} دقائق.</div></div>
  </div>

  <div class="card" style="margin-top:7mm"><div class="label" style="margin-bottom:2mm">PREREQUISITES</div><h3>ماذا يحتاج الطالب</h3>
    <ul class="clean">{''.join(f'<li>{e(a)}</li>' for a in data['prerequisites'])}</ul></div>
  {foot()}
</section>""")

cards = "".join(f'<div class="why"><div class="label">{i:02d}</div><h3>{e(w["title"])}</h3><p>{e(w["body"])}</p></div>' for i, w in enumerate(data["why_paid"], 1))
outs = "".join(f'<tr><td class="n">{i:02d}</td><td>{e(o)}</td></tr>' for i, o in enumerate(data["outcomes"], 1))
pages.append(f"""
<section class="page">
  {head('02 · WHO AND WHY')}
  <h2>لمن هذا الكورس</h2>
  <ul class="clean" style="margin-bottom:6mm">{''.join(f'<li>{e(a)}</li>' for a in data['audience'])}</ul>
  <h2>في النهاية يستطيع الطالب أن:</h2>
  <table style="margin-bottom:7mm">{outs}</table>
  <h2>لماذا يسجّل</h2>
  <div class="why-grid">{cards}</div>
  {foot()}
</section>""")

phase_html = []
for ph in phases:
    chs = [c for c in chapters if c["n"] in ph["chapters"]]
    nodes = "".join(
        f'<div class="rm-node"><span class="k">{c["n"]}</span><div><div class="t">{e(c["title"])}</div>'
        f'<div class="s">{len(items(c))} حلقات · حوالي {ch_min(c)} دقيقة</div></div></div>' for c in chs)
    phase_html.append(f"""
    <div class="phase">
      <div class="phase-head"><span class="label">PHASE {ph['n']} · {e(ph['title_en'])}</span><h3>المرحلة {ph['n']}: {e(ph['title'])}</h3><p class="muted s">{e(ph['outcome'])}</p></div>
      <div class="phase-nodes">{nodes}</div>
    </div>""")
sched = "".join(f'<div><div class="label">WEEK {i}</div><div class="t">{e(s["what"])}</div><div class="h">{e(s["hours"])}</div></div>'
                for i, s in enumerate(data["schedule"]["plan"], 1))
tools = "".join(f'<tr><td style="width:45mm"><b>{e(t["name"])}</b></td><td class="muted">{e(t["why"])}</td></tr>' for t in data["tools"])
pages.append(f"""
<section class="page grid-bg-light">
  {head('03 · ROADMAP AND TIME')}
  <h2>خارطة الطريق</h2>
  {''.join(phase_html)}
  <h2 style="margin-top:7mm">المدة: {weeks} أسابيع</h2>
  <p class="muted" style="margin-bottom:3mm">حوالي {hours_txt} فيديو، والباقي وقت التطبيق على بيانات الطالب. {e(data['schedule']['note'])}</p>
  <div class="sched">{sched}</div>
  <h2 style="margin-top:7mm">الأدوات، كلها مجانية</h2>
  <table>{tools}</table>
  {foot()}
</section>""")

prow = "".join(
    f'<tr><td class="n">{c["n"]}-PR</td><td><b>{e(c["project"]["title"])}</b> <span class="en">{e(c["project"]["title_en"])}</span>'
    f'<div class="sum">{e(c["project"]["summary"])}</div></td><td class="min">{c["project"]["minutes"]} min</td></tr>' for c in chapters)
final = chapters[-1]["project"]
pages.append(f"""
<section class="page">
  {head('04 · THE PROJECTS')}
  <h2>المشاريع</h2>
  <p class="muted" style="max-width:165mm;margin-bottom:5mm">كل مشروع خطوة في مشروع واحد كبير: من فكرة المهمة إلى موديل يعمل على جهاز الطالب. الطالب يشتغل على مهمته وبياناته هو من أول شابتر.</p>
  <table class="projects"><tr><th style="width:15mm">الرمز</th><th>المشروع: ماذا يسلّم الطالب</th><th style="width:16mm">المدة</th></tr>{prow}</table>
  <div class="project-card" style="margin-top:8mm">
    <div class="label">FINAL PROJECT · CHOOSE ONE</div>
    <h3 style="margin-top:2mm">{e(final['title'])}</h3>
    <ol class="options" style="margin-top:2mm;padding-right:5mm">{''.join(f'<li>{e(o)}</li>' for o in final['options'])}</ol>
  </div>
  {foot()}
</section>""")

for ch in chapters:
    def lrows(lst, kind):
        return "".join(
            f'<tr><td class="n">{code(ch, kind, i)}</td><td><b>{e(l["title"])}</b>{pts(l["points"])}</td>'
            f'<td class="min">{l["minutes"]} min</td></tr>' for i, l in enumerate(lst, 1))
    pr = ch["project"]
    pages.append(f"""
<section class="page">
  {head(f"CHAPTER {ch['n']} · {ch['title_en']}")}
  <div class="ch-title"><span class="ch-num">{ch['n']}</span><div><h2 style="margin:0">{e(ch['title'])}</h2><div class="label" style="margin-top:1mm">{len(items(ch))} EPISODES · ~{ch_min(ch)} MIN</div></div></div>
  <p class="goal">{e(ch['goal'])}</p>
  <div class="sec"><span class="label">T · THEORY</span><h3>الشرح: ماذا نقول</h3></div>
  <table class="lessons">{lrows(ch['theory'], 'T')}</table>
  <div class="sec"><span class="label">P · PRACTICE</span><h3>التطبيق: ماذا نعمل</h3></div>
  <table class="lessons">{lrows(ch['practice'], 'P')}</table>
  <div class="project-card">
    <div class="row-between"><span class="label">{ch['n']}-PR · CHAPTER PROJECT</span><span class="label">{pr['minutes']} MIN</span></div>
    <h3 style="margin-top:2mm">{e(pr['title'])} <span class="en">{e(pr['title_en'])}</span></h3>
    <p>{e(pr['summary'])}</p>
    {pts(pr['points'])}
  </div>
  <div class="ai-link"><span class="label">WHY IT MATTERS</span><p>{e(ch["ai_link"])}</p></div>
  {foot()}
</section>""")

qs = "".join(f'<li><span class="box"></span>{e(q)}</li>' for q in data["open_questions"])
pages.append(f"""
<section class="page dark grid-bg">
  {head('OPEN QUESTIONS', dark=True)}
  <h2>ما لم يُحسم بعد</h2>
  <p style="color:#D9D5CA;max-width:165mm;margin-bottom:8mm">هذه الخطة مسودة {e(course['version'])}. القرار في المنهج لمحمد. هذه الأسئلة تحتاج جواباً قبل التسجيل أو أثناءه.</p>
  <ul class="q">{qs}</ul>
  <div style="margin-top:auto;margin-bottom:12mm"><div class="label" style="margin-bottom:4mm">NEXT</div>
  <p style="font-size:14pt;font-weight:600">الخطوة التالية: نص أول حلقة <span class="code" style="color:var(--gold)">01-T1 ready-model-plus-your-data</span></p></div>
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
print(f"chapters={len(chapters)} episodes={n_total} minutes={total_min} pages={len(pages)}")
