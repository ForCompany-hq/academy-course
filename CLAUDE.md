# academy-course — context for Claude

This repo holds **FOR Academy course plans and lesson content**: outlines, lesson plans,
scripts, code examples and exercises. Company-wide context, brand and the decision log
live in `ForCompany-hq/hq` (`CLAUDE.md`, `decisions/log.md`); those win if anything here disagrees.

## Facts
- Owner of curriculum and course content: **Mohammad**, co-founder. Changes to a course's
  scope go through him.
- FOR Academy is the first unit to launch. Nothing is launched yet: no students, results or
  statistics. Never invent any.
- Python course: **Python and AI Engineering** (`courses/01-python-for-ai/`), a **paid** course: from zero
  to a deployed AI app. Outline v0.3: 16 chapters in 4 phases (professional Python, software
  engineering, data and ML, AI engineering), 66 theory, 46 practice, 16 projects. Draft until Mohammad approves it.
- **First course to launch: AI ع مقاسك** (`courses/02-ai-fine-tuning/`; folder number kept for now). Founder's decision
  2026-12-29, Mohammad to confirm. Short, simple, for everyone: no programming or maths, ready Colab notebooks, free GPU.
  Draft v0.2: 5 chapters in 2 phases, 23 episodes. Paid or free not decided. Keep it short: do not add depth here,
  depth belongs in the Python course, which now launches after it.
  Teaching dialect for this course: **Gaza (غزاوي)**, founder's decision 2026-12-29.
  Recording scripts for all 23 episodes: draft v0.2 in Gaza dialect (2026-12-29), index per chapter in `<chapter>/README.md`, about 100 min
  of video. Running example: the fictional bookshop «سطر». `[...]` marks values to fill from real runs (outputs, timings,
  model name); never pre-write them. The Colab notebooks under `notebooks/` are not built yet and must be tested on the free tier first.
- Because it is paid, depth matters: real engineering practice (Git, tests, CI, types), Arabic-specific
  material, portfolio-grade projects. Never claim student numbers, job outcomes or comparisons we cannot back.
- Still open (do not present as decided): price and platform, what subscribers get beyond video,
  teaching dialect, lesson length, LLM provider.

## Related repos
| Repo | What |
| --- | --- |
| `ForCompany-hq/hq` | company memory: decisions, brand, website plans |
| `ForCompany-hq/academy-videos` | final lesson videos (Git LFS), thumbnails, YouTube text |
| `ForCompany-hq/academy-course` | this repo: plans, lesson text, code, exercises |

Course and lesson folder names are **identical** here and in `academy-videos`.

## Structure
Each course is split into **chapters**; each chapter has three parts: theory (`T`),
practice (`P`) and one chapter project (`PR`). Episode codes: `03-T2`, `03-P1`, `03-PR`.
```
courses/<NN-course-slug>/
├── curriculum.json            source of truth for chapters, lessons, projects
├── outline.md                 generated index (do not hand-edit)
├── track/                     build.py + render.js -> track.html -> track.pdf
└── <NN-chapter-slug>/
    ├── theory/<NN-slug>/      lesson.md, code/, exercises.md
    ├── practice/<NN-slug>/    lesson.md, code/, exercises.md (levels + solutions)
    └── project/               brief.md, starter/, solution/
```
To change the curriculum: edit `curriculum.json`, run `track/build.py`, then `node track/render.js`.

## Recording scripts
- Each episode folder has `script.md`: one `### NN` section per slide, spoken text in light Levantine colloquial
  (dialect still an open question), English terms in Latin script. `**[شاشة]**` / `**[شريحة]**` switch between screen
  recording and slides. Chapter index with durations: `<chapter>/README.md`. Done: chapter 01 (draft v0.1).
- Scripts and slides must agree: when a slide changes, update the script section with the same number.

## Slides (Remotion studio)
- Source text: `<chapter>/slides.py` (DECKS list). `python3 studio/scripts/export_data.py` writes it to
  `studio/src/data/` (with `curriculum.json`). Render: `cd studio && node scripts/render.mjs <code|roadmap>`
  gives `out/<chapter>/<code>.mp4` and `<code>-slides.pdf`; the MP4 is a silent preview; copy only the PDF to the episode folder as `slides.pdf`.
- Slide types: cover, point, cards, flow, code, terminal, compare, steps, stats, roadmap, summary, next.
  Bullets may be `(icon, text)`, flow/steps items `(head, desc, icon)`; icons are lucide-react names.
  `[[phrase]]` = gold highlight (one per slide), `backticks` = code.
  Every command and error message on a slide must be checked by running it.
- Motion follows the brand: short eased entrances, lines drawn, typing code, no bounce or parallax.
- Done: slides and scripts for chapter 01. Waiting for the recorded audio of 01-T1 to build the first real video.
- Workflow: script.md + slides.py → founder records the voice → the video is built on that audio, each slide
  timed to its section of the narration (so the video is as long as the recording). Silent fixed-length renders
  are previews only, never the deliverable. No videos in this repo; final videos go to `academy-videos`.

## Rules
- File names: English, lowercase, hyphen-separated, two-digit numbering (`01-`), no spaces or Arabic.
- Lesson text is Arabic (right-to-left); may be colloquial. English technical terms stay in
  Latin script (Python, variable, API, prompt). Company-facing docs are formal Arabic.
- Code: Python 3.12+, standard library first; every example must run as written.
  Comments in code are in English.
- Voice: a senior engineer explaining to a smart colleague. Short, concrete, honest about
  limits. No hype words ("revolutionary", "game-changing", "unleash"), no exclamation marks.
- No final videos, raw footage or editing project files here. No API keys, passwords or `.env` files, ever.
- Visual rules for slides and thumbnails: `hq/brand/project/README.md`.
