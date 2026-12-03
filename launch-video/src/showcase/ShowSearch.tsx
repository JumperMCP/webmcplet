import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow, BAR } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { CornerButton } from "../components/Panel";
import { Click } from "../components/Pointer";
import { Rough, Sketch } from "../components/Rough";
import sc from "../generated/showcase.json";
import { colors, fonts } from "../theme";
import { WIN, cue } from "../scenes/layout";
import type { SceneProps } from "../types";
import { CompanionPage, Fit, ownPage } from "./Pages";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const q = sc.queries.visitor;
const section = sc.showcase.sections.find((s) => s.id === q.find.items[0]?.sections[0]);
// Centre of the toolbar's Search button inside the window (page at scale 1).
const SEARCH_AT = { x: 316, y: 42 };
const P = { x: 230, y: 120, w: 1040, h: 620 };

const Box: React.FC<{ children: React.ReactNode; hot?: number; style?: React.CSSProperties }> = ({ children, hot = 0, style }) => (
  <div style={{ border: `2px solid ${colors.ink}`, padding: "10px 16px", fontSize: 26, background: hot ? colors.paperShade : colors.page, boxShadow: hot ? `5px 5px 0 ${colors.accent}` : undefined, ...style }}>{children}</div>
);

// c05: the toolbar's Search button opens the panel; "testing" finds the list's
// testing skills, then the section filter narrows to where they are.
export const ShowSearch: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const visitors = cue(scene, "Visitors search", 0.35);
  const filter = cue(scene, "and filter", 0.75);
  const press = interpolate(frame, [visitors - 14, visitors - 10, visitors - 6], [0, 1, 0], clamp);
  const open = spring({ frame: frame - visitors + 4, fps, config: { damping: 16 } });
  const typed = Math.floor(interpolate(frame, [visitors + 8, visitors + 26], [0, q.query.length], clamp));
  const done = typed >= q.query.length;
  const filtered = frame >= filter + 6;
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 540, zoom: 1.0 },
      { f: visitors - 24, x: WIN.x + 420, y: WIN.y + 160, zoom: 1.8 },
      { f: visitors + 6, x: 960, y: 500, zoom: 1.0 },
    ]}>
      <BrowserWindow {...WIN} url={ownPage} seed={281}>
        <Fit w={WIN.w}><CompanionPage pressed={press} /></Fit>
        <CornerButton x={WIN.w - 120} y={WIN.h - BAR - 110} />
        <Click x={SEARCH_AT.x} y={SEARCH_AT.y} from={visitors - 34} at={visitors - 10} size={90} />
        {open > 0.01 && (
          <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, opacity: Math.min(1, open * 1.5), transform: `translateY(${(1 - open) * 50}px)` }}>
            <div style={{ position: "absolute", inset: 0, background: colors.page, boxShadow: `12px 12px 0 ${colors.ink}`, padding: "26px 36px", fontFamily: fonts.mono, color: colors.ink }}>
              <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 36 }}>{sc.showcase.title}</div>
              <div style={{ display: "flex", gap: 14, marginTop: 18 }}>
                <Box style={{ flex: 1 }}>{q.query.slice(0, typed)}<span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0 }}>▌</span></Box>
                <Box style={{ background: "rgb(0, 123, 255)", color: "#fff", fontFamily: fonts.title, fontWeight: 700 }}>Search</Box>
              </div>
              <div style={{ display: "flex", gap: 14, marginTop: 14, alignItems: "center", fontSize: 22 }}>
                <span>Section</span>
                <Box hot={filtered ? 1 : 0} style={{ fontSize: 22 }}>{filtered ? section?.title : "All sections"} ▾</Box>
              </div>
              <div style={{ marginTop: 14, fontSize: 20, fontWeight: 600, color: done ? colors.accent : colors.inkSoft }}>
                {!done ? `${sc.showcase.items} skills in ${sc.showcase.sections.length} sections` : filtered ? `${q.find.total} results in ${section?.title}` : `${q.find.total} results`}
              </div>
              {q.find.items.map((it, i) => {
                const p = spring({ frame: frame - visitors - 28 - i * 4, fps, config: { damping: 14 } });
                return (
                  <div key={it.id} style={{ padding: "10px 0", borderBottom: `1.5px solid ${colors.paperShade}`, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
                    <div style={{ fontSize: 23, fontWeight: 600, textDecoration: "underline", textDecorationColor: colors.accent, textUnderlineOffset: 5 }}>{it.name}</div>
                    <div style={{ fontSize: 18, color: colors.inkSoft, marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.description}</div>
                  </div>
                );
              })}
            </div>
            <Sketch width={P.w} height={P.h}><Rough shape={{ kind: "rect", x: 0, y: 0, w: P.w, h: P.h }} strokeWidth={3} seed={291} /></Sketch>
          </div>
        )}
      </BrowserWindow>
      <HandNote text="hosted on GitHub" at={visitors + 40} x={1280} y={40} size={50} rotate={-3} />
    </Camera>
  );
};
