import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, fonts } from "../theme";
import type { SceneEntry } from "../types";

// Burned-in captions for muted autoplay: a strip of tape at the bottom.
export const Caption: React.FC<{ scene: SceneEntry }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const c = scene.captions.find((c) => frame >= c.from && frame < c.to + 6);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, display: "flex", justifyContent: "center" }}>
      <div style={{ background: colors.ink, color: colors.paper, fontFamily: fonts.mono, fontSize: 38, padding: "10px 26px", transform: "rotate(-0.6deg)", boxShadow: `5px 5px 0 ${colors.accentMisprint}` }}>
        {c.text}
      </div>
    </div>
  );
};
