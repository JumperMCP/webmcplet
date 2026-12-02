import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { BrowserWindow } from "../components/BrowserWindow";
import { Camera } from "../components/Camera";
import { HandNote } from "../components/HandNote";
import sc from "../generated/showcase.json";
import { WIN, cue } from "../scenes/layout";
import type { SceneProps } from "../types";
import { Fit, ReadmePage, github } from "./Pages";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// c01: the list as it is today, a README on GitHub. The page scrolls down from
// the banner into the entries.
export const ShowReadme: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const lives = cue(scene, "it lives", 0.55);
  const scroll = interpolate(frame, [lives - 20, scene.frames], [0, 430], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  return (
    <Camera shots={[
      { f: 0, x: 960, y: 470, zoom: 1.25 },
      { f: lives - 10, x: 960, y: 540, zoom: 1.0 },
      { f: scene.frames, x: 960, y: 560, zoom: 0.97 },
    ]}>
      <BrowserWindow {...WIN} url={github} seed={201}>
        <Fit w={WIN.w} scroll={scroll}><ReadmePage /></Fit>
      </BrowserWindow>
      <HandNote text={`${sc.showcase.items} skills, one long page`} at={lives + 10} x={1200} y={60} size={52} rotate={-3} />
    </Camera>
  );
};
