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
const shown = q.items.slice(0, 2);
const LEFT = { x: 90, y: 200, w: 1000, h: 760 };
const COL = 1170; // agent column

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Link: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ textDecoration: "underline", textDecorationColor: colors.accent, textDecorationThickness: 3, textUnderlineOffset: 6 }}>{children}</span>
);

// A chat message: rounded, handwritten, with who said it.
const ChatBubble: React.FC<{ x: number; y: number; w: number; who: string; p: number; children: React.ReactNode }> = ({ x, y, w, who, p, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, opacity: p, transform: `translateY(${(1 - p) * 30}px)`,
    background: who === "You" ? colors.paperShade : colors.page, border: `2.5px solid ${colors.ink}`, borderRadius: 22,
    padding: "14px 24px", fontFamily: fonts.hand, fontSize: 36, lineHeight: 1.25, color: colors.ink }}>
    <b>{who}:</b> {children}
  </div>
);

// Scene 8: an agent finds the page's WebMCP tools, calls list_find and answers from the result.
export const AgentTools: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.frames;
  const s = (fraction: number, damping = 14) => spring({ frame: frame - at(F, fraction), fps, config: { damping } });
  const call = `${q.call.tool}(${JSON.stringify(q.call.args)})`;
  const typed = Math.floor(interpolate(frame, [at(F, 0.25), at(F, 0.38)], [0, call.length], clamp));
  const glow = interpolate(frame, [at(F, 0.25), at(F, 0.3), at(F, 0.45), at(F, 0.5)], [0, 1, 1, 0], clamp);
  const lift = s(0.45, 16); // the result card lifts out of the page
  const answer = s(0.68);
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 560, zoom: 1 },
      { f: at(F, 0.22), x: 960, y: 560, zoom: 1 },
      { f: at(F, 0.3), x: 1350, y: 400, zoom: 1.45 },
      { f: at(F, 0.42), x: 1350, y: 400, zoom: 1.45 },
      { f: at(F, 0.52), x: 1250, y: 560, zoom: 1.15 },
      { f: at(F, 0.66), x: 1250, y: 560, zoom: 1.15 },
      { f: at(F, 0.78), x: 960, y: 560, zoom: 1 },
    ]}>
      <BrowserWindow {...LEFT} url={data.list.pageUrl.replace("https://", "")} seed={31}>
        <div style={{ transform: "scale(0.8)", transformOrigin: "0 0", width: "125%" }}><ListPage /></div>
      </BrowserWindow>

      {/* The page's tools, registered through WebMCP. */}
      <div style={{ position: "absolute", left: LEFT.x + 30, top: LEFT.y - 82, display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ fontFamily: fonts.hand, fontSize: 40, marginRight: 6, opacity: s(0.02) }}>tools on this page:</div>
        {data.tools.map((t, i) => {
          const p = s(0.05 + i * 0.04, 10);
          const hot = t === q.call.tool ? glow : 0;
          return (
            <div key={t} style={{ transform: `scale(${p})`, fontFamily: fonts.mono, fontSize: 24, padding: "6px 16px", borderRadius: 20, border: `2.5px solid ${colors.ink}`, background: hot ? colors.accent : colors.page, color: colors.ink, boxShadow: hot ? `0 0 ${24 * hot}px ${colors.accent}` : undefined }}>
              {t}
            </div>
          );
        })}
      </div>

      {/* The chat, in handwriting: what a person sees. */}
      <ChatBubble x={COL + 60} y={170} w={600} who="You" p={s(0.14)}>find me a video editor with a timeline</ChatBubble>

      {/* Behind the scenes, in code: what the agent and the page exchange. */}
      <div style={{ position: "absolute", left: COL, top: 300, width: 660, height: 250, opacity: s(0.22) }}>
        <div style={{ position: "absolute", inset: 0, background: colors.code, color: colors.codeText, borderRadius: 6, padding: "18px 26px", fontFamily: fonts.mono, overflow: "hidden" }}>
          <div style={{ fontSize: 17, opacity: 0.65, letterSpacing: 1 }}>BEHIND THE SCENES · WEBMCP</div>
          <div style={{ fontSize: 20, marginTop: 14, whiteSpace: "nowrap" }}>
            <span style={{ color: colors.accent }}>→ </span>{call.slice(0, typed)}
          </div>
          <div style={{ marginTop: 16, opacity: Math.min(1, lift * 1.5), transform: `translateX(${(1 - lift) * -500}px)` }}>
            <div style={{ fontSize: 22 }}><span style={{ color: colors.accent }}>← </span>{`{ "total": ${q.total}, "items": [`}</div>
            {shown.map((it) => (
              <div key={it.id} style={{ fontSize: 19, marginLeft: 44, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", opacity: 0.9 }}>
                {`{ "name": `}<b>{JSON.stringify(it.name)}</b>{`, "description": ${JSON.stringify(it.description)} },`}
              </div>
            ))}
            <div style={{ fontSize: 19, marginLeft: 44, opacity: 0.6 }}>{`… ${q.total - shown.length} more ] }`}</div>
          </div>
        </div>
        <Sketch width={660} height={250}><Rough shape={{ kind: "rect", x: 0, y: 0, w: 660, h: 250 }} seed={42} strokeWidth={2.5} /></Sketch>
      </div>

      <ChatBubble x={COL} y={590} w={620} who="Agent" p={answer}>
        I found two on the list: <Link>{shown[0].name}</Link> and <Link>{shown[1].name}</Link>.
      </ChatBubble>

      {/* Notes stay above y 900: the captions own the bottom of the frame. */}
      <HandNote text={scene.note ?? ""} at={at(F, 0.8)} x={COL + 150} y={735} size={50} rotate={-2}
        arrow={{ x1: COL + 140, y1: 763, x2: COL + 60, y2: 728 }} />
      <Sketch width={1920} height={1080}>
        {glow > 0 && <Rough shape={{ kind: "line", x1: COL, y1: 400, x2: LEFT.x + 520, y2: LEFT.y - 40 }} stroke={colors.accent} strokeWidth={3} progress={glow} seed={45} />}
      </Sketch>
    </Camera>
  );
};
