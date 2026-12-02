import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, fonts } from "../theme";
import type { SceneEntry } from "../types";

// Burned-in captions for muted autoplay: a strip of tape at the bottom.
export const Caption: React.FC<{ scene: SceneEntry; bright?: boolean }> = ({ scene, bright = false }) => {
  const frame = useCurrentFrame();
  const c = scene.captions.find((c) => frame >= c.from && frame < c.to + 6);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, display: "flex", justifyContent: "center" }}>
      <div style={{ maxWidth: 1500, textAlign: "center", lineHeight: 1.35, background: colors.ink, color: bright ? "#fff" : colors.paper, fontFamily: fonts.mono, fontSize: 36, padding: "10px 26px", boxShadow: `6px 6px 0 ${colors.accent}` }}>
        {c.text}
      </div>
    </div>
  );
};
