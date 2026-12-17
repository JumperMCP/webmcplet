import timeline from "./generated/timeline.json";
import data from "./generated/data.json";

export type Timeline = typeof timeline;
export type SceneEntry = Timeline["scenes"][number];
export type ListItem = (typeof data)["queries"]["timeline"]["items"][number];

export type SceneProps = { scene: SceneEntry };
