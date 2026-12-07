// Course trailer: "Python and AI Engineering", built on the founder's recorded voice.
// Every scene's length and every on-screen beat come from src/data/trailer-timing.json:
// word timestamps of the cleaned, tightened narration (see courses/01-python-for-ai/trailer/README.md).
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile } from "remotion";
import { C, F, PAD_X } from "../theme";
import { blink, enter, FrameAt, lin, prog, useFrame } from "../anim";
import { Grid, Icon, IconTile, Label, Rich } from "../components/ui";
import { CodeWindow, Terminal } from "../components/code";
import { CHAPTER_ICONS, Roadmap } from "../scenes/Roadmap";
import curriculumJson from "../data/curriculum.json";
import timing from "../data/trailer-timing.json";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const cur = curriculumJson as any;

/* ------------------------------------------------------------ timing */

type TW = { w: string; f: number; e: number };
type TScene = { id: string; dark: boolean; from: number; dur: number; trans: string | null; words: TW[] };
const SCENES = timing.scenes as TScene[];
const byId = Object.fromEntries(SCENES.map((s) => [s.id, s])) as Record<string, TScene>;
/** Local frame (inside its scene) where the scene's i-th spoken word starts. */
const wordAt = (id: string) => (i: number, d = 0) => byId[id].words[i].f + d;

/* ------------------------------------------------------------ helpers */

/** Kinetic type: each token enters on its own frame (synced to the voice). [[x]] marks the one highlight. */
const Kinetic: React.FC<{ items: [string, number][]; dark?: boolean; style?: React.CSSProperties }> = ({ items, dark, style }) => {
  const frame = useFrame();
  return (
    <span style={style}>
      {items.map(([t, at], i) => (
        <span key={i} style={{ display: "inline-block", marginLeft: "0.25em", ...enter(frame, at - 2, 22, 7), filter: `blur(${(1 - prog(frame, at - 2, 7)) * 6}px)` }}>
          <Rich text={t} hlStart={t.includes("[[") ? at + 4 : undefined} dark={dark} />
        </span>
      ))}
    </span>
  );
};

