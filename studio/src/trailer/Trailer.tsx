// Course trailer: "Python and AI Engineering". Scene timings here are a preview;
// once the founder records the voice, each scene's duration follows its part of the narration.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { C, F, PAD_X } from "../theme";
import { blink, enter, FrameAt, lin, prog, useFrame } from "../anim";
import { Grid, Icon, IconTile, Label, Rich } from "../components/ui";
import { CodeWindow, Terminal } from "../components/code";
import { CHAPTER_ICONS, Roadmap } from "../scenes/Roadmap";
import curriculumJson from "../data/curriculum.json";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const cur = curriculumJson as any;

/* ------------------------------------------------------------ helpers */

/** Words that appear one at a time: kinetic type. */
const Words: React.FC<{ text: string; start: number; every?: number; style?: React.CSSProperties; dark?: boolean }> = ({ text, start, every = 4, style, dark }) => {
  const frame = useFrame();
  const parts = text.split(/(\[\[.+?\]\])/g).filter(Boolean);
  // punctuation right after a highlight stays on the highlight's line
  for (let k = 0; k < parts.length - 1; k++) {
    if (parts[k].startsWith("[[") && !/^\s/.test(parts[k + 1])) {
      const m = parts[k + 1].match(/^\S+/)!;
      parts[k] = parts[k] + m[0];
      parts[k + 1] = parts[k + 1].slice(m[0].length);
    }
  }
  let i = 0;
  return (
    <span style={style}>
      {parts.map((p, pi) => {
        if (p.startsWith("[[")) {
          const at = start + i++ * every;
          return (
            <span key={pi} style={{ display: "inline-block", ...enter(frame, at, 18, 7), marginLeft: "0.25em" }}>
              <Rich text={p} hlStart={at + 6} dark={dark} />
            </span>
          );
        }
        return p
          .split(" ")
          .filter(Boolean)
          .map((w, wi) => {
            const at = start + i++ * every;
            return (
              <span key={`${pi}-${wi}`} style={{ display: "inline-block", marginLeft: "0.25em", ...enter(frame, at, 18, 7) }}>
                <Rich text={w} dark={dark} />
              </span>
            );
          });
      })}
    </span>
  );
};

