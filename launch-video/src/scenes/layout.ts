import { BAR } from "../components/BrowserWindow";
import { HEAD, ROW } from "../components/ListPage";

// Where the main list window sits in the 1920x1080 world.
export const WIN = { x: 210, y: 150, w: 1500, h: 850 };

/** World y of the centre of page row i (with no scroll). */
export const rowY = (i: number, win = WIN) => win.y + BAR + HEAD + i * ROW + ROW / 2;

/** Fraction of the scene, as a frame number: timings scale with the voice-over. */
export const at = (frames: number, fraction: number) => Math.round(frames * fraction);

/**
 * Frame where the spoken phrase starting with `words` begins (or ends, with
 * `end`), from the scene's spoken phrases, so a picture lands on its line. Falls back
 * to a fraction of the scene when the phrase is not found.
 */
const warned = new Set<string>();
const warnOnce = (msg: string) => { if (!warned.has(msg)) { warned.add(msg); console.warn(msg); } };

export const cue = (
  scene: { body: number; phrases: { text: string; from: number; to: number }[] },
  words: string, fallback: number, end = false,
) => {
  const c = scene.phrases.find((c) => c.text.toLowerCase().startsWith(words.toLowerCase()));
  if (!c && scene.phrases.length) warnOnce(`cue "${words}" matches no vo phrase; using ${fallback} of the scene. Update the cue text in the scene file.`);
  return c ? (end ? c.to : c.from) : at(scene.body, fallback);
};
