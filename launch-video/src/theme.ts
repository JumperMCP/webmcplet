import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadMono } from "@remotion/google-fonts/IBMPlexMono";
import { loadFont as loadGrotesk } from "@remotion/google-fonts/SpaceGrotesk";

// Colours from the Awesome Open* site tokens (site/design/tokens.css): mist and
// white paper, dark ink, Prussian blue for code and tool surfaces. One riso-pink
// accent, used only for what the viewer should look at.
export const colors = {
  paper: "#F0F5F8", // --rs-mist
  paperShade: "#D9EEF8", // --rs-trace
  ink: "#111820", // --rs-ink
  inkSoft: "#465665", // --rs-muted
  rule: "#A9BCCB",
  accent: "#ff4f7b", // riso fluorescent pink
  accentMisprint: "rgba(255, 79, 123, 0.35)",
  page: "#FFFFFF", // --rs-paper
  code: "#0B2546", // --rs-blueprint (Prussian)
  codeText: "#F0F5F8",
  slop: "#8E9AA5",
};

export const fonts = {
  hand: loadCaveat("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily,
  mono: loadMono("normal", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily,
  title: loadGrotesk("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily,
};
