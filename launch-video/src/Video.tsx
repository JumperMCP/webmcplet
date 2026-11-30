import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Caption } from "./components/Caption";
import { Paper } from "./components/Paper";
import { Watermark } from "./components/Watermark";
import timeline from "./generated/timeline.json";
import { AgentBrowser } from "./scenes/AgentBrowser";
import { AgentTools } from "./scenes/AgentTools";
import { Curated } from "./scenes/Curated";
import { Finale } from "./scenes/Finale";
import { OneScript } from "./scenes/OneScript";
import { Placeholder } from "./scenes/Placeholder";
import type { SceneEntry, SceneProps } from "./types";

const components: Record<string, React.FC<SceneProps>> = { Curated, OneScript, AgentTools, AgentBrowser, Finale, Placeholder };

export const SceneView: React.FC<{ scene: SceneEntry }> = ({ scene }) => {
  const Scene = components[scene.component] ?? Placeholder;
  return (
    <Paper>
      <Scene scene={scene} />
      <Caption scene={scene} />
      {scene.voice && (
        <Sequence from={scene.voiceFrom}>
          <Audio src={staticFile(scene.voice)} />
        </Sequence>
      )}
    </Paper>
  );
};

export const LaunchVideo: React.FC = () => (
  <AbsoluteFill>
    {timeline.scenes.map((scene) => (
      <Sequence key={scene.id} from={scene.from} durationInFrames={scene.frames} name={scene.id}>
        <SceneView scene={scene} />
      </Sequence>
    ))}
    <Watermark src={timeline.watermark} />
  </AbsoluteFill>
);
