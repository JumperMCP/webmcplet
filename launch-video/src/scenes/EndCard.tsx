import React from "react";
import { Img, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { CornerButton } from "../components/Panel";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";

// The live showcase: the Awesome Claude Skills list as it could look with
// WebMCPlet, published by JumperMCP (not by the list's maintainers).
const SHOWCASE = "jumpermcp.github.io/webmcplet/composio/";
const VENDOR = "webmcplet.jumpermcp.dev";
const VENDORGH = "github.com/JumperMCP/webmcplet";
const WIN = { x: 460, y: 210, w: 1000, h: 520 };

// Scene 11: after the finale, one card that points to a real list running WebMCPlet.
export const EndCard: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (f: number, damping = 14) => spring({ frame: frame - f, fps, config: { damping } });
  const win = sp(4), title = sp(0), link = sp(18), btn = sp(26, 9);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: fonts.title, fontWeight: 700, fontSize: 84, color: colors.ink, opacity: title, transform: `translateY(${(1 - title) * 30}px)` }}>
        See it live
      </div>

      <BrowserWindow {...WIN} url={SHOWCASE} seed={141} style={{ opacity: win, transform: `translateY(${(1 - win) * 60}px) rotate(${(1 - win) * 2}deg)` }}>
        <div style={{ padding: "28px 40px", fontFamily: fonts.mono, color: colors.ink }}>
          <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 40 }}>Awesome Claude Skills</div>
          <div style={{ fontSize: 18, color: colors.inkSoft, marginTop: 6 }}>a curated list, with search and WebMCP tools</div>
          {Array.from({ length: 7 }, (_, r) => (
            <div key={r} style={{ display: "flex", gap: 14, marginTop: r === 0 ? 30 : 20, alignItems: "center" }}>
              <div style={{ width: 110 + random(`ec-a${r}`) * 90, height: 12, background: colors.ink, opacity: 0.75 }} />
              <div style={{ width: 260 + random(`ec-b${r}`) * 300, height: 10, background: colors.rule }} />
            </div>
          ))}
        </div>
        <CornerButton x={WIN.w - 110} y={WIN.h - 64 - 100} scale={btn} />
      </BrowserWindow>
      <div style={{ position: "absolute", left: WIN.x, top: WIN.y - 34, fontFamily: fonts.mono, fontSize: 15, color: colors.paper, background: colors.inkSoft, padding: "3px 10px", opacity: win }}>
        (Render)
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 778, display: "flex", justifyContent: "center", opacity: link, transform: `translateY(${(1 - link) * 30}px)` }}>
        <div style={{ background: colors.ink, color: colors.paper, padding: "16px 34px", fontFamily: fonts.mono, fontSize: 36, boxShadow: `8px 8px 0 ${colors.accent}` }}>
          Showcase: {SHOWCASE}
        </div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 838, display: "flex", justifyContent: "center", opacity: link, transform: `translateY(${(1 - link) * 30}px)` }}>
        <div style={{ background: colors.ink, color: colors.paper, padding: "16px 34px", fontFamily: fonts.mono, fontSize: 36, boxShadow: `8px 8px 0 ${colors.accent}` }}>
          Docs: {VENDOR}
        </div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 898, display: "flex", justifyContent: "center", opacity: link, transform: `translateY(${(1 - link) * 30}px)` }}>
        <div style={{ background: colors.ink, color: colors.paper, padding: "16px 34px", fontFamily: fonts.mono, fontSize: 36, boxShadow: `8px 8px 0 ${colors.accent}` }}>
          Install: {VENDORGH}
        </div>
      </div>

      {/* 
      <div style={{ position: "absolute", right: 50, top: 820, width: 170, textAlign: "center", opacity: link }}>
        <Img src={staticFile("brand/jumper01_256.png")} style={{ width: 110 }} />
        <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 22, color: colors.ink, marginTop: -6 }}>JumperMCP</div>
      </div>
      */}
    </div>
  );
};
