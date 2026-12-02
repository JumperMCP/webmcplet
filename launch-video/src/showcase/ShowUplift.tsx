import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { CornerButton } from "../components/Panel";
import { Rough, Sketch } from "../components/Rough";
import sc from "../generated/showcase.json";
import { colors, fonts } from "../theme";
import { cue } from "../scenes/layout";
import type { SceneProps } from "../types";
import { CompanionPage, Fit, ReadmePage, github, ownPage, showcase } from "./Pages";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const L = { x: 110, y: 230, w: 560, h: 520 };
const R = { x: 860, y: 170, w: 760, h: 640 };

// What the served page adds, stamped onto it as the line names them.
const STAMPS = [
  { text: "search", x: 1450, y: 260, r: -5 },
  { text: "WebMCP tools", x: 1400, y: 430, r: 4 },
  { text: "design & UX", x: 1440, y: 600, r: -3 },
];

// The real page, captured by `npm run showcase-data -- --shots`: the "design &
// UX" beat lets the live web into the drawing. Skipped when not captured.
const SHOTS = [
  { file: (sc.shots as Record<string, string>).page, x: 820, y: 190, w: 940, r: -2, from: 0 },
  { file: (sc.shots as Record<string, string>).search, x: 1130, y: 450, w: 660, r: 2.5, from: 10 },
].filter((s) => s.file);

const Stamp: React.FC<{ text: string; x: number; y: number; r: number; p: number }> = ({ text, x, y, r, p }) =>
  p > 0.001 ? (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg) scale(${1.6 - 0.6 * p})`, opacity: Math.min(1, p * 2), background: colors.page,
      border: `4px solid ${colors.accent}`, color: colors.accent, fontFamily: fonts.title, fontWeight: 700, fontSize: 44, padding: "6px 22px", boxShadow: `8px 8px 0 ${colors.ink}`, whiteSpace: "nowrap" }}>
      + {text}
    </div>
  ) : null;

// c07: before and after. The README, the companion page with what it adds;
// then the end card with the live showcase and who made it.
export const ShowUplift: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (f: number, damping = 14) => spring({ frame: frame - f, fps, config: { damping } });
  const useful = cue(scene, "Far more useful", 0.3);
  const uplift = cue(scene, "That's the uplift", 0.55);
  const live = cue(scene, "See it live", 0.78);
  const out = sp(live - 6, 18); // before/after slides away for the end card
  const arrow = interpolate(frame, [6, 24], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - out, transform: `translateY(${-out * 120}px)` }}>
        <div style={{ position: "absolute", left: L.x, top: L.y - 70, fontFamily: fonts.hand, fontSize: 48, color: colors.inkSoft }}>before: the README</div>
        <BrowserWindow {...L} url={github} seed={311}>
          <Fit w={L.w}><ReadmePage /></Fit>
        </BrowserWindow>
        <Sketch width={1920} height={1080}>
          <Rough shape={{ kind: "path", d: `M ${L.x + L.w + 30} ${L.y + 250} L ${R.x - 30} ${L.y + 250}` }} strokeWidth={5} stroke={colors.accent} progress={arrow} seed={315} />
          {arrow >= 1 && <Rough shape={{ kind: "path", d: `M ${R.x - 54} ${L.y + 230} L ${R.x - 30} ${L.y + 250} L ${R.x - 54} ${L.y + 270}` }} strokeWidth={5} stroke={colors.accent} seed={316} roughness={0.5} />}
        </Sketch>
        <div style={{ position: "absolute", left: R.x, top: R.y - 70, fontFamily: fonts.hand, fontSize: 48, color: colors.ink }}>after: the same list, served</div>
        <BrowserWindow {...R} url={ownPage} seed={321}>
          <Fit w={R.w}><CompanionPage /></Fit>
          <CornerButton x={R.w - 96} y={R.h - 64 - 90} size={60} />
        </BrowserWindow>
        {SHOTS.map((s) => {
          const p = sp(useful + 34 + s.from, 15), away = sp(uplift + 4, 18);
          return p > 0.001 && away < 0.999 ? (
            <div key={s.file} style={{ position: "absolute", left: s.x, top: s.y, width: s.w, opacity: Math.min(1, p * 1.5) * (1 - away),
              transform: `translate(${(1 - p) * 300 + away * 400}px, ${(1 - p) * 40}px) rotate(${s.r}deg)`, border: `3px solid ${colors.ink}`, boxShadow: `14px 14px 0 ${colors.ink}`, background: colors.page }}>
              <Img src={staticFile(s.file)} style={{ display: "block", width: "100%" }} />
            </div>
          ) : null;
        })}
        {STAMPS.map((s, i) => <Stamp key={s.text} {...s} p={sp(useful + 4 + i * 12, 11)} />)}
        {SHOTS.length > 0 && (
          <div style={{ position: "absolute", left: 900, top: 870, fontFamily: fonts.hand, fontWeight: 700, fontSize: 52, color: colors.accent, transform: "rotate(-3deg)", background: colors.paper, padding: "0 14px",
            opacity: sp(useful + 44) * (1 - sp(uplift + 4, 18)) }}>the live page, today</div>
        )}
        <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", fontFamily: fonts.title, fontWeight: 700, fontSize: 40, color: colors.ink, opacity: sp(uplift) }}>
          for people <span style={{ color: colors.accent }}>and</span> their agents
        </div>
      </div>

      {/* JumperMCP: arrives with "the uplift", stays for the end card. */}
      <div style={{ position: "absolute", left: interpolate(out, [0, 1], [1700, 960 - 85]), top: interpolate(out, [0, 1], [760, 170]), width: 170, textAlign: "center", opacity: sp(uplift + 6), transform: `scale(${interpolate(out, [0, 1], [0.8, 1.2])})` }}>
        <Img src={staticFile("brand/jumper01_256.png")} style={{ width: 130 }} />
        <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 24, color: colors.ink, marginTop: -6 }}>JumperMCP</div>
      </div>

      {/* End card. */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, display: "flex", flexDirection: "column", alignItems: "center", opacity: out, transform: `translateY(${(1 - out) * 60}px)` }}>
        <div style={{ fontFamily: fonts.hand, fontSize: 60, color: colors.ink }}>see it live, on {sc.showcase.owner}'s own README</div>
        <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 26, background: colors.page, padding: "20px 34px", boxShadow: `12px 12px 0 ${colors.ink}`, border: `3px solid ${colors.ink}` }}>
          <div style={{ position: "relative", width: 64, height: 64 }}><CornerButton x={0} y={0} size={64} /></div>
          <div style={{ fontFamily: fonts.mono, fontWeight: 600, fontSize: 50, color: colors.ink }}>{showcase}</div>
        </div>
        <div style={{ marginTop: 34, fontFamily: fonts.mono, fontSize: 22, color: colors.inkSoft }}>
          Independent showcase by JumperMCP · not made or endorsed by {sc.showcase.owner}
        </div>
      </div>
    </div>
  );
};
