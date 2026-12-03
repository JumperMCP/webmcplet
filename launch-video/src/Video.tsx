import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Caption } from "./components/Caption";
import { Paper } from "./components/Paper";
import { Watermark } from "./components/Watermark";
import timeline from "./generated/timeline.json";
import showcaseTimeline from "./generated/timeline-showcase.json";
import { ShowAgent } from "./showcase/ShowAgent";
import { ShowCompanion } from "./showcase/ShowCompanion";
import { ShowLimits } from "./showcase/ShowLimits";
import { ShowReadme } from "./showcase/ShowReadme";
import { ShowSame } from "./showcase/ShowSame";
import { ShowLive } from "./showcase/ShowLive";
import { ShowSearch } from "./showcase/ShowSearch";
import { ShowSolution } from "./showcase/ShowSolution";
import { ShowUplift } from "./showcase/ShowUplift";
import { AgentTools } from "./scenes/AgentTools";
import { Curated } from "./scenes/Curated";
import { Finale } from "./scenes/Finale";
import { Heritage } from "./scenes/Heritage";
import { OnDevice } from "./scenes/OnDevice";
import { SearchPanel } from "./scenes/SearchPanel";
import { NoSearch } from "./scenes/NoSearch";
import { AgentGuesses } from "./scenes/AgentGuesses";
import { Slop } from "./scenes/Slop";
import { OneScript } from "./scenes/OneScript";
import { Barren } from "./scenes/Barren";
import { Brand } from "./scenes/Brand";
import { EndCard } from "./scenes/EndCard";
import { Simple } from "./scenes/Simple";
import { Placeholder } from "./scenes/Placeholder";
import type { SceneEntry, SceneProps } from "./types";

const components: Record<string, React.FC<SceneProps>> = { Curated, Heritage, Slop, NoSearch, AgentGuesses, Barren, Brand, SearchPanel, OnDevice, OneScript, AgentTools, Simple, Finale, EndCard, Placeholder,
  ShowReadme, ShowLimits, ShowSolution, ShowCompanion, ShowSame, ShowSearch, ShowAgent, ShowUplift, ShowLive };

export const SceneView: React.FC<{ scene: SceneEntry; bright?: boolean }> = ({ scene, bright = false }) => {
  const Scene = components[scene.component] ?? Placeholder;
  return (
    <Paper bright={bright}>
      <Scene scene={scene} />
      <Caption scene={scene} bright={bright} />
      {scene.voice && (
        <Sequence from={scene.voiceFrom}>
          <Audio src={staticFile(scene.voice)} />
        </Sequence>
      )}
    </Paper>
  );
};

type Film = { scenes: SceneEntry[]; watermark: string | null };

const Film: React.FC<{ film: Film; bright?: boolean }> = ({ film, bright }) => (
  <AbsoluteFill>
    {film.scenes.map((scene) => (
      <Sequence key={scene.id} from={scene.from} durationInFrames={scene.frames} name={scene.id}>
        <SceneView scene={scene} bright={bright} />
      </Sequence>
    ))}
    <Watermark src={film.watermark} />
  </AbsoluteFill>
);

export const LaunchVideo: React.FC = () => <Film film={timeline as Film} />;

/** The second video, for list maintainers: Composio's list before and after (showcase.yaml). */
export const ShowcaseVideo: React.FC = () => <Film film={showcaseTimeline as unknown as Film} bright />;
