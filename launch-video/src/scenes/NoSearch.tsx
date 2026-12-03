import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { ListPage, SECTION_H } from "../components/ListPage";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { WIN, at } from "./layout";

const q = data.queries.timeline;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Scene 4: the browser's own find bar gets nothing for a real question, then
// the page scrolls on and on. The match count is counted in the README.
export const NoSearch: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.body; // animation length; `hold` frames follow it
  const bar = spring({ frame: frame - at(F, 0.05), fps, config: { damping: 16 } });
  const typed = Math.floor(interpolate(frame, [at(F, 0.1), at(F, 0.35)], [0, q.query.length], clamp));
  const none = typed >= q.query.length;
  const total = (data.list.sections.length - 1) * SECTION_H;
  const scroll = interpolate(frame, [at(F, 0.5), at(F, 0.95)], [0, total], { ...clamp, easing: (t) => t * t });
  const speed = interpolate(frame, [at(F, 0.5), at(F, 0.95)], [0, 1], clamp);
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 560, zoom: 1 },
      { f: at(F, 0.12), x: WIN.x + WIN.w - 330, y: WIN.y + 130, zoom: 1.8 },
      { f: at(F, 0.45), x: WIN.x + WIN.w - 330, y: WIN.y + 130, zoom: 1.8 },
      { f: at(F, 0.58), x: 960, y: 560, zoom: 1 },
    ]}>
      <BrowserWindow {...WIN} url={data.list.pageUrl.replace("https://", "")}>
        <div style={{ position: "absolute", inset: 0, filter: `blur(${speed * 3}px)` }}>
          <ListPage more scroll={scroll} />
        </div>
        {/* The browser's find bar. */}
        <div style={{ position: "absolute", right: 30, top: 14, width: 560, height: 64, transform: `translateY(${(1 - bar) * -90}px)`,
          background: colors.page, border: `2.5px solid ${colors.ink}`, borderRadius: 0, display: "flex", alignItems: "center", padding: "0 18px",
          fontFamily: fonts.mono, fontSize: 24, color: colors.ink, boxShadow: `6px 6px 0 ${colors.ink}` }}>
          <span style={{ flex: 1 }}>{q.query.slice(0, typed)}<span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0 }}>▌</span></span>
          <span style={{ color: none ? colors.accent : colors.inkSoft, fontWeight: none ? 600 : 400 }}>{none ? `${q.pagePhraseMatches} of ${q.pagePhraseMatches}` : ""}</span>
        </div>
      </BrowserWindow>
      {speed > 0 && (
        <div style={{ position: "absolute", right: 60, top: 520, fontFamily: fonts.hand, fontSize: 60, color: colors.inkSoft, opacity: Math.min(1, speed * 3) }}>
          ↓ ↓ ↓
        </div>
      )}
    </Camera>
  );
};
