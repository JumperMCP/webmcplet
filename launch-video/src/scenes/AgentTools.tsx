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

const Card: React.FC<{ x: number; y: number; w: number; h: number; seed: number; dark?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, seed, dark, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>
    <div style={{ position: "absolute", inset: 0, background: dark ? colors.code : colors.page, color: dark ? colors.codeText : colors.ink, borderRadius: 6, padding: "20px 26px", fontFamily: fonts.mono, fontSize: 23, lineHeight: 1.5, overflow: "hidden" }}>{children}</div>
    <Sketch width={w} height={h}><Rough shape={{ kind: "rect", x: 0, y: 0, w, h }} seed={seed} strokeWidth={2.5} /></Sketch>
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

      {/* The agent's side. */}
      <Card x={COL} y={170} w={660} h={96} seed={41} style={{ opacity: s(0.14), transform: `translateX(${(1 - s(0.14)) * 80}px)` }}>
        <span style={{ fontFamily: fonts.hand, fontSize: 36 }}>you: </span>
        <span style={{ fontFamily: fonts.hand, fontSize: 36 }}>find me a video editor with a timeline</span>
      </Card>
      <Card x={COL} y={300} w={660} h={120} seed={42} dark style={{ opacity: s(0.24) }}>
        <div style={{ opacity: 0.6, fontSize: 18 }}>agent calls</div>
        <div style={{ whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{call.slice(0, typed)}</div>
      </Card>

      {/* The tool result lifts out of the page. */}
      <Card
        x={interpolate(lift, [0, 1], [LEFT.x + 120, COL])} y={interpolate(lift, [0, 1], [LEFT.y + 300, 480])}
        w={660} h={190} seed={43}
        style={{ opacity: Math.min(1, lift * 2), transform: `scale(${interpolate(lift, [0, 1], [0.6, 1])}) rotate(${(1 - lift) * -4}deg)`, transformOrigin: "0 0", boxShadow: `10px 12px 0 ${colors.paperShade}` }}
      >
        <div style={{ fontSize: 19, color: colors.inkSoft }}>{`{ "total": ${q.total}, "items": [`}</div>
        {shown.map((it) => (
          <div key={it.id} style={{ fontSize: 20, marginLeft: 18, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {`{ "name": `}<b>{JSON.stringify(it.name)}</b>{`, "description": ${JSON.stringify(it.description)} },`}
          </div>
        ))}
        <div style={{ fontSize: 19, color: colors.inkSoft, marginLeft: 18 }}>{`… ${q.total - shown.length} more ] }`}</div>
      </Card>

      <Card x={COL} y={700} w={660} h={130} seed={44} style={{ opacity: answer, transform: `translateY(${(1 - answer) * 40}px)` }}>
        <div style={{ fontFamily: fonts.hand, fontSize: 34, lineHeight: 1.25 }}>
          agent: Two from the list: <b>{shown[0].name}</b> and <b>{shown[1].name}</b>. Links go straight to their entries ↗
        </div>
      </Card>

      {/* Notes stay above y 900: the captions own the bottom of the frame. */}
      <HandNote text={scene.note ?? ""} at={at(F, 0.8)} x={COL + 150} y={842} size={50} rotate={-2}
        arrow={{ x1: COL + 140, y1: 870, x2: COL + 60, y2: 836 }} />
      <Sketch width={1920} height={1080}>
        {glow > 0 && <Rough shape={{ kind: "line", x1: COL, y1: 375, x2: LEFT.x + 520, y2: LEFT.y - 40 }} stroke={colors.accent} strokeWidth={3} progress={glow} seed={45} />}
      </Sketch>
    </Camera>
  );
};