/** Scene background: tone, construction grid, small logo, meta strip, and a slow push-in over the scene. */
const Shell: React.FC<{ id: string; children: React.ReactNode; logo?: boolean }> = ({ id, children, logo = true }) => {
  const frame = useFrame();
  const s = byId[id];
  const dark = s.dark;
  const push = 1 + 0.022 * lin(frame, 0, s.dur);
  const idx = SCENES.findIndex((x) => x.id === id) + 1;
  return (
    <AbsoluteFill style={{ background: dark ? C.graphite : C.bone, color: dark ? C.bone : C.ink, fontFamily: F.ar, direction: "rtl", overflow: "hidden" }}>
      <Grid dark={dark} />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <AbsoluteFill style={{ padding: `140px ${PAD_X}px 110px`, display: "flex", flexDirection: "column", justifyContent: "center" }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {logo && <Img src={staticFile(dark ? "for-academy-bone.svg" : "for-academy-graphite.svg")} style={{ position: "absolute", top: 60, right: PAD_X, height: 40 }} />}
      <div style={{ position: "absolute", bottom: 44, left: PAD_X, right: PAD_X, display: "flex", justifyContent: "space-between", alignItems: "center", direction: "ltr", fontFamily: F.mono, fontSize: 17, letterSpacing: "0.14em", color: C.stone }}>
        <span>FOR ACADEMY · COURSE 01</span>
        <span style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ width: 160, height: 2, background: dark ? C.lineDark : C.line, position: "relative" }}>
            <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${((idx - 1 + lin(frame, 0, s.dur)) / SCENES.length) * 100}%`, background: dark ? C.bone : C.ink }} />
          </span>
          {String(idx).padStart(2, "0")} / {SCENES.length}
        </span>
      </div>
    </AbsoluteFill>
  );
};

const H: React.FC<{ text: string; start?: number; hl?: number; size?: number; dark?: boolean; style?: React.CSSProperties }> = ({ text, start = 4, hl, size = 80, dark, style }) => {
  const frame = useFrame();
  return (
    <h1 style={{ fontSize: size, fontWeight: 700, lineHeight: 1.25, margin: "0 0 44px", ...enter(frame, start, 26, 10), ...style }}>
      <Rich text={text} hlStart={hl ?? start + 8} dark={dark} />
    </h1>
  );
};

const typed = (text: string, frame: number, start: number, cps: number) => text.slice(0, Math.max(0, Math.floor((frame - start) * cps)));

const Chip: React.FC<{ at: number; dark?: boolean; children: React.ReactNode; size?: number; mono?: boolean }> = ({ at, dark, children, size = 30, mono }) => {
  const frame = useFrame();
  const on = frame >= at;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: mono ? F.mono : F.ar, fontSize: size, padding: "8px 20px", border: `1.5px solid ${dark ? C.bone : C.ink}`, background: on ? (dark ? C.bone : C.graphite) : "transparent", color: on ? (dark ? C.ink : C.bone) : dark ? C.bone : C.ink, ...enter(frame, at - 3, 14, 7) }}>
      {children}
    </span>
  );
};

/* ------------------------------------------------------------ scenes */

const TOOLS = ["TEXT → IMAGE", "CHAT", "VOICE CLONE", "CODE ASSIST", "TEXT → VIDEO", "AGENTS", "AI SEARCH", "NOTES AI", "AI SLIDES", "TRANSLATE", "MUSIC GEN", "AI EDITOR", "COPILOT", "AUTOMATE", "SUMMARIZE", "IMAGE EDIT"];

const Hook: React.FC = () => {
  const frame = useFrame();
  const w = wordAt("hook");
  const fadeChips = 1 - prog(frame, w(5) - 4, 14);
  const out = prog(frame, w(11) + 16, 12);
  return (
    <Shell id="hook" logo={false}>
      {/* every day a new tool: labels flicker in around the frame */}
      <AbsoluteFill style={{ direction: "ltr", opacity: fadeChips }}>
        {TOOLS.map((t, i) => {
          const at = 18 + i * 6;
          const x = ((i * 337) % 1500) + 110;
          const y = 110 + ((i * 211) % 820);
          const life = frame - at;
          const o = life < 0 ? 0 : life < 4 ? 0.9 : Math.max(0.16, 0.9 - (life - 4) * 0.05);
          return (
            <div key={t} style={{ position: "absolute", left: x, top: y, fontFamily: F.mono, fontSize: 22, letterSpacing: "0.12em", color: C.bone, border: `1px solid ${C.lineDark}`, padding: "6px 14px", opacity: o }}>
              <span style={{ color: C.gold, marginRight: 10 }}>NEW</span>
              {t}
            </div>
          );
        })}
      </AbsoluteFill>
      <div style={{ transform: `translateY(${-out * 40}px)`, opacity: 1 - out, textAlign: "center" }}>
        <div style={{ transform: `translateY(${-prog(frame, w(5), 12) * 30}px)`, opacity: 1 - prog(frame, w(5), 12) * 0.6 }}>
          <Kinetic dark items={[["كل", w(0)], ["يوم", w(1)], ["أداة", w(2)], ["AI", w(3)], ["جديدة.", w(4)]]} style={{ fontSize: 120, fontWeight: 700, lineHeight: 1.3 }} />
        </div>
        <div style={{ marginTop: 30 }}>
          <Kinetic dark items={[["بس", w(5)], ["قليلين", w(6)], ["اللي", w(8)], ["بيعرفوا", w(9)], ["[[يبنوا]]", w(10)], ["فيها.", w(11)]]} style={{ fontSize: 120, fontWeight: 700, lineHeight: 1.3 }} />
        </div>
      </div>
    </Shell>
  );
};

const UseVsBuild: React.FC = () => {
  const frame = useFrame();
  const w = wordAt("use-vs-build");
  const nodes: [string, string, number][] = [["Database", "بيانات", w(21)], ["Code", "كود", w(23)], ["Layers", "نموذج", w(25)], ["Gauge", "قياس", w(26)], ["Globe", "منشور", w(28)]];
  const dimUse = prog(frame, w(16), 14) * 0.45;
  return (
    <Shell id="use-vs-build">
      <H text="في فرق كبير بين اللي بيستخدم، واللي [[بيبني]]" start={w(0) - 8} hl={w(8)} size={74} />
      <div style={{ display: "flex", gap: 44, alignItems: "stretch", height: 470 }}>
        <div style={{ flex: 1, border: `1.5px solid ${C.ink}`, background: C.raised, padding: 40, opacity: 1 - dimUse, ...enter(frame, w(3), 30, 10) }}>
          <Label>USES AI</Label>
          <div style={{ fontSize: 46, fontWeight: 700, marginTop: 14, ...enter(frame, w(5), 16) }}>اللي بيستخدم</div>
          <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ alignSelf: "flex-start", background: C.graphite, color: C.bone, padding: "14px 24px", fontSize: 32, minHeight: 40, ...enter(frame, w(11) - 3, 16) }}>{typed("اكتبلي كود لموقع", frame, w(11), 1.4)}</div>
            <div style={{ alignSelf: "flex-end", display: "flex", alignItems: "center", gap: 12, border: `1.5px solid ${C.line}`, padding: "14px 24px", fontSize: 30, color: C.muted, ...enter(frame, w(12) - 3, 16) }}>
              <Icon name="Copy" size={30} color={C.muted} /> نسخ، لصق
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 32, color: C.muted, marginTop: 6, ...enter(frame, w(13) - 3, 16) }}>
              <Icon name="Dice5" size={34} color={C.muted} /> ويا رب يشتغل
            </div>
          </div>
        </div>
        <div style={{ flex: 1.4, background: C.graphite, color: C.bone, padding: 40, ...enter(frame, w(7), 30, 10) }}>
          <Label dark>BUILDS WITH AI</Label>
          <div style={{ fontSize: 46, fontWeight: 700, marginTop: 14, ...enter(frame, w(8), 16) }}>
            اللي بيبني<span style={{ opacity: prog(frame, w(17), 10) }}>: نظام كامل</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 60 }}>
            {nodes.map(([ic, l, at], i) => {
              const last = i === nodes.length - 1;
              const next = i < nodes.length - 1 ? nodes[i + 1][2] : at;
              return (
                <React.Fragment key={i}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, ...enter(frame, at - 3, 16) }}>
                    <div style={{ width: 104, height: 104, border: `${last ? 3 : 1.5}px solid ${last ? C.gold : frame >= at ? C.bone : C.lineDark}`, background: C.graphite2, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.08 * (1 - prog(frame, at, 10))})` }}>
                      <Icon name={ic} size={48} color={C.bone} />
                    </div>
                    <span style={{ fontSize: 30 }}>{l}</span>
                  </div>
                  {!last && <div style={{ flex: 1, height: 2, background: C.bone, marginBottom: 48, transformOrigin: "right", transform: `scaleX(${lin(frame, at + 2, Math.max(4, next - at - 4))})` }} />}
                </React.Fragment>
              );
            })}
          </div>
          <div style={{ fontSize: 30, color: C.mutedDark, marginTop: 40, ...enter(frame, w(29), 14) }}>بياخد بيانات، بيكتب كود، بيقيس، وبينشر للناس.</div>
        </div>
      </div>
    </Shell>
  );
};