/** Scene shell: background, grid, small logo, and a shutter that wipes away the previous scene. */
const Shell: React.FC<{ dark?: boolean; prevDark?: boolean; children: React.ReactNode; logo?: boolean }> = ({ dark, prevDark, children, logo = true }) => {
  const frame = useFrame();
  const p = prog(frame, 0, 10);
  return (
    <AbsoluteFill style={{ background: dark ? C.graphite : C.bone, color: dark ? C.bone : C.ink, fontFamily: F.ar, direction: "rtl" }}>
      <Grid dark={dark} />
      {logo && (
        <Img src={staticFile(dark ? "for-academy-bone.svg" : "for-academy-graphite.svg")} style={{ position: "absolute", top: 60, right: PAD_X, height: 40 }} />
      )}
      <AbsoluteFill style={{ padding: `140px ${PAD_X}px 90px`, display: "flex", flexDirection: "column", justifyContent: "center" }}>{children}</AbsoluteFill>
      {prevDark !== undefined && p < 1 && (
        <AbsoluteFill style={{ background: prevDark ? C.graphite : C.bone, transform: `translateX(${-p * 100}%)` }}>
          <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 6, background: dark ? C.bone : C.ink }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const H: React.FC<{ text: string; start?: number; size?: number; dark?: boolean; style?: React.CSSProperties }> = ({ text, start = 8, size = 80, dark, style }) => {
  const frame = useFrame();
  return (
    <h1 style={{ fontSize: size, fontWeight: 700, lineHeight: 1.25, margin: "0 0 48px", ...enter(frame, start, 26), ...style }}>
      <Rich text={text} hlStart={start + 8} dark={dark} />
    </h1>
  );
};

const typed = (text: string, frame: number, start: number, cps: number) => text.slice(0, Math.max(0, Math.floor((frame - start) * cps)));

/* ------------------------------------------------------------ scenes */

const Hook: React.FC = () => {
  const frame = useFrame();
  const up = prog(frame, 120, 12);
  return (
    <Shell dark>
      <div style={{ transform: `translateY(${-up * 60}px)`, opacity: 1 - up * 0.65 }}>
        <Words text="كل يوم في أداة AI جديدة." start={10} every={5} style={{ fontSize: 110, fontWeight: 700, lineHeight: 1.3 }} dark />
      </div>
      <div style={{ marginTop: 40 }}>
        <Words text="بس قليلين اللي بيعرفوا [[يبنوا]] فيها." start={130} every={6} style={{ fontSize: 110, fontWeight: 700, lineHeight: 1.3 }} dark />
      </div>
    </Shell>
  );
};

const UseVsBuild: React.FC<{ prevDark: boolean }> = ({ prevDark }) => {
  const frame = useFrame();
  const nodes: [string, string][] = [["Database", "بيانات"], ["Code", "كود"], ["Layers", "نموذج"], ["Gauge", "قياس"], ["Globe", "منشور"]];
  return (
    <Shell prevDark={prevDark}>
      <H text="في فرق بين اللي بيستخدم، واللي [[بيبني]]" />
      <div style={{ display: "flex", gap: 48, alignItems: "stretch" }}>
        {/* uses */}
        <div style={{ flex: 1, border: `1.5px solid ${C.ink}`, background: C.raised, padding: 40, ...enter(frame, 20, 30) }}>
          <Label>USES AI</Label>
          <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ alignSelf: "flex-start", background: C.graphite, color: C.bone, padding: "16px 24px", fontSize: 32, ...enter(frame, 34, 16) }}>اكتبلي كود لموقع</div>
            <div style={{ alignSelf: "flex-end", border: `1.5px solid ${C.line}`, padding: "16px 24px", fontSize: 32, color: C.muted, ...enter(frame, 50, 16) }}>تفضل، هاد الكود…</div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, color: C.muted, marginTop: 10, ...enter(frame, 70, 16) }}>
              <Icon name="Copy" size={34} color={C.muted} /> نسخ، لصق، ويا رب يشتغل
            </div>
          </div>
        </div>
        {/* builds */}
        <div style={{ flex: 1.35, background: C.graphite, color: C.bone, padding: 40, ...enter(frame, 30, 30) }}>
          <Label dark>BUILDS WITH AI</Label>
          <div style={{ display: "flex", alignItems: "center", marginTop: 46 }}>
            {nodes.map(([ic, l], i) => {
              const at = 60 + i * 14;
              const last = i === nodes.length - 1;
              return (
                <React.Fragment key={i}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, ...enter(frame, at, 16) }}>
                    <div style={{ width: 96, height: 96, border: `${last ? 3 : 1.5}px solid ${last ? C.gold : C.lineDark}`, background: C.graphite2, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon name={ic} size={44} color={C.bone} />
                    </div>
                    <span style={{ fontSize: 28 }}>{l}</span>
                  </div>
                  {!last && <div style={{ flex: 1, height: 2, background: C.bone, marginBottom: 44, transformOrigin: "right", transform: `scaleX(${lin(frame, at + 8, 10)})` }} />}
                </React.Fragment>
              );
            })}
          </div>
          <div style={{ fontSize: 30, color: C.mutedDark, marginTop: 40, ...enter(frame, 140, 14) }}>نظام كامل: بيقرأ، بيفهم، بيتقاس، وبينشر.</div>
        </div>
      </div>
    </Shell>
  );
};

const TitleCard: React.FC<{ prevDark: boolean }> = ({ prevDark }) => {
  const frame = useFrame();
  const lines: string[] = cur.course.title_lines;
  return (
    <Shell dark prevDark={prevDark} logo={false}>
      <div style={{ ...enter(frame, 8, 0) }}>
        <Label dark style={{ fontSize: 24 }}>FOR ACADEMY · COURSE 01</Label>
      </div>
      <div style={{ marginTop: 30 }}>
        {lines.map((l, i) => (
          <div key={i} style={{ fontSize: 150, fontWeight: 700, lineHeight: 1.18, overflow: "hidden" }}>
            <div style={{ transform: `translateY(${(1 - prog(frame, 14 + i * 8, 12)) * 100}%)` }}>
              {l}
              {i === lines.length - 1 && (
                <span style={{ display: "inline-block", width: 80, height: 20, background: C.gold, marginRight: 24, opacity: frame > 60 ? blink(frame) : frame > 40 ? 1 : 0 }} />
              )}
            </div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 42, color: "#D9D5CA", marginTop: 34, ...enter(frame, 50, 16) }}>{cur.course.subtitle}</div>
      <div style={{ display: "flex", gap: 40, marginTop: 50, ...enter(frame, 66, 12) }}>
        {[["16", "شابتر"], ["128", "حلقة"], ["16", "مشروع"]].map(([n, l], i) => (
          <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 12, paddingLeft: 40, borderLeft: i < 2 ? `1px solid ${C.lineDark}` : undefined }}>
            <span style={{ fontFamily: F.en, fontWeight: 700, fontSize: 64 }}>{Math.round(Number(n) * prog(frame, 66 + i * 6, 30))}</span>
            <span style={{ fontSize: 30, color: C.mutedDark }}>{l}</span>
          </div>
        ))}
      </div>
    </Shell>
  );
};

