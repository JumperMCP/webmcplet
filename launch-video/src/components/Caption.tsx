import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, fonts } from "../theme";
import type { SceneEntry } from "../types";

// Burned-in captions for muted autoplay: a strip of tape at the bottom.
export const Caption: React.FC<{ scene: SceneEntry; bright?: boolean }> = ({ scene, bright = false }) => {
  const frame = useCurrentFrame();
  // A scene's `highlight` caption (script: highlight: "<its first words>")
  // stays up to the scene's end and pulses gently, with a few sparkles.
  const hl = (c: { text: string }) => !!scene.highlight && c.text.startsWith(scene.highlight);
  const c = scene.captions.find((c) => frame >= c.from && (frame < c.to + 6 || (hl(c) && frame < scene.frames)));
  if (!c) return null;
  const on = hl(c);
  const t = (frame - c.from) / 30;
  // The caption itself stays still (scaling text shimmers); a pink halo behind
  // it breathes outward and fades, about every 3 s.
  const pulse = on ? (1 - Math.cos(t * Math.PI * 0.66)) / 2 : 0;
  // Stars around the caption, each fading in and out slowly, in turn.
  const stars = [
    { x: -4, y: -34, s: 52, d: 0 }, { x: 22, y: -48, s: 36, d: 1.4 }, { x: 50, y: -52, s: 44, d: 0.5 },
    { x: 78, y: -46, s: 36, d: 1.9 }, { x: 101, y: -30, s: 54, d: 0.9 }, { x: 99, y: 54, s: 40, d: 2.3 },
    { x: -3, y: 50, s: 38, d: 1.6 },
  ];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", maxWidth: 1500, textAlign: "center", lineHeight: 1.35, background: colors.ink, color: bright ? "#fff" : colors.paper, fontFamily: fonts.mono, fontSize: 36, padding: "10px 26px",
        boxShadow: `6px 6px 0 ${colors.accent}` }}>
        {on && <div style={{ position: "absolute", inset: -(6 + Math.round(pulse * 24)), border: `4px solid ${colors.accent}`, opacity: 0.55 * (1 - pulse), pointerEvents: "none" }} />}
        {c.text}
        {on && stars.map((st, i) => {
          const k = t > st.d ? (1 - Math.cos((t - st.d) * Math.PI * 0.6)) / 2 : 0;
          return (
            <span key={i} style={{ position: "absolute", left: `${st.x}%`, top: st.y, marginLeft: -st.s / 2, color: colors.accent, fontSize: st.s, lineHeight: 1, opacity: k, transform: `scale(${0.7 + 0.3 * k})` }}>✦</span>
          );
        })}
      </div>
    </div>
  );
};