const TitleCard: React.FC = () => {
  const frame = useFrame();
  const w = wordAt("title");
  const lines: [string, number][] = [["بايثون", w(2)], ["وهندسة الذكاء", w(3)], ["الاصطناعي", w(5)]];
  const sub: string = cur.course.subtitle;
  return (
    <Shell id="title" logo={false}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, ...enter(frame, w(0), 12) }}>
        <Label dark style={{ fontSize: 24 }}>COURSE 01</Label>
        <div style={{ width: 120 * prog(frame, w(0), 20), height: 1.5, background: C.stone }} />
        <Img src={staticFile("for-academy-bone.svg")} style={{ height: 34, ...enter(frame, w(6), 10) }} />
      </div>
      <div style={{ marginTop: 30 }}>
        {lines.map(([l, at], i) => (
          <div key={i} style={{ fontSize: 160, fontWeight: 700, lineHeight: 1.16, overflow: "hidden", paddingBottom: 34, marginBottom: -28 }}>
            <div style={{ transform: `translateY(${(1 - prog(frame, at - 3, 12)) * 105}%)` }}>
              {l}
              {i === lines.length - 1 && (
                <span style={{ display: "inline-block", width: 90 * prog(frame, at + 12, 10), height: 22, background: C.gold, marginRight: 26, opacity: frame > w(8) ? blink(frame) : 1 }} />
              )}
            </div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 44, color: "#D9D5CA", marginTop: 30, minHeight: 60 }}>{typed(sub, frame, w(8), sub.length / Math.max(1, w(17) - w(8)))}</div>
      <div style={{ display: "flex", gap: 40, marginTop: 46 }}>
        {([["16", "شابتر", w(18)], ["16", "مشروع", w(21)]] as [string, string, number][]).map(([n, l, at], i) => (
          <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 14, paddingLeft: 44, borderLeft: i < 1 ? `1px solid ${C.lineDark}` : undefined, ...enter(frame, at - 4, 14) }}>
            <span style={{ fontFamily: F.en, fontWeight: 700, fontSize: 84, fontVariantNumeric: "tabular-nums" }}>{Math.round(Number(n) * prog(frame, at - 4, 18))}</span>
            <span style={{ fontSize: 34, color: C.mutedDark }}>{l}</span>
          </div>
        ))}
      </div>
    </Shell>
  );
};

