import React from "react";
import { colors, fonts } from "../theme";
import { Rough, Sketch } from "./Rough";

// The two characters of the video, drawn by hand: a person ("you") and their
// AI agent (a small robot). (x, y) is the base of the neck; both are about 300
// px tall. `p` fades and lifts them in; `pulse` scales them when they speak.

type Figure = { x: number; y: number; p?: number; pulse?: number; label?: string };

const Wrap: React.FC<Figure & { children: React.ReactNode }> = ({ x, y, p = 1, pulse = 1, label, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, pointerEvents: "none" }}>
    <Sketch width={1920} height={1080}>
      <g transform={`translate(${x} ${y}) scale(${pulse}) translate(${-x} ${-y})`}>{children}</g>
    </Sketch>
    {label && <div style={{ position: "absolute", left: x - 150, width: 300, top: y + 120, textAlign: "center", fontFamily: fonts.hand, fontSize: 48, color: colors.ink }}>{label}</div>}
  </div>
);

export const Person: React.FC<Figure> = (f) => (
  <Wrap {...f}>
    <Rough shape={{ kind: "ellipse", cx: f.x, cy: f.y - 70, w: 110, h: 110 }} strokeWidth={4} seed={61} />
    <Rough shape={{ kind: "path", d: `M ${f.x - 95} ${f.y + 110} Q ${f.x - 90} ${f.y} ${f.x} ${f.y} Q ${f.x + 90} ${f.y} ${f.x + 95} ${f.y + 110}` }} strokeWidth={4} seed={62} />
  </Wrap>
);

export const Bot: React.FC<Figure> = (f) => (
  <Wrap {...f}>
    <Rough shape={{ kind: "rect", x: f.x - 70, y: f.y - 130, w: 140, h: 115 }} strokeWidth={4} seed={63} />
    <Rough shape={{ kind: "ellipse", cx: f.x - 28, cy: f.y - 75, w: 24, h: 24 }} strokeWidth={4} seed={64} />
    <Rough shape={{ kind: "ellipse", cx: f.x + 28, cy: f.y - 75, w: 24, h: 24 }} strokeWidth={4} seed={65} />
    <Rough shape={{ kind: "line", x1: f.x, y1: f.y - 130, x2: f.x, y2: f.y - 170 }} strokeWidth={4} seed={66} />
    <Rough shape={{ kind: "ellipse", cx: f.x, cy: f.y - 178, w: 18, h: 18 }} strokeWidth={4} seed={67} fill={colors.accent} fillStyle="solid" />
    <Rough shape={{ kind: "path", d: `M ${f.x - 95} ${f.y + 110} L ${f.x - 80} ${f.y} L ${f.x + 80} ${f.y} L ${f.x + 95} ${f.y + 110}` }} strokeWidth={4} seed={68} />
  </Wrap>
);

/**
 * A speech bubble: a square box with a tail toward the speaker at (tx, ty).
 * Text is handwriting, prefixed with who speaks.
 */
export const Speech: React.FC<{ x: number; y: number; w: number; h: number; tx: number; ty: number; who?: string; p: number; seed?: number; fill?: string; fontSize?: number; children: React.ReactNode }> = ({ x, y, w, h, tx, ty, who, p, seed = 90, fill = colors.page, fontSize = 38, children }) => {
  if (p <= 0.001) return null;
  // The tail leaves from the bubble edge nearest the speaker.
  const bx = Math.min(Math.max(tx, x + 60), x + w - 60);
  const below = ty > y + h;
  const by = below ? y + h : y;
  const tail = `M ${bx - 26} ${by} L ${tx} ${ty} L ${bx + 26} ${by}`;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: fill }} />
      <Sketch width={1920} height={1080}>
        <path d={`${tail} Z`} fill={fill} stroke="none" />
        <Rough shape={{ kind: "path", d: tail }} strokeWidth={3} seed={seed + 1} />
        <Rough shape={{ kind: "rect", x, y, w, h }} strokeWidth={3} seed={seed} />
        {/* Cover the tail's base so it joins the box. */}
        <line x1={bx - 22} y1={by} x2={bx + 22} y2={by} stroke={fill} strokeWidth={6} />
      </Sketch>
      <div style={{ position: "absolute", left: x + 26, top: y + 16, width: w - 52, fontFamily: fonts.hand, fontSize, lineHeight: 1.2, color: colors.ink }}>
        {who && <><b>{who}:</b>{" "}</>}{children}
      </div>
    </div>
  );
};

/**
 * A thinking bubble: a dashed box with a trail of small circles down to the
 * thinker at (tx, ty). What happens inside is the agent's own work.
 */
export const Thought: React.FC<{ x: number; y: number; w: number; h: number; tx: number; ty: number; p: number; title?: string; seed?: number; trail?: { x: number; y: number; r: number }[]; children?: React.ReactNode }> = ({ x, y, w, h, tx, ty, p, title, seed = 95, trail, children }) => {
  if (p <= 0.001) return null;
  // Three dots from the thinker toward the box's nearest corner.
  const cx = Math.min(Math.max(tx, x), x + w), cy = Math.min(Math.max(ty, y), y + h);
  // `trail` places the dots by hand, e.g. up from the thinker first, then sideways.
  const dots = trail ?? [0.25, 0.5, 0.75].map((t, i) => ({ x: tx + (cx - tx) * t, y: ty + (cy - ty) * t, r: 10 + i * 6 }));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, pointerEvents: "none" }}>
      <Sketch width={1920} height={1080}>
        {dots.map((d, i) => p > 0.2 + i * 0.2 && <Rough key={i} shape={{ kind: "ellipse", cx: d.x, cy: d.y, w: d.r * 2, h: d.r * 2 }} strokeWidth={2} seed={seed + 3 + i} fill={colors.page} fillStyle="solid" single />)}
      </Sketch>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${Math.min(1, p * 1.1)})`, transformOrigin: `${cx - x}px ${cy - y}px`, opacity: Math.min(1, p * 1.5) }}>
        <div style={{ position: "absolute", inset: 0, background: colors.page }} />
        <Sketch width={w} height={h}>
          <Rough shape={{ kind: "rect", x: 0, y: 0, w, h }} strokeWidth={1.8} roughness={0.9} seed={seed} dash={[10, 10]} single />
        </Sketch>
        {title && <div style={{ position: "absolute", left: 24, top: 14, fontFamily: fonts.hand, fontSize: 34, color: colors.inkSoft }}>{title}</div>}
        {children}
      </div>
    </div>
  );
};
