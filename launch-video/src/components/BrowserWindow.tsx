import React from "react";
import { colors, fonts } from "../theme";
import { Rough, Sketch } from "./Rough";

export const BAR = 64;

// A hand-drawn browser window: ink frame, three dots, an address bar.
export const BrowserWindow: React.FC<{
  x: number; y: number; w: number; h: number; url: string; seed?: number;
  shadow?: boolean; children?: React.ReactNode; style?: React.CSSProperties;
}> = ({ x, y, w, h, url, seed = 1, shadow = true, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>
    {shadow && <div style={{ position: "absolute", left: 14, top: 16, width: w, height: h, background: colors.paperShade, borderRadius: 0 }} />}
    <div style={{ position: "absolute", inset: 0, background: colors.page, borderRadius: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: BAR, bottom: 0, overflow: "hidden" }}>{children}</div>
      <div style={{ position: "absolute", left: 150, right: 40, top: 14, height: 36, display: "flex", alignItems: "center", paddingLeft: 18, fontFamily: fonts.mono, fontSize: w < 700 ? 15 : 20, color: colors.inkSoft, whiteSpace: "nowrap", overflow: "hidden" }}>
        {url}
      </div>
    </div>
    <Sketch width={w} height={h}>
      <Rough shape={{ kind: "rect", x: 0, y: 0, w, h }} seed={seed} strokeWidth={3} />
      <Rough shape={{ kind: "line", x1: 0, y1: BAR, x2: w, y2: BAR }} seed={seed + 1} />
      {[0, 1, 2].map((i) => (
        <Rough key={i} shape={{ kind: "ellipse", cx: 34 + i * 32, cy: BAR / 2, w: 18, h: 18 }} seed={seed + 2 + i} strokeWidth={2} />
      ))}
      <Rough shape={{ kind: "rect", x: 140, y: 14, w: w - 180, h: 36 }} seed={seed + 6} strokeWidth={1.8} roughness={1.1} />
    </Sketch>
  </div>
);
