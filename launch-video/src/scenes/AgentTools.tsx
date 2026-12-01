import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { Bot, Person, Speech, Thought } from "../components/Personas";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { at } from "./layout";

const q = data.queries.timeline;
const shown = q.items.slice(0, 2);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Link: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ textDecoration: "underline", textDecorationColor: colors.accent, textDecorationThickness: 3, textUnderlineOffset: 6 }}>{children}</span>
);

const YOU = { x: 230, y: 640 };
const BOT = { x: 1700, y: 640 };
const TH = { x: 560, y: 250, w: 960, h: 390 }; // the agent's thinking bubble

// Scene 8: a conversation. You ask; the agent thinks (finds the page's WebMCP
// tools, calls list_find, reads the result) and answers from the list.
export const AgentTools: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.frames;
  const s = (fraction: number, damping = 14) => spring({ frame: frame - at(F, fraction), fps, config: { damping } });
  const call = `${q.call.tool}(${JSON.stringify(q.call.args)})`;
  const typed = Math.floor(interpolate(frame, [at(F, 0.3), at(F, 0.42)], [0, call.length], clamp));
  const glow = interpolate(frame, [at(F, 0.28), at(F, 0.32), at(F, 0.5), at(F, 0.55)], [0, 1, 1, 0], clamp);
  const lift = s(0.46, 16);
  const answer = s(0.66);
  const talk = (from: number) => 1 + 0.08 * Math.sin(Math.PI * interpolate(frame, [at(F, from), at(F, from + 0.05)], [0, 1], clamp));
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 520, zoom: 1 },
      { f: at(F, 0.2), x: 960, y: 520, zoom: 1 },
      { f: at(F, 0.3), x: TH.x + TH.w / 2, y: TH.y + TH.h / 2 + 20, zoom: 1.35 },
      { f: at(F, 0.58), x: TH.x + TH.w / 2, y: TH.y + TH.h / 2 + 20, zoom: 1.35 },
      { f: at(F, 0.68), x: 960, y: 520, zoom: 1 },
    ]}>
      <Person x={YOU.x} y={YOU.y} p={s(0)} pulse={talk(0.05)} label="you" />
      <Bot x={BOT.x} y={BOT.y} p={s(0.04)} pulse={talk(0.66)} label="your agent" />

      <Speech x={110} y={110} w={720} h={130} tx={YOU.x + 20} ty={YOU.y - 150} who="You" p={s(0.06)} fill={colors.paperShade}>
        find me a video editor with a timeline
      </Speech>

      {/* The agent's thinking: the page's WebMCP tools, the call, the result. */}
      <Thought {...TH} tx={BOT.x - 40} ty={BOT.y - 190} p={s(0.18)} title="thinking · WebMCP tools on the page">
        <div style={{ position: "absolute", left: 24, top: 64, display: "flex", gap: 14 }}>
          {data.tools.map((t, i) => {
            const pp = s(0.2 + i * 0.03, 10);
            const hot = t === q.call.tool ? glow : 0;
            return (
              <div key={t} style={{ transform: `scale(${pp})`, fontFamily: fonts.mono, fontSize: 22, padding: "4px 14px", border: `2.5px solid ${colors.ink}`, background: hot ? colors.accent : colors.page, color: colors.ink, boxShadow: hot ? `4px 4px 0 ${colors.ink}` : undefined }}>
                {t}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, top: 130, bottom: 24, background: colors.code, color: colors.codeText, padding: "16px 22px", fontFamily: fonts.mono, overflow: "hidden" }}>
          <div style={{ fontSize: 20, whiteSpace: "nowrap" }}>
            <span style={{ color: colors.accent }}>→ </span>{call.slice(0, typed)}
          </div>
          <div style={{ marginTop: 14, opacity: Math.min(1, lift * 1.5), transform: `translateX(${(1 - lift) * -400}px)` }}>
            <div style={{ fontSize: 20 }}><span style={{ color: colors.accent }}>← </span>{`{ "total": ${q.total}, "items": [`}</div>
            {shown.map((it) => (
              <div key={it.id} style={{ fontSize: 18, marginLeft: 40, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", opacity: 0.9 }}>
                {`{ "name": `}<b>{JSON.stringify(it.name)}</b>{`, "description": ${JSON.stringify(it.description)} },`}
              </div>
            ))}
            <div style={{ fontSize: 18, marginLeft: 40, opacity: 0.6 }}>{`… ${q.total - shown.length} more ] }`}</div>
          </div>
        </div>
      </Thought>

      <Speech x={560} y={690} w={900} h={130} tx={BOT.x - 110} ty={BOT.y - 60} who="Agent" p={answer}>
        I found two on the list: <Link>{shown[0].name}</Link> and <Link>{shown[1].name}</Link>.
      </Speech>

      <HandNote text={scene.note ?? ""} at={at(F, 0.8)} x={1060} y={130} size={48} rotate={-2} />
    </Camera>
  );
};
