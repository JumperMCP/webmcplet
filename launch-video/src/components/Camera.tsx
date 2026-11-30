import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

/** A camera stop: at frame `f`, centre the world point (x, y) at `zoom`. */
export type Shot = { f: number; x: number; y: number; zoom: number };

const ease = Easing.bezier(0.65, 0, 0.25, 1);

// The world is a 1920x1080 plane; the camera glides between shots.
export const Camera: React.FC<{ shots: Shot[]; children: React.ReactNode }> = ({ shots, children }) => {
  const frame = useCurrentFrame();
  const fs = shots.map((s) => s.f);
  const pick = (k: "x" | "y" | "zoom") =>
    shots.length === 1 ? shots[0][k] : interpolate(frame, fs, shots.map((s) => s[k]), { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = pick("x"), y = pick("y"), zoom = pick("zoom");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(960px, 540px) scale(${zoom}) translate(${-x}px, ${-y}px)` }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};
