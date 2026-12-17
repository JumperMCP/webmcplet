import React from "react";
import { Composition, Folder } from "remotion";
import timeline from "./generated/timeline.json";
import showcase from "./generated/timeline-showcase.json";
import { Contact, contactSize } from "./Contact";
import type { SceneEntry } from "./types";
import { LaunchVideo, SceneView, ShowcaseVideo } from "./Video";

const { fps, width, height } = timeline;

export const Root: React.FC = () => (
  <>
    <Composition id="LaunchVideo" component={LaunchVideo} durationInFrames={timeline.frames} fps={fps} width={width} height={height} />
    <Composition id="Contact" component={Contact} defaultProps={{ at: 0.8 }} durationInFrames={Math.max(...timeline.scenes.map((s) => s.frames))} fps={fps} {...contactSize} />
    <Composition id="ShowcaseVideo" component={ShowcaseVideo} durationInFrames={showcase.frames} fps={fps} width={width} height={height} />
    <Folder name="ShowcaseScenes">
      {(showcase.scenes as unknown as SceneEntry[]).map((scene) => (
        <Composition key={scene.id} id={scene.id} component={SceneView} defaultProps={{ scene, bright: true }} durationInFrames={scene.frames} fps={fps} width={width} height={height} />
      ))}
    </Folder>
    <Folder name="Scenes">
      {timeline.scenes.map((scene) => (
        <Composition key={scene.id} id={scene.id} component={SceneView} defaultProps={{ scene }} durationInFrames={scene.frames} fps={fps} width={width} height={height} />
      ))}
    </Folder>
  </>
);
