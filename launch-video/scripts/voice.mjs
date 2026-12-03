// Stage: voice. Speaks each scene's `vo` line and writes public/voice/<scene>.wav
// plus public/voice/manifest.json.
//
//   npm run voice                          # both videos, changed phrases only
//   npm run voice -- --all                 # both videos, every phrase again
//   npm run voice -- --script showcase.yaml  # one video only
//
// Beats: in `vo`, " / " is a short pause and " // " a long one (lengths in
// script.yaml `voice.beats`); " /1.5/ " is a pause of exactly 1.5 s. Each phrase between beats is spoken on its own and
// the phrases are joined with exact silence, so pauses land where the script
// says, not where the model guesses. Each phrase is cached by its text and
// settings in .cache/voice/, so editing one phrase re-speaks only that phrase.
//
// Pronunciation: `voice.pronounce` maps written words to how they are spoken
// (WebMCPlet -> "Web M C P-let"); captions keep the written form.
//
// Engines (script.yaml `voice.engine`):
//   chatterbox  a Chatterbox TTS Server (default http://127.0.0.1:5801), voice
//               cloned from `reference`; `exaggeration`, `cfg_weight` and
//               `temperature` calibrate delivery, per line too (scene `voice:`)
//   kokoro      Kokoro (Apache-2.0) inside Node; `name` is a Kokoro voice id
//
// Polish (script.yaml `voice.polish`): an ffmpeg pass on each finished line,
// rumble cut, a dip in the boxy low mids, presence and air lifts, then loudness
// normalisation. A stopgap for a muffled reference recording. Changing it
// re-filters the lines without re-speaking them (phrases stay cached).
//
// To use a recording for a scene, save it as public/voice/<scene>.wav and set
// `recorded: true` on that scene; this script then leaves it alone.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { at, readJson, readScript, scripts, sha256, writeJson } from "./lib.mjs";
import { phrases, spoken } from "./phrases.mjs";

const all = process.argv.includes("--all");
const manifestPath = at("public", "voice", "manifest.json");
const manifest = readJson(manifestPath, {});
const cacheDir = at(".cache", "voice");
fs.mkdirSync(at("public", "voice"), { recursive: true });
fs.mkdirSync(cacheDir, { recursive: true });

const engines = {
  async chatterbox(text, v) {
    const res = await fetch(new URL("/tts", v.url ?? "http://127.0.0.1:5801"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        text, voice_mode: "clone", reference_audio_filename: v.reference, output_format: "wav",
        seed: v.seed ?? 1234, speed_factor: v.speed ?? 1.0, split_text: false,
        ...(v.exaggeration != null && { exaggeration: v.exaggeration }),
        ...(v.cfg_weight != null && { cfg_weight: v.cfg_weight }),
        ...(v.temperature != null && { temperature: v.temperature }),
      }),
    }).catch((e) => { throw new Error(`Chatterbox server not reachable at ${v.url}: ${e.message}`); });
    if (!res.ok) throw new Error(`Chatterbox: HTTP ${res.status} ${await res.text()}`);
    return Buffer.from(await res.arrayBuffer());
  },
  async kokoro(text, v) {
    engines.tts ??= await (async () => {
      const { KokoroTTS } = await import("kokoro-js").catch(() => {
        throw new Error("kokoro-js is not installed. Run `npm install` (it is an optional dependency).");
      });
      return KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
    })();
    const audio = await engines.tts.generate(text, { voice: v.name ?? "af_heart", speed: v.speed ?? 1.0 });
    const tmp = `${cacheDir}/kokoro-tmp.wav`;
    await audio.save(tmp);
    return fs.readFileSync(tmp);
  },
};

// Minimal WAV reading and writing (PCM or float, any channels).
function readWav(buf) {
  let offset = 12, fmt, data;
  while (offset < buf.length - 8) {
    const id = buf.toString("ascii", offset, offset + 4), size = buf.readUInt32LE(offset + 4);
    if (id === "fmt ") fmt = buf.subarray(offset + 8, offset + 8 + size);
    if (id === "data") data = buf.subarray(offset + 8, Math.min(buf.length, offset + 8 + size));
    offset += 8 + size + (size % 2);
  }
  if (!fmt || !data) throw new Error("not a WAV file");
  return { fmt, data, byteRate: fmt.readUInt32LE(8), blockAlign: fmt.readUInt16LE(12) };
}

