import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadMono } from "@remotion/google-fonts/IBMPlexMono";
import { loadFont as loadGrotesk } from "@remotion/google-fonts/SpaceGrotesk";

// One accent, used only for what the viewer should look at.
export const colors = {
  paper: "#f2ede1",
  paperShade: "#e6dfcf",
  ink: "#1d1b18",
  inkSoft: "#5b564d",
  rule: "#b9b1a0",
  accent: "#ff4f7b", // riso fluorescent pink
  accentMisprint: "rgba(255, 79, 123, 0.35)",
  page: "#fbf9f3",
  code: "#24221f",
  codeText: "#efe9dc",
  slop: "#9c9a95",
};

export const fonts = {
  hand: loadCaveat("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily,
  mono: loadMono("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily,
  title: loadGrotesk("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily,
};
