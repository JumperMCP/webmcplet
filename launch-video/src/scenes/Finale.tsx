import React from "react";
import { Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera, type Shot } from "../components/Camera";
import { Rough, Sketch } from "../components/Rough";
import lists from "../generated/lists.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { at } from "./layout";

type Entry = (typeof lists)["lists"][number];
const COLS = 5, CW = 340, CH = 212, GAP = 30;
const X0 = (1920 - (COLS * CW + (COLS - 1) * GAP)) / 2, Y0 = 170;
const pos = (k: number) => ({ x: X0 + (k % COLS) * (CW + GAP), y: Y0 + Math.floor(k / COLS) * (CH + GAP + 40) });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// One list as a card: the site's screenshot when captured, else a drawn stand-in.
const ListCard: React.FC<{ e: Entry; k: number }> = ({ e, k }) => {
  const shot = e.shot as { file: string } | null;
  return (
  <div style={{ position: "absolute", inset: 0, background: colors.page, overflow: "hidden", borderRadius: 0 }}>
    {shot ? (
      <Img src={staticFile(shot.file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
    ) : (
      <div style={{ padding: "18px 20px", fontFamily: fonts.mono, color: colors.ink }}>
        <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 24 }}>{e.name}</div>
        <div style={{ fontSize: 14, color: colors.inkSoft, marginTop: 6 }}>{e.items} entries</div>
        {[0, 1, 2, 3, 4].map((r) => (
          <div key={r} style={{ height: 8, marginTop: 14, width: `${55 + random(`${k}-${r}`) * 40}%`, background: colors.rule, opacity: 0.6 }} />
        ))}
      </div>
    )}
    <Sketch width={CW} height={CH}><Rough shape={{ kind: "rect", x: 0, y: 0, w: CW, h: CH }} seed={60 + k} strokeWidth={2.2} /></Sketch>
  </div>
  );
};

// What an agent says without the list's tools: a different miss for each
// visit, generic on purpose (no real product is named as a wrong answer).
const MISSES: Record<string, string> = {
  "siddhantgoel/awesome-beancount": "I couldn't read the importer table. Most people write their own CSV script for that.",
  "joewdavies/awesome-frontend-gis": "Any general 3D engine can draw point clouds. Try a popular WebGL library.",
  "serhii-londar/open-source-mac-os-apps": "The built-in backup is probably enough. I didn't see a list of apps for it.",
};
const FALLBACK = [
  "Scraped: nav · menu · edit on GitHub · contributing … no answer found.",
  "There are probably a few good options. Try searching GitHub for it.",
  "The most popular tool is usually the best choice here.",
];

