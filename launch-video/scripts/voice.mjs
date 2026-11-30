// Stage: voice. Speaks each scene's `vo` line and writes public/voice/<scene>.wav
// plus public/voice/manifest.json. A line is regenerated only when its text or
// the voice settings changed.
//
//   npm run voice            # changed lines only
//   npm run voice -- --all   # every line
//
// Engines (script.yaml `voice.engine`):
//   chatterbox  a Chatterbox TTS Server (default http://127.0.0.1:5801), voice
//               cloned from `reference`, a file in the server's reference folder
//   kokoro      Kokoro (Apache-2.0) inside Node; `name` is a Kokoro voice id
//
// To use a recording for a scene, save it as public/voice/<scene>.wav and set
// `recorded: true` on that scene in script.yaml; this script then leaves it alone.
import fs from "node:fs";
import { at, readJson, readScript, sha256, writeJson } from "./lib.mjs";

const script = readScript();
const voice = script.voice;
const all = process.argv.includes("--all");
const manifestPath = at("public", "voice", "manifest.json");
const manifest = readJson(manifestPath, {});
fs.mkdirSync(at("public", "voice"), { recursive: true });

const engines = {
  async chatterbox(text, file) {
    const res = await fetch(new URL("/tts", voice.url ?? "http://127.0.0.1:5801"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        text, voice_mode: "clone", reference_audio_filename: voice.reference, output_format: "wav",
        seed: voice.seed ?? 1234, speed_factor: voice.speed ?? 1.0, split_text: true,
        ...(voice.exaggeration != null && { exaggeration: voice.exaggeration }),
        ...(voice.cfg_weight != null && { cfg_weight: voice.cfg_weight }),
      }),
    }).catch((e) => { throw new Error(`Chatterbox server not reachable at ${voice.url}: ${e.message}`); });
    if (!res.ok) throw new Error(`Chatterbox: HTTP ${res.status} ${await res.text()}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  },
  async kokoro(text, file) {
    engines.tts ??= await (async () => {
      const { KokoroTTS } = await import("kokoro-js").catch(() => {
        throw new Error("kokoro-js is not installed. Run `npm install` (it is an optional dependency).");
      });
      return KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
    })();
    const audio = await engines.tts.generate(text, { voice: voice.name ?? "af_heart", speed: voice.speed ?? 1.0 });
    await audio.save(file);
  },
};

function wavSeconds(file) {
  const b = fs.readFileSync(file);
  const byteRate = b.readUInt32LE(28);
  let offset = 12;
  while (offset < b.length - 8) {
    const id = b.toString("ascii", offset, offset + 4), size = b.readUInt32LE(offset + 4);
    if (id === "data") return Math.min(size, b.length - offset - 8) / byteRate;
    offset += 8 + size + (size % 2);
  }
  throw new Error(`${file}: no data chunk`);
}

const speak = engines[voice.engine];
if (!speak) throw new Error(`Unknown voice engine "${voice.engine}"; use chatterbox or kokoro.`);
for (const scene of script.scenes) {
  const file = at("public", "voice", `${scene.id}.wav`);
  if (scene.recorded) {
    manifest[scene.id] = { file: `voice/${scene.id}.wav`, seconds: wavSeconds(file), recorded: true };
    continue;
  }
  const hash = sha256(JSON.stringify([scene.vo, voice]));
  if (!all && manifest[scene.id]?.hash === hash && fs.existsSync(file)) continue;
  console.log(`speaking ${scene.id}`);
  await speak(scene.vo, file);
  manifest[scene.id] = { file: `voice/${scene.id}.wav`, seconds: wavSeconds(file), hash };
}
writeJson(manifestPath, manifest);