const Demo: React.FC = () => {
  const frame = useFrame();
  const w = wordAt("demo");
  const docs: [string, number][] = [["سياسة-الإجازات.pdf", w(8)], ["عقد-العمل.pdf", w(9)], ["دليل-الموظف.pdf", w(10)]];
  const q1 = "كم يوماً إجازة سنوية يستحق الموظف؟";
  const a1 = "حسب سياسة الإجازات، يستحق الموظف 21 يوماً إجازة سنوية مدفوعة، وتصبح 30 يوماً بعد خمس سنوات من الخدمة.";
  const q2 = "ما سياسة العمل عن بُعد؟";
  const a2 = "لم أجد هذه المعلومة في المستندات المتاحة.";
  const Q1 = w(11), A1 = w(14), Q2 = w(24), A2 = w(31), BAN = w(35);
  const dots = (s: number, e: number) =>
    frame >= s && frame < e ? (
      <div style={{ display: "flex", gap: 8, padding: "14px 0" }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ width: 12, height: 12, background: Math.floor(frame / 5) % 3 === k ? C.ink : C.line }} />
        ))}
      </div>
    ) : null;
  const bubbleU: React.CSSProperties = { alignSelf: "flex-start", background: C.graphite, color: C.bone, padding: "14px 26px", fontSize: 31, maxWidth: "80%" };
  const bubbleA: React.CSSProperties = { alignSelf: "flex-end", background: C.raised, border: `1.5px solid ${C.ink}`, padding: "16px 26px", fontSize: 30, lineHeight: 1.6, maxWidth: "88%" };
  const src = (text: string, at: number, icon: string) => (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginTop: 12, fontFamily: F.ar, fontSize: 22, color: frame >= at ? C.bone : C.muted, background: frame >= at ? C.graphite : "transparent", border: `1px solid ${C.ink}`, padding: "4px 14px", ...enter(frame, at - 3, 8) }}>
      <Icon name={icon} size={20} color={frame >= at ? C.bone : C.muted} /> {text}
    </div>
  );
  const ban = prog(frame, BAN - 4, 12);
  return (
    <Shell id="demo">
      <div style={{ opacity: 1 - ban * 0.75, transform: `scale(${1 - ban * 0.03})` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 24, ...enter(frame, 0, 16) }}>
          <h1 style={{ fontSize: 66, fontWeight: 700, margin: 0 }}>
            <Rich text="هيك ممكن يكون [[مشروعك النهائي]]" hlStart={w(3)} />
          </h1>
          <Label>ILLUSTRATIVE · CAPSTONE</Label>
        </div>
        <div style={{ border: `1.5px solid ${C.ink}`, background: C.bone, ...enter(frame, 10, 30, 12) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, height: 52, padding: "0 22px", borderBottom: `1.5px solid ${C.ink}`, direction: "ltr", background: C.raised }}>
            {[0, 1, 2].map((k) => <div key={k} style={{ width: 13, height: 13, border: `1.5px solid ${C.stone}` }} />)}
            <div style={{ marginLeft: 20, flex: 1, maxWidth: 620, border: `1px solid ${C.line}`, padding: "4px 16px", fontFamily: F.mono, fontSize: 20, color: C.muted, display: "flex", gap: 10, alignItems: "center" }}>
              <Icon name="Lock" size={18} color={C.muted} /> ask-your-docs.example.com
            </div>
          </div>
          <div style={{ display: "flex", height: 580 }}>
            <div style={{ width: 410, borderLeft: `1.5px solid ${C.ink}`, padding: 28, background: C.raised }}>
              <Label style={{ fontSize: 18 }}>DOCUMENTS</Label>
              <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 14 }}>
                {docs.map(([d, at]) => (
                  <div key={d} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 25, padding: "12px 14px", border: `1px solid ${frame >= at + 12 ? C.ink : C.line}`, background: C.bone, ...enter(frame, at - 3, 14) }}>
                    <Icon name="FileText" size={28} />
                    <span style={{ flex: 1 }}>{d}</span>
                    <Icon name={frame > at + 12 ? "CircleCheck" : "Loader"} size={24} color={frame > at + 12 ? C.ink : C.stone} />
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 26, height: 4, background: C.line }}>
                <div style={{ height: 4, background: C.ink, width: `${lin(frame, w(5), w(10) + 14 - w(5)) * 100}%` }} />
              </div>
              <div style={{ marginTop: 18, fontSize: 22, color: C.muted, lineHeight: 1.6, ...enter(frame, w(10) + 14, 10) }}>3 مستندات مفهرسة. الأجوبة من المستندات نفسها، مع المصدر.</div>
            </div>
            <div style={{ flex: 1, padding: "28px 40px", display: "flex", flexDirection: "column", gap: 14, overflow: "hidden" }}>
              {frame >= Q1 && <div style={bubbleU}>{typed(q1, frame, Q1, 1.8)}</div>}
              {dots(Q1 + 22, A1)}
              {frame >= A1 && (
                <div style={bubbleA}>
                  {typed(a1, frame, A1, 2.6)}
                  <div>{src("المصدر: سياسة الإجازات، صفحة 3", w(21), "BookOpen")}</div>
                </div>
              )}
              {frame >= Q2 && <div style={bubbleU}>{typed(q2, frame, Q2, 1.8)}</div>}
              {dots(Q2 + 16, A2)}
              {frame >= A2 && (
                <div style={bubbleA}>
                  {typed(a2, frame, A2, 2.6)}
                  <div>{src("ما في مصدر، فما بيخترع جواب", w(34), "ShieldCheck")}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {frame >= BAN - 4 && (
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: C.graphite, color: C.bone, padding: "50px 70px", opacity: ban, transform: `translateY(${(1 - ban) * 30}px)`, textAlign: "center" }}>
            <div style={{ fontSize: 40, color: C.mutedDark, marginBottom: 14 }}>
              <Kinetic dark items={[["وهاد", w(35)], ["بالضبط", w(36)], ["الفرق", w(37)]]} />
            </div>
            <div style={{ fontSize: 74, fontWeight: 700, lineHeight: 1.35 }}>
              <Kinetic dark items={[["بين", w(38)], ["تطبيق", w(39)], ["بتعرضه،", w(40)]]} />
              <br />
              <Kinetic dark items={[["وتطبيق", w(41)], ["[[بتثق فيه]].", w(42)]]} />
            </div>
          </div>
        </AbsoluteFill>
      )}
    </Shell>
  );
};

