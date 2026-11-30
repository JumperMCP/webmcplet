import React from "react";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { Grid } from "./Heritage";
import { at } from "./layout";

const HEADLINES = ["TOP 10 BEST TOOLS (2026)", "Ultimate guide to everything", "47 must-have apps!!", "Best ___ for ___", "You won't believe #7", "Every tool, ranked by AI", "The only list you need", "10 tools experts love"];
const N = 70;

// Scene 3: generic generated listicles pile in over the wall; the hand-made
// lists stay inked underneath and get circled.
export const Slop: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.frames;
  const clear = interpolate(frame, [at(F, 0.55), at(F, 0.72)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Camera shots={[{ f: 0, x: 960, y: 540, zoom: 1.05 }, { f: at(F, 1), x: 960, y: 540, zoom: 1.12 }]}>
      <Grid grow={0} />
      {Array.from({ length: N }, (_, k) => {
        const s = spring({ frame: frame - at(F, 0.02 + (k / N) * 0.4), fps, config: { damping: 15 } });
        const x = random(`sx-${k}`) * 1800 - 40, y = random(`sy-${k}`) * 980 - 40;
        const fromX = (random(`sfx-${k}`) - 0.5) * 3000, rot = (random(`sr-${k}`) - 0.5) * 24;
        // Slop slides away again once the point is made: the curated wall stays.
        const away = clear * (random(`sa-${k}`) > 0.5 ? 1 : -1) * 2200;
        return (
          <div key={k} style={{ position: "absolute", left: x, top: y, width: 200, height: 120, padding: 12, background: "#E3E7EA", color: colors.slop,
            fontFamily: fonts.title, fontSize: 17, filter: "blur(0.6px)", border: `1px solid ${colors.slop}`, borderRadius: 3,
            transform: `translate(${(1 - s) * fromX + away}px, 0) rotate(${rot}deg)`, opacity: s * 0.92, boxShadow: "0 6px 16px rgba(17,24,32,0.12)" }}>
            {HEADLINES[k % HEADLINES.length]}
            <div style={{ marginTop: 10, height: 6, width: "80%", background: "#C9D0D6" }} />
            <div style={{ marginTop: 8, height: 6, width: "60%", background: "#C9D0D6" }} />
          </div>
        );
      })}
      <HandNote text="hand-picked" at={at(F, 0.74)} x={760} y={90} size={70} rotate={-3} />
    </Camera>
  );
};
