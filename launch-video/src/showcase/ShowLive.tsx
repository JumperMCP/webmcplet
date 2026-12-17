import React from "react";
import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CornerButton } from "../components/Panel";
import sc from "../generated/showcase.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { showcase } from "./Pages";

// c08: the silent end card: the live showcase's address and who made it.
export const ShowLive: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (f: number) => spring({ frame: frame - f, fps, config: { damping: 16 } });
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 960 - 102, top: 170, width: 204, textAlign: "center", opacity: sp(0), transform: `translateY(${(1 - sp(0)) * 30}px)` }}>
        <Img src={staticFile("brand/jumper01_256.png")} style={{ width: 156 }} />
        <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 29, color: colors.ink, marginTop: -6 }}>Jumper MCP</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, display: "flex", flexDirection: "column", alignItems: "center", opacity: sp(6), transform: `translateY(${(1 - sp(6)) * 60}px)` }}>
        <div style={{ fontFamily: fonts.hand, fontWeight: 700, fontSize: 64, color: colors.accent }}>See it live:</div>
        <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 26, background: colors.page, padding: "20px 34px", boxShadow: `12px 12px 0 ${colors.ink}`, border: `3px solid ${colors.ink}` }}>
          <div style={{ position: "relative", width: 64, height: 64 }}><CornerButton x={0} y={0} size={64} /></div>
          <div style={{ fontFamily: fonts.mono, fontWeight: 600, fontSize: 50, color: colors.ink }}>{showcase}</div>
        </div>
        <div style={{ marginTop: 34, fontFamily: fonts.mono, fontSize: 22, color: colors.inkSoft }}>
          Independent showcase by Jumper MCP · not made or endorsed by {sc.showcase.owner}
        </div>
      </div>
    </div>
  );
};
