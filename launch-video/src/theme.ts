// handwritten
import { loadFont as loadArchitectsDaughter } from "@remotion/google-fonts/ArchitectsDaughter";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadGochiHand } from "@remotion/google-fonts/GochiHand";
import { loadFont as loadHandlee } from "@remotion/google-fonts/Handlee";
import { loadFont as loadKalam } from "@remotion/google-fonts/Kalam";
import { loadFont as loadPatrickHand } from "@remotion/google-fonts/PatrickHand";
import { loadFont as loadShadowsIntoLight } from "@remotion/google-fonts/ShadowsIntoLight";
import { loadFont as loadYuyu } from "@remotion/google-fonts/Yuyu";
import { loadFont as loadCoveredBy } from "@remotion/google-fonts/CoveredByYourGrace";
// mono
import { loadFont as loadMono } from "@remotion/google-fonts/IBMPlexMono";
import { loadFont as loadShareTech } from "@remotion/google-fonts/ShareTechMono";
import { loadFont as loadMplus } from "@remotion/google-fonts/MPLUS1Code";
// regular text
import { loadFont as loadPatuaOne } from "@remotion/google-fonts/PatuaOne";
import { loadFont as loadGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import timeline from "./generated/timeline.json";

// The handwriting font for notes, bubbles and labels: `handFont` in script.yaml.
// To try another Google font, import its loader above and add it here.
const HAND_FONTS: Record<string, () => string> = {
  Caveat: () => loadCaveat("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily,
  Yuyu: () => loadYuyu("normal", { subsets: ["latin"] }).fontFamily, // one weight (400); bold is synthesised
  Kalam: () => loadKalam("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily,
  PatrickHand: () => loadPatrickHand("normal", { subsets: ["latin"] }).fontFamily,
  GochiHand: () => loadGochiHand("normal", { subsets: ["latin"] }).fontFamily,
  Handlee: () => loadHandlee("normal", { subsets: ["latin"] }).fontFamily,
  ShadowsIntoLight: () => loadShadowsIntoLight("normal", { subsets: ["latin"] }).fontFamily,
  ArchitectsDaughter: () => loadArchitectsDaughter("normal", { subsets: ["latin"] }).fontFamily,
  CoveredByYourGrace: () => loadCoveredBy("normal", { subsets: ["latin"] }).fontFamily,
};
const handFont = (timeline as { handFont?: string }).handFont ?? "Caveat";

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
  button: "rgb(0, 123, 255)", // WebMCPlet's own blue: the corner button and the page's Search button
  link: "rgb(0, 90, 200)", // links on a served page's toolbar
};

export const fonts = {
  hand: (HAND_FONTS[handFont] ?? HAND_FONTS.Caveat)(),
  mono: loadShareTech("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
  title: loadPatuaOne("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
};
