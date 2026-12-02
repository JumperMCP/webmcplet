import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { ListPage } from "../components/ListPage";
import { CornerButton } from "../components/Panel";
import { Rough, Sketch } from "../components/Rough";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { WIN, cue } from "./layout";

// The tag from the WebMCPlet README, as an adopter pastes it.
const TAG = `<script src="webmcplet.js" data-webmcplet-src="list.json" defer></script>`;

const CODE = { x: 330, y: 520, w: 1260, h: 330 };

// Scene 6: one script tag goes into the page; the page stays, a Search button appears.
export const OneScript: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const line = cue(scene, "The list maintainer", 0.02);
  const more = cue(scene, "This brings", 0.45);
  const behind = cue(scene, "It gives", 0.6);
  const same = cue(scene, "The list itself", 0.85);
  const codeIn = spring({ frame, fps, config: { damping: 20 } });
  const codeOut = spring({ frame: frame - (more - 8), fps, config: { damping: 20 } });
  const typed = Math.floor(interpolate(frame, [line + 10, cue(scene, "The list maintainer", 0.3, true)], [0, TAG.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const pop = spring({ frame: frame - more - 6, fps, config: { damping: 9, mass: 0.6 } });
  // The tools come out from behind the page: the part a visitor never sees.
  const tools = spring({ frame: frame - behind, fps, config: { damping: 15 } });
  const toolIn = (i: number) => spring({ frame: frame - behind - 14 - i * 6, fps, config: { damping: 12 } });
  const btn = { x: WIN.x + WIN.w - 230, y: WIN.y + WIN.h - 110 };
  // Pink circles drawn on: first around the new Search button, then around the tools.
  const draw = (f: number) => interpolate(frame, [f, f + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ring = draw(more + 20), toolRing = draw(behind + 34);
  const BTN_C = { x: WIN.x + WIN.w - 120 + 38, y: WIN.y + 64 + WIN.h - 64 - 110 + 38 };
  const TOOLS = { x: WIN.x + WIN.w + 40, y: 300, w: 430, h: 250 };
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 560, zoom: 1 },
      { f: line + 10, x: 960, y: CODE.y + 160, zoom: 1.35 },
      { f: more - 10, x: 960, y: CODE.y + 160, zoom: 1.35 },
      { f: more + 12, x: WIN.x + WIN.w - 200, y: WIN.y + WIN.h - 150, zoom: 1.8 },
      { f: behind - 4, x: WIN.x + WIN.w - 200, y: WIN.y + WIN.h - 150, zoom: 1.8 },
      { f: behind + 16, x: 1180, y: 560, zoom: 0.84 },
      { f: same + 10, x: 1160, y: 560, zoom: 0.86 },
    ]}>
      {/* Behind the page: the WebMCP tools an agent finds. */}
      <div style={{ position: "absolute", left: WIN.x + WIN.w - 440 + tools * 480, top: 300, width: 430, opacity: tools > 0.01 ? 1 : 0 }}>
        <div style={{ background: colors.code, color: colors.codeText, borderRadius: 0, padding: "20px 26px", fontFamily: fonts.mono, boxShadow: `8px 8px 0 ${colors.accent}` }}>
          <div style={{ fontSize: 17, opacity: 0.65, letterSpacing: 1 }}>BEHIND THE SCENES · WEBMCP</div>
          <div style={{ fontSize: 19, opacity: 0.8, marginTop: 8 }}>tools for your agent:</div>
          {data.tools.map((t, i) => (
            <div key={t} style={{ fontSize: 26, marginTop: 12, transform: `translateX(${(1 - toolIn(i)) * 40}px)`, opacity: toolIn(i) }}>
              <span style={{ color: colors.accent }}>⚙ </span>{t}
            </div>
          ))}
        </div>
      </div>

      <BrowserWindow {...WIN} url={data.list.pageUrl.replace("https://", "")}>
        <ListPage />
        {pop > 0.01 && <CornerButton x={WIN.w - 120} y={WIN.h - 64 - 110} scale={pop} />}
      </BrowserWindow>

      {/* The page source, sliding up over the window. */}
      <div style={{ position: "absolute", left: CODE.x, top: CODE.y, width: CODE.w, height: CODE.h, transform: `translateY(${(1 - codeIn) * 700 + codeOut * 800}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: colors.code, borderRadius: 0, padding: "34px 40px", fontFamily: fonts.mono, fontSize: 25, lineHeight: 1.75, color: colors.codeText }}>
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

      <Sketch width={1920} height={1080}>
        {ring > 0 && <Rough shape={{ kind: "ellipse", cx: BTN_C.x, cy: BTN_C.y, w: 160, h: 140 }} stroke={colors.accent} strokeWidth={5} seed={141} progress={ring} single />}
        {toolRing > 0 && <Rough shape={{ kind: "ellipse", cx: TOOLS.x + TOOLS.w / 2, cy: TOOLS.y + TOOLS.h / 2, w: TOOLS.w + 140, h: TOOLS.h + 120 }} stroke={colors.accent} strokeWidth={5} seed={143} progress={toolRing} single />}
      </Sketch>

      <HandNote text={scene.note ?? ""} at={same} x={btn.x - 820} y={btn.y - 210} size={64}
        arrow={{ x1: btn.x - 520, y1: btn.y - 225, x2: btn.x - 640, y2: btn.y - 380 }} />
    </Camera>
  );
};
