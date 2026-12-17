import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { Rough, Sketch } from "./Rough";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * A mock mouse click at (x, y): the pointer glides in from the lower right
 * over `[from, at]`, presses at `at`, a pink ring spreads from the spot, and
 * the pointer fades out. `size` scales the ring to the target.
 */
export const Click: React.FC<{ x: number; y: number; from: number; at: number; size?: number }> = ({ x, y, from, at, size = 76 }) => {
  const frame = useCurrentFrame();
  const glide = interpolate(frame, [from, at - 3], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const press = interpolate(frame, [at - 3, at, at + 6], [0, 1, 0], clamp);
  const out = interpolate(frame, [at + 8, at + 20], [1, 0], clamp);
  const ripple = interpolate(frame, [at, at + 24], [0, 1], clamp);
  if (frame < from || out <= 0) return null;
  const mx = x + (1 - glide) * 190, my = y + (1 - glide) * 150;
  return (
    <>
      {ripple > 0 && ripple < 1 && (
        <div style={{ position: "absolute", left: x, top: y, width: size * 2.2, height: size * 2.2, transform: `translate(-50%, -50%) scale(${0.4 + ripple * 0.8})`,
          border: `4px solid ${colors.accent}`, borderRadius: "50%", opacity: 1 - ripple }} />
      )}
      <svg width={44} height={58} viewBox="0 0 22 29" style={{ position: "absolute", left: mx - 4, top: my - 2, opacity: out,
        transform: `scale(${1 - press * 0.15})`, transformOrigin: "4px 2px", filter: `drop-shadow(3px 3px 0 ${colors.ink})` }}>
        <path d="M2 1 L2 23 L7.5 17.5 L11 26 L14.5 24.5 L11 16 L18.5 16 Z" fill="#fff" stroke={colors.ink} strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </>
  );
};

/** A pink hand-drawn ring around (cx, cy), drawn on over 14 frames from `at`. */
export const Circle: React.FC<{ cx: number; cy: number; w: number; h: number; at: number; seed?: number }> = ({ cx, cy, w, h, at, seed = 141 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 14], [0, 1], clamp);
  if (p <= 0) return null;
  return (
    <Sketch width={1920} height={1080}>
      <Rough shape={{ kind: "ellipse", cx, cy, w, h }} stroke={colors.accent} strokeWidth={5} seed={seed} progress={p} single />
    </Sketch>
  );
};
