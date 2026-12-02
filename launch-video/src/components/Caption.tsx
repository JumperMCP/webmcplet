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
  const pulse = on ? (1 - Math.cos(t * Math.PI * 1.2)) / 2 : 0; // 0..1, about every 1.7 s
  const sparkles = [{ x: -3, y: -24, d: 0 }, { x: 99, y: -28, d: 0.6 }, { x: 97, y: 56, d: 1.2 }];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", maxWidth: 1500, textAlign: "center", lineHeight: 1.35, background: colors.ink, color: bright ? "#fff" : colors.paper, fontFamily: fonts.mono, fontSize: 36, padding: "10px 26px",
        boxShadow: `${6 + pulse * 4}px ${6 + pulse * 4}px 0 ${colors.accent}`, transform: `scale(${1 + pulse * 0.025})` }}>
        {c.text}
        {on && sparkles.map((s, i) => {
          const k = Math.max(0, Math.sin((t - s.d) * Math.PI * 0.9));
          return t > s.d ? (
            <span key={i} style={{ position: "absolute", left: `${s.x}%`, top: s.y, color: colors.accent, fontSize: 34, opacity: k, transform: `scale(${0.6 + 0.5 * k}) rotate(${k * 30}deg)` }}>✦</span>
          ) : null;
        })}
      </div>
    </div>
  );
};