const Pipeline: React.FC = () => {
  const frame = useFrame();
  const w = wordAt("pipeline");
  const code = `from fastapi import FastAPI
from rag import search, answer

app = FastAPI()

@app.post("/ask")
def ask(question: str) -> dict:
    docs = search(question, k=4)
    return answer(question, docs)`;
  const url = "https://ask-your-docs.example.com";
  return (
    <Shell id="pipeline">
      <H text="وكل هاد، [[انت]] اللي بتكتبه" dark size={72} start={w(0) - 6} hl={w(2)} />
      <div style={{ display: "flex", gap: 36, alignItems: "flex-start" }}>
        <div style={{ flex: 1.25 }}>
          <CodeWindow code={code} file="app.py" start={w(6) - 4} cps={code.length / Math.max(20, w(11) - w(6))} fontSize={28} />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 28 }}>
          <Terminal lines={["$ uv run pytest", "8 passed in 0.42s", "$ docker build -t ask-docs .", "$ docker run -p 8000:8000 ask-docs"]} start={w(11)} at={[w(11), w(13), w(14) + 6]} fontSize={25} />
          <div style={{ border: `3px solid ${C.gold}`, background: C.graphite2, padding: "26px 30px", display: "flex", alignItems: "center", gap: 24, ...enter(frame, w(18) - 4, 20) }}>
            <IconTile name="Globe" size={84} dark />
            <div>
              <div style={{ fontSize: 40, fontWeight: 700 }}>رابط حقيقي، أي حدا بيفتحه</div>
              <div style={{ fontFamily: F.mono, fontSize: 22, color: C.mutedDark, direction: "ltr", textAlign: "right", marginTop: 6 }}>{typed(url, frame, w(20), 2.2)}</div>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
};

const RoadmapScene: React.FC = () => {
  const w = wordAt("roadmap");
  return (
    <Shell id="roadmap">
      <Roadmap title="الطريق [[واضح ومتصل]]" reach={[[0, w(3)], [4, w(6)], [8, w(9)], [10, w(13)], [12, w(18)], [15, w(22) + 6]]} />
    </Shell>
  );
};

// chapters named in the narration, and the word index where each is said
const MENTIONS: [string, number][] = [["02", 8], ["03", 12], ["05", 14], ["08", 16], ["10", 18], ["14", 20]];

