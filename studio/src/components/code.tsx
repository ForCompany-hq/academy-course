import React from "react";

import { C, F } from "../theme";
import { blink, enter, useFrame } from "../anim";

const KW = new Set(["def", "return", "if", "elif", "else", "for", "while", "in", "import", "from", "as", "class", "with", "try", "except", "not", "and", "or", "True", "False", "None", "async", "await", "lambda", "pass", "break", "continue"]);
const BUILTIN = new Set(["print", "input", "int", "str", "float", "len", "range", "open", "list", "dict", "set"]);

type Tok = { text: string; color: string; weight?: number };

/** Tiny Python highlighter in brand colours (no cobalt or signal on text). */
export const tokenize = (line: string): Tok[] => {
  const out: Tok[] = [];
  const re = /(#.*$)|(f?"[^"]*"?|f?'[^']*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m[1]) out.push({ text: m[1], color: C.stone });
    else if (m[2]) out.push({ text: m[2], color: C.goldText });
    else if (m[3]) out.push({ text: m[3], color: C.goldText });
    else if (m[4]) {
      if (KW.has(m[4])) out.push({ text: m[4], color: C.ink, weight: 600 });
      else if (BUILTIN.has(m[4])) out.push({ text: m[4], color: C.ink, weight: 600 });
      else out.push({ text: m[4], color: C.ink });
    } else out.push({ text: m[0], color: C.muted });
  }
  return out;
};

/** Code editor window that types its content. Returns the frame when typing ends via onEnd. */
export const typingEnd = (code: string, start: number, cps = 2.2) => start + Math.ceil(code.length / cps);

