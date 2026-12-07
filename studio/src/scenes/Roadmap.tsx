import React from "react";

import { C, F } from "../theme";
import { enter, lin, prog, useFrame } from "../anim";
import { Icon, Label, Title } from "../components/ui";
import type { Curriculum } from "../types";
import curriculumJson from "../data/curriculum.json";

const cur = curriculumJson as unknown as Curriculum;

export const CHAPTER_ICONS: Record<string, string> = {
  "01": "SquareTerminal", "02": "Languages", "03": "Network", "04": "Package",
  "05": "Boxes", "06": "FileCheck", "07": "FlaskConical", "08": "Webhook",
  "09": "ChartColumn", "10": "ChartScatter", "11": "Layers", "12": "MessagesSquare",
  "13": "FileSearch", "14": "Workflow", "15": "ShieldCheck", "16": "Globe",
};

// Geometry inside a 1680 x 660 board. Row 1 runs right → left (RTL), row 2 left → right: an S-path.
const BW = 1680;
const STEP = 210;
const X0 = 105;
const ROW_Y = [150, 450];
const NODE = 92;
const SEG = STEP * 7;
const TURN_X = 14; // the turn runs outside the column of nodes so it never crosses a label
const OUT = X0 - TURN_X;
const TURN = ROW_Y[1] - ROW_Y[0];
const TOTAL = SEG * 2 + TURN + OUT * 2;

const DRAW_START = 24;
const DRAW_DUR = 150;

const nodePos = (i: number) => {
  if (i < 8) return { x: BW - X0 - i * STEP, y: ROW_Y[0], d: i * STEP };
  const k = i - 8;
  return { x: X0 + k * STEP, y: ROW_Y[1], d: SEG + OUT * 2 + TURN + k * STEP };
};
const atDistLinear = (d: number) => DRAW_START + (d / TOTAL) * DRAW_DUR;
/** Optional sync: [chapter index, frame] pairs the route head must reach (e.g. from narration). */
type Reach = [number, number][];
const reachTable = (reach: Reach) => {
  const ds = [0, ...reach.map(([i]) => nodePos(i).d), TOTAL];
  const fs = [reach[0][1] - 4, ...reach.map(([, f]) => f), reach[reach.length - 1][1] + 12];
  return { ds, fs };
};
const interp = (x: number, xs: number[], ys: number[]) => {
  if (x <= xs[0]) return ys[0];
  for (let k = 1; k < xs.length; k++) if (x <= xs[k]) return ys[k - 1] + ((x - xs[k - 1]) / (xs[k] - xs[k - 1] || 1)) * (ys[k] - ys[k - 1]);
  return ys[ys.length - 1];
};

export const roadmapEnd = DRAW_START + DRAW_DUR + 50;

const pathD = `M ${BW - X0} ${ROW_Y[0]} H ${TURN_X} V ${ROW_Y[1]} H ${BW - X0}`;

