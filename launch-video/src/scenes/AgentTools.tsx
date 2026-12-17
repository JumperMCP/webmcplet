import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { ListPage } from "../components/ListPage";
import { Bot, Person, Speech, Thought } from "../components/Personas";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { cue } from "./layout";

const q = data.queries.timeline;
const shown = q.items.slice(0, 2);
const url = data.list.pageUrl.replace("https://", "");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const YOU = { x: 230, y: 640 };
const BOT = { x: 1700, y: 640 };
const TH = { x: 500, y: 250, w: 1080, h: 410 }; // the agent's thinking bubble
const PANE = { x: 24, y: 62, w: 500, h: TH.h - 86 }; // its own browser, inside the bubble
const CODE = { x: 548, y: 62, w: TH.w - 572, h: TH.h - 86 };

const Link: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ textDecoration: "underline", textDecorationColor: colors.accent, textDecorationThickness: 3, textUnderlineOffset: 6 }}>{children}</span>
);

// Scene 8: you ask your agent about a list you never open. In its thinking
// bubble the agent uses its own browser: it opens the page, finds the WebMCP
// tools, calls list_find and reads the result. Then it answers from the list.
export const AgentTools: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (f: number, damping = 14) => spring({ frame: frame - f, fps, config: { damping } });
  const visits = cue(scene, "It visits", 0.25);
  const finds = cue(scene, "finds the WebMCP", 0.38);
  const calls = cue(scene, "and calls the list", 0.5);
  const answer = cue(scene, "Your result", 0.68);
  const call = `${q.call.tool}(${JSON.stringify(q.call.args)})`;
  const typed = Math.floor(interpolate(frame, [calls, calls + 24], [0, call.length], clamp));
  const lift = sp(calls + 28, 16);
  const hot = interpolate(frame, [calls - 4, calls + 2], [0, 1], clamp);
  const typedUrl = Math.floor(interpolate(frame, [12, 40], [0, url.length], clamp));
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 520, zoom: 1 },
      { f: visits - 6, x: 960, y: 520, zoom: 1 },
      { f: visits + 14, x: TH.x + TH.w / 2, y: TH.y + TH.h / 2 + 10, zoom: 1.3 },
      { f: answer - 8, x: TH.x + TH.w / 2, y: TH.y + TH.h / 2 + 10, zoom: 1.3 },
      { f: answer + 12, x: 960, y: 520, zoom: 1 },
    ]}>
      <Person x={YOU.x} y={YOU.y} p={sp(0)} label="you" />
      <Bot x={BOT.x} y={BOT.y} p={sp(4)} label="your agent" />

      <Speech x={110} y={90} w={860} h={130} tx={YOU.x + 20} ty={YOU.y - 150} who="" p={sp(8)} fill={colors.paperShade}>
        Find me a video editor with a timeline on {url.slice(0, typedUrl)}
      </Speech>

      <Thought {...TH} tx={BOT.x - 85} ty={BOT.y - 105} p={sp(visits - 4)}
        trail={[{ x: BOT.x - 10, y: BOT.y - 215, r: 9 }, { x: BOT.x - 35, y: BOT.y - 265, r: 13 }, { x: BOT.x - 85, y: BOT.y - 305, r: 18 }]} title="thinking · in my own browser">
        <BrowserWindow {...PANE} url={url} seed={83} shadow={false}>
          <div style={{ transform: "scale(0.33)", transformOrigin: "0 0", width: "303%" }}><ListPage /></div>
        </BrowserWindow>
        {/* The tools the page registered through WebMCP. */}
        <div style={{ position: "absolute", left: PANE.x + PANE.w - 236, top: PANE.y + 70, width: 220, transform: `scale(${sp(finds, 10)})`, transformOrigin: "100% 0",
          background: colors.code, color: colors.codeText, padding: "10px 14px", fontFamily: fonts.mono, fontSize: 19, lineHeight: 1.5,
          boxShadow: hot ? `5px 5px 0 ${colors.accent}` : undefined }}>
          <div style={{ opacity: 0.7, fontSize: 14 }}>found: WebMCP tools</div>
          {data.tools.map((t) => <div key={t} style={{ color: t === q.call.tool && hot ? colors.accent : undefined }}>{t}</div>)}
        </div>
        {/* The call and what comes back: the list's own data. */}
        <div style={{ position: "absolute", left: CODE.x, top: CODE.y, width: CODE.w, height: CODE.h, background: colors.code, color: colors.codeText, padding: "16px 20px", fontFamily: fonts.mono, overflow: "hidden", opacity: sp(calls - 6) }}>
          <div style={{ fontSize: 19, whiteSpace: "nowrap" }}>
            <span style={{ color: colors.accent }}>→ </span>{call.slice(0, typed)}
          </div>
          <div style={{ marginTop: 14, opacity: Math.min(1, lift * 1.5), transform: `translateX(${(1 - lift) * -300}px)` }}>
            <div style={{ fontSize: 19 }}><span style={{ color: colors.accent }}>← </span>{`{ "total": ${q.total}, "items": [`}</div>
            {shown.map((it) => (
              <div key={it.id} style={{ fontSize: 17, marginLeft: 36, marginTop: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", opacity: 0.9 }}>
                {`{ "name": `}<b>{JSON.stringify(it.name)}</b>{`, "description": ${JSON.stringify(it.description)} },`}
              </div>
            ))}
            <div style={{ fontSize: 17, marginLeft: 36, marginTop: 4, opacity: 0.6 }}>{`… ${q.total - shown.length} more ] }`}</div>
          </div>
        </div>
      </Thought>

      <Speech x={540} y={700} w={900} h={200} tx={BOT.x - 110} ty={BOT.y - 60} who="" p={sp(answer)}>
        Four hits in total on this list. For our project, I recommend <Link>{shown[0].name}</Link> or <Link>{shown[1].name}</Link>. Both support arranging clips along a horizontal load-bearing time axis.
      </Speech>

      {scene.note && <HandNote text={scene.note} at={answer + 24} x={1120} y={120} size={48} rotate={-2} />}
    </Camera>
  );
};
