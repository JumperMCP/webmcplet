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
import { at } from "./layout";

const q = data.queries.timeline;
const url = data.list.pageUrl.replace("https://", "");
const CHAT = { x: 90, y: 150, w: 640, h: 780 };
const PANE = { x: 780, y: 150, w: 1050, h: 780 };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Bubble: React.FC<{ y: number; who: "you" | "agent"; p: number; children: React.ReactNode }> = ({ y, who, p, children }) => (
  <div style={{ position: "absolute", left: who === "you" ? 150 : 30, top: y, width: 460, opacity: p, transform: `translateY(${(1 - p) * 20}px)`,
    background: who === "you" ? colors.paperShade : colors.page, border: `2px solid ${colors.ink}`, borderRadius: 14, padding: "12px 18px",
    fontFamily: fonts.hand, fontSize: 30, lineHeight: 1.2, color: colors.ink }}>
    {children}
  </div>
);

// Scene 8b: a generic AI chat with its own browser gets only a URL, finds the WebMCP tools and answers. No real product is depicted.
export const AgentBrowser: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.frames;
  const s = (f: number, damping = 14) => spring({ frame: frame - at(F, f), fps, config: { damping } });
  const typed = Math.floor(interpolate(frame, [at(F, 0.04), at(F, 0.22)], [0, url.length], clamp));
  const tools = s(0.38, 10);
  const calling = interpolate(frame, [at(F, 0.5), at(F, 0.56)], [0, 1], clamp);
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 540, zoom: 1 },
      { f: at(F, 0.3), x: 1250, y: 330, zoom: 1.5 },
      { f: at(F, 0.55), x: 1250, y: 330, zoom: 1.5 },
      { f: at(F, 0.7), x: 960, y: 540, zoom: 1 },
    ]}>
      {/* The agent's own browser, spawned by the agent: it comes out from behind the chat. */}
      <BrowserWindow {...PANE} url={url} seed={83} style={{ opacity: s(0.2), transform: `translateX(${(s(0.2) - 1) * 700}px) scale(${0.6 + 0.4 * s(0.2)})`, transformOrigin: "0 50%" }}>
        <div style={{ transform: "scale(0.85)", transformOrigin: "0 0", width: "118%" }}><ListPage /></div>
      </BrowserWindow>
      {/* The chat. */}
      <div style={{ position: "absolute", left: CHAT.x, top: CHAT.y, width: CHAT.w, height: CHAT.h }}>
        <div style={{ position: "absolute", inset: 0, background: colors.page, borderRadius: 6 }} />
        <div style={{ position: "absolute", left: 30, top: 22, fontFamily: fonts.mono, fontSize: 20, color: colors.inkSoft }}>AI chat · agent mode</div>
        <Bubble y={80} who="you" p={s(0.02)}>
          find a video editor with a timeline on <span style={{ fontFamily: fonts.mono, fontSize: 21 }}>{url.slice(0, typed)}</span>
        </Bubble>
        <Bubble y={260} who="agent" p={s(0.24)}>checking the page for WebMCP tools…</Bubble>
        <Bubble y={370} who="agent" p={s(0.4)}>the page offers 3 tools. calling {q.call.tool}</Bubble>
        <Bubble y={480} who="agent" p={s(0.62)}>
          From the list: <b>{q.items[0].name}</b> and <b>{q.items[1].name}</b> ↗
        </Bubble>
        <Sketch width={CHAT.w} height={CHAT.h}><Rough shape={{ kind: "rect", x: 0, y: 0, w: CHAT.w, h: CHAT.h }} seed={81} strokeWidth={3} /></Sketch>
      </div>

      <div style={{ position: "absolute", left: PANE.x + PANE.w - 420, top: PANE.y + 84, transform: `scale(${tools})`, transformOrigin: "100% 0",
        background: colors.code, color: colors.codeText, padding: "12px 18px", borderRadius: 8, fontFamily: fonts.mono, fontSize: 20, lineHeight: 1.6,
        boxShadow: calling ? `0 0 ${20 * calling}px ${colors.accent}` : undefined }}>
        <div style={{ opacity: 0.7, fontSize: 16 }}>WebMCP · document.modelContext</div>
        {data.tools.map((t) => (
          <div key={t} style={{ color: t === q.call.tool && calling ? colors.accent : undefined }}>{t}</div>
        ))}
      </div>
      <HandNote text={scene.note ?? ""} at={at(F, 0.72)} x={PANE.x + 120} y={PANE.y - 110} size={54} rotate={-2} />
    </Camera>
  );
};