const Demo: React.FC<{ prevDark: boolean }> = ({ prevDark }) => {
  const frame = useFrame();
  const docs = ["سياسة-الإجازات.pdf", "عقد-العمل.pdf", "دليل-الموظف.pdf"];
  const q1 = "كم يوماً إجازة سنوية يستحق الموظف؟";
  const a1 = "حسب سياسة الإجازات، يستحق الموظف 21 يوماً إجازة سنوية مدفوعة، وتصبح 30 يوماً بعد خمس سنوات من الخدمة.";
  const q2 = "ما سياسة العمل عن بُعد؟";
  const a2 = "لم أجد هذه المعلومة في المستندات المتاحة.";
  const Q1 = 60, A1 = 110, Q2 = 250, A2 = 300;
  const dots = (s: number, e: number) =>
    frame >= s && frame < e ? (
      <div style={{ display: "flex", gap: 8, padding: "18px 0" }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ width: 12, height: 12, background: Math.floor(frame / 5) % 3 === k ? C.ink : C.line }} />
        ))}
      </div>
    ) : null;
  const bubbleU: React.CSSProperties = { alignSelf: "flex-start", background: C.graphite, color: C.bone, padding: "16px 26px", fontSize: 32, maxWidth: "80%" };
  const bubbleA: React.CSSProperties = { alignSelf: "flex-end", background: C.raised, border: `1.5px solid ${C.ink}`, padding: "18px 26px", fontSize: 31, lineHeight: 1.6, maxWidth: "85%" };
  const src = (text: string, at: number, icon: string) => (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginTop: 12, fontFamily: F.ar, fontSize: 21, color: C.muted, border: `1px solid ${C.line}`, padding: "4px 12px", ...enter(frame, at, 8) }}>
      <Icon name={icon} size={20} color={C.muted} /> {text}
    </div>
  );
  return (
    <Shell prevDark={prevDark}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 26, ...enter(frame, 6, 16) }}>
        <h1 style={{ fontSize: 68, fontWeight: 700, margin: 0 }}>
          <Rich text="هيك بيكون [[مشروعك النهائي]]" hlStart={16} />
        </h1>
        <Label>ILLUSTRATIVE · CAPSTONE</Label>
      </div>
      <div style={{ border: `1.5px solid ${C.ink}`, background: C.bone, ...enter(frame, 14, 30) }}>
        {/* browser bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, height: 54, padding: "0 22px", borderBottom: `1.5px solid ${C.ink}`, direction: "ltr", background: C.raised }}>
          {[0, 1, 2].map((k) => <div key={k} style={{ width: 13, height: 13, border: `1.5px solid ${C.stone}` }} />)}
          <div style={{ marginLeft: 20, flex: 1, maxWidth: 620, border: `1px solid ${C.line}`, padding: "4px 16px", fontFamily: F.mono, fontSize: 20, color: C.muted, display: "flex", gap: 10, alignItems: "center" }}>
            <Icon name="Lock" size={18} color={C.muted} /> ask-your-docs.example.com
          </div>
        </div>
        <div style={{ display: "flex", height: 600 }}>
          {/* documents */}
          <div style={{ width: 400, borderLeft: `1.5px solid ${C.ink}`, padding: 28, background: C.raised }}>
            <Label style={{ fontSize: 18 }}>DOCUMENTS</Label>
            <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              {docs.map((d, i) => (
                <div key={d} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 25, padding: "12px 14px", border: `1px solid ${C.line}`, background: C.bone, ...enter(frame, 24 + i * 7, 12) }}>
                  <Icon name="FileText" size={28} />
                  <span style={{ flex: 1 }}>{d}</span>
                  <Icon name={frame > 36 + i * 7 ? "CircleCheck" : "Loader"} size={24} color={frame > 36 + i * 7 ? C.ink : C.stone} />
                </div>
              ))}
            </div>
            <div style={{ marginTop: 30, fontSize: 22, color: C.muted, lineHeight: 1.6, ...enter(frame, 56, 10) }}>3 مستندات مفهرسة. الأجوبة من المستندات نفسها، مع المصدر.</div>
          </div>
          {/* chat */}
          <div style={{ flex: 1, padding: "30px 40px", display: "flex", flexDirection: "column", gap: 16, overflow: "hidden" }}>
            {frame >= Q1 && <div style={bubbleU}>{typed(q1, frame, Q1, 1.4)}</div>}
            {dots(Q1 + 26, A1)}
            {frame >= A1 && (
              <div style={bubbleA}>
                {typed(a1, frame, A1, 2.2)}
                <div>{src("المصدر: سياسة الإجازات، صفحة 3", A1 + 50, "BookOpen")}</div>
              </div>
            )}
            {frame >= Q2 && <div style={bubbleU}>{typed(q2, frame, Q2, 1.4)}</div>}
            {dots(Q2 + 20, A2)}
            {frame >= A2 && (
              <div style={bubbleA}>
                {typed(a2, frame, A2, 2.2)}
                <div>{src("لا يوجد مصدر، فلا يخترع جواباً", A2 + 22, "ShieldCheck")}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
};

const Pipeline: React.FC<{ prevDark: boolean }> = ({ prevDark }) => {
  const frame = useFrame();
  const code = `from fastapi import FastAPI
from rag import search, answer

app = FastAPI()

@app.post("/ask")
def ask(question: str) -> dict:
    docs = search(question, k=4)
    return answer(question, docs)`;
  return (
    <Shell dark prevDark={prevDark}>
      <H text="من [[كود]] على جهازك، لرابط شغّال" dark size={72} />
      <div style={{ display: "flex", gap: 36, alignItems: "flex-start" }}>
        <div style={{ flex: 1.25 }}>
          <CodeWindow code={code} file="app.py" start={22} cps={4.5} fontSize={28} />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 30 }}>
          <Terminal lines={["$ uv run pytest", "$ docker build -t ask-docs .", "$ docker run -p 8000:8000 ask-docs"]} start={100} fontSize={26} />
          <div style={{ border: `3px solid ${C.gold}`, background: C.graphite2, padding: "28px 32px", display: "flex", alignItems: "center", gap: 24, ...enter(frame, 200, 20) }}>
            <IconTile name="Globe" size={84} dark />
            <div>
              <div style={{ fontSize: 40, fontWeight: 700 }}>تطبيقك على الإنترنت</div>
              <div style={{ fontFamily: F.mono, fontSize: 22, color: C.mutedDark, direction: "ltr", textAlign: "right", marginTop: 6 }}>https://ask-your-docs.example.com</div>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
};