export const Roadmap: React.FC<{ title?: string; reach?: Reach }> = ({ title, reach }) => {
  const frame = useFrame();
  const tbl = reach ? reachTable(reach) : null;
  const atDist = (d: number) => (tbl ? interp(d, tbl.ds, tbl.fs) : atDistLinear(d));
  const drawn = tbl ? interp(frame, tbl.fs, tbl.ds) : lin(frame, DRAW_START, DRAW_DUR) * TOTAL;
  const doneAt = tbl ? tbl.fs[tbl.fs.length - 1] : DRAW_START + DRAW_DUR;
  const chapters = cur.chapters;
  const episodes = chapters.reduce((s, c) => s + c.theory.length + c.practice.length + 1, 0);

  // head position along the path
  let hx: number, hy: number;
  if (drawn <= SEG + OUT) { hx = BW - X0 - drawn; hy = ROW_Y[0]; }
  else if (drawn <= SEG + OUT + TURN) { hx = TURN_X; hy = ROW_Y[0] + (drawn - SEG - OUT); }
  else { hx = TURN_X + (drawn - SEG - OUT - TURN); hy = ROW_Y[1]; }

  const phaseOf = (n: string) => cur.phases.find((p) => p.chapters.includes(n))!;

  return (
    <div>
      <Title text={title ?? "[[16 شابتر]] من الصفر إلى تطبيق منشور"} style={{ marginBottom: 6 }} />
      <div style={{ position: "relative", width: BW, height: 600, direction: "ltr" }}>
        <svg width={BW} height={600} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* the full route, faint */}
          <path d={pathD} fill="none" stroke={C.line} strokeWidth={2} strokeDasharray="6 10" />
          {/* progress */}
          <path d={pathD} fill="none" stroke={C.ink} strokeWidth={3} strokeDasharray={TOTAL} strokeDashoffset={TOTAL - drawn} />
          {drawn > 0 && drawn < TOTAL && <rect x={hx - 9} y={hy - 9} width={18} height={18} fill={C.ink} />}
        </svg>

        {/* phase brackets: dimension lines above each run of nodes */}
        {cur.phases.map((p, pi) => {
          const idx = p.chapters.map((n) => chapters.findIndex((c) => c.n === n));
          const xs = idx.map((i) => nodePos(i).x);
          const y = nodePos(idx[0]).y - NODE / 2 - 50;
          const left = Math.min(...xs) - NODE / 2;
          const right = Math.max(...xs) + NODE / 2;
          const st = atDist(nodePos(idx[0]).d) - 6;
          const p01 = lin(frame, st, 16);
          return (
            <div key={pi} style={{ position: "absolute", left, top: y, width: right - left, height: 30 }}>
              <div style={{ position: "absolute", left: 0, top: 6, width: 1.5, height: 20, background: C.stone, opacity: p01 > 0 ? 1 : 0 }} />
              <div style={{ position: "absolute", right: 0, top: 6, width: 1.5, height: 20, background: C.stone, opacity: p01 >= 1 ? 1 : 0 }} />
              <div style={{ position: "absolute", right: 0, top: 15, height: 1.5, width: `${p01 * 100}%`, background: C.stone }} />
              <div style={{ position: "absolute", left: "50%", top: -26, transform: "translateX(-50%)", whiteSpace: "nowrap", display: "flex", gap: 14, alignItems: "baseline", background: C.bone, padding: "0 12px", ...enter(frame, st + 8, 8) }}>
                <Label style={{ fontSize: 18, color: C.ink }}>{`PHASE ${p.n}`}</Label>
                <span style={{ fontFamily: F.ar, fontSize: 22, color: C.muted, direction: "rtl" }}>{p.title}</span>
              </div>
            </div>
          );
        })}

        {/* chapter nodes */}
        {chapters.map((c, i) => {
          const { x, y, d } = nodePos(i);
          const at = atDist(d);
          const p = prog(frame, at - 2, 10);
          const last = i === chapters.length - 1;
          const reached = frame >= at;
          return (
            <div key={c.n} style={{ position: "absolute", left: x - 95, top: y - NODE / 2, width: 190, display: "flex", flexDirection: "column", alignItems: "center", opacity: 0.25 + 0.75 * p }}>
              <div
                style={{
                  width: NODE,
                  height: NODE,
                  background: reached ? (last ? C.graphite : C.raised) : C.bone,
                  border: `${last ? 4 : 1.5}px solid ${last && reached ? C.gold : reached ? C.ink : C.line}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${0.9 + 0.1 * p})`,
                  position: "relative",
                }}
              >
                <Icon name={CHAPTER_ICONS[c.n]} size={42} color={last && reached ? C.bone : reached ? C.ink : C.stone} />
                <span style={{ position: "absolute", top: -12, left: -12, background: C.bone, border: `1px solid ${reached ? C.ink : C.line}`, fontFamily: F.mono, fontSize: 16, padding: "1px 6px", color: reached ? C.ink : C.stone }}>{c.n}</span>
              </div>
              <div style={{ marginTop: 14, fontFamily: F.ar, fontSize: 24, lineHeight: 1.35, textAlign: "center", direction: "rtl", fontWeight: last ? 700 : 500, color: reached ? C.ink : C.stone, ...enter(frame, at, 10) }}>
                {c.title}
              </div>
            </div>
          );
        })}

        {/* phase-1 → 16 is the promise: the finish flag */}
        <div style={{ position: "absolute", left: BW - X0 + 70, top: ROW_Y[1] - 22, ...enter(frame, doneAt, 0, 12) }}>
          <Icon name="Flag" size={44} />
        </div>
      </div>

      {/* totals strip */}
      <div style={{ display: "flex", gap: 0, borderTop: `1.5px solid ${C.ink}`, marginTop: 4, direction: "rtl" }}>
        {([
          [chapters.length, "شابتر"],
          [cur.phases.length, "مراحل"],
          [episodes, "حلقة"],
          [chapters.length, "مشروع على GitHub"],
        ] as [number, string][]).map(([v, l], i) => {
          const st = doneAt + 4 + i * 6;
          return (
            <div key={i} style={{ flex: 1, display: "flex", alignItems: "baseline", gap: 16, padding: "16px 0", ...enter(frame, st, 12) }}>
              <span style={{ fontFamily: F.en, fontWeight: 700, fontSize: 56, fontVariantNumeric: "tabular-nums" }}>{Math.round(v * prog(frame, st, 24))}</span>
              <span style={{ fontSize: 28, color: C.muted }}>{l}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
