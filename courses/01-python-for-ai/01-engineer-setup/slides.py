"""Slides for chapter 01 — the engineer's setup.

Build:  python3 studio/scripts/export_data.py 01-engineer-setup
        cd studio && node scripts/render.mjs 01-T1
Wrap the highlighted phrase of a title in [[ ]]. `backticks` in body text become code.
Bullets may be ("IconName", "text"); flow and steps items ("head", "desc", "IconName") (lucide-react names).
"""

CHAPTER_EN = "CHAPTER 01 · THE ENGINEER'S SETUP"
CHAPTER_AR = "بيئة المهندس"

DECKS = [
    # ------------------------------------------------------------------ 01-T1
    {
        "code": "01-T1", "kind": "theory", "slug": "01-what-we-build", "title": "ماذا سنبني في هذا الكورس",
        "slides": [
            {"t": "cover", "title": "ماذا [[سنبني]] في هذا الكورس"},
            {"t": "point", "title": "من أول سطر كود إلى [[تطبيق منشور]]", "bullets": [
                ("Sprout", "نبدأ من الصفر. لا يُشترط أن تكون كتبت كوداً من قبل."),
                ("Globe", "ننتهي بتطبيق ذكاء اصطناعي يعمل على الإنترنت، بنيته أنت."),
                ("GitBranch", "كل شابتر ينتهي بمشروع يُرفع على GitHub.")]},
            {"t": "flow", "title": "[[أربع مراحل]] بالترتيب", "steps": [
                ("بايثون الاحترافي", "الشباتر 01 إلى 04", "SquareTerminal"),
                ("هندسة البرمجيات", "الشباتر 05 إلى 08", "Boxes"),
                ("البيانات وتعلم الآلة", "الشباتر 09 و 10", "ChartScatter"),
                ("هندسة الـ AI", "الشباتر 11 إلى 16", "Layers")],
                "caption": "كل مرحلة تبني على التي قبلها. لا نقفز إلى الـ AI قبل أن نكتب كوداً نثق به."},
            {"t": "roadmap", "title": "الخريطة: [[16 شابتر]] حتى تطبيق منشور"},
            {"t": "stats", "title": "ماذا يوجد [[داخل الكورس]]", "items": [
                (16, "شابتر"), (128, "حلقة"), (16, "مشروع على GitHub"), (1, "تطبيق منشور في النهاية")]},
            {"t": "point", "title": "ما هو [[AI Engineer]] فعلاً؟", "bullets": [
                ("Workflow", "يبني أنظمة تستخدم النماذج. لا يدرّب نموذجاً لغوياً كبيراً من الصفر."),
                ("Wrench", "نصف عمله هندسة برمجيات عادية: بيانات، APIs، اختبارات، نشر."),
                ("Gauge", "والنصف الآخر: يختار النموذج، يكتب الـ prompt، ويقيس الجودة والتكلفة.")]},
            {"t": "compare", "title": "يستخدم الـ AI، أم [[يبني به]]؟", "cols": [
                ("يستخدم", ["يكتب سؤالاً في واجهة محادثة", "ينسخ الرد ويثق به", "لا يعرف متى يخطئ النموذج"]),
                ("يبني", ["يربط النموذج ببيانات حقيقية", "يتحقق من الرد بالكود", "يقيس الجودة ويعرف الحدود"])]},
            {"t": "flow", "title": "المشروع [[النهائي]]", "steps": [
                ("مستندات", "PDF، عقود، وثائق شركة", "FileText"),
                ("بايثون و FastAPI", "خدمة تقرأ وتعالج", "Server"),
                ("RAG أو Agent", "النموذج يفهم ويجيب", "FileSearch"),
                ("تطبيق منشور", "رابط يعمل على الإنترنت", "Globe")]},
            {"t": "steps", "title": "كيف يمشي [[كل شابتر]]", "items": [
                ("شروحات نظرية", "الفكرة: لماذا نحتاجها وكيف تعمل.", "BookOpen"),
                ("تطبيق عملي", "نكتب الكود معاً، ثم تمارين تحلّها وحدك.", "Code"),
                ("مشروع الشابتر", "برنامج كامل يجمع ما تعلمته، على GitHub.", "Hammer")]},
            {"t": "point", "title": "ماذا [[تحتاج]]", "bullets": [
                ("Laptop", "جهاز كمبيوتر: Windows أو Mac."),
                ("CalendarClock", "وقت ثابت كل أسبوع. الاستمرار أهم من السرعة."),
                ("Sigma", "لا رياضيات متقدمة. نشرح ما نحتاجه عندما نحتاجه.")]},
            {"t": "point", "title": "صادقون [[من البداية]]", "bullets": [
                ("TriangleAlert", "الـ AI ليس سحراً. سنرى أين يخطئ، ونتعلم كيف نقيس ذلك."),
                ("Keyboard", "التعلم يحتاج أن تكتب الكود بيدك، لا أن تشاهد فقط."),
                ("CirclePause", "في كل درس عملي: أوقف الفيديو واكتب معنا.")]},
            {"t": "summary", "items": [
                "الكورس من الصفر إلى تطبيق AI منشور، في أربع مراحل.",
                "الـ AI Engineer مهندس برمجيات يبني أنظمة حول النماذج.",
                "كل شابتر: نظري، ثم عملي، ثم مشروع على GitHub."]},
            {"t": "next", "code": "01-T2", "title": "كيف [[يعمل]] البرنامج", "sub": "ماذا يحدث بين كتابة الكود وظهور النتيجة."},
        ],
    },
    # ------------------------------------------------------------------ 01-T2
    {
        "code": "01-T2", "kind": "theory", "slug": "02-how-python-runs", "title": "كيف يعمل البرنامج",
        "slides": [
            {"t": "cover", "title": "كيف [[يعمل]] البرنامج"},
            {"t": "point", "title": "البرنامج = [[تعليمات]]", "bullets": [
                "الكمبيوتر ينفّذ تعليمات بالترتيب، سطراً بعد سطر.",
                "لا يفهم ما تقصده. ينفّذ ما كتبته بالضبط.",
                "لغة البرمجة طريقة لكتابة التعليمات يفهمها الإنسان والآلة معاً."]},
            {"t": "flow", "title": "من الملف إلى [[النتيجة]]", "steps": [
                ("hello.py", "ملف نصي فيه الكود"),
                ("المفسّر", "برنامج python"),
                ("التنفيذ", "سطراً بعد سطر"),
                ("النتيجة", "أو رسالة خطأ")]},
            {"t": "code", "title": "أول نظرة على [[الكود]]", "file": "hello.py",
             "code": 'name = "سارة"\nprint("مرحباً", name)',
             "caption": "السطر الأول يحفظ قيمة باسم `name`. الثاني يطبعها."},
            {"t": "terminal", "title": "ثم [[نشغّله]]", "lines": ["$ python hello.py", "مرحباً سارة"],
             "caption": "نكتب في المحرر، ونشغّل من الطرفية."},
            {"t": "point", "title": "ما هو [[المفسّر]]؟", "bullets": [
                "برنامج اسمه `python` يقرأ الكود وينفّذه.",
                "لهذا نثبّت Python قبل أي شيء آخر.",
                "ينفّذ وهو يقرأ، فيتوقف عند أول خطأ يصادفه."]},
            {"t": "code", "title": "التنفيذ [[بالترتيب]]", "file": "order.py",
             "code": 'print("1")\nprint("2")\nprnt("3")\nprint("4")',
             "caption": "يطبع 1 و 2، ثم يتوقف عند الخطأ في السطر 3. السطر 4 لا يُنفَّذ أبداً."},
            {"t": "point", "title": "الذاكرة: أين تذهب [[القيم]]؟", "bullets": [
                "`name = \"سارة\"` تحجز مكاناً في الذاكرة وتعطيه اسماً.",
                "المتغير اسم يشير إلى قيمة.",
                "عندما ينتهي البرنامج، تُمسح الذاكرة. لحفظ شيء نكتبه في ملف (الشابتر 06)."]},
            {"t": "compare", "title": "الكتابة [[مقابل]] التشغيل", "cols": [
                ("الكتابة", ["في المحرر: VS Code", "ملف `.py` نص عادي", "لا شيء يحدث بعد"]),
                ("التشغيل", ["في الطرفية", "`python` يقرأ الملف", "النتيجة، أو رسالة خطأ"])]},
            {"t": "summary", "items": [
                "البرنامج تعليمات تُنفَّذ بالترتيب، كما كُتبت بالضبط.",
                "المفسّر `python` يقرأ الملف وينفّذه، ويتوقف عند أول خطأ.",
                "المتغير اسم لقيمة في الذاكرة، والذاكرة تُمسح عند الانتهاء."]},
            {"t": "next", "code": "01-T3", "title": "[[الطرفية]] للمبرمج", "sub": "المكان الذي ستشغّل منه كل شيء."},
        ],
    },
    # ------------------------------------------------------------------ 01-T3
    {
        "code": "01-T3", "kind": "theory", "slug": "03-terminal-basics", "title": "الطرفية للمبرمج",
        "slides": [
            {"t": "cover", "title": "[[الطرفية]] للمبرمج"},
            {"t": "point", "title": "لماذا [[الطرفية]]؟", "bullets": [
                "أغلب أدوات المبرمج تعمل منها: Python و Git و uv.",
                "أسرع من النقر، بعد أن تعرف بضعة أوامر.",
                "الخوادم التي سننشر عليها تطبيقنا لا واجهة رسومية لها."]},
            {"t": "compare", "title": "أين [[أجدها]]؟", "cols": [
                ("Windows", ["PowerShell", "أو الطرفية داخل VS Code", "Terminal ← New Terminal"]),
                ("Mac", ["تطبيق Terminal", "أو الطرفية داخل VS Code", "نفس الأوامر تقريباً"])]},
            {"t": "point", "title": "[[المسار]] (path)", "bullets": [
                "كل ملف له عنوان: المجلدات من الأعلى حتى الملف.",
                "على Mac يكون هكذا: `/Users/sara/projects/hello.py`",
                "وعلى Windows هكذا: `C:\\Users\\sara\\projects\\hello.py`"]},
            {"t": "terminal", "title": "أين [[أنا]]؟ وماذا هنا؟", "lines": [
                "# أين أنا الآن؟", "$ pwd", "/Users/sara", "# ماذا في هذا المجلد؟", "$ ls", "Desktop  Documents  Downloads  projects"]},
            {"t": "terminal", "title": "[[التنقل]] بين المجلدات", "lines": [
                "$ cd projects", "$ pwd", "/Users/sara/projects", "# ارجع مجلداً للأعلى", "$ cd .."]},
            {"t": "terminal", "title": "إنشاء مجلد و[[فتحه]]", "lines": [
                "$ mkdir for-academy", "$ cd for-academy", "$ code ."],
             "caption": "`code .` يفتح المجلد الحالي في VS Code. النقطة تعني: هنا."},
            {"t": "point", "title": "[[متغيرات البيئة]]", "bullets": [
                "قيم يعرفها النظام وكل برنامج يعمل عليه.",
                "مثل `PATH`: الأماكن التي يبحث فيها النظام عن البرامج.",
                "لاحقاً نحفظ فيها مفاتيح API بدل كتابتها داخل الكود."]},
            {"t": "terminal", "title": "قراءة [[متغير بيئة]]", "lines": [
                "# Mac", "$ echo $HOME", "/Users/sara", "# Windows (PowerShell)", "PS> echo $env:USERPROFILE", "C:\\Users\\sara"]},
            {"t": "steps", "title": "خمسة أوامر [[تكفي للبداية]]", "items": [
                ("`pwd`", "أين أنا؟"), ("`ls`", "ماذا هنا؟"), ("`cd`", "انتقل إلى مجلد"),
                ("`mkdir`", "أنشئ مجلداً"), ("`code .`", "افتح المجلد في VS Code")]},
            {"t": "summary", "items": [
                "الطرفية هي المكان الذي تعمل منه أدوات المبرمج.",
                "كل ملف له مسار، ونتنقل بينها بـ `cd`.",
                "متغيرات البيئة قيم يقرأها أي برنامج، وفيها سنحفظ المفاتيح."]},
            {"t": "next", "code": "01-T4", "title": "Git و GitHub: [[لماذا]] وكيف", "sub": "تاريخ كامل لكل ما تكتبه."},
        ],
    },
    # ------------------------------------------------------------------ 01-T4
    {
        "code": "01-T4", "kind": "theory", "slug": "04-git-concepts", "title": "Git و GitHub: لماذا وكيف",
        "slides": [
            {"t": "cover", "title": "Git و GitHub: [[لماذا]] وكيف"},
            {"t": "point", "title": "[[المشكلة]]", "bullets": [
                "`final.py` ثم `final-2.py` ثم `final-final.py`",
                "لا تعرف ماذا تغيّر، ومتى، ولماذا.",
                "وإذا خرّبت شيئاً يعمل، لا طريق للعودة."]},
            {"t": "point", "title": "Git يحفظ [[تاريخ المشروع]]", "bullets": [
                "كل حفظ (commit) لقطة للمشروع كله، مع رسالة تشرحها.",
                "تستطيع الرجوع إلى أي لقطة سابقة.",
                "يعمل على جهازك، بدون إنترنت."]},
            {"t": "flow", "title": "[[دورة العمل]]", "steps": [
                ("تعديل", "تكتب وتغيّر الملفات"),
                ("git add", "تختار ما سيُحفظ"),
                ("git commit", "لقطة مع رسالة"),
                ("git push", "نسخة على GitHub")]},
            {"t": "compare", "title": "Git [[مقابل]] GitHub", "cols": [
                ("Git", ["أداة على جهازك", "تحفظ تاريخ المشروع", "تعمل بدون إنترنت"]),
                ("GitHub", ["موقع يستضيف المستودعات", "نسخة احتياطية ومشاركة", "portfolio يراه من يوظّفك"])]},
            {"t": "point", "title": "commit [[جيد]]", "bullets": [
                "تغيير واحد مفهوم في كل commit.",
                "رسالة تقول ماذا فعلت: `Add text normalizer CLI`",
                "لا: `update` أو `asdf` أو `final`."]},
            {"t": "point", "title": "[[الفرع]] (branch)", "bullets": [
                "خط تطوير منفصل تجرّب فيه بدون أن تكسر `main`.",
                "عندما يعمل، تدمجه في `main`.",
                "نستخدمه بشكل جدي من الشابتر 07."]},
            {"t": "point", "title": "ما [[لا يُرفع]] أبداً", "bullets": [
                "كلمات السر ومفاتيح API وملفات `.env`.",
                "البيانات الخاصة والملفات الكبيرة.",
                "ملف `.gitignore` يحميك من رفعها بالخطأ."]},
            {"t": "summary", "items": [
                "Git يحفظ تاريخ مشروعك في لقطات اسمها commits.",
                "GitHub يستضيف المستودع، وهو الـ portfolio الخاص بك.",
                "لا مفاتيح ولا كلمات سر في أي commit، أبداً."]},
            {"t": "next", "code": "01-P1", "title": "تجهيز [[بيئة العمل]]", "sub": "أول درس عملي: نثبّت كل شيء خطوة بخطوة."},
        ],
    },
    # ------------------------------------------------------------------ 01-P1
    {
        "code": "01-P1", "kind": "practice", "slug": "01-setup-python-uv-vscode", "title": "تثبيت Python و uv و VS Code",
        "slides": [
            {"t": "cover", "title": "تجهيز [[بيئة العمل]]", "sub": "تطبيق عملي: افتح جهازك وثبّت معنا."},
            {"t": "steps", "title": "ماذا [[سنثبّت]]", "items": [
                ("VS Code", "المحرر الذي نكتب فيه."),
                ("uv", "يدير Python والمكتبات وبيئة كل مشروع."),
                ("Python 3.12", "نثبّته عن طريق uv."),
                ("Git", "لحفظ تاريخ المشروع.")]},
            {"t": "point", "title": "لماذا [[uv]]؟", "bullets": [
                "أداة واحدة تثبّت Python، وتنشئ بيئة لكل مشروع، وتدير المكتبات.",
                "سريعة جداً مقارنة بالأدوات القديمة.",
                "كل مشروع معزول، فلا تتعارض مكتباته مع مشروع آخر."]},
            {"t": "terminal", "title": "تثبيت uv على [[Mac]]", "lines": [
                "$ curl -LsSf https://astral.sh/uv/install.sh | sh", "# أغلق الطرفية وافتحها من جديد", "$ uv --version"]},
            {"t": "terminal", "title": "تثبيت uv على [[Windows]]", "lines": [
                'PS> powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"', "# أغلق PowerShell وافتحه من جديد", "PS> uv --version"]},
            {"t": "terminal", "title": "تثبيت [[Python]]", "lines": [
                "$ uv python install 3.12", "$ uv python list"],
             "caption": "نفس الأمر على Mac و Windows."},
            {"t": "terminal", "title": "تثبيت [[Git]]", "lines": [
                "# Mac", "$ xcode-select --install", "# Windows", "PS> winget install --id Git.Git -e", "# التحقق", "$ git --version"]},
            {"t": "steps", "title": "[[VS Code]]", "items": [
                ("نزّله وثبّته", "code.visualstudio.com"),
                ("ثبّت إضافة Python", "من Microsoft، من قائمة Extensions."),
                ("افتح الطرفية من داخله", "Terminal ← New Terminal")]},
            {"t": "terminal", "title": "أول مشروع بـ [[uv]]", "lines": [
                "$ uv init hello-for", "$ cd hello-for", "$ uv run main.py", "Hello from hello-for!"]},
            {"t": "point", "title": "ماذا [[أنشأ]] uv؟", "bullets": [
                "`pyproject.toml`: بطاقة المشروع ومكتباته.",
                "`main.py`: نقطة البداية.",
                "`.venv` و `uv.lock`: البيئة المعزولة وقائمة المكتبات بالضبط، يُنشآن عند أول تشغيل.",
                "`.git` و `.gitignore`: المستودع جاهز من البداية."]},
            {"t": "point", "title": "إذا [[لم يعمل]]", "bullets": [
                "`command not found`: أغلق الطرفية وافتحها من جديد.",
                "على Windows: أعد تشغيل VS Code بعد كل تثبيت.",
                "ما زالت المشكلة؟ انسخ رسالة الخطأ كما هي وابحث عنها."]},
            {"t": "summary", "items": [
                "VS Code للكتابة، uv لإدارة Python والمشاريع، Git للتاريخ.",
                "`uv init` ينشئ مشروعاً جاهزاً، و `uv run` يشغّله.",
                "أغلب مشاكل التثبيت تُحل بفتح الطرفية من جديد."]},
            {"t": "next", "code": "01-P2", "title": "أول برنامج و[[أول خطأ]]", "sub": "نكتب، نشغّل، ونقرأ رسالة الخطأ بدون خوف."},
        ],
    },
    # ------------------------------------------------------------------ 01-P2
    {
        "code": "01-P2", "kind": "practice", "slug": "02-first-program-and-errors", "title": "أول برنامج وأول خطأ",
        "slides": [
            {"t": "cover", "title": "أول برنامج و[[أول خطأ]]", "sub": "تطبيق عملي: اكتب معنا في main.py"},
            {"t": "code", "title": "برنامج [[يسألك]]", "file": "main.py",
             "code": 'name = input("ما اسمك؟ ")\nprint(f"أهلاً {name}، مرحباً في FOR Academy")',
             "caption": "`input` تنتظر ما تكتبه. و `f\"...\"` تضع قيمة المتغير داخل النص."},
            {"t": "terminal", "title": "[[شغّله]]", "lines": [
                "$ uv run main.py", "ما اسمك؟ سارة", "أهلاً سارة، مرحباً في FOR Academy"]},
            {"t": "code", "title": "خطأ [[متعمّد]]", "file": "main.py", "code": 'print("مرحباً"',
             "caption": "نسينا قوس الإغلاق. ماذا سيحدث؟"},
            {"t": "terminal", "title": "رسالة [[الخطأ]]", "lines": [
                "$ uv run main.py", '  File "main.py", line 1', '    print("مرحباً"', "         ^", "SyntaxError: '(' was never closed"]},
            {"t": "steps", "title": "كيف [[تقرأ]] رسالة الخطأ", "items": [
                ("ابدأ من آخر سطر", "نوع الخطأ ووصفه: SyntaxError: '(' was never closed"),
                ("ثم الملف ورقم السطر", 'File "main.py", line 1'),
                ("ثم انظر إلى السطر نفسه", "العلامة ^ تشير إلى مكان المشكلة تقريباً.")]},
            {"t": "code", "title": "خطأ [[آخر]]", "file": "main.py",
             "code": 'age = input("كم عمرك؟ ")\nprint(age + 1)'},
            {"t": "terminal", "title": "[[TypeError]]", "lines": [
                "$ uv run main.py", "كم عمرك؟ 25", "Traceback (most recent call last):", '  File "main.py", line 2, in <module>', "    print(age + 1)", "          ~~~~^~~",
                'TypeError: can only concatenate str (not "int") to str']},
            {"t": "point", "title": "ماذا [[حدث]]؟", "bullets": [
                "`input` ترجع نصاً دائماً، حتى لو كتبت رقماً.",
                "والنص لا يُجمع مع رقم.",
                "الحل: `int(age) + 1`. نفهمه بالتفصيل في الشابتر 02."]},
            {"t": "steps", "title": "الـ [[debugger]] في VS Code", "items": [
                ("ضع نقطة توقف", "انقر بجانب رقم السطر، فتظهر نقطة حمراء."),
                ("اضغط F5", "واختر Python Debugger ثم Python File."),
                ("تقدّم سطراً سطراً", "F10، وشاهد قيمة كل متغير على اليسار.")]},
            {"t": "point", "title": "الأخطاء [[جزء من العمل]]", "bullets": [
                "المبرمج المحترف يرى أخطاء كل يوم.",
                "الفرق أنه يقرأها بدل أن يخاف منها.",
                "رسالة الخطأ معلومة مفيدة، لا عقاب."]},
            {"t": "summary", "items": [
                "`uv run main.py` يشغّل البرنامج داخل بيئة المشروع.",
                "اقرأ رسالة الخطأ من الأسفل: النوع، ثم السطر.",
                "الـ debugger يريك ما يحدث داخل البرنامج سطراً سطراً."]},
            {"t": "next", "code": "01-P3", "title": "أول مستودع على [[GitHub]]", "sub": "نحفظ المشروع ونرفعه."},
        ],
    },
    # ------------------------------------------------------------------ 01-P3
    {
        "code": "01-P3", "kind": "practice", "slug": "03-first-repo", "title": "أول مستودع على GitHub",
        "slides": [
            {"t": "cover", "title": "أول مستودع على [[GitHub]]", "sub": "تطبيق عملي: من مجلد على جهازك إلى رابط على GitHub."},
            {"t": "terminal", "title": "عرّف [[نفسك]] لـ Git", "lines": [
                "# مرة واحدة على كل جهاز", '$ git config --global user.name "Sara Ahmad"', '$ git config --global user.email "sara@example.com"',
                "$ git config --global init.defaultBranch main"],
             "caption": "استخدم نفس البريد الذي ستسجّل به في GitHub. السطر الأخير يسمّي الفرع الأول `main` في كل مشروع جديد."},
            {"t": "terminal", "title": "المستودع [[جاهز]] أصلاً", "lines": [
                "$ cd hello-for", "# المشروع أُنشئ قبل الإعداد، فنسمّي فرعه main", "$ git branch -M main", "$ git status", "On branch main", "Untracked files:", "  .gitignore", "  .python-version", "  README.md", "  main.py", "  pyproject.toml", "  uv.lock"],
             "caption": "`uv init` أنشأ المستودع. في مجلد آخر نبدأ بـ `git init`."},
            {"t": "point", "title": "ملف [[.gitignore]]", "bullets": [
                "uv أنشأه لك.",
                "يمنع رفع `.venv` والملفات المؤقتة.",
                "سنضيف له `.env` عندما نبدأ استخدام مفاتيح API."]},
            {"t": "terminal", "title": "أول [[commit]]", "lines": [
                "$ git add .", '$ git commit -m "Create first FOR Academy project"', "$ git log --oneline", "a1b2c3d Create first FOR Academy project"]},
            {"t": "steps", "title": "مستودع على [[GitHub]]", "items": [
                ("github.com ← New repository", "سجّل حساباً إن لم يكن لديك."),
                ("الاسم: `hello-for`", "اختر Public ليظهر في الـ portfolio."),
                ("لا تضف README", "عندنا ملفاتنا على الجهاز."),
                ("انسخ رابط المستودع", "سنحتاجه في الخطوة التالية.")]},
            {"t": "terminal", "title": "[[الربط]] والرفع", "lines": [
                "$ git remote add origin https://github.com/<you>/hello-for.git", "$ git push -u origin main"]},
            {"t": "point", "title": "تسجيل [[الدخول]]", "bullets": [
                "GitHub لا يقبل كلمة السر العادية من الطرفية.",
                "الأسهل: VS Code يفتح لك نافذة تسجيل الدخول عند أول push.",
                "أو ثبّت GitHub CLI ونفّذ `gh auth login`."]},
            {"t": "code", "title": "README [[جيد]]", "file": "README.md",
             "code": "# hello-for\n\nMy first project in the FOR Academy course.\n\n## Run\n\n    uv run main.py"},
            {"t": "terminal", "title": "التعديل [[التالي]]", "lines": [
                "$ git add README.md", '$ git commit -m "Write README"', "$ git push"],
             "caption": "بعد أول مرة، يكفي `git push`."},
            {"t": "summary", "items": [
                "`git add` ثم `git commit` ثم `git push`: الدورة التي ستكررها في كل مشروع.",
                "`.gitignore` يمنع رفع ما لا يجب رفعه.",
                "README واضح يجعل المستودع مفهوماً لمن يزوره."]},
            {"t": "next", "code": "01-PR", "title": "مشروع الشابتر: [[ملف المطوّر]]", "sub": "المستودع الذي سيجمع كل مشاريع الكورس."},
        ],
    },
    # ------------------------------------------------------------------ 01-PR
    {
        "code": "01-PR", "kind": "project", "slug": "project", "title": "ملف المطوّر",
        "slides": [
            {"t": "cover", "title": "مشروع الشابتر: [[ملف المطوّر]]", "sub": "مستودعك الشخصي على GitHub، وأول مشروع فيه."},
            {"t": "point", "title": "[[المطلوب]]", "bullets": [
                "مستودع اسمه `for-academy` على GitHub.",
                "سكربت `card.py` يطبع بطاقة تعريف منسّقة.",
                "README يعرّف بك وبما تتعلمه، ويشرح كيف يُشغَّل المشروع.",
                "ثلاثة commits على الأقل، برسائل واضحة."]},
            {"t": "terminal", "title": "الناتج [[المتوقع]]", "lines": [
                "$ uv run card.py",
                "+----------------------------------+",
                "| Sara Ahmad                       |",
                "| Focus: Python & AI Engineering   |",
                "| GitHub: github.com/sara          |",
                "+----------------------------------+"]},
            {"t": "code", "title": "نقطة [[البداية]]", "file": "card.py",
             "code": 'name = "Sara Ahmad"\nfocus = "Python & AI Engineering"\ngithub = "github.com/sara"\nwidth = 34\n\nprint("+" + "-" * width + "+")\nprint("| " + name.ljust(width - 1) + "|")\nprint("| " + ("Focus: " + focus).ljust(width - 1) + "|")\nprint("| " + ("GitHub: " + github).ljust(width - 1) + "|")\nprint("+" + "-" * width + "+")'},
            {"t": "steps", "title": "خطوات [[العمل]]", "items": [
                ("`uv init for-academy`", "مشروع جديد ومستودع جاهز."),
                ("اكتب `card.py` وشغّله", "غيّر القيم إلى بياناتك."),
                ("اكتب `README.md`", "من أنت، ماذا تتعلم، كيف يُشغَّل المشروع."),
                ("commit لكل خطوة، ثم push", "وأنشئ المستودع على GitHub.")]},
            {"t": "point", "title": "[[تحدٍّ]] إضافي", "bullets": [
                "اجعل عرض البطاقة يتغير حسب أطول سطر فيها.",
                "اسأل المستخدم عن اسمه بـ `input` بدل كتابته في الكود.",
                "أضف سطراً بتاريخ اليوم (ابحث عن `datetime`)."]},
            {"t": "steps", "title": "كيف تعرف أنك [[أنهيت]]", "items": [
                ("المستودع ظاهر على GitHub", "افتح الرابط من متصفح آخر."),
                ("`uv run card.py` يعمل", "بعد نسخ المستودع في مجلد جديد."),
                ("ثلاثة commits أو أكثر", "كل رسالة تقول ماذا تغيّر."),
                ("README يشرح التشغيل", "شخص لا يعرفك يستطيع تشغيله.")]},
            {"t": "point", "title": "هذا المستودع [[سيكبر]]", "bullets": [
                "كل مشاريع الكورس ستُضاف إليه.",
                "في النهاية يصبح portfolio كاملاً.",
                "حدّثه باستمرار، وضع رابطه في سيرتك الذاتية."]},
            {"t": "next", "code": "02-T1", "title": "الشابتر 02: أساسيات [[اللغة]] بعمق", "sub": "المتغيرات، الأنواع، والنص العربي."},
        ],
    },
]
