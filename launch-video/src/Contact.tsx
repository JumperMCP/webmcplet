import React from "react";
import { AbsoluteFill, Freeze } from "remotion";
import timeline from "./generated/timeline.json";
import { colors, fonts } from "./theme";
import { SceneView } from "./Video";

const COLS = 5, SCALE = 0.3, W = 1920 * SCALE, H = 1080 * SCALE;

// Every scene frozen at `at` (fraction of its length), five a row: the review sheet.
export const Contact: React.FC<{ at: number }> = ({ at }) => (
  <AbsoluteFill style={{ background: colors.ink }}>
    {timeline.scenes.map((scene, k) => (
      <div key={scene.id} style={{ position: "absolute", left: (k % COLS) * W, top: Math.floor(k / COLS) * (H + 40), width: W, height: H + 40 }}>
        <div style={{ width: 1920, height: 1080, transform: `scale(${SCALE})`, transformOrigin: "0 0", position: "relative", overflow: "hidden" }}>
          <Freeze frame={Math.floor(scene.frames * at)}><SceneView scene={scene} /></Freeze>
        </div>
        <div style={{ color: colors.paper, fontFamily: fonts.mono, fontSize: 18, padding: "8px 10px" }}>
          {k + 1}. {scene.id} · {(scene.frames / timeline.fps).toFixed(1)} s{scene.estimated ? " (est.)" : ""}
        </div>
      </div>
    ))}
  </AbsoluteFill>
);

export const contactSize = { width: COLS * W, height: Math.ceil(timeline.scenes.length / COLS) * (H + 40) };
