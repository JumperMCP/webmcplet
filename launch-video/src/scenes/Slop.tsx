import React from "react";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { colors, fonts } from "../theme";
import type { SceneProps } from "../types";
import { Grid } from "./Heritage";
import { at } from "./layout";

// Tongue-in-cheek listicle and hype headlines. Each one shows up at most twice.
const HEADLINES = [
  "TOP 10 BEST TOOLS (2029)", "Ultimate guide to everything", "42 must-have apps!!", "Best ___ for ___",
  "You won't believe #7", "Every tool, ranked by AI", "The only list you need", "10 tools experts love",
  "Finally: ___-anything", "Open ___ replaced my SaaS", "WebMCP is dead. Here is what that means.", "This new agent is insane",
  "67 AI tools to 10x your workflow", "Stop using ___ (do this instead)", "The ___ killer is here", "I tried every app so you don't have to",
  "Unlock your productivity NOW", "25 hidden gems nobody talks about", "___ vs ___: the TRUTH", "Game-changing tools for 2027",
  "Why everyone is switching to ___", "Build a SaaS in 5 minutes", "The last ___ you'll ever need", "Free alternatives to EVERYTHING",
  "Secret tools the pros use", "Top picks (sponsored)", "AI wrote this list", "12 tools that print money",
  "Ditch ___ forever", "This changes everything", "I was wrong about DOS",
];
const N = HEADLINES.length * 2;
// Each headline twice, in an order where the two copies land far apart.
const ORDER = Array.from({ length: N }, (_, k) => (k < HEADLINES.length ? k : (k * 7) % HEADLINES.length));

// Scene 3: generic generated listicles pile in over the wall; the hand-made
// lists stay inked underneath and get circled.
export const Slop: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const F = scene.body; // animation length; `hold` frames follow it
  const clear = interpolate(frame, [at(F, 0.55), at(F, 0.72)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Camera shots={[{ f: 0, x: 960, y: 540, zoom: 1.05 }, { f: at(F, 1), x: 960, y: 540, zoom: 1.12 }]}>
      <Grid grow={0} lit={(k) => interpolate(frame, [at(F, 0.74 + random(`lit-${k}`) * 0.18), at(F, 0.77 + random(`lit-${k}`) * 0.18)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {Array.from({ length: N }, (_, k) => {
        const s = spring({ frame: frame - at(F, 0.02 + (k / N) * 0.4), fps, config: { damping: 15 } });
        const x = random(`sx-${k}`) * 1800 - 40, y = random(`sy-${k}`) * 980 - 40;
        const fromX = (random(`sfx-${k}`) - 0.5) * 3000, rot = (random(`sr-${k}`) - 0.5) * 24;
        // Slop slides away again once the point is made: the curated wall stays.
        const away = clear * (random(`sa-${k}`) > 0.5 ? 1 : -1) * 2200;
        return (
          <div key={k} style={{ position: "absolute", left: x, top: y, width: 200, height: 120, padding: 12, background: "#E3E7EA", color: colors.slop,
            fontFamily: fonts.title, fontSize: 17, filter: "blur(0.6px)", border: `1px solid ${colors.slop}`, borderRadius: 0,
            transform: `translate(${(1 - s) * fromX + away}px, 0) rotate(${rot}deg)`, opacity: s * 0.92, boxShadow: `4px 4px 0 ${colors.rule}` }}>
            {HEADLINES[ORDER[k]]}
            <div style={{ marginTop: 10, height: 6, width: "80%", background: "#C9D0D6" }} />
            <div style={{ marginTop: 8, height: 6, width: "60%", background: "#C9D0D6" }} />
          </div>
        );
      })}
      <HandNote text={scene.note ?? "deep value"} at={at(F, 0.74)} x={760} y={90} size={70} rotate={-3} />
    </Camera>
  );
};