// Scene 10: a wall of real lists; the camera asks three of them a real question.
export const Finale: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.frames;
  const all = lists.lists;
  const visits = (scene.visit as string[]).map((n) => all.findIndex((e) => e.name === n)).filter((k) => k >= 0);
  // Timing: wall builds 0-0.2, each visit gets an equal slice of 0.22-0.8, pull back after.
  const slice = 0.58 / Math.max(1, visits.length);
  const vStart = (v: number) => 0.22 + v * slice;
  const shots: Shot[] = [{ f: 0, x: 960, y: 520, zoom: 1 }, { f: at(F, 0.2), x: 960, y: 520, zoom: 1 }];
  visits.forEach((k, v) => {
    const p = pos(k);
    shots.push({ f: at(F, vStart(v) + 0.04), x: p.x + CW / 2 + 150, y: p.y + CH / 2 + 30, zoom: 1.8 });
    shots.push({ f: at(F, vStart(v) + slice - 0.03), x: p.x + CW / 2 + 150, y: p.y + CH / 2 + 30, zoom: 1.8 });
  });
  shots.push({ f: at(F, 0.86), x: 960, y: 520, zoom: 1 });
  const endIn = spring({ frame: frame - at(F, 0.86), fps, config: { damping: 16 } });
  return (
    <>
      <Camera shots={shots}>
        {all.map((e, k) => {
          const p = pos(k);
          const s = spring({ frame: frame - at(F, 0.01 + k * 0.011), fps, config: { damping: 14, mass: 0.7 } });
          const rot = (random(`rot-${k}`) - 0.5) * 6;
          const fromX = (random(`fx-${k}`) - 0.5) * 2400, fromY = 1300 + random(`fy-${k}`) * 400;
          const focus = visits.map((vk, v) => vk === k ? 0 : interpolate(frame, [at(F, vStart(v)), at(F, vStart(v) + 0.02), at(F, vStart(v) + slice - 0.02), at(F, vStart(v) + slice)], [0, 1, 1, 0], clamp)).reduce((a, b) => Math.max(a, b), 0);
          const stamp = spring({ frame: frame - at(F, 0.84 + k * 0.004), fps, config: { damping: 9 } });
          return (
            <div key={e.repo} style={{ position: "absolute", left: p.x, top: p.y, width: CW, height: CH,
              transform: `translate(${(1 - s) * fromX}px, ${(1 - s) * fromY}px) rotate(${rot * (2 - s)}deg)`, opacity: 1 - focus * 0.75 }}>
              <div style={{ position: "absolute", left: 10, top: 12, width: CW, height: CH, background: colors.paperShade }} />
              <ListCard e={e} k={k} />
              <div style={{ position: "absolute", top: CH + 6, left: 0, fontFamily: fonts.hand, fontSize: 26, color: colors.ink, whiteSpace: "nowrap" }}>{e.name}</div>
              {stamp > 0.01 && (
                <div style={{ position: "absolute", right: 10, bottom: 10, width: 64, height: 64, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${stamp})`, background: colors.ink, color: colors.paper, borderRadius: "50%", fontFamily: fonts.title, fontSize: 15, boxShadow: `3px 3px 0 ${colors.accent}` }}>Search</div>
              )}
            </div>
          );
        })}

        {visits.map((k, v) => {
          const e = all[k], p = pos(k), t0 = vStart(v);
          const vis = interpolate(frame, [at(F, t0), at(F, t0 + 0.02), at(F, t0 + slice - 0.02), at(F, t0 + slice)], [0, 1, 1, 0], clamp);
          if (vis <= 0) return null;
          const before = interpolate(frame, [at(F, t0 + 0.02), at(F, t0 + 0.04)], [0, 1], clamp);
          const strike = interpolate(frame, [at(F, t0 + slice * 0.45), at(F, t0 + slice * 0.55)], [0, 1], clamp);
          const after = spring({ frame: frame - at(F, t0 + slice * 0.55), fps, config: { damping: 14 } });
          const bx = p.x + CW + 24, w = 300;
          return (
            <div key={e.repo} style={{ opacity: vis }}>
              <div style={{ position: "absolute", left: bx - 12, top: p.y - 42, width: w + 24, height: 250, background: colors.paper, boxShadow: `6px 6px 0 ${colors.paperShade}` }} />
              <div style={{ position: "absolute", left: p.x, top: p.y - 30, fontFamily: fonts.mono, fontSize: 11, color: colors.paper, background: colors.inkSoft, padding: "2px 8px" }}>{scene.label}</div>
              <div style={{ position: "absolute", left: bx, top: p.y - 30, width: w, fontFamily: fonts.hand, fontSize: 22, lineHeight: 1.1, color: colors.ink }}>
                “{e.question}”
              </div>
              {/* Before: a generic scraped answer, never a named product. */}
              <div style={{ position: "absolute", left: bx, top: p.y + 30, width: w, opacity: before * (1 - after * 0.6), fontFamily: fonts.mono, fontSize: 10.5, lineHeight: 1.35, color: colors.slop, background: colors.paper, padding: "6px 8px", transform: "rotate(1deg)" }}>
                {MISSES[e.repo] ?? FALLBACK[v % FALLBACK.length]}
                <Sketch width={w + 16} height={60}>
                  <Rough shape={{ kind: "line", x1: 0, y1: 30, x2: w + 10, y2: 22 }} stroke={colors.accent} strokeWidth={3} progress={strike} seed={70 + k} />
                </Sketch>
              </div>
              {/* After: the list's own answer, from WebMCPlet's search on its README. */}
              <div style={{ position: "absolute", left: bx, top: p.y + 100, width: w, transform: `scale(${after})`, transformOrigin: "0 0", background: colors.page, padding: "8px 10px", fontFamily: fonts.mono, color: colors.ink, boxShadow: `4px 4px 0 ${colors.accent}` }}>
                <div style={{ fontSize: 10, color: colors.inkSoft }}>{e.call.tool}({JSON.stringify(e.call.args)})</div>
                <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{e.total} matches</div>
                <div style={{ fontSize: 13 }}>{e.results.slice(0, 2).map((r) => r.name).join(" · ")}</div>
              </div>
            </div>
          );
        })}
      </Camera>

      {/* End card over the wall. */}
      {endIn > 0.01 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", opacity: endIn, transform: `translateY(${(1 - endIn) * 40}px)` }}>
          <div style={{ background: colors.ink, color: colors.paper, padding: "18px 36px", fontFamily: fonts.mono, fontSize: 30, boxShadow: `8px 8px 0 ${colors.accent}`, textAlign: "center" }}>
            <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 46 }}>WebMCPlet</div>
            <div>github.com/JumperMCP/webmcplet · node build.cjs try &lt;your list&gt;</div>
          </div>
        </div>
      )}
    </>
  );
};
