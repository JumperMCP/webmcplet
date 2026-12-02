import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import sc from "../generated/showcase.json";
import { WIN, cue } from "../scenes/layout";
import type { SceneProps } from "../types";
import { Fit, ReadmePage, github } from "./Pages";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// c01: the list as it is today, a README on GitHub. The first frame (also the
// video's thumbnail) shows the page rising from below, tilted, covering part of
// the screen; it settles, then scrolls from the banner into the entries.
export const ShowReadme: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - 14, fps, config: { damping: 18, mass: 0.9 } });
  const lives = cue(scene, "it lives", 0.55);
  const scroll = interpolate(frame, [lives - 20, scene.frames], [0, 430], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 560, zoom: 1.0 },
      { f: 24, x: 960, y: 540, zoom: 1.0 },
      { f: 60, x: 960, y: 470, zoom: 1.2 },
      { f: lives - 10, x: 960, y: 540, zoom: 1.0 },
      { f: scene.frames, x: 960, y: 560, zoom: 0.97 },
    ]}>
      <BrowserWindow {...WIN} url={github} seed={201} style={{ transform: `translateY(${(1 - enter) * 520}px) rotate(${(1 - enter) * 4}deg)`, transformOrigin: "30% 100%" }}>
        <Fit w={WIN.w} scroll={scroll}><ReadmePage /></Fit>
      </BrowserWindow>
      <HandNote text={`${sc.showcase.items} skills, one long page`} at={lives + 10} x={1200} y={60} size={52} rotate={-3} />
    </Camera>
  );
};
