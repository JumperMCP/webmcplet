import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { Bot, Person, Speech, Thought } from "../components/Personas";
import { Circle } from "../components/Pointer";
import sc from "../generated/showcase.json";
import { colors, fonts } from "../theme";
import { cue } from "../scenes/layout";
import type { SceneProps } from "../types";
import { CompanionPage, Fit, ownPage } from "./Pages";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const q = sc.queries.agent;
const file = (q.get?.instructions ?? "").split("/").slice(-2).join("/");

const YOU = { x: 230, y: 640 };
const BOT = { x: 1700, y: 640 };
const TH = { x: 470, y: 240, w: 1120, h: 430 };
const PANE = { x: 24, y: 62, w: 440, h: TH.h - 86 };
const CODE = { x: 488, y: 62, w: TH.w - 512, h: TH.h - 86 };

const Link: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ textDecoration: "underline", textDecorationColor: colors.accent, textDecorationThickness: 3, textUnderlineOffset: 6 }}>{children}</span>
);

// c06: you ask your agent for a skill; in its own browser it opens the
// companion page, finds the WebMCP tools, calls list_find then list_get, and
// answers with the skill's own SKILL.md. Calls and results from showcase-data.
export const ShowAgent: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (f: number, damping = 14) => spring({ frame: frame - f, fps, config: { damping } });
  const tools = cue(scene, "And their agents", 0.05);
  const ask = cue(scene, "Ask for a skill", 0.3);
  const searches = cue(scene, "The agent searches", 0.55);
  const opens = cue(scene, "and opens", 0.75);
  const call1 = `${q.find.tool}(${JSON.stringify(q.find.args)})`;
  const call2 = `${q.get?.tool}({ "id": "…/${q.find.items[0]?.id.split("/").pop()}" })`;
  const t1 = Math.floor(interpolate(frame, [searches, searches + 18], [0, call1.length], clamp));
  const t2 = Math.floor(interpolate(frame, [opens, opens + 16], [0, call2.length], clamp));
  const r1 = sp(searches + 20, 16), r2 = sp(opens + 18, 16);
  const hot = (name: string) => (name === "list_find" && frame >= searches && frame < opens) || (name === "list_get" && frame >= opens);
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 520, zoom: 1 },
      { f: searches - 8, x: 960, y: 520, zoom: 1 },
      { f: searches + 10, x: TH.x + TH.w / 2, y: TH.y + TH.h / 2 + 10, zoom: 1.3 },
      { f: opens + 22, x: TH.x + TH.w / 2, y: TH.y + TH.h / 2 + 10, zoom: 1.3 },
      { f: opens + 42, x: 960, y: 520, zoom: 1 },
    ]}>
      <Person x={YOU.x} y={YOU.y} p={sp(0)} label="you" />
      <Bot x={BOT.x} y={BOT.y} p={sp(4)} label="your agent" />

      <Speech x={110} y={70} w={900} h={130} tx={YOU.x + 20} ty={YOU.y - 150} p={sp(ask)} fill={colors.paperShade}>
        Find a skill to test a web app on <span style={{ fontFamily: fonts.mono, fontSize: 25 }}>{ownPage}</span>
      </Speech>

      <Thought {...TH} tx={BOT.x} ty={BOT.y - 200} p={sp(ask + 30)} title="thinking · in my own browser"
        trail={[{ x: BOT.x + 4, y: BOT.y - 236, r: 9 }, { x: BOT.x - 4, y: BOT.y - 310, r: 13 }, { x: BOT.x - 70, y: BOT.y - 372, r: 17 }]}>
        <BrowserWindow {...PANE} url={ownPage} seed={301} shadow={false}>
          <Fit w={PANE.w}><CompanionPage /></Fit>
        </BrowserWindow>
        <div style={{ position: "absolute", left: PANE.x + PANE.w - 236, top: PANE.y + 90, width: 220, transform: `scale(${sp(ask + 44, 10)})`, transformOrigin: "100% 0",
          background: colors.code, color: "#fff", padding: "10px 14px", fontFamily: fonts.mono, fontSize: 19, lineHeight: 1.5, boxShadow: `5px 5px 0 ${colors.accent}` }}>
          <div style={{ opacity: 0.7, fontSize: 14 }}>found: WebMCP tools</div>
          {sc.tools.map((t) => <div key={t} style={{ color: hot(t) ? colors.accent : undefined }}>{t}</div>)}
        </div>
        <div style={{ position: "absolute", left: CODE.x, top: CODE.y, width: CODE.w, height: CODE.h, background: colors.code, color: "#fff", padding: "16px 20px", fontFamily: fonts.mono, fontSize: 18, overflow: "hidden", opacity: sp(searches - 6) }}>
          <div style={{ whiteSpace: "nowrap" }}><span style={{ color: colors.accent }}>→ </span>{call1.slice(0, t1)}</div>
          <div style={{ marginTop: 8, opacity: Math.min(1, r1 * 1.5), transform: `translateX(${(1 - r1) * -200}px)` }}>
            <div><span style={{ color: colors.accent }}>← </span>{`{ "total": ${q.find.total}, "items": [`}</div>
            {q.find.items.slice(0, 2).map((it) => <div key={it.id} style={{ marginLeft: 36, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", opacity: 0.9 }}>{`{ "name": `}<b>{JSON.stringify(it.name)}</b>{" … },"}</div>)}
            <div style={{ marginLeft: 36, opacity: 0.6 }}>{"] }"}</div>
          </div>
          <div style={{ marginTop: 16, whiteSpace: "nowrap", opacity: frame >= opens ? 1 : 0 }}><span style={{ color: colors.accent }}>→ </span>{call2.slice(0, t2)}</div>
          <div style={{ marginTop: 8, opacity: Math.min(1, r2 * 1.5), transform: `translateX(${(1 - r2) * -200}px)` }}>
            <div><span style={{ color: colors.accent }}>← </span>{`{ "name": ${JSON.stringify(q.get?.name)},`}</div>
            <div style={{ marginLeft: 36, whiteSpace: "nowrap" }}>{`"instructions": "…/`}<b>{file}</b>{`" }`}</div>
          </div>
        </div>
      </Thought>

      {/* The tools the page offers, circled as the agent uses them. */}
      <Circle cx={TH.x + PANE.x + PANE.w - 126} cy={TH.y + PANE.y + 145} w={320} h={190} at={searches - 4} seed={351} />

      <Speech x={400} y={690} w={1120} h={200} tx={BOT.x - 110} ty={BOT.y - 60} p={sp(opens + 40)} fontSize={50}>
        For the stack we're working on, <Link>{q.get?.name}</Link> is the best fit. Want me to install it for this current project?
      </Speech>
      <div style={{ position: "absolute", left: 1330, top: 80, fontFamily: fonts.hand, fontSize: 40, color: colors.inkSoft, opacity: sp(tools) * (1 - sp(ask)) }}>WebMCP: tools a page offers to agents</div>
    </Camera>
  );
};
