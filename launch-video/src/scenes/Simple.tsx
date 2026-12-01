import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { Bot, Person, Speech, Thought } from "../components/Personas";
import lists from "../generated/lists.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { cue } from "./layout";

// A second, unrelated list, so the point is not about video editors.
const e = lists.lists.find((l) => l.repo.includes("microbit") || l.name.includes("micro:bit")) ?? lists.lists[0];
const YOU = { x: 330, y: 640 };
const BOT = { x: 1600, y: 640 };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Scene 8c: the beat that lets it land. One more question to one more list,
// answered from the list. Then the agent steps away and the person wonders:
// what if there is no agent? (The segue into the on-device model.)
export const Simple: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (f: number) => spring({ frame: frame - f, fps, config: { damping: 14 } });
  const ask = cue(scene, "Ask", 0.2);
  const reply = cue(scene, "get the picks", 0.4);
  const but = cue(scene, "But", 0.7);
  const away = interpolate(frame, [but, but + 12], [0, 1], clamp);
  const names = e.results.slice(0, 2).map((r) => r.name);
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 520, zoom: 1.05 },
      { f: but - 4, x: 960, y: 520, zoom: 1 },
      { f: but + 20, x: YOU.x + 420, y: 470, zoom: 1.35 },
    ]}>
      <Person x={YOU.x} y={YOU.y} p={sp(0)} label="you" />
      <Bot x={BOT.x} y={BOT.y} p={sp(4) * (1 - away)} label="your agent" />

      <div style={{ opacity: 1 - away }}>
        <Speech x={200} y={120} w={980} h={130} tx={YOU.x + 20} ty={YOU.y - 150} who="You" p={sp(ask)} fill={colors.paperShade}>
          {e.question.replace(/\.$/, "")} <span style={{ fontFamily: fonts.mono, fontSize: 24, color: colors.inkSoft }}>({e.name})</span>
        </Speech>
        <Speech x={700} y={320} w={780} h={180} tx={BOT.x - 110} ty={BOT.y - 40} who="Agent" p={sp(reply)}>
          From the list: <b>{names[0]}</b>{names[1] ? <> and <b>{names[1]}</b></> : null}.
        </Speech>
        <HandNote text="that simple." at={reply + 20} x={760} y={560} size={80} rotate={-4} />
      </div>

      <Thought x={YOU.x + 200} y={190} w={760} h={170} tx={YOU.x + 60} ty={YOU.y - 150} p={sp(but + 10)}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.hand, fontSize: 60, color: colors.ink }}>
          I don't have an agent… :(
        </div>
      </Thought>
    </Camera>
  );
};
