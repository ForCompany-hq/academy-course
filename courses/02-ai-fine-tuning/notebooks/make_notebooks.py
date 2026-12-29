"""Write the course notebooks (.ipynb) from the cells below.

Usage: python make_notebooks.py   (needs nbformat)
Each notebook runs on Google Colab (free GPU) and also on a plain CPU machine (slower).
"""
from pathlib import Path
import nbformat as nbf

HERE = Path(__file__).resolve().parent
DATA_URL = "https://raw.githubusercontent.com/ForCompany-hq/academy-course/main/courses/02-ai-fine-tuning/data"

SETUP = '''# Install the libraries (already there on some machines; this is safe to re-run)
%pip install -q transformers peft trl datasets accelerate pandas matplotlib'''

COMMON = f'''# Shared helpers: load the model and ask it a question
import csv, io, urllib.request, torch
from transformers import AutoTokenizer, AutoModelForCausalLM

DATA_URL = "{DATA_URL}"
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
print("Running on:", "GPU" if DEVICE == "cuda" else "CPU (slower, still works)")

def read_text(name):
    with urllib.request.urlopen(f"{{DATA_URL}}/{{name}}") as r:
        return r.read().decode("utf-8")

def read_csv(name):
    return list(csv.DictReader(io.StringIO(read_text(name))))

def ask(model, tok, message, system=None, max_new_tokens=120):
    msgs = ([{{"role": "system", "content": system}}] if system else []) + [{{"role": "user", "content": message}}]
    enc = tok.apply_chat_template(msgs, add_generation_prompt=True, return_tensors="pt", return_dict=True).to(model.device)
    out = model.generate(**enc, max_new_tokens=max_new_tokens, do_sample=False)
    return tok.decode(out[0][enc["input_ids"].shape[1]:], skip_special_tokens=True).strip()'''


def md(t):
    return nbf.v4.new_markdown_cell(t)


def code(t):
    return nbf.v4.new_code_cell(t)


def save(name, cells):
    nb = nbf.v4.new_notebook()
    nb.cells = cells
    nb.metadata = {"kernelspec": {"name": "python3", "display_name": "Python 3"}, "language_info": {"name": "python"},
                   "accelerator": "GPU", "colab": {"provenance": []}}
    nbf.write(nb, HERE / name)
    print("wrote", name)


# ---------------------------------------------------------------- 01
save("01-try-a-ready-model.ipynb", [
    md("# 01 · جرّب قبل التدريب\nموديل جاهز، مهمة «سطر»، ومنشوف وين بيغلط. **ما في داعي تعدّل الكود**: بس الخانات اللي مكتوب فوقها «⚙ إعدادات»." .replace("⚙ ", "")),
    code(SETUP),
    code(COMMON),
    md("## إعدادات\nاسم الموديل الجاهز."),
    code('BASE_MODEL = "Qwen/Qwen2.5-1.5B-Instruct"'),
    md("## تحميل الموديل"),
    code('tok = AutoTokenizer.from_pretrained(BASE_MODEL)\nmodel = AutoModelForCausalLM.from_pretrained(BASE_MODEL, dtype="auto").to(DEVICE)\nprint("Model ready:", BASE_MODEL)'),
    md("## أول سؤال، بلا تعليمات"),
    code('message = "مرحبا، طلبت كتاب من أسبوع وما وصل، شو القصة؟"\nprint(ask(model, tok, message))'),
    md("## نفس السؤال، مع تعليمات (prompt)"),
    code('SYSTEM = read_text("system.txt").strip()\nprint(SYSTEM, "\\n")\nprint(ask(model, tok, message, system=SYSTEM))'),
    md("## أسئلة الاختبار كلها\nالدفتر بيحفظ الردود بملف `baseline.csv`. نزّله وحطه بجدولك وقيّم كل رد."),
    code('import pandas as pd\ntests = read_csv("satr-test.csv")\nrows = [{"message": t["message"], "ideal": t["answer"], "ready_model": ask(model, tok, t["message"], system=SYSTEM)} for t in tests]\ndf = pd.DataFrame(rows)\ndf.to_csv("baseline.csv", index=False)\ndf'),
])