function writeWav(fmt, data) {
  const head = Buffer.alloc(12);
  head.write("RIFF", 0); head.writeUInt32LE(4 + 8 + fmt.length + 8 + data.length, 4); head.write("WAVE", 8);
  const chunk = (id, body) => { const h = Buffer.alloc(8); h.write(id, 0); h.writeUInt32LE(body.length, 4); return [h, body]; };
  return Buffer.concat([head, ...chunk("fmt ", fmt), ...chunk("data", data)]);
}

const wavSeconds = (file) => { const w = readWav(fs.readFileSync(file)); return w.data.length / w.byteRate; };

let ffmpegMissing = false;

// Filters a finished line in place. Length is unchanged, so caption timing holds.
function polishWav(file, polish) {
  if (!polish || ffmpegMissing) return;
  const rate = readWav(fs.readFileSync(file)).fmt.readUInt32LE(4);
  const af = [
    `highpass=f=${polish.highpass}`,
    `equalizer=f=300:t=q:w=1:g=${polish.mud}`,
    `equalizer=f=3000:t=q:w=1:g=${polish.presence}`,
    `highshelf=f=8000:g=${polish.air}`,
    `loudnorm=I=${polish.loudness}:TP=-1.5:LRA=11`,
  ].join(",");
  const tmp = `${cacheDir}/polish-tmp.wav`;
  const r = spawnSync(polish.ffmpeg || "ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-af", af, "-ar", String(rate), "-c:a", "pcm_s16le", tmp], { stdio: ["ignore", "inherit", "inherit"] });
  if (r.error?.code === "ENOENT") {
    ffmpegMissing = true;
    console.warn("voice.polish: ffmpeg not found, lines are left unfiltered (brew install ffmpeg, or set polish: false)");
    return;
  }
  if (r.status !== 0) throw new Error(`ffmpeg failed on ${file}`);
  fs.copyFileSync(tmp, file);
}

for (const scriptFile of scripts()) {
const script = readScript(scriptFile);
const base = script.voice;
const beats = { short: 0.35, long: 0.8, ...(base.beats || {}) };
const polish = base.polish === false ? null : { highpass: 80, mud: -2, presence: 3, air: 4, loudness: -16, ...(base.polish || {}) };
const speak = engines[base.engine];
if (!speak) throw new Error(`Unknown voice engine "${base.engine}"; use chatterbox or kokoro.`);
console.log(`${scriptFile}:`);

for (const scene of script.scenes) {
  if (!scene.vo) continue; // a silent scene
  const file = at("public", "voice", `${scene.id}.wav`);
  if (scene.recorded) {
    manifest[scene.id] = { file: `voice/${scene.id}.wav`, seconds: wavSeconds(file), recorded: true };
    continue;
  }
  const v = { ...base, ...(scene.voice || {}) };
  delete v.beats; delete v.pronounce; delete v.polish;
  const parts = phrases(scene.vo);
  const sceneHash = sha256(JSON.stringify([parts, v, beats, base.pronounce, polish]));
  if (!all && manifest[scene.id]?.hash === sceneHash && fs.existsSync(file)) continue;

  let fmt, pcm = [], t = 0;
  const segments = [];
  for (const part of parts) {
    const say = spoken(part.text, base.pronounce);
    const cached = `${cacheDir}/${sha256(JSON.stringify([say, v]))}.wav`;
    if (all || !fs.existsSync(cached)) {
      console.log(`speaking ${scene.id}: ${say}`);
      fs.writeFileSync(cached, await speak(say, v));
    }
    const w = readWav(fs.readFileSync(cached));
    if (fmt && !fmt.equals(w.fmt)) throw new Error(`${scene.id}: phrases came back in different audio formats`);
    fmt = w.fmt;
    const seconds = w.data.length / w.byteRate;
    segments.push({ text: part.text, start: t, end: t + seconds });
    pcm.push(w.data);
    t += seconds;
    if (part.pause) {
      const len = Math.round(((beats[part.pause] ?? part.pause) * w.byteRate) / w.blockAlign) * w.blockAlign;
      pcm.push(Buffer.alloc(len)); // zero bytes are silence for 16-bit and float PCM
      t += len / w.byteRate;
    }
  }
  fs.writeFileSync(file, writeWav(fmt, Buffer.concat(pcm)));
  polishWav(file, polish);
  manifest[scene.id] = { file: `voice/${scene.id}.wav`, seconds: t, hash: sceneHash, segments };
  console.log(`wrote ${scene.id}.wav (${t.toFixed(1)} s, ${parts.length} phrases)`);
}
}
writeJson(manifestPath, manifest);