const RoadmapScene: React.FC<{ prevDark: boolean }> = ({ prevDark }) => (
  <Shell prevDark={prevDark}>
    <Roadmap title="[[16 شابتر]]، طريق واحد متصل" />
  </Shell>
);

const Projects: React.FC<{ prevDark: boolean }> = ({ prevDark }) => {
  const frame = useFrame();
  const chapters = cur.chapters as { n: string; project: { title: string; skills: string[] } }[];
  return (
    <Shell dark prevDark={prevDark}>
      <H text="16 مشروع، كل واحد [[على GitHub]]" dark size={68} style={{ marginBottom: 32 }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16 }}>
        {chapters.map((c, i) => {
          const last = i === chapters.length - 1;
          const at = 18 + i * 5;
          return (
            <div key={c.n} style={{ minWidth: 0, border: `${last ? 3 : 1.5}px solid ${last ? C.gold : C.lineDark}`, background: last ? C.bone : C.graphite2, color: last ? C.ink : C.bone, padding: "16px 20px", height: 150, display: "flex", flexDirection: "column", gap: 8, ...enter(frame, at, 24, 8) }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Icon name={CHAPTER_ICONS[c.n]} size={30} color={last ? C.ink : C.bone} />
                <Label dark={!last} style={{ fontSize: 16 }}>{c.n}</Label>
              </div>
              <div style={{ fontSize: 25, fontWeight: 600, lineHeight: 1.3 }}>{c.project.title}</div>
              <div style={{ fontFamily: F.mono, fontSize: 15, color: last ? C.muted : C.mutedDark, direction: "ltr", textAlign: "right", marginTop: "auto", whiteSpace: "nowrap", overflow: "hidden" }}>
                {c.project.skills.join(" · ")}
              </div>
            </div>
          );
        })}
      </div>
    </Shell>
  );
};

