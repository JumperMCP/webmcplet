import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Rough, Sketch } from "../components/Rough";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { cue } from "./layout";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// The WebMCP mark: the open standard's name in a drawn box. (No official logo
// is bundled; this is a typographic stand-in.)
const WebMCPMark: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ position: "relative", padding: `${size * 0.18}px ${size * 0.4}px`, background: colors.code, color: colors.codeText, fontFamily: fonts.mono, fontWeight: 600, fontSize: size, lineHeight: 1, boxShadow: `${size * 0.12}px ${size * 0.12}px 0 ${colors.accent}` }}>
    WebMCP
  </div>
);

// Scene 5c: the turn. "WebMCP solves this problem" puts the standard in the
// middle; then it steps into the corner and the WebMCPlet logo takes over, with
// the JumperMCP mark in the other corner.
export const Brand: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const first = spring({ frame: frame - cue(scene, "WebMCP solves", 0.05), fps, config: { damping: 14 } });
  const turn = cue(scene, "Your drop-in", 0.45);
  const move = spring({ frame: frame - turn, fps, config: { damping: 18 } });
  const logo = spring({ frame: frame - turn - 6, fps, config: { damping: 13 } });
  const jumper = spring({ frame: frame - turn - 18, fps, config: { damping: 14 } });
  // WebMCP mark: centre and large, then small in the top-left corner.
  const mx = interpolate(move, [0, 1], [960, 250]), my = interpolate(move, [0, 1], [480, 110]);
  const ms = interpolate(move, [0, 1], [1, 0.42]);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: mx, top: my, transform: `translate(-50%, -50%) scale(${ms * first})` }}>
        <WebMCPMark size={110} />
      </div>

      {/* The WebMCPlet lockup on a white card. */}
      <div style={{ position: "absolute", left: 960, top: 470, width: 1240, height: 470, transform: `translate(-50%, -50%) scale(${logo})`, background: colors.page, boxShadow: `14px 14px 0 ${colors.ink}` }}>
        <Img src={staticFile("brand/webmcplet-logo-lockup.png")} style={{ position: "absolute", left: 40, top: 30, width: 1160 }} />
        <Sketch width={1240} height={470}><Rough shape={{ kind: "rect", x: 0, y: 0, w: 1240, h: 470 }} strokeWidth={4} seed={131} /></Sketch>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, textAlign: "center", fontFamily: fonts.hand, fontSize: 54, color: colors.accent, opacity: interpolate(frame, [turn + 30, turn + 44], [0, 1], clamp) }}>
          drop-in WebMCP for any list
        </div>
      </div>

      {/* JumperMCP, small, bottom right. */}
      <div style={{ position: "absolute", right: 50, top: 790, width: 170, textAlign: "center", opacity: jumper, transform: `translateY(${(1 - jumper) * 20}px)` }}>
        <Img src={staticFile("brand/jumper01_256.png")} style={{ width: 130 }} />
        <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 24, color: colors.ink, marginTop: -6 }}>JumperMCP</div>
      </div>
    </div>
  );
};
