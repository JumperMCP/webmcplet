// Stage: timeline. Joins script.yaml with the voice manifest into
// src/generated/timeline.json: each scene's start and length in frames, its
// voice file, and caption chunks. Scenes without a WAV get an estimated length
// (2.6 words per second plus beats), so the video previews before any voice exists.
// A scene lasts LEAD_IN + speech + `pad`, and at least `minSeconds`; that is
// its `body`, which its animations are timed against. `hold` then adds seconds
// of still picture after the body, without slowing any animation.
// Both videos are timed on every run: script.yaml (the launch video) into
// timeline.json, showcase.yaml (the maintainer video) into timeline-showcase.json.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { at, readJson, readScript, writeJson } from "./lib.mjs";
import { phrases, written } from "./phrases.mjs";

// Generated inputs are not committed: build them on a fresh checkout.
for (const [file, step] of [["data.json", "data.mjs"], ["lists.json", "lists.mjs"], ["showcase.json", "showcase-data.mjs"]]) {
  if (!fs.existsSync(at("src", "generated", file))) {
    console.log(`src/generated/${file} is missing: running scripts/${step}`);
    execFileSync("node", [at("scripts", step)], { stdio: "inherit" });
  }
}

const WORDS_PER_SECOND = 2.6;
const LEAD_IN = 0.6; // seconds of picture before the line starts: the gap between blocks
const MAX_WORDS = 16; // per caption: whole sentences where they fit, up to two lines
const manifest = readJson(at("public", "voice", "manifest.json"), {});
const words = (t) => t.split(/\s+/).filter(Boolean);

// Phrase timings: from the voice manifest, or estimated.
function timedPhrases(scene, voice, beats) {
  if (voice?.segments) return { list: voice.segments, speech: voice.seconds };
  let t = 0;
  const list = phrases(scene.vo).map((p) => {
    const s = { text: p.text, start: t, end: t + words(p.text).length / WORDS_PER_SECOND };
    t = s.end + (p.pause ? beats[p.pause] ?? p.pause : 0);
    return s;
  });
  return { list, speech: voice?.seconds ?? t };
}

// Captions: one per phrase, long phrases split into chunks timed by word share.
// Captions follow sentences, not beats: phrases are joined until a sentence
// ends or the caption would pass MAX_WORDS, so text stays up for longer stretches
// and the screen is clear in the pauses between sentences.
function captionsFor(list, fps) {
  const out = [];
  let cur = null;
  const flush = () => { if (cur) out.push(cur); cur = null; };
  for (const seg of list) {
    const w = words(seg.text);
    const from = Math.round((LEAD_IN + seg.start) * fps), to = Math.round((LEAD_IN + seg.end) * fps);
    if (cur && cur.n + w.length > MAX_WORDS) flush();
    if (w.length > MAX_WORDS) {
      const n = Math.ceil(w.length / MAX_WORDS), per = Math.ceil(w.length / n);
      for (let i = 0; i < w.length; i += per) {
        const a = seg.start + (i / w.length) * (seg.end - seg.start);
        const b = seg.start + (Math.min(w.length, i + per) / w.length) * (seg.end - seg.start);
        out.push({ text: w.slice(i, i + per).join(" "), from: Math.round((LEAD_IN + a) * fps), to: Math.round((LEAD_IN + b) * fps) });
      }
      continue;
    }
    cur = cur ? { text: `${cur.text} ${seg.text}`, from: cur.from, to, n: cur.n + w.length } : { text: seg.text, from, to, n: w.length };
    if (/[.?!…]["”']?$/.test(seg.text.trim())) flush();
  }
  flush();
  return out.map(({ text, from, to }) => ({ text, from, to }));
}

// A scene's own `caption:` replaces the spoken-line captions (for a silent
// cut): one caption as the scene starts, up for its reading time, then gone so
// the viewer watches the picture. `caption: ""` shows none.
const readFrames = (text, fps) => Math.round(Math.max(4, 1.2 + words(text).length * 0.3) * fps);
// `captionAt: "<first words of a vo phrase>"` shows it when that phrase starts instead.
const sceneCaption = (text, fps, from = 6) => (text ? [{ text, from, to: from + readFrames(text, fps) }] : []);
const captionStart = (scene, list, fps) => {
  const seg = scene.captionAt && list.find((p) => p.text.startsWith(scene.captionAt));
  return seg ? Math.round((LEAD_IN + seg.start) * fps) : 6;
};

// Each spoken phrase with its frames, for scenes that time pictures to a line (cue()).
const phrasesFor = (list, fps) => list.map((seg) => ({ text: seg.text, from: Math.round((LEAD_IN + seg.start) * fps), to: Math.round((LEAD_IN + seg.end) * fps) }));

function timeline(file, out) {
  const script = readScript(file);
  const fps = script.fps;
  const beats = { short: 0.35, long: 0.8, ...(script.voice?.beats || {}) };
  let start = 0;
  const scenes = script.scenes.map((scene) => {
    const voice = manifest[scene.id];
    // `silent: true` (script.yaml, inherited by showcase.yaml): no audio track,
    // and scenes keep the estimated pacing, so the cut is the same with or without a voice take.
    const hasWav = !script.silent && voice && fs.existsSync(at("public", voice.file));
    const { list, speech } = timedPhrases(scene, hasWav ? voice : null, beats);
    const seconds = Math.max(LEAD_IN + speech + (scene.pad ?? 0.6), scene.minSeconds ?? 0);
    const body = Math.ceil(seconds * fps);
    const frames = body + Math.round((scene.hold ?? 0) * fps);
    const entry = {
      id: scene.id, component: scene.component, from: start, frames, body,
      voice: hasWav ? voice.file : null, voiceFrom: Math.round(LEAD_IN * fps), estimated: !hasWav && !!scene.vo,
      vo: written(scene.vo), note: scene.note ?? null, picture: scene.picture ?? null,
      visit: scene.visit ?? [], label: scene.label ?? null, highlight: scene.highlight ?? null, captions: scene.caption !== undefined ? sceneCaption(scene.caption, fps, captionStart(scene, list, fps)) : captionsFor(list, fps), phrases: phrasesFor(list, fps),
    };
    start += frames;
    return entry;
  });

  const watermark = script.watermark && fs.existsSync(at("public", script.watermark)) ? script.watermark : null;
  writeJson(at("src", "generated", out), {
    generatedBy: "scripts/timeline.mjs",
    fps, width: script.width, height: script.height, frames: start, watermark, handFont: script.handFont ?? "Caveat", scenes,
  });
  console.log(`${file}: ${scenes.length} scenes, ${(start / fps).toFixed(1)} s` + (scenes.some((s) => s.estimated) ? " (some lengths estimated: run npm run voice)" : ""));
}

timeline("script.yaml", "timeline.json");
timeline("showcase.yaml", "timeline-showcase.json");