const Arabic: React.FC<{ prevDark: boolean }> = ({ prevDark }) => {
  const frame = useFrame();
  const input = "إِنَّ الذَّكَاءَ الاصْطِنَاعِيَّ يَحْتَاجُ بَيَانَاتٍ نَظِيفَـــةً";
  const output = "ان الذكاء الاصطناعي يحتاج بيانات نظيفة";
  const steps = ["إزالة التشكيل", "توحيد الألف", "إزالة التطويل"];
  return (
    <Shell prevDark={prevDark}>
      <H text="[[العربية]] بقلب الكورس" />
      <div style={{ display: "flex", alignItems: "stretch", gap: 0 }}>
        <div style={{ flex: 1, border: `1.5px solid ${C.ink}`, background: C.raised, padding: "34px 40px", ...enter(frame, 18, 20) }}>
          <Label>INPUT</Label>
          <div style={{ fontSize: 50, marginTop: 18, lineHeight: 1.7 }}>{input}</div>
        </div>
        <div style={{ width: 300, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14, padding: "0 30px" }}>
          {steps.map((s, i) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 24, padding: "8px 14px", border: `1px solid ${C.ink}`, background: frame > 50 + i * 14 ? C.graphite : C.bone, color: frame > 50 + i * 14 ? C.bone : C.ink, ...enter(frame, 40 + i * 14, 12) }}>
              <Icon name="ArrowLeft" size={22} color={frame > 50 + i * 14 ? C.bone : C.ink} />
              {s}
            </div>
          ))}
        </div>
        <div style={{ flex: 1, border: `3px solid ${C.gold}`, background: C.raised, padding: "34px 40px", ...enter(frame, 96, 20) }}>
          <Label>OUTPUT</Label>
          <div style={{ fontSize: 50, marginTop: 18, lineHeight: 1.7 }}>{typed(output, frame, 100, 1.6)}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 44, flexWrap: "wrap" }}>
        {["مطبّع النص العربي", "محرك بحث عربي", "مصنّف المراجعات العربية", "RAG على مستندات عربية"].map((t, i) => (
          <div key={t} style={{ fontSize: 28, padding: "10px 22px", border: `1.5px solid ${C.ink}`, ...enter(frame, 140 + i * 6, 14) }}>{t}</div>
        ))}
      </div>
    </Shell>
  );
};

const Why: React.FC<{ prevDark: boolean }> = ({ prevDark }) => {
  const frame = useFrame();
  const icons = ["FolderGit2", "Languages", "GitBranch", "Workflow", "Scale", "Route"];
  const items = cur.why_paid as { title: string; body: string }[];
  return (
    <Shell dark prevDark={prevDark}>
      <H text="ليش [[هالكورس]] تحديداً؟" dark size={72} style={{ marginBottom: 36 }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
        {items.map((it, i) => (
          <div key={i} style={{ border: `1.5px solid ${C.lineDark}`, background: C.graphite2, padding: "28px 30px", minHeight: 250, ...enter(frame, 20 + i * 10, 24, 9) }}>
            <Icon name={icons[i]} size={44} color={C.bone} />
            <div style={{ fontSize: 34, fontWeight: 700, margin: "16px 0 10px" }}>{it.title}</div>
            <div style={{ fontSize: 23, color: C.mutedDark, lineHeight: 1.6 }}>{it.body}</div>
          </div>
        ))}
      </div>
    </Shell>
  );
};

const Who: React.FC<{ prevDark: boolean }> = ({ prevDark }) => {
  const frame = useFrame();
  const rows: [string, string][] = [
    ["Sprout", "مبتدئ جاد بدّه يصير AI Engineer، ومستعد يشتغل على مشاريع حقيقية."],
    ["ArrowLeftRight", "مبرمج بلغة تانية أو محلل بيانات، بدّه ينتقل لبناء تطبيقات الـ AI."],
    ["Sigma", "ما بتحتاج خبرة سابقة. والرياضيات بالحد الأدنى، ومنشرحها وقت الحاجة."],
  ];
  return (
    <Shell prevDark={prevDark}>
      <H text="[[لمين]] هالكورس؟" />
      {rows.map(([ic, t], i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 36, padding: "26px 0", borderTop: `1px solid ${C.line}`, borderBottom: i === rows.length - 1 ? `1px solid ${C.line}` : undefined, ...enter(frame, 22 + i * 14, 20) }}>
          <IconTile name={ic} size={96} />
          <span style={{ fontSize: 46, lineHeight: 1.45 }}>{t}</span>
        </div>
      ))}
    </Shell>
  );
};

