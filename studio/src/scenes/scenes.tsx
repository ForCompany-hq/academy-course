import React from "react";

import { C, F } from "../theme";
import { blink, enter, lin, prog, useFrame } from "../anim";
import { Icon, IconTile, Label, Rich, stripHl, Title } from "../components/ui";
import { CodeWindow, Terminal, terminalEnd, typingEnd } from "../components/code";
import type { Bullet, Deck, Slide, Step } from "../types";
import { Roadmap, roadmapEnd } from "./Roadmap";

const KIND_AR = { theory: "شروحات نظرية", practice: "تطبيق عملي", project: "مشروع الشابتر" } as const;
const STEP_ICONS = ["BookOpen", "Code", "Hammer", "Rocket", "Flag"];

const bulletParts = (b: Bullet): [string | null, string] => (Array.isArray(b) ? [b[0], b[1]] : [null, b]);
const stepParts = (s: Step): [string, string, string | null] =>
  typeof s === "string" ? [s, "", null] : [s[0], s[1] ?? "", (s as string[])[2] ?? null];

const Caption: React.FC<{ text?: string; start: number }> = ({ text, start }) => {
  const frame = useFrame();
  if (!text) return null;
  return (
    <p style={{ fontSize: 36, color: C.muted, marginTop: 34, lineHeight: 1.6, display: "flex", gap: 18, alignItems: "center", ...enter(frame, start, 16) }}>
      <span style={{ width: 6, alignSelf: "stretch", background: C.ink, flex: "none" }} />
      <span>
        <Rich text={text} />
      </span>
    </p>
  );
};

/* ------------------------------------------------------------- timing */
const STAG = 10; // frames between staggered items
export const HOLD = 120; // 4s hold after the last animation

export const animEnd = (s: Slide): number => {
  switch (s.t) {
    case "cover": return 70;
    case "next": return 50;
    case "point": return 24 + s.bullets.length * STAG + 10;
    case "cards": return 24 + s.items.length * STAG + 14;
    case "flow": return 24 + s.steps.length * 16 + (s.caption ? 20 : 0);
    case "code": return typingEnd(s.code, 30) + (s.caption ? 24 : 0);
    case "terminal": return terminalEnd(s.lines, 30) + (s.caption ? 24 : 0);
    case "compare": return 30 + Math.max(...s.cols.map((c) => c[1].length)) * STAG + 20;
    case "steps": return 24 + s.items.length * 14 + 10;
    case "stats": return 30 + s.items.length * 8 + 40;
    case "roadmap": return roadmapEnd;
    case "summary": return 24 + s.items.length * 14 + 10;
  }
};
export const slideDuration = (s: Slide) => animEnd(s) + (s.t === "roadmap" ? 150 : HOLD);

