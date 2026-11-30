import React from "react";
import { random } from "remotion";
import { colors, fonts } from "../theme";
import { Rough, Sketch } from "./Rough";

// Topics for the anonymous lists in the heritage grid. Generic on purpose:
// these stand for "every topic", not for particular lists.
const TOPICS = ["python", "go", "self-hosted", "fonts", "maps", "rust", "sourdough", "synths", "privacy", "shell",
  "datasets", "typography", "games", "security", "react", "nix", "linguistics", "astronomy", "knitting", "docker",
  "music", "ruby", "chess", "math", "biology", "design", "museums", "lidar", "home lab", "podcasts"];

export const topic = (k: number) => TOPICS[Math.floor(random(`topic-${k}`) * TOPICS.length)];

/** A tiny hand-drawn Awesome List: title and a few entry lines. */
export const MiniList: React.FC<{ k: number; w: number; h: number; title?: string; ink?: string }> = ({ k, w, h, title, ink = colors.ink }) => (
  <div style={{ position: "absolute", inset: 0, background: colors.page }}>
    <div style={{ position: "absolute", left: w * 0.08, top: h * 0.1, fontFamily: fonts.title, fontWeight: 700, fontSize: Math.max(8, w * 0.085), color: ink, whiteSpace: "nowrap" }}>
      {title ?? `awesome-${topic(k)}`}
    </div>
    {[0, 1, 2, 3, 4].map((r) => (
      <div key={r} style={{ position: "absolute", left: w * 0.08, top: h * (0.36 + r * 0.12), height: Math.max(2, h * 0.04), width: `${45 + random(`${k}-l${r}`) * 45}%`, background: colors.rule }} />
    ))}
    <Sketch width={w} height={h}><Rough shape={{ kind: "rect", x: 0, y: 0, w, h }} seed={200 + (k % 50)} strokeWidth={Math.max(1.2, w / 140)} stroke={ink} /></Sketch>
  </div>
);
