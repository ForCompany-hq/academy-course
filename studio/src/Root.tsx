import React from "react";
import { AbsoluteFill, Composition, Sequence } from "remotion";
import { FPS, H, W } from "./theme";
import { FrameAt, prog, useFrame } from "./anim";
import { Frame } from "./components/ui";
import { animEnd, SlideBody, slideDuration } from "./scenes/scenes";
import type { Deck, Slide } from "./types";
import ch01 from "./data/decks/01-engineer-setup.json";
import { Trailer, trailerDuration, TrailerStill } from "./trailer/Trailer";

const DECKS: Deck[] = [...(ch01 as unknown as Deck[])];
const KIND_EN = { theory: "THEORY", practice: "PRACTICE", project: "PROJECT" } as const;
const FADE = 6;

const isDark = (s: Slide) => s.t === "cover" || s.t === "next";

const SlideFrame: React.FC<{ deck: Deck; index: number }> = ({ deck, index }) => {
  const s = deck.slides[index];
  return (
    <Frame dark={isDark(s)} code={deck.code} kindEn={KIND_EN[deck.kind]} chapterEn={deck.chapter_en} index={index} total={deck.slides.length}>
      <SlideBody deck={deck} slide={s} />
    </Frame>
  );
};

const FadeIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useFrame();
  return <AbsoluteFill style={{ opacity: prog(frame, 0, FADE) }}>{children}</AbsoluteFill>;
};

export const deckDuration = (d: Deck) => d.slides.reduce((n, s) => n + slideDuration(s), 0);

const DeckVideo: React.FC<{ code: string }> = ({ code }) => {
  const deck = DECKS.find((d) => d.code === code)!;
  let from = 0;
  return (
    <AbsoluteFill>
      {deck.slides.map((s, i) => {
        const dur = slideDuration(s);
        const el = (
          <Sequence key={i} from={from} durationInFrames={dur}>
            {i === 0 ? <SlideFrame deck={deck} index={i} /> : <FadeIn><SlideFrame deck={deck} index={i} /></FadeIn>}
          </Sequence>
        );
        from += dur;
        return el;
      })}
    </AbsoluteFill>
  );
};

/** One slide frozen at its finished state: for PDF handouts and thumbnails. */
const SlideStill: React.FC<{ code: string; index: number }> = ({ code, index }) => {
  const deck = DECKS.find((d) => d.code === code)!;
  return (
    <FrameAt frame={animEnd(deck.slides[index]) + 2}>
      <SlideFrame deck={deck} index={index} />
    </FrameAt>
  );
};

const RoadmapVideo: React.FC = () => (
  <Frame code="01" kindEn="ROADMAP" chapterEn="PYTHON AND AI ENGINEERING · COURSE 01" index={0} total={1}>
    <SlideBody deck={DECKS[0]} slide={{ t: "roadmap" }} />
  </Frame>
);

export const Root: React.FC = () => (
  <>
    <Composition id="roadmap" component={RoadmapVideo} durationInFrames={slideDuration({ t: "roadmap" })} fps={FPS} width={W} height={H} />
    {DECKS.map((d) => (
      <Composition key={d.code} id={`ep-${d.code}`} component={DeckVideo} defaultProps={{ code: d.code }} durationInFrames={deckDuration(d)} fps={FPS} width={W} height={H} />
    ))}
    <Composition id="trailer" component={Trailer} durationInFrames={trailerDuration} fps={FPS} width={W} height={H} />
    <Composition id="trailer-still" component={TrailerStill} defaultProps={{ scene: "hook", at: 200 }} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="still" component={SlideStill} defaultProps={{ code: DECKS[0].code, index: 0 }} durationInFrames={1} fps={FPS} width={W} height={H} />
  </>
);
