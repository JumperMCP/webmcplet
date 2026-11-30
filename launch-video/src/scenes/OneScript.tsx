import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { ListPage } from "../components/ListPage";
import { Rough, Sketch } from "../components/Rough";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { WIN, at } from "./layout";

// The tag from the WebMCPlet README, as an adopter pastes it.
const TAG = `<script src="webmcplet.js" data-webmcplet-src="list.json" defer></script>`;

const CODE = { x: 330, y: 520, w: 1260, h: 330 };

// Scene 6: one script tag goes into the page; the page stays, a Search button appears.
export const OneScript: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.frames;
  const codeIn = spring({ frame, fps, config: { damping: 20 } });
  const codeOut = spring({ frame: frame - at(F, 0.48), fps, config: { damping: 20 } });
  const typed = Math.floor(interpolate(frame, [at(F, 0.12), at(F, 0.4)], [0, TAG.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const pop = spring({ frame: frame - at(F, 0.55), fps, config: { damping: 9, mass: 0.6 } });
  const btn = { x: WIN.x + WIN.w - 230, y: WIN.y + WIN.h - 110 };
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 560, zoom: 1 },
      { f: at(F, 0.12), x: 960, y: CODE.y + 160, zoom: 1.35 },
      { f: at(F, 0.45), x: 960, y: CODE.y + 160, zoom: 1.35 },
      { f: at(F, 0.55), x: 960, y: 560, zoom: 1 },
      { f: at(F, 0.68), x: btn.x - 120, y: btn.y - 20, zoom: 1.8 },
      { f: at(F, 0.86), x: 960, y: 560, zoom: 1 },
    ]}>
      <BrowserWindow {...WIN} url={data.list.pageUrl.replace("https://", "")}>
        <ListPage />
        {pop > 0.01 && (
          <div style={{ position: "absolute", left: WIN.w - 230, top: WIN.h - 64 - 110, transform: `scale(${pop})`, transformOrigin: "center", background: colors.ink, color: colors.paper, borderRadius: 30, padding: "12px 30px", fontFamily: fonts.title, boxShadow: `6px 6px 0 ${colors.accent}` }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>Search</div>
            <div style={{ fontSize: 15, opacity: 0.75 }}>WebMCPlet</div>
          </div>
        )}
      </BrowserWindow>

      {/* The page source, sliding up over the window. */}
      <div style={{ position: "absolute", left: CODE.x, top: CODE.y, width: CODE.w, height: CODE.h, transform: `translateY(${(1 - codeIn) * 700 + codeOut * 800}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: colors.code, borderRadius: 6, padding: "34px 40px", fontFamily: fonts.mono, fontSize: 25, lineHeight: 1.75, color: colors.codeText }}>
          <div style={{ opacity: 0.55 }}>{`<h1>${data.list.title}</h1>`}</div>
          <div style={{ opacity: 0.55 }}>{`<ul> … ${data.list.items} entries, untouched … </ul>`}</div>
          <div style={{ marginTop: 18, opacity: 0.55 }}>{"<!-- the maintainer adds one line -->"}</div>
          <div style={{ whiteSpace: "pre" }}>
            <span style={{ background: typed > 0 ? colors.accentMisprint : undefined }}>{TAG.slice(0, typed)}</span>
            <span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0 }}>▌</span>
          </div>
        </div>
        <Sketch width={CODE.w} height={CODE.h}>
          <Rough shape={{ kind: "rect", x: 0, y: 0, w: CODE.w, h: CODE.h }} stroke={colors.ink} strokeWidth={3} seed={21} />
        </Sketch>
        <div style={{ position: "absolute", left: 14, top: -46, fontFamily: fonts.hand, fontSize: 44, color: colors.ink, transform: "rotate(-2deg)", background: colors.paper, padding: "0 12px" }}>index.html</div>
      </div>

      <HandNote text={scene.note ?? ""} at={at(F, 0.72)} x={btn.x - 820} y={btn.y - 210} size={64}
        arrow={{ x1: btn.x - 520, y1: btn.y - 225, x2: btn.x - 640, y2: btn.y - 380 }} />
    </Camera>
  );
};
