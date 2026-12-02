import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import { Rough, Sketch } from "../components/Rough";
import { colors } from "../theme";
import { cue } from "../scenes/layout";
import type { SceneProps } from "../types";
import { CompanionPage, Fit, Illustration, ReadmePage, github, ownPage } from "./Pages";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const L = { x: 70, y: 150, w: 860, h: 800 };
const R = { x: 990, y: 150, w: 860, h: 800 };

// c04: the README gains one link to its page; side by side, the two match:
// same banner, same sections, same links, marked in both as they are named.
export const ShowSame: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const link = cue(scene, "Then they link", 0.05);
  const glance = cue(scene, "At first glance", 0.35);
  const fade = (f: number) => interpolate(frame, [f, f + 10], [0, 1], clamp);
  const marks = { banner: fade(cue(scene, "Same banner", 0.55)), sections: fade(cue(scene, "same sections", 0.7)), links: fade(cue(scene, "same links", 0.82)) };
  const linkLine = interpolate(frame, [link + 6, link + 20], [0, 1], clamp);
  const arrow = interpolate(frame, [link + 26, link + 44], [0, 1], clamp);
  // Where the new README line sits in the world (page scaled 860/1500).
  const k = L.w / 1500;
  const lx = L.x + 750 * k + 150, ly = L.y + 64 + (78 + 40 + 22 + 50 + 34 + 70 + 50) * k;
  return (
    <Camera shots={[
      { f: 0, x: L.x + L.w / 2, y: 420, zoom: 1.5 },
      { f: link + 30, x: L.x + L.w / 2 + 120, y: 420, zoom: 1.3 },
      { f: glance, x: 960, y: 540, zoom: 1.0 },
    ]}>
      <BrowserWindow {...L} url={github} seed={251}>
        <Fit w={L.w}><ReadmePage marks={marks} linkLine={linkLine} /></Fit>
      </BrowserWindow>
      <BrowserWindow {...R} url={ownPage} seed={261}>
        <Fit w={R.w}><CompanionPage marks={marks} /></Fit>
      </BrowserWindow>
      <Sketch width={1920} height={1080}>
        <Rough shape={{ kind: "path", d: `M ${lx} ${ly} Q ${(lx + R.x) / 2 + 60} ${ly - 160} ${R.x + 40} ${R.y + 20}` }} stroke={colors.accent} strokeWidth={5} progress={arrow} seed={271} roughness={0.8} />
      </Sketch>
      <Illustration x={R.x} y={R.y - 56} p={fade(glance)} />
      <HandNote text={scene.note ?? ""} at={cue(scene, "same links", 0.85, true) + 6} x={640} y={40} size={56} rotate={-2} />
    </Camera>
  );
};
