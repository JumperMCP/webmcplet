import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors, fonts } from "../theme";
import { Rough, Sketch } from "./Rough";

// A handwritten margin note with an arrow that draws itself on.
export const HandNote: React.FC<{
  text: string; at: number; x: number; y: number;
  arrow?: { x1: number; y1: number; x2: number; y2: number };
  size?: number; color?: string; rotate?: number;
}> = ({ text, at, x, y, arrow, size = 56, color = colors.accent, rotate = -4 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ap = interpolate(frame, [at + 6, at + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (p <= 0) return null;
  // The shaft bends through this control point; the head follows the shaft's
  // direction where it arrives, so the wings sit evenly on either side.
  const cx = arrow ? (arrow.x1 + arrow.x2) / 2 + 40 : 0, cy = arrow ? (arrow.y1 + arrow.y2) / 2 - 50 : 0;
  const head = arrow && (() => {
    const a = Math.atan2(arrow.y2 - cy, arrow.x2 - cx);
    const l = 22, s = 0.5;
    return `M ${arrow.x2 - l * Math.cos(a - s)} ${arrow.y2 - l * Math.sin(a - s)} L ${arrow.x2} ${arrow.y2} L ${arrow.x2 - l * Math.cos(a + s)} ${arrow.y2 - l * Math.sin(a + s)}`;
  })();
  return (
    <>
      <div style={{ position: "absolute", left: x, top: y, fontFamily: fonts.hand, fontWeight: 700, fontSize: size, color, transform: `rotate(${rotate}deg)`, whiteSpace: "nowrap", background: colors.paper, padding: "0 16px", boxShadow: `3px 3px 0 ${colors.paperShade}`, clipPath: `inset(-20% ${100 - p * 100}% -20% -5%)` }}>
        {text}
      </div>
      {arrow && (
        <Sketch width={1920} height={1080}>
          <Rough shape={{ kind: "path", d: `M ${arrow.x1} ${arrow.y1} Q ${cx} ${cy} ${arrow.x2} ${arrow.y2}` }} stroke={color} strokeWidth={4} progress={ap} seed={11} roughness={0.8} />
          {ap >= 1 && head && <Rough shape={{ kind: "path", d: head }} stroke={color} strokeWidth={4} seed={12} roughness={0.4} />}
        </Sketch>
      )}
    </>
  );
};

/** A hand-drawn tick that draws itself on. */
export const Tick: React.FC<{ at: number; x: number; y: number; scale?: number; seed?: number }> = ({ at, x, y, scale = 1, seed = 5 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (p <= 0) return null;
  const d = `M ${x} ${y} L ${x + 18 * scale} ${y + 22 * scale} L ${x + 56 * scale} ${y - 30 * scale}`;
  return (
    <Sketch width={1920} height={1080}>
      <Rough shape={{ kind: "path", d }} stroke={colors.accent} strokeWidth={7} progress={p} seed={seed} roughness={0.9} />
    </Sketch>
  );
};