const Projects: React.FC = () => {
  const frame = useFrame();
  const w = wordAt("projects");
  const chapters = cur.chapters as { n: string; project: { title: string; skills: string[] } }[];
  const allLit = w(23);
  const strip = w(25);
  return (
    <Shell id="projects">
      <H text="كل شابتر بيخلص [[بمشروع على GitHub]]" dark size={64} start={w(0) - 6} hl={w(4)} style={{ marginBottom: 28 }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 14 }}>
        {chapters.map((c, i) => {
          const last = i === chapters.length - 1;
          const at = w(2) + i * 3;
          const m = MENTIONS.find(([n]) => n === c.n);
          const mAt = m ? w(m[1]) : Infinity;
          const flash = m ? prog(frame, mAt - 3, 6) * (1 - prog(frame, mAt + 40, 14)) : 0;
          const lit = frame >= mAt || frame >= allLit;
          const inv = flash > 0.5;
          return (
            <div key={c.n} style={{ minWidth: 0, border: `${last ? 3 : 1.5}px solid ${last ? C.gold : lit ? C.bone : C.lineDark}`, background: inv || last ? C.bone : C.graphite2, color: inv || last ? C.ink : C.bone, padding: "14px 20px", height: 128, display: "flex", flexDirection: "column", gap: 6, position: "relative", transform: `scale(${1 + 0.05 * flash})`, zIndex: flash > 0 ? 2 : 1, ...enter(frame, at, 24, 8), opacity: prog(frame, at, 8) * (lit || last ? 1 : 0.55) }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Icon name={CHAPTER_ICONS[c.n]} size={28} color={inv || last ? C.ink : C.bone} />
                <Label dark={!(inv || last)} style={{ fontSize: 16 }}>{c.n}</Label>
              </div>
              <div style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.3 }}>{c.project.title}</div>
              <div style={{ fontFamily: F.mono, fontSize: 14, color: inv || last ? C.muted : C.mutedDark, direction: "ltr", textAlign: "right", marginTop: "auto", whiteSpace: "nowrap", overflow: "hidden" }}>
                {c.project.skills.join(" · ")}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 26, fontSize: 34, ...enter(frame, strip - 4, 16) }}>
        <Icon name="FolderGit2" size={40} color={C.bone} />
        <span>
          <span style={{ fontFamily: F.en, fontWeight: 700 }}>16</span> مشروع، كل واحد مبني على اللي قبله.
        </span>
        <span style={{ color: C.mutedDark, ...enter(frame, w(34) - 4, 12) }}>وبالآخر: portfolio حقيقي.</span>
      </div>
    </Shell>
  );
};

const Arabic: React.FC = () => {
  const frame = useFrame();
  const w = wordAt("arabic");
  const input = "إِنَّ الذَّكَاءَ الاصْطِنَاعِيَّ يَحْتَاجُ بَيَانَاتٍ نَظِيفَـــةً";
  const output = "ان الذكاء الاصطناعي يحتاج بيانات نظيفة";
  const steps: [string, number][] = [["إزالة التشكيل", w(3)], ["توحيد الألف", w(4)], ["إزالة التطويل", w(5)]];
  const OUT = w(5) + 12;
  return (
    <Shell id="arabic">
      <H text="و[[العربية]] بقلب الكورس" start={w(0) - 8} hl={w(0) + 4} />
      <div style={{ display: "flex", alignItems: "stretch" }}>
        <div style={{ flex: 1, border: `1.5px solid ${C.ink}`, background: C.raised, padding: "30px 40px", ...enter(frame, w(1), 20) }}>
          <Label>INPUT</Label>
          <div style={{ fontSize: 50, marginTop: 16, lineHeight: 1.7 }}>{input}</div>
        </div>
        <div style={{ width: 300, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14, padding: "0 30px" }}>
          {steps.map(([s, at]) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 24, padding: "8px 14px", border: `1px solid ${C.ink}`, background: frame > at + 6 ? C.graphite : C.bone, color: frame > at + 6 ? C.bone : C.ink, ...enter(frame, at - 3, 12) }}>
              <Icon name="ArrowLeft" size={22} color={frame > at + 6 ? C.bone : C.ink} />
              {s}
            </div>
          ))}
        </div>
        <div style={{ flex: 1, border: `1.5px solid ${C.ink}`, background: C.raised, padding: "30px 40px", ...enter(frame, OUT - 4, 20) }}>
          <Label>OUTPUT</Label>
          <div style={{ fontSize: 50, marginTop: 16, lineHeight: 1.7 }}>{typed(output, frame, OUT, 2.2)}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 40, flexWrap: "wrap" }}>
        <Chip at={w(3)}>تنظيف النص</Chip>
        <Chip at={w(6)}>البحث فيه</Chip>
        <Chip at={w(8)}>تصنيفه</Chip>
        <Chip at={w(9)}>RAG على مستندات عربية</Chip>
      </div>
      <div style={{ fontSize: 40, fontWeight: 600, marginTop: 40 }}>
        <Kinetic items={[["مشاكل", w(13)], ["حقيقية،", w(14)], ["ما", w(15)], ["بتلاقيها", w(16)], ["بالكورسات", w(17)], ["الإنجليزية.", w(18)]]} />
      </div>
    </Shell>
  );
};

