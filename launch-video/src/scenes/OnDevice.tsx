import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { ListPage } from "../components/ListPage";
import { Field, Panel, ResultRow } from "../components/Panel";
import data from "../generated/data.json";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { WIN, at, cue } from "./layout";

const q = data.queries.timeline;
const shown = q.items.slice(0, 2);
const QUESTION = "which video editors have a timeline?";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Scene 9: plain Chrome, no agent. The panel's Ask tab downloads Chrome's
// on-device model once, then answers with list rows first and the model's
// words labelled, as the WebMCPlet assistant does.
export const OnDevice: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.body; // animation length; `hold` frames follow it
  const s = (f: number) => spring({ frame: frame - at(F, f), fps, config: { damping: 14 } });
  const dl = interpolate(frame, [at(F, 0.12), at(F, 0.4)], [0, 1], clamp);
  const ready = dl >= 1;
  const typed = Math.floor(interpolate(frame, [at(F, 0.42), at(F, 0.58)], [0, QUESTION.length], clamp));
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 500, zoom: 1.05 },
      { f: at(F, 0.1), x: 960, y: 330, zoom: 1.6 },
      { f: at(F, 0.4), x: 960, y: 330, zoom: 1.6 },
      { f: at(F, 0.55), x: 960, y: 520, zoom: 1.05 },
    ]}>
      <BrowserWindow {...WIN} url={data.list.pageUrl.replace("https://", "")}>
        <div style={{ position: "absolute", inset: 0, filter: "blur(2px)", opacity: 0.65 }}><ListPage /></div>
        <Panel tab="Ask" p={1}>
          <div style={{ fontSize: 19, color: colors.inkSoft }}>your browser's on-device model · Prompt API · runs on this device</div>
          {!ready ? (
            <div style={{ marginTop: 26 }}>
              <div style={{ display: "inline-block", background: colors.ink, color: colors.paper, fontFamily: fonts.title, fontWeight: 700, fontSize: 24, padding: "10px 24px", borderRadius: 0 }}>
                Download the model
              </div>
              <div style={{ marginTop: 22, height: 18, border: `2px solid ${colors.ink}`, borderRadius: 0, overflow: "hidden" }}>
                <div style={{ width: `${dl * 100}%`, height: "100%", background: colors.accent }} />
              </div>
              <div style={{ marginTop: 10, fontSize: 18, color: colors.inkSoft }}>{dl > 0 ? "downloading once" : ""}</div>
            </div>
          ) : (
            <>
              <Field style={{ marginTop: 18 }}>{QUESTION.slice(0, typed)}<span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0 }}>▌</span></Field>
              <div style={{ marginTop: 18, fontSize: 18, fontWeight: 600, opacity: s(0.6) }}>List result:</div>
              {shown.map((it, i) => <ResultRow key={it.id} name={it.name} description={it.description} p={s(0.62 + i * 0.03)} />)}
              <div style={{ marginTop: 14, fontSize: 18, fontWeight: 600, opacity: s(0.72) }}>AI response <span style={{ fontWeight: 400, color: colors.inkSoft }}>(generated)</span>:</div>
              <div style={{ fontSize: 21, marginTop: 4, opacity: s(0.74) }}>{shown[0].name} and {shown[1].name} both list timeline editing.</div>
            </>
          )}
        </Panel>
      </BrowserWindow>
      {["No agent", "No account", "No key"].map((t, i) => (
        <div key={t} style={{ position: "absolute", left: 1500 + (i % 2) * 30, top: 560 + i * 95, transform: `rotate(${-4 + (i % 2) * 6}deg) scale(${spring({ frame: frame - cue(scene, t.toLowerCase(), 0.8 + i * 0.05), fps, config: { damping: 14 } })})`,
          fontFamily: fonts.hand, fontWeight: 700, fontSize: 54, color: colors.accent, background: colors.paper, padding: "0 18px", border: `3px solid ${colors.accent}`, borderRadius: 0 }}>
          {t}
        </div>
      ))}
    </Camera>
  );
};
