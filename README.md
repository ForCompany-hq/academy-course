# academy-course — كورسات أكاديمية FOR

هنا خطط كورسات **FOR Academy** ومحتوى دروسها: المنهج، خطة كل درس ونصّه، أمثلة الكود، والتمارين.
المسؤول عن المحتوى: **محمد**.

| المستودع | ماذا فيه |
| --- | --- |
| `hq` | ذاكرة الشركة: القرارات، الهوية البصرية، خطط الموقع |
| `academy-course` | **هذا المستودع**: خطط الكورسات، نصوص الدروس، الكود، التمارين |
| `academy-videos` | الفيديوهات النهائية، الـ Thumbnail، نص يوتيوب |

اسم مجلد الكورس والدرس هنا هو **نفسه تماماً** في `academy-videos`.

## الكورسات

| # | الكورس | المجلد | الحالة |
| --- | --- | --- | --- |
| 01 | بايثون وهندسة الذكاء الاصطناعي (مدفوع) | `courses/01-python-for-ai/` | مسودة v0.3: 16 شابتر في 4 مراحل، 128 حلقة · الفهرس في `outline.md` · الدليل PDF في `track/track.pdf` |

## ترتيب المجلدات

كل كورس مقسّم إلى **شباتر**، وكل شابتر فيه ثلاثة أجزاء: **شروحات نظرية** (`theory`)، **تطبيق عملي** (`practice`)، و**مشروع الشابتر** (`project`).

```
academy-course/
├── README.md
├── CLAUDE.md
├── templates/lesson-plan.md
└── courses/
    └── 01-python-for-ai/
        ├── curriculum.json            ← مصدر الفهرس: كل الشباتر والدروس والمشاريع
        ├── outline.md                 ← الفهرس الكامل (يُولَّد من curriculum.json)
        ├── track/                     ← دليل المسار PDF ومصدره
        └── 01-engineer-setup/         ← مجلد لكل شابتر
            ├── theory/
            │   └── 01-what-we-build/       ← lesson.md، code/، exercises.md
            ├── practice/
            │   └── 01-setup-python-uv-vscode/
            └── project/                    ← brief.md، starter/، solution/
```

**تعديل الفهرس:** عدّل `curriculum.json`، ثم شغّل:
```
python3 courses/01-python-for-ai/track/build.py      # يحدّث outline.md و track.html
node courses/01-python-for-ai/track/render.js        # يحدّث track.pdf
```

## الشرائح والفيديو (studio)

الشرائح تُبنى بـ Remotion في مجلد `studio/`: كل حلقة تخرج فيديو متحرك (MP4، 1920×1080) لنعرضه أثناء التسجيل أو نركّبه مع الصوت، وملف `slides.pdf` ثابت للمراجعة يوضع في مجلد الحلقة.

- نص الشرائح كلها في ملف واحد لكل شابتر: `courses/01-python-for-ai/<الشابتر>/slides.py`.
- للتعديل: عدّل `slides.py`، ثم شغّل:
```
python3 studio/scripts/export_data.py            # ينقل النصوص إلى studio
cd studio && npm install                          # أول مرة فقط
npm run studio                                    # معاينة حيّة في المتصفح
node scripts/render.mjs roadmap 01-T1             # فيديو + PDF في studio/out/
```
- الفيديوهات الناتجة لا تُرفع هنا. تذهب إلى `academy-videos` أو Google Drive.
- حتى الآن: الحلقة `01-T1` بالتصميم الجديد، وفيديو خارطة الطريق. باقي حلقات الشابتر 01 نصوصها جاهزة وتنتظر الرندر.

## تسمية الملفات
- إنجليزي، أحرف صغيرة، شرطات بين الكلمات: `02-variables-and-types`.
- ترقيم بخانتين: `01-`، `02-`، `10-`.
- لا مسافات ولا عربي في أسماء الملفات. العنوان العربي يُكتب داخل الملف.

## ما لا يوضع هنا أبداً
- الفيديو والتسجيلات الخام وملفات المونتاج (مكانها `academy-videos` أو القرص الخارجي).
- مفاتيح API وكلمات السر وملفات `.env`. في الدروس نكتب `YOUR_API_KEY` مكان المفتاح.