/* ------------------------------------------------------------- scenes */
export const SlideBody: React.FC<{ deck: Deck; slide: Slide }> = ({ deck, slide: s }) => {
  const frame = useFrame();

  if (s.t === "cover" || s.t === "next") {
    const isCover = s.t === "cover";
    const titleLines = stripHl(s.title);
    const barW = lin(frame, 26, 14);
    return (
      <div style={{ position: "relative", isolation: "isolate" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 36, ...enter(frame, 4, 20) }}>
          <IconTile name={isCover ? (deck.kind === "theory" ? "BookOpen" : deck.kind === "practice" ? "Code" : "Hammer") : "ArrowLeft"} size={72} dark />
          <span style={{ fontSize: 34, color: C.mutedDark }}>{isCover ? `${KIND_AR[deck.kind]} · ${deck.chapter_ar}` : "الحلقة التالية"}</span>
          {!isCover && <Label dark>{(s as { code: string }).code}</Label>}
        </div>
        <h1 style={{ fontSize: isCover ? 120 : 96, fontWeight: 700, lineHeight: 1.22, margin: 0, maxWidth: 1500, ...enter(frame, 10, 40, 12) }}>
          {titleLines}
          {isCover && (
            <span style={{ display: "inline-block", width: 120 * 0.54, height: 120 * 0.13, background: C.gold, marginRight: 18, verticalAlign: "baseline", opacity: frame > 40 ? blink(frame) : frame > 26 ? 1 : 0 }} />
          )}
        </h1>
        {isCover && <div style={{ width: 160 * barW, height: 6, background: C.bone, marginTop: 52, opacity: 0.9 }} />}
        {s.sub && <p style={{ fontSize: 40, color: "#D9D5CA", marginTop: isCover ? 34 : 30, ...enter(frame, 30, 16) }}>{s.sub}</p>}
        {isCover && (
          <div style={{ position: "absolute", left: 0, bottom: -300, zIndex: -1, ...enter(frame, 34, 0, 12) }}>
            <span style={{ fontFamily: F.en, fontWeight: 700, fontSize: 220, color: "transparent", WebkitTextStroke: `1.5px ${C.lineDark}`, direction: "ltr", unicodeBidi: "isolate", display: "inline-block", letterSpacing: "-0.02em" }}>{deck.code}</span>
          </div>
        )}
      </div>
    );
  }

  if (s.t === "point") {
    return (
      <div>
        <Title text={s.title} />
        <div>
          {s.bullets.map((b, i) => {
            const [icon, text] = bulletParts(b);
            const st = 22 + i * STAG;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 36, padding: "20px 0", borderTop: `1px solid ${C.line}`, borderBottom: i === s.bullets.length - 1 ? `1px solid ${C.line}` : undefined, ...enter(frame, st, 20) }}>
                {icon ? <IconTile name={icon} size={84} /> : <span style={{ fontFamily: F.en, fontWeight: 700, fontSize: 40, color: C.stone, width: 84, direction: "ltr", textAlign: "right" }}>{String(i + 1).padStart(2, "0")}</span>}
                <span style={{ fontSize: 46, lineHeight: 1.5 }}>
                  <Rich text={text} />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (s.t === "cards") {
    return (
      <div>
        <Title text={s.title} />
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${s.items.length}, 1fr)`, gap: 36 }}>
          {s.items.map(([icon, title, body], i) => (
            <div key={i} style={{ background: C.raised, border: `1.5px solid ${C.ink}`, padding: "40px 38px", minHeight: 400, display: "flex", flexDirection: "column", gap: 26, ...enter(frame, 22 + i * STAG, 30) }}>
              <IconTile name={icon} size={96} accent={i === s.items.length - 1} />
              <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.35 }}>
                <Rich text={title} />
              </div>
              <div style={{ fontSize: 32, color: C.muted, lineHeight: 1.55 }}>
                <Rich text={body} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (s.t === "flow") {
    const n = s.steps.length;
    return (
      <div>
        <Title text={s.title} />
        <div style={{ display: "flex", alignItems: "stretch" }}>
          {s.steps.map((st, i) => {
            const [head, sub, icon] = stepParts(st);
            const at = 22 + i * 16;
            const last = i === n - 1;
            return (
              <React.Fragment key={i}>
                <div style={{ flex: 1, background: C.raised, border: `${last ? 4 : 1.5}px solid ${last ? C.gold : C.ink}`, padding: "34px 30px", minHeight: 300, display: "flex", flexDirection: "column", gap: 20, ...enter(frame, at, 20) }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <Icon name={icon ?? ["FileCode", "Cpu", "Play", "CircleCheck"][i % 4]} size={56} />
                    <Label style={{ fontSize: 20 }}>{String(i + 1).padStart(2, "0")}</Label>
                  </div>
                  <div style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.3 }}>
                    <Rich text={head} />
                  </div>
                  {sub && <div style={{ fontSize: 28, color: C.muted, lineHeight: 1.45 }}><Rich text={sub} /></div>}
                </div>
                {!last && (
                  <div style={{ width: 64, alignSelf: "center", position: "relative", height: 24, flex: "none" }}>
                    <div style={{ position: "absolute", right: 0, top: 11, height: 2, width: `${lin(frame, at + 8, 10) * 100}%`, background: C.ink }} />
                    <div style={{ position: "absolute", left: -2, top: 3, width: 0, height: 0, borderTop: "9px solid transparent", borderBottom: "9px solid transparent", borderRight: `14px solid ${C.ink}`, opacity: lin(frame, at + 8, 10) >= 1 ? 1 : 0 }} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
        <Caption text={s.caption} start={24 + n * 16} />
      </div>
    );
  }

  if (s.t === "code") {
    return (
      <div>
        <Title text={s.title} />
        <CodeWindow code={s.code} file={s.file} start={30} />
        <Caption text={s.caption} start={typingEnd(s.code, 30) + 6} />
      </div>
    );
  }

  if (s.t === "terminal") {
    return (
      <div>
        <Title text={s.title} />
        <Terminal lines={s.lines} start={30} />
        <Caption text={s.caption} start={terminalEnd(s.lines, 30) + 6} />
      </div>
    );
  }

  if (s.t === "compare") {
    const [a, b] = s.cols;
    const col = (c: [string, string[]], k: number) => (
      <div style={{ flex: 1, padding: "36px 44px", background: k === 1 ? C.graphite : C.raised, color: k === 1 ? C.bone : C.ink, border: `1.5px solid ${C.ink}`, ...enter(frame, 20 + k * 8, 24) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 22 }}>
          <IconTile name={k === 1 ? "Hammer" : "MessagesSquare"} size={72} dark={k === 1} accent={k === 1} />
          <span style={{ fontSize: 50, fontWeight: 700 }}><Rich text={c[0]} dark={k === 1} /></span>
        </div>
        {c[1].map((it, i) => (
          <div key={i} style={{ display: "flex", gap: 22, alignItems: "center", fontSize: 38, lineHeight: 1.5, padding: "16px 0", borderTop: `1px solid ${k === 1 ? C.lineDark : C.line}`, ...enter(frame, 34 + i * STAG + k * 4, 14) }}>
            <Icon name={k === 1 ? "Check" : "Minus"} size={36} color={k === 1 ? C.gold : C.stone} stroke={2} />
            <span><Rich text={it} dark={k === 1} /></span>
          </div>
        ))}
      </div>
    );
    return (
      <div>
        <Title text={s.title} />
        <div style={{ display: "flex", gap: 0, alignItems: "stretch" }}>
          {col(a, 0)}
          <div style={{ width: 90, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
            <span style={{ fontFamily: F.mono, fontSize: 26, color: C.stone, letterSpacing: "0.14em", ...enter(frame, 26, 0) }}>VS</span>
          </div>
          {col(b, 1)}
        </div>
      </div>
    );
  }

  if (s.t === "steps") {
    const n = s.items.length;
    const dense = n >= 5;
    const lineP = lin(frame, 22, n * 14);
    return (
      <div>
        <Title text={s.title} size={dense ? 64 : 74} style={{ marginBottom: dense ? 28 : 44 }} />
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", right: dense ? 35 : 43, top: 20, width: 2, height: `calc(${lineP * 100}% - 40px)`, background: C.ink }} />
          {s.items.map((it, i) => {
            const [head, desc, icon] = stepParts(it);
            const at = 22 + i * 14;
            return (
              <div key={i} style={{ display: "flex", gap: 40, alignItems: "center", padding: dense ? "10px 0" : "16px 0", position: "relative", ...enter(frame, at, 16) }}>
                <div style={{ width: dense ? 72 : 88, height: dense ? 72 : 88, background: C.bone, border: `1.5px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", zIndex: 1 }}>
                  {icon ? <Icon name={icon} size={dense ? 34 : 42} /> : <span style={{ fontFamily: F.en, fontWeight: 700, fontSize: dense ? 30 : 36 }}>{String(i + 1).padStart(2, "0")}</span>}
                </div>
                <div>
                  <div style={{ fontSize: dense ? 40 : 46, fontWeight: 600, lineHeight: 1.35 }}><Rich text={head} /></div>
                  {desc && <div style={{ fontSize: dense ? 28 : 32, color: C.muted, marginTop: 4, lineHeight: 1.45 }}><Rich text={desc} /></div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (s.t === "stats") {
    return (
      <div>
        <Title text={s.title} />
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${s.items.length}, 1fr)`, borderTop: `3px solid ${C.ink}` }}>
          {s.items.map(([v, label], i) => {
            const p = prog(frame, 30 + i * 8, 36);
            return (
              <div key={i} style={{ padding: "36px 30px 30px", borderLeft: i < s.items.length - 1 ? `1px solid ${C.line}` : undefined, ...enter(frame, 26 + i * 8, 20) }}>
                <div style={{ fontFamily: F.en, fontWeight: 700, fontSize: 150, lineHeight: 1, direction: "ltr", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{Math.round(v * p)}</div>
                <div style={{ fontSize: 38, color: C.muted, marginTop: 18 }}>{label}</div>
              </div>
            );
          })}
        </div>
        <Caption text={s.caption} start={40 + s.items.length * 8} />
      </div>
    );
  }

  if (s.t === "roadmap") return <Roadmap title={s.title} />;

  if (s.t === "summary") {
    return (
      <div>
        <Title text={s.title ?? "[[الخلاصة]]"} />
        {s.items.map((it, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 36, padding: "26px 0", borderTop: `1px solid ${C.line}`, borderBottom: i === s.items.length - 1 ? `1px solid ${C.line}` : undefined, ...enter(frame, 22 + i * 14, 20) }}>
            <div style={{ width: 84, height: 84, border: `1.5px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", background: C.raised }}>
              <Icon name="Check" size={44} stroke={2} />
            </div>
            <span style={{ fontSize: 48, lineHeight: 1.45 }}><Rich text={it} /></span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};
