import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow, BAR } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { ListPage } from "../components/ListPage";
import { CornerButton, Field, Panel, ResultRow } from "../components/Panel";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { WIN, at } from "./layout";

const q = data.queries.timeline;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Scene 7: the corner button opens the panel; the query finds the entries
// Cmd+F could not. Results are WebMCPlet's own, from npm run data.
export const SearchPanel: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.body; // animation length; `hold` frames follow it
  const press = interpolate(frame, [at(F, 0.1), at(F, 0.13), at(F, 0.16)], [0, 1, 0], clamp);
  const open = spring({ frame: frame - at(F, 0.15), fps, config: { damping: 16 } });
  const typed = Math.floor(interpolate(frame, [at(F, 0.25), at(F, 0.5)], [0, q.query.length], clamp));
  const words = q.query.slice(0, typed).trim().split(/\s+/).length;
  const done = typed >= q.query.length;
  const btn = { x: WIN.w - 120, y: WIN.h - BAR - 110 };
  return (
    <Camera shots={[
      { f: 0, x: WIN.x + btn.x - 80, y: WIN.y + BAR + btn.y - 40, zoom: 1.8 },
      { f: at(F, 0.18), x: 960, y: 560, zoom: 1.0 },
      { f: at(F, 0.55), x: 960, y: 560, zoom: 1.0 },
      { f: at(F, 0.9), x: 960, y: 560, zoom: 1.03 },
    ]}>
      <BrowserWindow {...WIN} url={data.list.pageUrl.replace("https://", "")}>
        <div style={{ position: "absolute", inset: 0, filter: `blur(${open * 2}px)`, opacity: 1 - open * 0.35 }}><ListPage /></div>
        <CornerButton x={btn.x} y={btn.y} pressed={press} />
        <Panel tab="Search" p={open}>
          <div style={{ display: "flex", gap: 14 }}>
            <Field style={{ flex: 1 }}>{q.query.slice(0, typed)}<span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0 }}>▌</span></Field>
            <Field style={{ fontSize: 20, display: "flex", alignItems: "center" }}>Section: All ▾</Field>
          </div>
          <div style={{ marginTop: 16, fontSize: 19, color: done ? colors.accent : colors.inkSoft, fontWeight: 600 }}>
            {typed === 0 ? `${data.list.items} items` : done ? `${q.total} results` : `searching ${words} word${words > 1 ? "s" : ""}…`}
          </div>
          {q.items.map((it, i) => (
            <ResultRow key={it.id} name={it.name} description={it.description}
              p={spring({ frame: frame - at(F, 0.5 + i * 0.03), fps, config: { damping: 14 } })} />
          ))}
        </Panel>
      </BrowserWindow>
      <HandNote text="accurate search results " at={at(F, 0.62)} x={1160} y={30} size={52} rotate={-3} />
      <div style={{ position: "absolute", left: 1500, top: 52, fontFamily: fonts.hand, fontSize: 34, color: colors.inkSoft, opacity: interpolate(frame, [at(F, 0.68), at(F, 0.74)], [0, 1], clamp) }}>
        &nbsp;browser search found {q.pagePhraseMatches}
      </div>
    </Camera>
  );
};
