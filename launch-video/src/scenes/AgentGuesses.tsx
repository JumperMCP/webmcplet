import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { Rough, Sketch } from "../components/Rough";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { at } from "./layout";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// A made-up project name: the guess. It is not on the list, and the scene says so.
const GUESS = "TimelineCutter Pro";
const rows = data.list.sections.find((s) => s.id === "creative")!.sample;

// The page as a scraper gets it: markup soup, nav, footers, the entries buried inside.
const SOUP = [
  `<nav class="md-header"><a href="/">${data.list.title}</a> <ul class="toc">…`,
  `<li><a href="#ai">AI</a></li><li><a href="#dev-tools">Dev Tools</a></li>…`,
  `<script async src="/assets/app.js"></script><div class="md-content">`,
  ...rows.slice(0, 6).map((r) => `<tr><td><a href="${r.url}">${r.name}</a><br><!-- HN --></td><td>${r.description.slice(0, 38)}…`),
  `<img src="assets/hn/catalog-0e1c34.svg" title="HN discussions / 2y">`,
  `<footer>Contributing · License · Edit this page</footer>`,
];

// Scene 5: an agent scrapes markup, can't find the answer, and makes one up.
export const AgentGuesses: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.frames;
  const s = (f: number) => spring({ frame: frame - at(F, f), fps, config: { damping: 14 } });
  const sweep = interpolate(frame, [at(F, 0.12), at(F, 0.55)], [0, 1], clamp);
  const strike = interpolate(frame, [at(F, 0.78), at(F, 0.86)], [0, 1], clamp);
  return (
    <Camera shots={[{ f: 0, x: 960, y: 540, zoom: 1 }, { f: at(F, 0.6), x: 960, y: 540, zoom: 1 }, { f: at(F, 0.8), x: 1380, y: 560, zoom: 1.5 }]}>
      {/* What the scraper reads. */}
      <div style={{ position: "absolute", left: 90, top: 240, width: 960, height: 600 }}>
        <div style={{ position: "absolute", inset: 0, background: colors.code, borderRadius: 6, padding: "28px 30px", fontFamily: fonts.mono, fontSize: 21, lineHeight: 2, color: colors.codeText, overflow: "hidden" }}>
          <div style={{ fontSize: 16, opacity: 0.6, letterSpacing: 1 }}>WHAT A SCRAPER SEES</div>
          {SOUP.map((line, i) => (
            <div key={i} style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", opacity: i / SOUP.length < sweep ? 0.95 : 0.3 }}>{line}</div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 70 + sweep * 500, height: 4, background: colors.accent, opacity: sweep > 0 && sweep < 1 ? 0.8 : 0, boxShadow: `0 0 18px ${colors.accent}` }} />
        <Sketch width={960} height={600}><Rough shape={{ kind: "rect", x: 0, y: 0, w: 960, h: 600 }} seed={91} strokeWidth={3} /></Sketch>
      </div>

      {/* The chat. */}
      <div style={{ position: "absolute", left: 1110, top: 220, width: 720, opacity: s(0.04), fontFamily: fonts.hand, fontSize: 36, lineHeight: 1.25,
        background: colors.paperShade, border: `2.5px solid ${colors.ink}`, borderRadius: 22, padding: "14px 24px" }}>
        <b>You:</b> find me a video editor with a timeline
      </div>
      <div style={{ position: "absolute", left: 1110, top: 460, width: 720, opacity: s(0.6), transform: `translateY(${(1 - s(0.6)) * 30}px)`, fontFamily: fonts.hand, fontSize: 36, lineHeight: 1.25,
        background: colors.page, border: `2.5px solid ${colors.ink}`, borderRadius: 22, padding: "14px 24px" }}>
        <b>Agent:</b> The list recommends <span style={{ position: "relative" }}>{GUESS}
          <Sketch width={250} height={60}><Rough shape={{ kind: "line", x1: -6, y1: 28, x2: 240, y2: 22 }} stroke={colors.accent} strokeWidth={6} progress={strike} seed={92} /></Sketch>
        </span>, the best one.
      </div>
      <HandNote text="not on the list" at={at(F, 0.86)} x={1300} y={650} size={62} rotate={-4} />
    </Camera>
  );
};
