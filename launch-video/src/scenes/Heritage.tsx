import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera } from "../components/Camera";
import { MiniList } from "../components/MiniList";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { at } from "./layout";

// The grid shared by scenes 2 and 3: 13 x 9 small lists around the centre one.
export const COLS = 13, ROWS = 9, CW = 128, CH = 84, GX = 18, GY = 22;
const X0 = (1920 - (COLS * CW + (COLS - 1) * GX)) / 2, Y0 = (1080 - (ROWS * CH + (ROWS - 1) * GY)) / 2;
export const cell = (k: number) => ({ x: X0 + (k % COLS) * (CW + GX), y: Y0 + Math.floor(k / COLS) * (CH + GY) });
export const CENTRE = Math.floor((ROWS * COLS) / 2);
const dist = (k: number) => Math.hypot((k % COLS) - (CENTRE % COLS), Math.floor(k / COLS) - Math.floor(CENTRE / COLS));
const MAX = Math.hypot(COLS / 2, ROWS / 2);

export const Grid: React.FC<{ grow: number; dim?: (k: number) => number; lit?: (k: number) => number }> = ({ grow, dim, lit }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      {Array.from({ length: COLS * ROWS }, (_, k) => {
        const start = (dist(k) / MAX) * grow;
        const s = k === CENTRE ? 1 : spring({ frame: frame - start, fps, config: { damping: 12, mass: 0.5 } });
        if (s <= 0.001) return null;
        const p = cell(k);
        return (
          <div key={k} style={{ position: "absolute", left: p.x, top: p.y, width: CW, height: CH, transform: `scale(${s})`, opacity: dim ? dim(k) : 1 }}>
            <MiniList k={k} w={CW} h={CH} title={k === CENTRE ? data.list.title : undefined} ink={k === CENTRE || (lit && lit(k) > 0.5) ? colors.accent : colors.ink} />
            {lit && k !== CENTRE && <div style={{ position: "absolute", inset: 0, background: colors.accent, opacity: 0.16 * lit(k) }} />}
          </div>
        );
      })}
    </>
  );
};

// Scene 2: the one list multiplies into a wall of lists while the years count up.
export const Heritage: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const F = scene.body; // animation length; `hold` frames follow it
  const c = cell(CENTRE);
  const year = Math.round(interpolate(frame, [at(F, 0.1), at(F, 0.8)], [2012, 2026], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <>
      <Camera shots={[{ f: 0, x: c.x + CW / 2, y: c.y + CH / 2, zoom: 9 }, { f: at(F, 0.75), x: 960, y: 540, zoom: 1.05 }]}>
        <Grid grow={at(F, 0.6)} />
      </Camera>
      <div style={{ position: "absolute", left: 80, top: 50, fontFamily: fonts.hand, fontWeight: 700, fontSize: 110, color: colors.ink, background: colors.paper, padding: "0 24px", transform: "rotate(-3deg)", boxShadow: `6px 6px 0 ${colors.accentMisprint}` }}>
        {year}
      </div>
    </>
  );
};