const Honest: React.FC<{ prevDark: boolean }> = ({ prevDark }) => (
  <Shell dark prevDark={prevDark}>
    <Words text="ما في سحر، ولا اختصارات." start={12} every={5} style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.35, display: "block" }} dark />
    <div style={{ marginTop: 34 }}>
      <Words text="طريق واضح، مشاريع حقيقية، وكود بتكتبه [[بإيدك]]." start={60} every={5} style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.35 }} dark />
    </div>
  </Shell>
);

const CTA: React.FC<{ prevDark: boolean }> = ({ prevDark }) => {
  const frame = useFrame();
  return (
    <Shell dark prevDark={prevDark} logo={false}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <Img src={staticFile("for-academy-bone.svg")} style={{ height: 120, ...enter(frame, 10, 20, 12) }} />
        <div style={{ fontSize: 64, fontWeight: 700, marginTop: 60, ...enter(frame, 26, 20) }}>{cur.course.title}</div>
        <div style={{ fontSize: 34, color: C.mutedDark, marginTop: 16, ...enter(frame, 34, 16) }}>{cur.course.subtitle}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 70, border: `1.5px solid ${C.bone}`, padding: "20px 40px", fontSize: 38, ...enter(frame, 50, 16) }}>
          <Icon name="Mail" size={40} color={C.bone} />
          سجّل بقائمة الانتظار
          <span style={{ display: "inline-block", width: 34, height: 9, background: C.gold, opacity: frame > 70 ? blink(frame) : 1 }} />
        </div>
      </div>
    </Shell>
  );
};

/* ------------------------------------------------------------ timeline */

type SceneDef = { id: string; dark: boolean; dur: number; El: React.FC<{ prevDark: boolean }> };

// Preview durations (frames at 30fps). Replaced by narration timings once the voice is recorded.
export const TRAILER_SCENES: SceneDef[] = [
  { id: "hook", dark: true, dur: 240, El: Hook },
  { id: "use-vs-build", dark: false, dur: 330, El: UseVsBuild },
  { id: "title", dark: true, dur: 210, El: TitleCard },
  { id: "demo", dark: false, dur: 450, El: Demo },
  { id: "pipeline", dark: true, dur: 330, El: Pipeline },
  { id: "roadmap", dark: false, dur: 300, El: RoadmapScene },
  { id: "projects", dark: true, dur: 330, El: Projects },
  { id: "arabic", dark: false, dur: 300, El: Arabic },
  { id: "why", dark: true, dur: 360, El: Why },
  { id: "who", dark: false, dur: 270, El: Who },
  { id: "honest", dark: true, dur: 210, El: Honest },
  { id: "cta", dark: true, dur: 240, El: CTA },
];
export const trailerDuration = TRAILER_SCENES.reduce((n, s) => n + s.dur, 0);

export const Trailer: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill>
      {TRAILER_SCENES.map((s, i) => {
        const el = (
          <Sequence key={s.id} from={from} durationInFrames={s.dur} name={s.id}>
            <s.El prevDark={i === 0 ? s.dark : TRAILER_SCENES[i - 1].dark} />
          </Sequence>
        );
        from += s.dur;
        return el;
      })}
    </AbsoluteFill>
  );
};

/** One scene frozen at a frame, for checking layouts as stills. */
export const TrailerStill: React.FC<{ scene: string; at: number }> = ({ scene, at }) => {
  const i = TRAILER_SCENES.findIndex((s) => s.id === scene);
  const s = TRAILER_SCENES[i];
  return (
    <FrameAt frame={at}>
      <s.El prevDark={s.dark} />
    </FrameAt>
  );
};
