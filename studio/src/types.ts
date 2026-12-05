// Shape of the JSON exported from <chapter>/slides.py by scripts/export_data.py.
export type Bullet = string | [icon: string, text: string];
export type Step = string | [head: string, desc: string] | [head: string, desc: string, icon: string];

export type Slide =
  | { t: "cover"; title: string; sub?: string }
  | { t: "point"; title: string; bullets: Bullet[] }
  | { t: "cards"; title: string; items: [icon: string, title: string, body: string][] }
  | { t: "flow"; title: string; steps: Step[]; caption?: string }
  | { t: "code"; title: string; code: string; file?: string; caption?: string }
  | { t: "terminal"; title: string; lines: string[]; caption?: string }
  | { t: "compare"; title: string; cols: [head: string, items: string[]][] }
  | { t: "steps"; title: string; items: Step[] }
  | { t: "stats"; title: string; items: [value: number, label: string][]; caption?: string }
  | { t: "roadmap"; title?: string }
  | { t: "summary"; title?: string; items: string[] }
  | { t: "next"; code: string; title: string; sub?: string };

export type Deck = {
  code: string;
  kind: "theory" | "practice" | "project";
  slug: string;
  title: string;
  chapter_en: string;
  chapter_ar: string;
  slides: Slide[];
};

export type Chapter = {
  n: string;
  slug: string;
  title: string;
  title_en: string;
  theory: unknown[];
  practice: unknown[];
  project: { title: string; title_en: string };
};

export type Phase = { n: number; title: string; title_en: string; chapters: string[]; outcome: string };

export type Curriculum = {
  course: { title: string; title_en: string; subtitle: string };
  phases: Phase[];
  chapters: Chapter[];
};
