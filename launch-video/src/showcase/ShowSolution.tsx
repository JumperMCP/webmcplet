import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Rough, Sketch } from "../components/Rough";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// c03a: the turn. "The solution: a companion page with WebMCP", over the
// WebMCPlet logo, held long enough to read. The voice says "The answer is a
// companion page."
export const ShowSolution: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const head = spring({ frame: frame - 4, fps, config: { damping: 16 } });
  const line = spring({ frame: frame - 14, fps, config: { damping: 15 } });
  const logo = spring({ frame: frame - 30, fps, config: { damping: 13 } });
  const mark = interpolate(frame, [44, 58], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", fontFamily: fonts.hand, fontSize: 72, color: colors.accent, opacity: head, transform: `translateY(${(1 - head) * 20}px) rotate(-2deg)` }}>
        The solution:
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center", opacity: line, transform: `translateY(${(1 - line) * 30}px)` }}>
        <div style={{ position: "relative", fontFamily: fonts.title, fontWeight: 700, fontSize: 84, color: colors.ink }}>
          a companion page with{" "}
          <span style={{ position: "relative", display: "inline-block", background: colors.code, color: colors.codeText, fontFamily: fonts.mono, fontWeight: 600, fontSize: 72, padding: "4px 22px", boxShadow: `8px 8px 0 ${colors.accent}` }}>WebMCP</span>
          <Sketch width={1400} height={140} style={{ top: 100 }}>
            <Rough shape={{ kind: "line", x1: 0, y1: 20, x2: 690, y2: 14 }} stroke={colors.accent} strokeWidth={6} progress={mark} seed={341} roughness={0.8} />
          </Sketch>
        </div>
      </div>
      <div style={{ position: "absolute", left: 960, top: 690, width: 1000, height: 380, transform: `translate(-50%, -50%) scale(${logo})`, background: colors.page, boxShadow: `14px 14px 0 ${colors.ink}` }}>
        <Img src={staticFile("brand/webmcplet-logo-lockup.png")} style={{ position: "absolute", left: 40, top: 40, width: 920 }} />
        <Sketch width={1000} height={380}><Rough shape={{ kind: "rect", x: 0, y: 0, w: 1000, h: 380 }} strokeWidth={4} seed={343} /></Sketch>
      </div>
    </div>
  );
};