const Why: React.FC = () => {
  const frame = useFrame();
  const w = wordAt("why");
  const cards: { n: string; icon: string; title: string; at: number; chips: [string, number][]; foot?: [string, number] }[] = [
    { n: "01", icon: "GitBranch", title: "عادات المهندس من أول يوم", at: w(3), chips: [["Git", w(10)], ["Tests", w(11)], ["CI", w(13)]] },
    { n: "02", icon: "Layers", title: "هندسة AI، مش بس استخدام", at: w(14), chips: [["RAG", w(19)], ["Agents", w(19) + 6], ["تقييم", w(20)], ["أمان", w(21)], ["تكلفة", w(22)]] },
    { n: "03", icon: "Route", title: "مسار واحد متصل، من الصفر للنشر", at: w(23), chips: [], foot: ["بدل كورسات متفرقة", w(30)] },
  ];
  const active = cards.reduce((a, c, i) => (frame >= c.at ? i : a), -1);
  return (
    <Shell id="why">
      <H text="ليش [[هالكورس]] تحديداً؟" dark size={76} start={w(0) - 6} hl={w(1)} style={{ marginBottom: 40 }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 26 }}>
        {cards.map((c, i) => {
          const on = i === active;
          return (
            <div key={c.n} style={{ border: `1.5px solid ${on ? C.bone : C.lineDark}`, background: C.graphite2, padding: "34px 34px", minHeight: 440, display: "flex", flexDirection: "column", ...enter(frame, c.at - 4, 30, 10), opacity: prog(frame, c.at - 4, 10) * (on ? 1 : 0.6) }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Icon name={c.icon} size={52} color={C.bone} />
                <Label dark style={{ fontSize: 20 }}>{c.n}</Label>
              </div>
              <div style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.35, margin: "26px 0" }}>{c.title}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, direction: "ltr", justifyContent: "flex-end" }}>
                {c.chips.map(([t, at]) => (
                  <Chip key={t} at={at} dark size={26} mono={/^[A-Za-z]/.test(t)}>
                    {t}
                  </Chip>
                ))}
              </div>
              {c.n === "03" && (
                <div style={{ marginTop: 10, direction: "ltr", height: 70, position: "relative" }}>
                  {/* scattered pieces line up into one route */}
                  {[0, 1, 2, 3, 4, 5].map((k) => {
                    const p = prog(frame, w(26) + k * 3, 16);
                    const y0 = [-26, 20, -8, 28, -20, 10][k];
                    return <div key={k} style={{ position: "absolute", left: `${k * 16.6}%`, width: "15%", top: 34 + y0 * (1 - p), height: 3, background: C.bone, transform: `rotate(${(1 - p) * [12, -9, 6, -14, 8, -5][k]}deg)` }} />;
                  })}
                </div>
              )}
              {c.foot && (
                <div style={{ fontSize: 28, color: C.mutedDark, marginTop: "auto", ...enter(frame, c.foot[1] - 4, 10) }}>
                  <span style={{ textDecoration: "line-through", textDecorationThickness: 2 }}>{c.foot[0]}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Shell>
  );
};

const Who: React.FC = () => {
  const frame = useFrame();
  const w = wordAt("who");
  const rows: [string, string, number][] = [
    ["Sprout", "لمبتدئ جاد، بدّه يصير AI Engineer.", w(2)],
    ["ArrowLeftRight", "لمبرمج بلغة تانية، أو محلل بيانات، بدّه ينتقل لبناء تطبيقات الـ AI.", w(8)],
    ["CircleCheck", "وما بتحتاج خبرة سابقة.", w(19)],
  ];
  return (
    <Shell id="who">
      <H text="[[لمين]] هالكورس؟" start={w(0) - 6} hl={w(0) + 4} />
      {rows.map(([ic, t, at], i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 36, padding: "26px 0", borderTop: `1px solid ${C.line}`, borderBottom: i === rows.length - 1 ? `1px solid ${C.line}` : undefined, opacity: frame >= at - 4 ? 1 : 0.12 }}>
          <div style={enter(frame, at - 4, 0, 8)}>
            <IconTile name={ic} size={96} />
          </div>
          <span style={{ fontSize: 48, lineHeight: 1.45, fontWeight: frame >= at ? 600 : 400, ...enter(frame, at - 4, 18, 10) }}>{t}</span>
        </div>
      ))}
    </Shell>
  );
};

