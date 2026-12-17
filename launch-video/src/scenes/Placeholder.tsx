import React from "react";
import { AbsoluteFill } from "remotion";
import { Rough, Sketch } from "../components/Rough";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";

// A storyboard panel for a scene not animated yet: number, id and what it will show.
export const Placeholder: React.FC<SceneProps> = ({ scene }) => (
  <AbsoluteFill>
    <Sketch width={1920} height={1080}>
      <Rough shape={{ kind: "rect", x: 260, y: 140, w: 1400, h: 720 }} seed={51} strokeWidth={3} />
      <Rough shape={{ kind: "line", x1: 260, y1: 140, x2: 1660, y2: 860 }} seed={52} stroke={colors.rule} strokeWidth={1.5} />
      <Rough shape={{ kind: "line", x1: 1660, y1: 140, x2: 260, y2: 860 }} seed={53} stroke={colors.rule} strokeWidth={1.5} />
    </Sketch>
    <div style={{ position: "absolute", left: 320, top: 190, fontFamily: fonts.mono, fontSize: 30, color: colors.accent }}>
      {scene.id} · storyboard
    </div>
    <div style={{ position: "absolute", left: 320, right: 320, top: 380, fontFamily: fonts.hand, fontSize: 64, lineHeight: 1.15, color: colors.ink, background: colors.paper, padding: "10px 20px" }}>
      {scene.picture}
    </div>
  </AbsoluteFill>
);