# ---------------------------------------------------------------- 02
save("02-sheet-to-dataset.ipynb", [
    md("# 02 · من جدول إلى بيانات تدريب\nجدول بعمودين (`message`, `answer`) بيتحوّل لملف تدريب. على Google Sheets: File ← Download ← CSV، أو Share برابط وحط الرابط تحت."),
    code(SETUP),
    code(COMMON),
    md("## إعدادات\nإذا عندك جدولك: حط رابط CSV أو اسم الملف بعد ما ترفعه. إذا لأ: اتركها فاضية، منستعمل بيانات «سطر»."),
    code('MY_SHEET = ""   # e.g. a CSV link from Google Sheets, or "my-examples.csv" after uploading it'),
    md("## قراءة الجدول"),
    code('import pandas as pd\nif MY_SHEET:\n    train = pd.read_csv(MY_SHEET)\nelse:\n    train = pd.DataFrame(read_csv("satr-train.csv"))\ntests = pd.DataFrame(read_csv("satr-test.csv"))\nSYSTEM = read_text("system.txt").strip()\nprint("Training examples:", len(train), "| Test questions:", len(tests))\ntrain.head(8)'),
    md("## فحص سريع\nأمثلة فاضية، مكررة، أرقام تلفونات أو إيميلات، وأسئلة اختبار داخلة بالتدريب. **هاد الفحص مساعدة، المراجعة الأخيرة بعينك.**"),
    code('''import re
train = train.fillna("")
empty = train[(train.message.str.strip() == "") | (train.answer.str.strip() == "")]
dupes = train[train.duplicated("message", keep=False)]
phone = re.compile(r"(?<!\\d)(\\+?\\d[\\d\\s-]{7,}\\d)(?!\\d)")
email = re.compile(r"[\\w.+-]+@[\\w-]+\\.[\\w.]+")
personal = train[train.apply(lambda r: bool(phone.search(r.message + " " + r.answer) or email.search(r.message + " " + r.answer)), axis=1)]
leaked = train[train.message.isin(tests.message)]
print("Empty rows:", len(empty))
print("Duplicate messages:", len(dupes))
print("Possible phone numbers or emails:", len(personal))
print("Test questions inside training data:", len(leaked))
if len(empty) + len(dupes) + len(personal) + len(leaked) == 0:
    print("\\nLooks clean.")'''),
    md("## التحويل لشكل محادثة"),
    code('''import json
records = [{"messages": [{"role": "system", "content": SYSTEM},
                         {"role": "user", "content": r.message.strip()},
                         {"role": "assistant", "content": r.answer.strip()}]} for r in train.itertuples()]
print(json.dumps(records[0], ensure_ascii=False, indent=2))'''),
    md("## حفظ\nبيطلع ملف `train.jsonl`. على Colab: نزّله، أو احفظه على Drive."),
    code('''with open("train.jsonl", "w", encoding="utf-8") as f:
    for rec in records:
        f.write(json.dumps(rec, ensure_ascii=False) + "\\n")
tests.to_csv("test.csv", index=False)
print("Saved train.jsonl with", len(records), "examples, and test.csv")'''),
])

