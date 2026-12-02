import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { Tick } from "../components/HandNote";
import { Rough, Sketch } from "../components/Rough";
import sc from "../generated/showcase.json";
import { colors, fonts } from "../theme";
import { cue } from "../scenes/layout";
import type { SceneProps } from "../types";
import { CompanionPage, Fit, Illustration, ownPage } from "./Pages";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// The workflow step, as in the WebMCPlet README's GitHub Actions section, with
// this list's values. The showcase build indexes the Skills section.
const WORKFLOW = [
  "- uses: JumperMCP/webmcplet@v0.4.1",
  "  with:",
  `    title: ${sc.showcase.title}`,
  `    page-url: ${sc.showcase.ownPageUrl}`,
  "    include-sections: Skills",
];

const SET = { x: 90, y: 120, w: 820, h: 280 };
const WF = { x: 90, y: 470, w: 900, h: 360 };
const PAGE = { x: 1080, y: 150, w: 780, h: 700 };

// c03: the one-time setup. GitHub Pages switched to "GitHub Actions", then the
// WebMCPlet step in a workflow; then the loop: README change -> build -> page.
export const ShowCompanion: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pages = cue(scene, "The maintainer turns", 0.25);
  const action = cue(scene, "and adds the WebMCPlet", 0.45);
  const every = cue(scene, "Every change", 0.72);
  const setIn = spring({ frame: frame - pages + 6, fps, config: { damping: 16 } });
  const wfIn = spring({ frame: frame - action + 4, fps, config: { damping: 16 } });
  const chars = WORKFLOW.join("\n").length;
  const typed = Math.floor(interpolate(frame, [action + 8, every - 10], [0, chars], clamp));
  let left = typed;
  const lines = WORKFLOW.map((l) => { const s = l.slice(0, Math.max(0, left)); left -= l.length + 1; return s; });
  const pageIn = spring({ frame: frame - every - 6, fps, config: { damping: 15 } });
  const arrow = interpolate(frame, [every, every + 16], [0, 1], clamp);
  // The page rebuilds on each change: a pulse travels along the arrow, twice.
  const pulse = (k: number) => interpolate(frame, [every + 20 + k * 40, every + 50 + k * 40], [0, 1], clamp);
  const intro = cue(scene, "The answer", 0.02);
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 540, zoom: 1.0 },
      { f: pages, x: SET.x + SET.w / 2 + 80, y: SET.y + SET.h / 2 + 60, zoom: 1.35 },
      { f: action - 4, x: SET.x + SET.w / 2 + 80, y: SET.y + SET.h / 2 + 60, zoom: 1.35 },
      { f: action + 14, x: WF.x + WF.w / 2 + 60, y: WF.y + WF.h / 2 - 20, zoom: 1.3 },
      { f: every - 6, x: WF.x + WF.w / 2 + 60, y: WF.y + WF.h / 2 - 20, zoom: 1.3 },
      { f: every + 18, x: 960, y: 520, zoom: 1.0 },
    ]}>
      {/* Before the setup: the title card for the idea. */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: fonts.title, fontWeight: 700, fontSize: 96, color: colors.ink,
        opacity: interpolate(frame, [intro, intro + 10, pages - 14, pages - 2], [0, 1, 1, 0], clamp) }}>
        a companion page
      </div>

      {/* Repository settings, Pages: build from GitHub Actions. */}
      <div style={{ position: "absolute", left: SET.x, top: SET.y, width: SET.w, height: SET.h, opacity: setIn, transform: `translateY(${(1 - setIn) * 40}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: colors.page, boxShadow: `10px 10px 0 ${colors.ink}`, padding: "24px 34px", fontFamily: fonts.title, color: colors.ink }}>
          <div style={{ fontFamily: fonts.mono, fontSize: 20, color: colors.inkSoft }}>Settings › Pages</div>
          <div style={{ fontWeight: 700, fontSize: 36, marginTop: 14 }}>Build and deployment</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 26, fontSize: 28 }}>
            <span>Source</span>
            <span style={{ border: `2px solid ${colors.ink}`, padding: "6px 16px", fontFamily: fonts.mono, fontSize: 26, background: frame > pages + 20 ? colors.paperShade : colors.page }}>
              {frame > pages + 20 ? "GitHub Actions" : "Deploy from a branch"} ▾
            </span>
          </div>
        </div>
        <Sketch width={SET.w} height={SET.h}><Rough shape={{ kind: "rect", x: 0, y: 0, w: SET.w, h: SET.h }} strokeWidth={3} seed={231} /></Sketch>
        <div style={{ position: "absolute", right: 30, top: 22, fontFamily: fonts.hand, fontSize: 44, color: colors.accent, transform: "rotate(-4deg)", opacity: interpolate(frame, [pages + 26, pages + 36], [0, 1], clamp) }}>once</div>
      </div>
      <Tick at={pages + 24} x={SET.x + SET.w - 170} y={SET.y + SET.h - 70} scale={1.2} seed={233} />

      {/* The workflow step. */}
      <div style={{ position: "absolute", left: WF.x, top: WF.y, width: WF.w, height: WF.h, opacity: wfIn, transform: `translateY(${(1 - wfIn) * 60}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: colors.code, color: colors.codeText, padding: "28px 34px", fontFamily: fonts.mono, fontSize: 25, lineHeight: 1.75, whiteSpace: "pre", boxShadow: `10px 10px 0 ${colors.ink}` }}>
          <div style={{ opacity: 0.55 }}>{"# .github/workflows/pages.yml"}</div>
          {lines.map((l, i) => <div key={i} style={{ background: i === 0 && l ? colors.accentMisprint : undefined, display: "table" }}>{l || " "}</div>)}
        </div>
      </div>

      {/* The loop: README change -> build -> companion page. */}
      <Sketch width={1920} height={1080}>
        <Rough shape={{ kind: "path", d: `M ${WF.x + WF.w + 10} ${WF.y + 120} Q ${PAGE.x - 40} ${WF.y + 60} ${PAGE.x - 14} ${PAGE.y + 330}` }} stroke={colors.accent} strokeWidth={5} progress={arrow} seed={237} roughness={0.8} />
      </Sketch>
      {[0, 1].map((k) => pulse(k) > 0 && pulse(k) < 1 && (
        <div key={k} style={{ position: "absolute", left: interpolate(pulse(k), [0, 1], [WF.x + WF.w + 10, PAGE.x - 30]), top: interpolate(pulse(k), [0, 1], [WF.y + 100, PAGE.y + 320]) - 14, width: 28, height: 28, background: colors.accent }} />
      ))}
      <div style={{ position: "absolute", left: 520, top: WF.y - 66, fontFamily: fonts.hand, fontSize: 40, color: colors.ink, opacity: arrow }}>README changes → rebuild</div>

      <BrowserWindow {...PAGE} url={ownPage} seed={241} style={{ opacity: pageIn, transform: `scale(${0.85 + 0.15 * pageIn})`, transformOrigin: "0 50%" }}>
        <Fit w={PAGE.w}><CompanionPage /></Fit>
      </BrowserWindow>
      <Illustration x={PAGE.x + PAGE.w - 360} y={PAGE.y + PAGE.h + 26} p={pageIn} />
    </Camera>
  );
};
