import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { ListPage } from "../components/ListPage";
import { Bot, Person, Speech, Thought } from "../components/Personas";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { at } from "./layout";

const q = data.queries.timeline;
const url = data.list.pageUrl.replace("https://", "");
const YOU = { x: 230, y: 640 };
const BOT = { x: 1700, y: 640 };
const TH = { x: 560, y: 230, w: 960, h: 430 };
const PANE = { x: 24, y: 60, w: TH.w - 48, h: TH.h - 84 };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Scene 8b: your own agent, given only the address, uses its own browser as a
// tool: in its thinking bubble it opens the list, finds the WebMCP tools and
// calls one, then answers you. No real product is depicted.
export const AgentBrowser: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.frames;
  const s = (f: number, damping = 14) => spring({ frame: frame - at(F, f), fps, config: { damping } });
  const typed = Math.floor(interpolate(frame, [at(F, 0.06), at(F, 0.2)], [0, url.length], clamp));
  const tools = s(0.36, 10);
  const calling = interpolate(frame, [at(F, 0.48), at(F, 0.54)], [0, 1], clamp);
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 520, zoom: 1 },
      { f: at(F, 0.24), x: 960, y: 520, zoom: 1 },
      { f: at(F, 0.34), x: TH.x + TH.w / 2, y: TH.y + TH.h / 2, zoom: 1.3 },
      { f: at(F, 0.58), x: TH.x + TH.w / 2, y: TH.y + TH.h / 2, zoom: 1.3 },
      { f: at(F, 0.68), x: 960, y: 520, zoom: 1 },
    ]}>
      <Person x={YOU.x} y={YOU.y} p={s(0)} label="you" />
      <Bot x={BOT.x} y={BOT.y} p={s(0.03)} label="your agent" />

      <Speech x={110} y={90} w={760} h={130} tx={YOU.x + 20} ty={YOU.y - 150} who="You" p={s(0.05)} fill={colors.paperShade}>
        a video editor with a timeline, from <span style={{ fontFamily: fonts.mono, fontSize: 26 }}>{url.slice(0, typed)}</span>
      </Speech>

      {/* The agent's own browser, inside its thinking: a tool it uses on its own. */}
      <Thought {...TH} tx={BOT.x - 40} ty={BOT.y - 190} p={s(0.22)} title="thinking · in my own browser">
        <BrowserWindow {...PANE} url={url} seed={83} shadow={false}>
          <div style={{ transform: "scale(0.6)", transformOrigin: "0 0", width: "166%" }}><ListPage /></div>
        </BrowserWindow>
        <div style={{ position: "absolute", left: PANE.x + PANE.w - 340, top: PANE.y + 74, transform: `scale(${tools})`, transformOrigin: "100% 0",
          background: colors.code, color: colors.codeText, padding: "10px 16px", fontFamily: fonts.mono, fontSize: 20, lineHeight: 1.5,
          boxShadow: calling ? `6px 6px 0 ${colors.accent}` : undefined }}>
          <div style={{ opacity: 0.7, fontSize: 15 }}>found: WebMCP tools</div>
          {data.tools.map((t) => (
            <div key={t} style={{ color: t === q.call.tool && calling ? colors.accent : undefined }}>{t === q.call.tool && calling ? `→ ${t}()` : t}</div>
          ))}
        </div>
      </Thought>

      <Speech x={560} y={710} w={900} h={130} tx={BOT.x - 110} ty={BOT.y - 60} who="Agent" p={s(0.64)}>
        From the list: <b>{q.items[0].name}</b> and <b>{q.items[1].name}</b>.
      </Speech>
    </Camera>
  );
};