# ---------------------------------------------------------------- 03
save("03-train.ipynb", [
    md("# 03 · أول تدريب\nLoRA فوق موديل جاهز. على GPU مجاني بياخد دقائق، وعلى CPU أطول بكتير."),
    code(SETUP),
    code(COMMON),
    md("## إعدادات\nالتلاتة اللي حكينا عنهم: الموديل، الدورات، وسرعة التعلم. واسم موديلك."),
    code('''BASE_MODEL = "Qwen/Qwen2.5-1.5B-Instruct"
EPOCHS = 3
LEARNING_RATE = 2e-4
MY_MODEL_NAME = "satr-assistant"
TRAIN_FILE = ""   # leave empty to use the «سطر» examples; or "train.jsonl" from notebook 02'''),
    md("## البيانات\nبناخد 10% من الأمثلة على جنب، مشان نرسم الخط التاني بالمنحنى."),
    code('''from datasets import Dataset, load_dataset
SYSTEM = read_text("system.txt").strip()
if TRAIN_FILE:
    data = load_dataset("json", data_files=TRAIN_FILE)["train"]
else:
    rows = read_csv("satr-train.csv")
    data = Dataset.from_list([{"messages": [{"role": "system", "content": SYSTEM},
                                             {"role": "user", "content": r["message"]},
                                             {"role": "assistant", "content": r["answer"]}]} for r in rows])
split = data.train_test_split(test_size=0.1, seed=0)
print("Train:", len(split["train"]), "| Held aside:", len(split["test"]))'''),
    md("## التدريب"),
    code('''import time
from peft import LoraConfig
from trl import SFTTrainer, SFTConfig
config = SFTConfig(output_dir=MY_MODEL_NAME, num_train_epochs=EPOCHS, learning_rate=LEARNING_RATE,
                   per_device_train_batch_size=4, logging_steps=5, eval_strategy="steps", eval_steps=5,
                   save_strategy="no", report_to=[], max_length=256,
                   bf16=torch.cuda.is_available() and torch.cuda.is_bf16_supported(),
                   use_cpu=not torch.cuda.is_available())
trainer = SFTTrainer(model=BASE_MODEL, args=config, train_dataset=split["train"], eval_dataset=split["test"],
                     peft_config=LoraConfig(r=16, lora_alpha=32, target_modules="all-linear", task_type="CAUSAL_LM"))
start = time.time()
trainer.train()
print(f"Training took {(time.time() - start) / 60:.1f} minutes")'''),
    md("## منحنى التعلم\nطول ما الخطين نازلين سوا: تمام. إذا خط التدريب نازل والخط التاني طالع: الموديل عم يحفظ."),
    code('''import matplotlib.pyplot as plt
log = trainer.state.log_history
tr = [(h["step"], h["loss"]) for h in log if "loss" in h]
ev = [(h["step"], h["eval_loss"]) for h in log if "eval_loss" in h]
plt.figure(figsize=(7, 3.5))
plt.plot(*zip(*tr), label="training examples")
plt.plot(*zip(*ev), label="held-aside examples")
plt.xlabel("step"); plt.ylabel("loss"); plt.legend(); plt.grid(alpha=.3)
plt.show()'''),
    md("## جرّبه"),
    code('''model, tok = trainer.model, trainer.processing_class
model.eval()
print(ask(model, tok, "مرحبا، طلبت كتاب من أسبوع وما وصل، شو القصة؟", system=SYSTEM))'''),
    md("## حفظ\nبيحفظ الطبقة اللي تدرّبت. إذا في `HF_TOKEN` بالـ Secrets، بيرفعها على Hugging Face كموديل **خاص**."),
    code('''import os
trainer.save_model(MY_MODEL_NAME)
print("Saved to folder:", MY_MODEL_NAME)
token = None
try:
    from google.colab import userdata
    token = userdata.get("HF_TOKEN")
except Exception:
    token = os.environ.get("HF_TOKEN")
if token:
    url = model.push_to_hub(MY_MODEL_NAME, private=True, token=token)
    print("Uploaded (private):", url)
else:
    print("No HF_TOKEN found, so nothing was uploaded.")'''),
])

# ---------------------------------------------------------------- 04
save("04-compare.ipynb", [
    md("# 04 · قبل وبعد\nنفس أسئلة الاختبار على الموديل الجاهز وموديلك. الأجوبة مخلوطة باسم «أ» و«ب»، وما بتعرف مين مين لحد ما تكشف."),
    code(SETUP),
    code(COMMON),
    md("## إعدادات"),
    code('''BASE_MODEL = "Qwen/Qwen2.5-1.5B-Instruct"
MY_MODEL = "satr-assistant"   # folder from notebook 03, or "your-name/satr-assistant" on Hugging Face'''),
    md("## الأجوبة"),
    code('''import random, pandas as pd
from peft import PeftModel
SYSTEM = read_text("system.txt").strip()
tests = read_csv("satr-test.csv")
tok = AutoTokenizer.from_pretrained(BASE_MODEL)
base = AutoModelForCausalLM.from_pretrained(BASE_MODEL, dtype="auto").to(DEVICE)
before = [ask(base, tok, t["message"], system=SYSTEM) for t in tests]
mine = PeftModel.from_pretrained(base, MY_MODEL)
after = [ask(mine, tok, t["message"], system=SYSTEM) for t in tests]
print("Done:", len(tests), "questions, two models")'''),
    md("## جدول التقييم\nبيطلع ملف `rate-me.csv`. قيّم كل جواب: `correct`، `style`، `format` (1 أو 0)."),
    code('''random.seed(7)
rows, key = [], []
for t, b, a in zip(tests, before, after):
    pair = [("ready", b), ("mine", a)]
    random.shuffle(pair)
    key.append({"A": pair[0][0], "B": pair[1][0]})
    for label, (_, text) in zip("AB", pair):
        rows.append({"message": t["message"], "answer": label, "text": text, "correct": "", "style": "", "format": ""})
sheet = pd.DataFrame(rows)
sheet.to_csv("rate-me.csv", index=False)
pd.set_option("display.max_colwidth", None)
sheet[["message", "answer", "text"]]'''),
    md("## اكشف\nبعد ما تعبّي التقييم وترفع الملف باسم `rated.csv`، شغّل هالخانة."),
    code('''rated = pd.read_csv("rated.csv")
rated["model"] = [key[i // 2][r] for i, r in enumerate(rated["answer"])]
score = rated.groupby("model")[["correct", "style", "format"]].sum()
score["total (of 30)"] = score.sum(axis=1)
score'''),
])
