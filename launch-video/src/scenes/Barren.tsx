import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { ListPage } from "../components/ListPage";
import { Rough, Sketch } from "../components/Rough";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { WIN, cue } from "./layout";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PAGE = { x: 600, y: 170, w: 720, h: 460 };
const SCALE = PAGE.w / WIN.w;
const YOU = { x: 330, y: 560 };
const BOT = { x: 1590, y: 560 };

// A line that reaches only part of the way to the page, then a pink cross.
const Gap: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; seed: number }> = ({ x1, y1, x2, y2, p, seed }) => {
  const stop = 0.62;
  const ex = x1 + (x2 - x1) * stop * p, ey = y1 + (y2 - y1) * stop * p;
  const done = p >= 0.99;
  return (
    <>
      <Rough shape={{ kind: "line", x1, y1, x2: ex, y2: ey }} stroke={colors.inkSoft} strokeWidth={3} seed={seed} />
      {done && (
        <>
          <Rough shape={{ kind: "line", x1: ex + 12 - 22, y1: ey - 22, x2: ex + 12 + 22, y2: ey + 22 }} stroke={colors.accent} strokeWidth={6} seed={seed + 1} />
          <Rough shape={{ kind: "line", x1: ex + 12 - 22, y1: ey + 22, x2: ex + 12 + 22, y2: ey - 22 }} stroke={colors.accent} strokeWidth={6} seed={seed + 2} />
        </>
      )}
    </>
  );
};

// Scene 5b: the summary beat. The list is valuable but out of reach: the
// person and their agent both try to get at it, and neither line arrives.
export const Barren: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const problem = cue(scene, "That's a problem", 0.35);
  const you = cue(scene, "Whether it's you", 0.7);
  const bot = cue(scene, "or your agent", 0.85);
  const fade = interpolate(frame, [cue(scene, "but it lies barren", 0.15), cue(scene, "but it lies barren", 0.3, true)], [0, 1], clamp);
  const people = spring({ frame: frame - problem, fps, config: { damping: 14 } });
  const lines = (from: number) => interpolate(frame, [from, from + 18], [0, 1], clamp);
  const pulse = (from: number) => 1 + 0.12 * Math.sin(Math.PI * interpolate(frame, [from, from + 14], [0, 1], clamp));
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 400, zoom: 1.45 },
      { f: Math.max(1, problem - 20), x: 960, y: 400, zoom: 1.3 },
      { f: problem + 10, x: 960, y: 480, zoom: 1 },
    ]}>
      <BrowserWindow {...PAGE} url={data.list.pageUrl.replace("https://", "")} seed={51}
        style={{ filter: `grayscale(${fade * 0.8}) contrast(${1 - fade * 0.15})`, opacity: 1 - fade * 0.25 }}>
        <div style={{ transform: `scale(${SCALE})`, transformOrigin: "0 0", width: `${100 / SCALE}%` }}><ListPage /></div>
      </BrowserWindow>
      <HandNote text="awesome data" at={cue(scene, "So you have", 0.02) + 6} x={640} y={60} size={60} rotate={-3} />
      <div style={{ position: "absolute", left: 1010, top: 74, fontFamily: fonts.hand, fontSize: 52, color: colors.inkSoft, opacity: fade, transform: "rotate(-3deg)" }}>… not awesome to use</div>

      {/* The person. */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: people, transform: `translateY(${(1 - people) * 30}px)` }}>
        <Sketch width={1920} height={1080}>
          <g transform={`translate(${YOU.x} ${YOU.y}) scale(${pulse(you)}) translate(${-YOU.x} ${-YOU.y})`}>
            <Rough shape={{ kind: "ellipse", cx: YOU.x, cy: YOU.y - 70, w: 110, h: 110 }} strokeWidth={4} seed={61} />
            <Rough shape={{ kind: "path", d: `M ${YOU.x - 95} ${YOU.y + 110} Q ${YOU.x - 90} ${YOU.y} ${YOU.x} ${YOU.y} Q ${YOU.x + 90} ${YOU.y} ${YOU.x + 95} ${YOU.y + 110}` }} strokeWidth={4} seed={62} />
          </g>
          <g transform={`translate(${BOT.x} ${BOT.y}) scale(${pulse(bot)}) translate(${-BOT.x} ${-BOT.y})`}>
            <Rough shape={{ kind: "rect", x: BOT.x - 70, y: BOT.y - 130, w: 140, h: 115 }} strokeWidth={4} seed={63} />
            <Rough shape={{ kind: "ellipse", cx: BOT.x - 28, cy: BOT.y - 75, w: 24, h: 24 }} strokeWidth={4} seed={64} />
            <Rough shape={{ kind: "ellipse", cx: BOT.x + 28, cy: BOT.y - 75, w: 24, h: 24 }} strokeWidth={4} seed={65} />
            <Rough shape={{ kind: "line", x1: BOT.x, y1: BOT.y - 130, x2: BOT.x, y2: BOT.y - 170 }} strokeWidth={4} seed={66} />
            <Rough shape={{ kind: "ellipse", cx: BOT.x, cy: BOT.y - 178, w: 18, h: 18 }} strokeWidth={4} seed={67} fill={colors.accent} fillStyle="solid" />
            <Rough shape={{ kind: "path", d: `M ${BOT.x - 95} ${BOT.y + 110} L ${BOT.x - 80} ${BOT.y} L ${BOT.x + 80} ${BOT.y} L ${BOT.x + 95} ${BOT.y + 110}` }} strokeWidth={4} seed={68} />
          </g>
          <Gap x1={YOU.x + 110} y1={YOU.y - 40} x2={PAGE.x - 10} y2={PAGE.y + 260} p={lines(problem + 12)} seed={71} />
          <Gap x1={BOT.x - 110} y1={BOT.y - 40} x2={PAGE.x + PAGE.w + 10} y2={PAGE.y + 260} p={lines(problem + 20)} seed={75} />
        </Sketch>
        <div style={{ position: "absolute", left: YOU.x - 60, top: YOU.y + 125, fontFamily: fonts.hand, fontSize: 52, color: colors.ink }}>you</div>
        <div style={{ position: "absolute", left: BOT.x - 125, top: BOT.y + 125, fontFamily: fonts.hand, fontSize: 52, color: colors.ink }}>your agent</div>
      </div>
    </Camera>
  );
};
