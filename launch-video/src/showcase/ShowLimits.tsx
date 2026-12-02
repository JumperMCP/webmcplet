import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { Rough, Sketch } from "../components/Rough";
import { colors, fonts } from "../theme";
import { WIN, cue } from "../scenes/layout";
import type { SceneProps } from "../types";
import { Fit, ReadmePage, github } from "./Pages";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TAG = `<script src="webmcplet.js" defer></script>`;
const CARD = { x: 1150, y: 380, w: 720, h: 110 };

// What a README cannot have: a crossed-out feature chip.
const Missing: React.FC<{ x: number; y: number; w: number; label: string; p: number; seed: number }> = ({ x, y, w, label, p, seed }) =>
  p > 0.001 ? (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 90, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ position: "absolute", inset: 0, background: colors.page, boxShadow: `8px 8px 0 ${colors.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.title, fontWeight: 700, fontSize: 38, color: colors.inkSoft }}>{label}</div>
      <Sketch width={w} height={90}>
        <Rough shape={{ kind: "rect", x: 0, y: 0, w, h: 90 }} strokeWidth={3} seed={seed} />
        <Rough shape={{ kind: "line", x1: 16, y1: 70, x2: w - 16, y2: 20 }} stroke={colors.accent} strokeWidth={6} progress={interpolate(p, [0.5, 1], [0, 1], clamp)} seed={seed + 1} />
      </Sketch>
    </div>
  ) : null;

// c02: a script tag flies at the README and bounces off; GitHub does not run
// it. Then the two things the list lacks: search, and tools for agents.
export const ShowLimits: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wont = cue(scene, "GitHub won't", 0.3);
  const search = cue(scene, "So there's no search", 0.6);
  const tools = cue(scene, "and no tools", 0.8);
  const fly = spring({ frame: frame - wont, fps, config: { damping: 30, stiffness: 140 } });
  const bounce = spring({ frame: frame - wont - 16, fps, config: { damping: 9, mass: 0.7 } });
  // In from the right, touches the page edge, is knocked back and tilts.
  const dx = interpolate(fly, [0, 1], [900, 0]) + bounce * 40;
  const strike = interpolate(frame, [wont + 22, wont + 34], [0, 1], clamp);
  return (
    <Camera shots={[
      { f: 0, x: 900, y: 540, zoom: 1 },
      { f: search - 10, x: 960, y: 540, zoom: 1 },
      { f: search + 10, x: 960, y: 600, zoom: 1.05 },
    ]}>
      <BrowserWindow x={90} y={WIN.y} w={1000} h={WIN.h} url={github} seed={211}>
        <Fit w={1000} scroll={120}><ReadmePage /></Fit>
      </BrowserWindow>

      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, opacity: frame >= wont ? 1 : 0, transform: `translateX(${dx}px) rotate(${bounce * 3}deg)` }}>
        <div style={{ position: "absolute", inset: 0, background: colors.code, color: colors.codeText, fontFamily: fonts.mono, fontSize: 26, display: "flex", alignItems: "center", paddingLeft: 30, boxShadow: `8px 8px 0 ${colors.ink}` }}>{TAG}</div>
        <Sketch width={CARD.w} height={CARD.h}>
          <Rough shape={{ kind: "line", x1: 20, y1: CARD.h / 2, x2: CARD.w - 20, y2: CARD.h / 2 - 6 }} stroke={colors.accent} strokeWidth={7} progress={strike} seed={215} />
        </Sketch>
      </div>
      <HandNote text={scene.note ?? ""} at={wont + 30} x={1200} y={250} size={56} rotate={-3} />

      <Missing x={1150} y={620} w={320} label="search" p={spring({ frame: frame - search, fps, config: { damping: 14 } })} seed={221} />
      <Missing x={1510} y={620} w={360} label="agent tools" p={spring({ frame: frame - tools, fps, config: { damping: 14 } })} seed={225} />
    </Camera>
  );
};
