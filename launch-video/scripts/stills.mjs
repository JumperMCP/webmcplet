// Stage: stills. One PNG per scene and a contact sheet, for review before a
// full render: out/stills/<nn>-<scene>.png and out/stills/contact.png.
//
//   npm run stills                 # each scene at 80% of its length
//   npm run stills -- --at 0.5     # another moment
//
// The showcase video's scenes go to out/stills/showcase/ (no contact sheet).
//
// Set REMOTION_BROWSER to a Chrome binary to skip Remotion's own download.
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { at, readJson } from "./lib.mjs";

const i = process.argv.indexOf("--at");
const fraction = i > 0 ? Number(process.argv[i + 1]) : 0.8;
const browserExecutable = process.env.REMOTION_BROWSER || null;
const timeline = readJson(at("src", "generated", "timeline.json"));
const dir = at("out", "stills");
fs.mkdirSync(dir, { recursive: true });

const serveUrl = await bundle({ entryPoint: at("src", "index.ts"), publicDir: at("public") });
const files = [];
for (const [n, scene] of timeline.scenes.entries()) {
  const composition = await selectComposition({ serveUrl, id: scene.id, browserExecutable });
  const output = `${dir}/${String(n + 1).padStart(2, "0")}-${scene.id}.png`;
  await renderStill({ serveUrl, composition, output, frame: Math.floor(scene.frames * fraction), browserExecutable });
  files.push(output);
  console.log("wrote " + output.slice(at().length + 1));
}

const showcase = readJson(at("src", "generated", "timeline-showcase.json"));
fs.mkdirSync(`${dir}/showcase`, { recursive: true });
for (const [n, scene] of showcase.scenes.entries()) {
  const composition = await selectComposition({ serveUrl, id: scene.id, browserExecutable });
  const output = `${dir}/showcase/${String(n + 1).padStart(2, "0")}-${scene.id}.png`;
  await renderStill({ serveUrl, composition, output, frame: Math.floor(scene.frames * fraction), browserExecutable });
  console.log("wrote " + output.slice(at().length + 1));
}

// Contact sheet: every scene at the same moment, five a row.
const contact = await selectComposition({ serveUrl, id: "Contact", inputProps: { at: fraction }, browserExecutable });
await renderStill({ serveUrl, composition: contact, output: `${dir}/contact.png`, inputProps: { at: fraction }, browserExecutable });
console.log("wrote out/stills/contact.png");
