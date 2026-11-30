// Stage: timeline. Joins script.yaml with the voice manifest into
// src/generated/timeline.json: each scene's start and length in frames, its
// voice file, and caption chunks. Scenes without a WAV get an estimated length
// (2.6 words per second), so the video previews before any voice exists.
import fs from "node:fs";
import { at, readJson, readScript, writeJson } from "./lib.mjs";

const WORDS_PER_SECOND = 2.6;
const LEAD_IN = 0.3; // seconds of picture before the line starts
const script = readScript();
const manifest = readJson(at("public", "voice", "manifest.json"), {});
const fps = script.fps;

// Caption chunks: break the line at punctuation, then at about 7 words, and time
// each chunk by its share of the words.
function chunks(text) {
  const parts = text.match(/[^.,?!]+[.,?!]?/g).map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (const p of parts) {
    const words = p.split(/\s+/);
    for (let i = 0; i < words.length; i += 7) out.push(words.slice(i, i + 7).join(" "));
  }
  return out;
}

let start = 0;
const scenes = script.scenes.map((scene) => {
  const voice = manifest[scene.id];
  const hasWav = voice && fs.existsSync(at("public", voice.file));
  const words = scene.vo.split(/\s+/).length;
  const speech = hasWav ? voice.seconds : words / WORDS_PER_SECOND;
  const frames = Math.ceil((LEAD_IN + speech + (scene.pad ?? 0.6)) * fps);
  const parts = chunks(scene.vo);
  const total = parts.reduce((n, c) => n + c.split(/\s+/).length, 0);
  let t = LEAD_IN * fps;
  const captions = parts.map((text) => {
    const len = (text.split(/\s+/).length / total) * speech * fps;
    const c = { text, from: Math.round(t), to: Math.round(t + len) };
    t += len;
    return c;
  });
  const out = {
    id: scene.id, component: scene.component, from: start, frames,
    voice: hasWav ? voice.file : null, voiceFrom: Math.round(LEAD_IN * fps), estimated: !hasWav,
    vo: scene.vo, note: scene.note ?? null, picture: scene.picture ?? null, visit: scene.visit ?? [], label: scene.label ?? null, captions,
  };
  start += frames;
  return out;
});

const watermark = script.watermark && fs.existsSync(at("public", script.watermark)) ? script.watermark : null;
writeJson(at("src", "generated", "timeline.json"), {
  generatedBy: "scripts/timeline.mjs",
  fps, width: script.width, height: script.height, frames: start, watermark, scenes,
});
console.log(`${scenes.length} scenes, ${(start / fps).toFixed(1)} s` + (scenes.some((s) => s.estimated) ? " (some lengths estimated: run npm run voice)" : ""));
