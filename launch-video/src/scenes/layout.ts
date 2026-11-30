import { BAR } from "../components/BrowserWindow";
import { HEAD, ROW } from "../components/ListPage";

// Where the main list window sits in the 1920x1080 world.
export const WIN = { x: 210, y: 150, w: 1500, h: 850 };

/** World y of the centre of page row i (with no scroll). */
export const rowY = (i: number, win = WIN) => win.y + BAR + HEAD + i * ROW + ROW / 2;

/** Fraction of the scene, as a frame number: timings scale with the voice-over. */
export const at = (frames: number, fraction: number) => Math.round(frames * fraction);
