import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote, Tick } from "../components/HandNote";
import { ListPage, pageRows } from "../components/ListPage";
import data from "../generated/data.json";
import type { SceneProps } from "../types";
import { WIN, at, rowY } from "./layout";

const PICK = 0; // the entry the camera visits

// Scene 1: a plain Awesome List; the camera finds one entry and a hand ticks it.
export const Curated: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.body; // animation length; `hold` frames follow it
  const enter = spring({ frame, fps, config: { damping: 18, mass: 0.8 } });
  const y = rowY(PICK);
  // Then a quick run down the rest of the visible rows: every entry was picked.
  const rest = pageRows.map((_, i) => i).filter((i) => i !== PICK && rowY(i) < WIN.y + WIN.h - 30);
  const runAt = (k: number) => at(F, 0.74 + k * 0.03);
  const marks = pageRows.map((_, i) => {
    const k = rest.indexOf(i);
    return k < 0 ? 0 : interpolate(frame, [runAt(k), runAt(k) + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  });
  const hl = interpolate(frame, [at(F, 0.35), at(F, 0.45)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Camera shots={[{ f: 0, x: 960, y: 560, zoom: 1 }, { f: at(F, 0.12), x: 960, y: 560, zoom: 1 }, { f: at(F, 0.4), x: 650, y: y + 40, zoom: 1.55 }, { f: at(F, 0.66), x: 650, y: y + 40, zoom: 1.55 }, { f: at(F, 0.76), x: 900, y: 560, zoom: 1.08 }]}>
      <BrowserWindow {...WIN} url={data.list.pageUrl.replace("https://", "")} style={{ transform: `translateY(${(1 - enter) * 500}px) rotate(${(1 - enter) * 3}deg)` }}>
        <ListPage highlight={PICK} highlightAlpha={hl} marks={marks} />
      </BrowserWindow>
      <Tick at={at(F, 0.45)} x={140} y={y - 4} />
      {rest.map((i, k) => <Tick key={i} at={runAt(k)} x={140} y={rowY(i) - 4} scale={0.8} seed={20 + i} />)}
      <HandNote text="Hand-curated bookmarks. A+ trust." at={at(F, 0.55)} x={560} y={y + 96} size={60}
        arrow={{ x1: 550, y1: y + 130, x2: 470, y2: y + 34 }} />
      <div style={{ display: "none" }}>{pageRows[PICK].name}</div>
    </Camera>
  );
};
