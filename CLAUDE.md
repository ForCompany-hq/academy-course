# academy-course — context for Claude

This repo holds **FOR Academy course plans and lesson content**: outlines, lesson plans,
scripts, code examples and exercises. Company-wide context, brand and the decision log
live in `ForCompany-hq/hq` (`CLAUDE.md`, `decisions/log.md`); those win if anything here disagrees.

## Facts
- Owner of curriculum and course content: **Mohammad**, co-founder. Changes to a course's
  scope go through him.
- FOR Academy is the first unit to launch. Nothing is launched yet: no students, results or
  statistics. Never invent any.
- First course: **Python and AI Engineering** (`courses/01-python-for-ai/`), a **paid** course: from zero
  to a deployed AI app. Outline v0.3: 16 chapters in 4 phases (professional Python, software
  engineering, data and ML, AI engineering), 66 theory, 46 practice, 16 projects. Draft until Mohammad approves it.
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
  gives `out/<chapter>/<code>.mp4` and `<code>-slides.pdf`; copy them to the episode folder as `slides.mp4` and `slides.pdf`.
- Slide types: cover, point, cards, flow, code, terminal, compare, steps, stats, roadmap, summary, next.
  Bullets may be `(icon, text)`, flow/steps items `(head, desc, icon)`; icons are lucide-react names.
  `[[phrase]]` = gold highlight (one per slide), `backticks` = code.
  Every command and error message on a slide must be checked by running it.
- Motion follows the brand: short eased entrances, lines drawn, typing code, no bounce or parallax.
- Done: the intro episode 01-T1 and the standalone roadmap (`track/roadmap.mp4`), videos committed. Other decks: text only; the founder
  asked for the animated video for the intro only, so do not render other episodes unless asked.
- Slide videos are the one kind of video kept here (founder decision, 2026-12-06): `slides.mp4` in the episode folder,
  silent, a few MB each. `studio/out/` stays ignored. Final edited videos go to `academy-videos`.

## Rules
- File names: English, lowercase, hyphen-separated, two-digit numbering (`01-`), no spaces or Arabic.
- Lesson text is Arabic (right-to-left); may be colloquial. English technical terms stay in
  Latin script (Python, variable, API, prompt). Company-facing docs are formal Arabic.
- Code: Python 3.12+, standard library first; every example must run as written.
  Comments in code are in English.
- Voice: a senior engineer explaining to a smart colleague. Short, concrete, honest about
  limits. No hype words ("revolutionary", "game-changing", "unleash"), no exclamation marks.
- No final videos, raw footage or editing project files here (only the rendered `slides.mp4` files). No API keys, passwords or `.env` files, ever.
- Visual rules for slides and thumbnails: `hq/brand/project/README.md`.