const Honest: React.FC = () => {
  const w = wordAt("honest");
  return (
    <Shell id="honest" logo={false}>
      <div style={{ textAlign: "center" }}>
        <Kinetic dark items={[["ما", w(0)], ["في", w(1)], ["سحر،", w(2)], ["ولا", w(3)], ["اختصارات.", w(4)]]} style={{ fontSize: 112, fontWeight: 700, lineHeight: 1.35, display: "block" }} />
        <div style={{ marginTop: 34 }}>
          <Kinetic dark items={[["طريق", w(5)], ["واضح،", w(6)], ["مشاريع", w(7)], ["حقيقية،", w(8)]]} style={{ fontSize: 76, fontWeight: 600, lineHeight: 1.4, color: "#D9D5CA" }} />
          <br />
          <Kinetic dark items={[["وكود", w(9)], ["بتكتبه", w(10)], ["[[بإيدك]].", w(11)]]} style={{ fontSize: 76, fontWeight: 600, lineHeight: 1.4, color: "#D9D5CA" }} />
        </div>
      </div>
    </Shell>
  );
};

const CTA: React.FC = () => {
  const frame = useFrame();
  const w = wordAt("cta");
  const on = frame >= w(7) + 10;
  return (
    <Shell id="cta" logo={false}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <div style={enter(frame, w(4) - 4, 12)}>
          <Img src={staticFile("for-academy-bone.svg")} style={{ height: 64 }} />
        </div>
        <div style={{ fontSize: 96, fontWeight: 700, marginTop: 44, lineHeight: 1.25 }}>
          <Kinetic dark items={[["بايثون", w(0)], ["وهندسة", w(1)], ["الذكاء", w(2)], ["الاصطناعي", w(3)]]} />
        </div>
        <div style={{ fontSize: 34, color: C.mutedDark, marginTop: 18, ...enter(frame, w(4), 14) }}>{cur.course.subtitle}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 64, background: on ? C.bone : "transparent", color: on ? C.ink : C.bone, border: `1.5px solid ${C.bone}`, padding: "22px 46px", fontSize: 44, fontWeight: 600, ...enter(frame, w(7) - 4, 18, 10) }}>
          <Icon name="Mail" size={44} color={on ? C.ink : C.bone} />
          سجّل بقائمة الانتظار
          <span style={{ display: "inline-block", width: 36, height: 10, background: C.gold, opacity: frame > w(9) ? blink(frame) : 1 }} />
        </div>
        <div style={{ fontSize: 40, marginTop: 34, color: "#D9D5CA" }}>
          <Kinetic dark items={[["وكون", w(10)], ["من", w(11)], ["أول", w(12)], ["اللي", w(13)], ["بيبلشوا.", w(14)]]} />
        </div>
      </div>
    </Shell>
  );
};

/* ------------------------------------------------------------ timeline */

const ELS: Record<string, React.FC> = {
  hook: Hook, "use-vs-build": UseVsBuild, title: TitleCard, demo: Demo, pipeline: Pipeline, roadmap: RoadmapScene,
  projects: Projects, arabic: Arabic, why: Why, who: Who, honest: Honest, cta: CTA,
};

/** An approved FOR Academy motion element, played from PNG frames (public/brand/<name>/NNN.png, scripts/brand-frames.sh). */
const BrandFrames: React.FC<{ name: string; count: number }> = ({ name, count }) => {
  const frame = useFrame();
  const n = Math.min(count, frame + 1);
  return <Img src={staticFile(`brand/${name}/${String(n).padStart(3, "0")}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
};

export const trailerDuration = timing.total;

export const Trailer: React.FC<{ audio?: boolean }> = ({ audio = true }) => (
  <AbsoluteFill style={{ background: C.graphite }}>
    {SCENES.map((s) => {
      const El = ELS[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          <El />
        </Sequence>
      );
    })}
    {/* transitions: each one ends on its cut */}
    {SCENES.filter((s) => s.trans).map((s) => (
      <Sequence key={`t-${s.id}`} from={s.from - 18} durationInFrames={18} name={`trans-${s.id}`}>
        <BrandFrames name={s.trans!} count={18} />
      </Sequence>
    ))}
    <Sequence from={timing.intro} durationInFrames={84} name="brand-intro">
      <BrandFrames name="intro" count={84} />
    </Sequence>
    <Sequence from={timing.outro} durationInFrames={timing.total - timing.outro} name="brand-outro">
      <BrandFrames name="outro" count={60} />
    </Sequence>
    {audio && <Audio src={staticFile("audio/trailer-mix.wav")} />}
  </AbsoluteFill>
);

/** One scene frozen at a frame, for checking layouts as stills. */
export const TrailerStill: React.FC<{ scene: string; at: number }> = ({ scene, at }) => {
  const El = ELS[scene];
  return (
    <FrameAt frame={at}>
      <El />
    </FrameAt>
  );
};