export const CodeWindow: React.FC<{ code: string; file?: string; start: number; cps?: number; fontSize?: number }> = ({ code, file, start, cps = 2.2, fontSize }) => {
  const frame = useFrame();
  const shown = Math.max(0, Math.floor((frame - start) * cps));
  const lines = code.split("\n");
  const dense = lines.length > 7;
  const fs = fontSize ?? (dense ? 32 : 42);
  let budget = shown;
  const done = shown >= code.length;
  return (
    <div style={{ background: C.raised, border: `1.5px solid ${C.ink}`, direction: "ltr", ...enter(frame, start - 8, 20) }}>
      <div style={{ display: "flex", alignItems: "center", borderBottom: `1.5px solid ${C.ink}`, height: 58 }}>
        <div style={{ padding: "0 28px", height: "100%", display: "flex", alignItems: "center", gap: 14, borderRight: `1.5px solid ${C.ink}`, background: C.bone }}>
          <div style={{ width: 12, height: 12, background: C.gold }} />
          <span style={{ fontFamily: F.mono, fontSize: 24, color: C.ink }}>{file ?? "main.py"}</span>
        </div>
        <span style={{ marginLeft: "auto", marginRight: 28, fontFamily: F.mono, fontSize: 20, color: C.stone, letterSpacing: "0.12em" }}>PYTHON</span>
      </div>
      <div style={{ padding: dense ? "22px 0" : "30px 0", fontFamily: `${F.mono}, ${F.ar}`, fontSize: fs, lineHeight: 1.6 }}>
        {lines.map((ln, li) => {
          const vis = Math.max(0, Math.min(ln.length, budget));
          const active = !done && budget >= 0 && budget <= ln.length;
          budget -= ln.length + 1;
          let left = vis;
          return (
            <div key={li} style={{ display: "flex", minHeight: fs * 1.6 }}>
              <span style={{ width: 96, textAlign: "right", paddingRight: 28, color: C.stone, flex: "none", fontSize: fs * 0.7, lineHeight: `${fs * 1.6}px` }}>{li + 1}</span>
              <span style={{ whiteSpace: "pre" }}>
                {tokenize(ln).map((t, ti) => {
                  if (left <= 0) return null;
                  const txt = t.text.slice(0, left);
                  left -= t.text.length;
                  const m = /[\u0600-\u06FF]/.test(txt) ? txt.match(/^(f?["'])(.*?)(["']?)$/) : null;
                  return (
                    <span key={ti} style={{ color: t.color, fontWeight: t.weight ?? 400 }}>
                      {m ? (
                        <>
                          {m[1]}
                          {/* Arabic string content as one right-to-left unit, so it reads naturally */}
                          <span style={{ unicodeBidi: "isolate", direction: "rtl" }}>{m[2]}</span>
                          {m[3]}
                        </>
                      ) : (
                        txt
                      )}
                    </span>
                  );
                })}
                {active && <span style={{ display: "inline-block", width: fs * 0.5, height: fs * 0.12, background: C.gold, marginLeft: 2, verticalAlign: "baseline" }} />}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Terminal: commands type in, output appears line by line, the brand bar is the cursor. */
export const terminalEnd = (lines: string[], start: number) => {
  let f = start;
  for (const l of lines) f += /^(\$|PS>) /.test(l) ? 10 + Math.ceil(l.length / 2.6) : 5;
  return f;
};

export const Terminal: React.FC<{ lines: string[]; start: number; fontSize?: number; at?: number[] }> = ({ lines, start, fontSize, at }) => {
  const frame = useFrame();
  const dense = lines.length >= 8;
  const xdense = lines.length >= 11;
  const fs = fontSize ?? (xdense ? 25 : dense ? 30 : 36);
  let t = start;
  const rows: React.ReactNode[] = [];
  let cursorRow = -1;
  let cmd = 0;
  lines.forEach((l, i) => {
    const m = l.match(/^(\$|PS>) (.*)$/);
    if (m) {
      // optional per-command start frames (e.g. synced to narration)
      if (at && at[cmd] !== undefined) t = Math.max(t, at[cmd] - 6);
      cmd++;
      const begin = t + 6;
      const dur = Math.ceil(m[2].length / 2.6);
      t = begin + dur + 4;
      if (frame < begin - 6) return;
      const n = Math.max(0, Math.min(m[2].length, Math.floor((frame - begin) * 2.6)));
      if (frame < t) cursorRow = i;
      rows.push(
        <div key={i}>
          <span style={{ color: C.stone }}>{m[1]} </span>
          <span style={{ color: C.bone }}>{m[2].slice(0, n)}</span>
          {cursorRow === i && <Cursor frame={frame} fs={fs} />}
        </div>,
      );
    } else {
      const at = t + 1;
      t = at + 4;
      if (frame < at) return;
      const isComment = l.startsWith("# ");
      rows.push(
        <div key={i} style={{ color: isComment ? C.stone : C.mutedDark, fontFamily: isComment ? F.ar : undefined, fontSize: isComment ? fs * 0.92 : undefined, unicodeBidi: "plaintext", textAlign: "left" }}>
          {l}
        </div>,
      );
    }
  });
  const finished = frame >= t;
  return (
    <div style={{ background: C.graphite, border: `1.5px solid ${C.graphite}`, direction: "ltr", ...enter(frame, start - 8, 20) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 24px", height: 54, borderBottom: `1px solid ${C.lineDark}` }}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ width: 14, height: 14, border: `1.5px solid ${C.stone}` }} />
        ))}
        <span style={{ marginLeft: "auto", fontFamily: F.mono, fontSize: 20, color: C.stone, letterSpacing: "0.12em" }}>TERMINAL</span>
      </div>
      <div style={{ padding: dense ? "20px 36px" : "28px 40px", fontFamily: `${F.mono}, ${F.ar}`, fontSize: fs, lineHeight: xdense ? 1.45 : 1.6, minHeight: fs * 1.6 * Math.min(lines.length, 4) + 40, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
        {rows}
        {finished && (
          <div>
            <span style={{ color: C.stone }}>$ </span>
            <Cursor frame={frame} fs={fs} blinking />
          </div>
        )}
      </div>
    </div>
  );
};

const Cursor: React.FC<{ frame: number; fs: number; blinking?: boolean }> = ({ frame, fs, blinking }) => (
  <span
    style={{
      display: "inline-block",
      width: fs * 0.54,
      height: fs * 0.13,
      background: C.gold,
      marginLeft: 4,
      verticalAlign: "baseline",
      opacity: blinking ? blink(frame) : 1,
    }}
  />
);
