import React, { useMemo } from "react";
import rough from "roughjs";
import type { Options } from "roughjs/bin/core";
import { useCurrentFrame } from "remotion";
import { colors } from "../theme";

const generator = rough.generator();

// Lines "boil" briefly as a scene starts: the sketch is redrawn with a new seed
// every BOIL frames, SETTLE times, and then holds still. A short boil reads as
// hand-drawn; a constant loop through a few seeds reads as computer-animated.
const BOIL = 5;
const SETTLE = 3;

type Shape =
  | { kind: "rect"; x: number; y: number; w: number; h: number }
  | { kind: "line"; x1: number; y1: number; x2: number; y2: number }
  | { kind: "ellipse"; cx: number; cy: number; w: number; h: number }
  | { kind: "path"; d: string };

function draw(shape: Shape, options: Options) {
  switch (shape.kind) {
    case "rect": return generator.rectangle(shape.x, shape.y, shape.w, shape.h, options);
    case "line": return generator.line(shape.x1, shape.y1, shape.x2, shape.y2, options);
    case "ellipse": return generator.ellipse(shape.cx, shape.cy, shape.w, shape.h, options);
    case "path": return generator.path(shape.d, options);
  }
}

export const Rough: React.FC<{
  shape: Shape;
  seed?: number;
  stroke?: string;
  strokeWidth?: number;
  roughness?: number;
  fill?: string;
  fillStyle?: Options["fillStyle"];
  /** 0..1: how much of the stroke is drawn, for draw-on animation. */
  progress?: number;
  boil?: boolean;
  /** Dash and gap lengths, for dashed (thinking) outlines. */
  dash?: [number, number];
  /** One stroke instead of rough.js's usual two: a calmer line. */
  single?: boolean;
}> = ({ shape, seed = 1, stroke = colors.ink, strokeWidth = 2.5, roughness = 1.4, fill, fillStyle = "hachure", progress = 1, boil = true, dash, single = false }) => {
  const frame = useCurrentFrame();
  const tick = boil ? Math.min(Math.floor(frame / BOIL), SETTLE) : 0;
  const key = JSON.stringify(shape);
  const paths = useMemo(() => {
    const drawable = draw(shape, { seed: seed * 7 + tick + 1, stroke, strokeWidth, roughness, fill, fillStyle, fillWeight: 2, hachureGap: 7, bowing: 1.2, disableMultiStroke: single });
    return generator.toPaths(drawable);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, seed, tick, stroke, strokeWidth, roughness, fill, fillStyle, single]);
  return (
    <>
      {paths.map((p, i) => (
        <path
          key={i}
          d={p.d}
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          fill={p.fill ?? "none"}
          strokeLinecap="round"
          pathLength={progress < 1 ? 1 : undefined}
          strokeDasharray={progress < 1 ? 1 : dash ? dash.join(" ") : undefined}
          strokeDashoffset={progress < 1 ? 1 - Math.max(0, progress) : undefined}
        />
      ))}
    </>
  );
};

/** An absolutely placed SVG layer the size of its parent. */
export const Sketch: React.FC<{ width: number; height: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ width, height, style, children }) => (
  <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", ...style }}>
    {children}
  </svg>
);
