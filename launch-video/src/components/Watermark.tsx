import React from "react";
import { Img, staticFile } from "remotion";

export const Watermark: React.FC<{ src: string | null }> = ({ src }) =>
  src ? <Img src={staticFile(src)} style={{ position: "absolute", right: 36, top: 30, width: 72, opacity: 0.55, filter: "grayscale(0.3)" }} /> : null;
