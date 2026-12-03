import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { colors } from "../theme";

// Cool mist paper with print grain. The grain's seed changes every 2 frames so
// the surface lives a little, like film or a photocopy. `bright` (the showcase
// video) keeps the grain and vignette faint, so white pages stay white.
export const Paper: React.FC<{ children?: React.ReactNode; bright?: boolean }> = ({ children, bright = false }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 8;
  return (
    <AbsoluteFill style={{ backgroundColor: colors.paper }}>
      {children}
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "multiply", opacity: bright ? 0.14 : 0.5 }}>
        <svg width="100%" height="100%">
          <filter id={`grain-${seed}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.18  0 0 0 0 0.26  0 0 0 0 0.36  0 0 0 0.45 0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse at center, transparent 55%, rgba(11,37,70,${bright ? 0.04 : 0.14}) 100%)` }} />
    </AbsoluteFill>
  );
};
