import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import * as Lucide from "lucide-react";
import { C, F, PAD_X } from "../theme";
import { enter, lin, prog, useFrame } from "../anim";

/* ---------- icon ---------- */
export const Icon: React.FC<{ name: string; size?: number; color?: string; stroke?: number }> = ({ name, size = 40, color = C.ink, stroke = 1.5 }) => {
  const Cmp = (Lucide as unknown as Record<string, React.FC<Record<string, unknown>>>)[name];
  if (!Cmp) throw new Error(`Unknown icon: ${name}`);
  return <Cmp size={size} color={color} strokeWidth={stroke} absoluteStrokeWidth={false} />;
};

/** Square framed icon: the brand's engineered tile (no fills, hairline border). */
export const IconTile: React.FC<{ name: string; size?: number; dark?: boolean; accent?: boolean; style?: React.CSSProperties }> = ({ name, size = 88, dark, accent, style }) => (
  <div
    style={{
      width: size,
      height: size,
      flex: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      border: `${accent ? 3 : 1.5}px solid ${accent ? C.gold : dark ? C.lineDark : C.ink}`,
      background: dark ? C.graphite2 : C.raised,
      ...style,
    }}
  >
    <Icon name={name} size={size * 0.46} color={dark ? C.bone : C.ink} />
  </div>
);

/* ---------- text with [[highlight]] ---------- */
export const Rich: React.FC<{ text: string; hlStart?: number; dark?: boolean }> = ({ text, hlStart, dark }) => {
  const frame = useFrame();
  const parts = text.split(/(\[\[.+?\]\]|`.+?`)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("[[")) {
          const w = hlStart === undefined ? 1 : prog(frame, hlStart, 12);
          return (
            <span key={i} style={{ position: "relative", whiteSpace: "nowrap", isolation: "isolate", display: "inline-block" }}>
              {p.slice(2, -2)}
              <span
                style={{
                  position: "absolute",
                  right: 0,
                  bottom: "0.06em",
                  height: "0.14em",
                  width: `${w * 100}%`,
                  background: C.gold,
                  zIndex: -1,
                }}
              />
            </span>
          );
        }
        if (p.startsWith("`")) {
          return (
            <span
              key={i}
              style={{
                fontFamily: F.mono,
                fontSize: "0.84em",
                direction: "ltr",
                unicodeBidi: "isolate",
                background: dark ? "rgba(242,239,231,.08)" : "rgba(18,19,17,.06)",
                padding: "0 .28em",
              }}
            >
              {p.slice(1, -1)}
            </span>
          );
        }
        return <React.Fragment key={i}>{p}</React.Fragment>;
      })}
    </>
  );
};

export const stripHl = (t: string) => t.replace(/\[\[(.+?)\]\]/g, "$1");

/* ---------- label ---------- */
export const Label: React.FC<{ children: React.ReactNode; dark?: boolean; style?: React.CSSProperties }> = ({ children, dark, style }) => (
  <span
    style={{
      fontFamily: F.mono,
      fontSize: 22,
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      color: dark ? C.mutedDark : C.muted,
      direction: "ltr",
      unicodeBidi: "isolate",
      ...style,
    }}
  >
    {children}
  </span>
);

/* ---------- blueprint grid ---------- */
export const Grid: React.FC<{ dark?: boolean; reveal?: number }> = ({ dark, reveal = 1 }) => {
  const c = dark ? "rgba(242,239,231,0.05)" : "rgba(18,19,17,0.045)";
  return (
    <AbsoluteFill
      style={{
        opacity: reveal,
        backgroundImage: `linear-gradient(${c} 1px, transparent 1px), linear-gradient(90deg, ${c} 1px, transparent 1px)`,
        backgroundSize: "48px 48px",
        backgroundPosition: "center",
      }}
    />
  );
};

/* ---------- dimension line (engineering annotation) ---------- */
export const DimLine: React.FC<{ width: number | string; label: string; start: number; dark?: boolean; style?: React.CSSProperties }> = ({ width, label, start, dark, style }) => {
  const frame = useFrame();
  const p = lin(frame, start, 18);
  const col = dark ? C.stone : C.stone;
  return (
    <div style={{ position: "relative", width, height: 40, direction: "ltr", ...style }}>
      <div style={{ position: "absolute", left: 0, top: 8, width: 1.5, height: 24, background: col, opacity: p > 0 ? 1 : 0 }} />
      <div style={{ position: "absolute", right: 0, top: 8, width: 1.5, height: 24, background: col, opacity: p >= 1 ? 1 : 0 }} />
      <div style={{ position: "absolute", left: 0, top: 19, height: 1.5, width: `${p * 100}%`, background: col }} />
      <div style={{ position: "absolute", left: "50%", top: 0, transform: "translate(-50%,-110%)", opacity: prog(frame, start + 12, 9), whiteSpace: "nowrap" }}>
        <Label dark={dark} style={{ fontSize: 18 }}>{label}</Label>
      </div>
    </div>
  );
};

/* ---------- slide frame ---------- */
export const Frame: React.FC<{
  dark?: boolean;
  code: string;
  kindEn: string;
  chapterEn: string;
  index: number;
  total: number;
  children: React.ReactNode;
}> = ({ dark, code, kindEn, chapterEn, index, total, children }) => {
  const frame = useFrame();
  return (
    <AbsoluteFill style={{ background: dark ? C.graphite : C.bone, color: dark ? C.bone : C.ink, fontFamily: F.ar, direction: "rtl" }}>
      <Grid dark={dark} reveal={dark ? 1 : 0.9} />
      <AbsoluteFill style={{ padding: `64px ${PAD_X}px 56px`, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", ...enter(frame, 0, 0, 8) }}>
          <Img src={staticFile(dark ? "for-academy-bone.svg" : "for-academy-graphite.svg")} style={{ height: 44 }} />
          <Label dark={dark}>
            {code} · {kindEn}
          </Label>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", minHeight: 0 }}>{children}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 16, borderTop: `1px solid ${dark ? C.lineDark : C.line}` }}>
          <Label dark={dark}>{chapterEn}</Label>
          <div style={{ display: "flex", gap: 6, direction: "ltr", alignItems: "center" }}>
            {Array.from({ length: total }).map((_, i) => (
              <div key={i} style={{ width: i === index ? 28 : 10, height: 4, background: i <= index ? (dark ? C.bone : C.ink) : dark ? C.lineDark : C.line }} />
            ))}
            <Label dark={dark} style={{ marginLeft: 14 }}>
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </Label>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- slide title ---------- */
export const Title: React.FC<{ text: string; start?: number; size?: number; dark?: boolean; style?: React.CSSProperties }> = ({ text, start = 4, size = 74, dark, style }) => {
  const frame = useFrame();
  return (
    <h1 style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3, margin: "0 0 44px", maxWidth: 1550, ...enter(frame, start, 30), ...style }}>
      <Rich text={text} hlStart={start + 10} dark={dark} />
    </h1>
  );
};
