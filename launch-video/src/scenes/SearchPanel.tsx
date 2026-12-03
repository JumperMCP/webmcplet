import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow, BAR } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { ListPage } from "../components/ListPage";
import { CornerButton, Field, Panel, ResultRow, SEARCH_BTN } from "../components/Panel";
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
  // A mock mouse: it glides onto the button, clicks, and leaves as the panel opens.
  const c = SEARCH_BTN / 2;
  const glide = interpolate(frame, [at(F, 0.02), at(F, 0.1)], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const mx = btn.x + c + (1 - glide) * 190, my = btn.y + c + (1 - glide) * 150;
  const cursorOut = interpolate(frame, [at(F, 0.16), at(F, 0.2)], [1, 0], clamp);
  const ripple = interpolate(frame, [at(F, 0.11), at(F, 0.19)], [0, 1], clamp);
  return (
    <Camera shots={[
      { f: 0, x: WIN.x + btn.x - 80, y: WIN.y + BAR + btn.y - 40, zoom: 1.8 },
      { f: at(F, 0.14), x: WIN.x + btn.x - 80, y: WIN.y + BAR + btn.y - 40, zoom: 1.8 },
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
        {/* The click: a pink ring spreads from the button, then the pointer. */}
        {ripple > 0 && ripple < 1 && (
          <div style={{ position: "absolute", left: btn.x + c, top: btn.y + c, width: SEARCH_BTN * 2.2, height: SEARCH_BTN * 2.2, transform: `translate(-50%, -50%) scale(${0.4 + ripple * 0.8})`,
            border: `4px solid ${colors.accent}`, borderRadius: "50%", opacity: 1 - ripple }} />
        )}
        {cursorOut > 0 && (
          <svg width={44} height={58} viewBox="0 0 22 29" style={{ position: "absolute", left: mx - 4, top: my - 2, opacity: cursorOut,
            transform: `scale(${1 - press * 0.15})`, transformOrigin: "4px 2px", filter: `drop-shadow(3px 3px 0 ${colors.ink})` }}>
            <path d="M2 1 L2 23 L7.5 17.5 L11 26 L14.5 24.5 L11 16 L18.5 16 Z" fill="#fff" stroke={colors.ink} strokeWidth={1.6} strokeLinejoin="round" />
          </svg>
        )}
      </BrowserWindow>
      <HandNote text="accurate search results " at={at(F, 0.62)} x={1160} y={30} size={52} rotate={-3} />
      <div style={{ position: "absolute", left: 1400, top: 72, fontFamily: fonts.hand, fontSize: 34, color: colors.inkSoft, opacity: interpolate(frame, [at(F, 0.68), at(F, 0.74)], [0, 1], clamp) }}>
        &nbsp;browser search found {q.pagePhraseMatches}
      </div>
    </Camera>
  );
};
