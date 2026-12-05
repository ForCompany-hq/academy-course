# academy-course — context for Claude

This repo holds **FOR Academy course plans and lesson content**: outlines, lesson plans,
scripts, code examples and exercises. Company-wide context, brand and the decision log
live in `ForCompany-hq/hq` (`CLAUDE.md`, `decisions/log.md`); those win if anything here disagrees.

## Facts
- Owner of curriculum and course content: **Mohammad**, co-founder. Changes to a course's
  scope go through him.
- FOR Academy is the first unit to launch. Nothing is launched yet: no students, results or
  statistics. Never invent any.
- First course: **Python as the first step into AI** (`courses/01-python-for-ai/`).
  The outline is a draft until Mohammad marks it approved.
- Still open (do not present as decided): audience level, teaching dialect, free vs paid,
  delivery format, lesson length.

## Related repos
| Repo | What |
| --- | --- |
| `ForCompany-hq/hq` | company memory: decisions, brand, website plans |
| `ForCompany-hq/academy-videos` | final lesson videos (Git LFS), thumbnails, YouTube text |
| `ForCompany-hq/academy-course` | this repo: plans, lesson text, code, exercises |

Course and lesson folder names are **identical** here and in `academy-videos`.

## Structure
```
courses/<NN-course-slug>/
├── outline.md                 goals, audience, units, lesson list, project
└── lessons/<NN-lesson-slug>/
    ├── lesson.md              plan + script (from templates/lesson-plan.md)
    ├── code/                  runnable examples shown in the lesson
    └── exercises.md           practice + solutions
```

## Rules
- File names: English, lowercase, hyphen-separated, two-digit numbering (`01-`), no spaces or Arabic.
- Lesson text is Arabic (right-to-left); may be colloquial. English technical terms stay in
  Latin script (Python, variable, API, prompt). Company-facing docs are formal Arabic.
- Code: Python 3.12+, standard library first; every example must run as written.
  Comments in code are in English.
- Voice: a senior engineer explaining to a smart colleague. Short, concrete, honest about
  limits. No hype words ("revolutionary", "game-changing", "unleash"), no exclamation marks.
- No videos, raw footage or editing project files here. No API keys, passwords or `.env` files, ever.
- Visual rules for slides and thumbnails: `hq/brand/project/README.md`.
