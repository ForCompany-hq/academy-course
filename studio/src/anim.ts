import { Easing, interpolate } from "remotion";

// Brand motion: short, precise, no bounce, no parallax.
export const EASE = Easing.bezier(0.2, 0, 0, 1);

/** 0 → 1 over `dur` frames starting at `start`, eased. */
export const prog = (frame: number, start: number, dur = 9) =>
  interpolate(frame, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

/** Fade + short rise for an element entering at `start`. */
export const enter = (frame: number, start: number, dist = 24, dur = 9): React.CSSProperties => {
  const p = prog(frame, start, dur);
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)` };
};

/** Linear 0 → 1 (for line drawing and typing). */
export const lin = (frame: number, start: number, dur: number) =>
  interpolate(frame, [start, start + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** The brand cursor blink: 1.1s steps. */
export const blink = (frame: number, fps = 30) => (Math.floor(frame / (fps * 0.55)) % 2 === 0 ? 1 : 0);

/** Frame override for stills: <FrameAt frame={n}> renders its children as if at frame n. */
import React from "react";
import { useCurrentFrame } from "remotion";
const FrameCtx = React.createContext<number | null>(null);
export const FrameAt: React.FC<{ frame: number; children: React.ReactNode }> = ({ frame, children }) =>
  React.createElement(FrameCtx.Provider, { value: frame }, children);
export const useFrame = () => {
  const o = React.useContext(FrameCtx);
  const f = useCurrentFrame();
  return o ?? f;
};
