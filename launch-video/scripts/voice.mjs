// Stage: voice. Speaks each scene's `vo` line with Kokoro (Apache-2.0, runs locally,
// no account) and writes public/voice/<scene>.wav plus public/voice/manifest.json.
// A line is regenerated only when its text, voice or speed changed.
//
//   npm run voice            # changed lines only
//   npm run voice -- --all   # every line
//
// To use your own recording for a scene, save it as public/voice/<scene>.wav and
// set `recorded: true` on that scene in script.yaml; this script then leaves it alone.
import fs from "node:fs";
import { at, readJson, readScript, sha256, writeJson } from "./lib.mjs";

const MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
const script = readScript();
const all = process.argv.includes("--all");
const manifestPath = at("public", "voice", "manifest.json");
const manifest = readJson(manifestPath, {});
fs.mkdirSync(at("public", "voice"), { recursive: true });

let tts;
async function speaker() {
  if (!tts) {
    const { KokoroTTS } = await import("kokoro-js").catch(() => {
      throw new Error("kokoro-js is not installed. Run `npm install` (it is an optional dependency).");
    });
    tts = await KokoroTTS.from_pretrained(MODEL, { dtype: "q8", device: "cpu" });
  }
  return tts;
}

function wavSeconds(file) {
  const b = fs.readFileSync(file);
  const byteRate = b.readUInt32LE(28);
  let offset = 12;
  while (offset < b.length - 8) {
    const id = b.toString("ascii", offset, offset + 4), size = b.readUInt32LE(offset + 4);
    if (id === "data") return size / byteRate;
    offset += 8 + size;
  }
  throw new Error(`${file}: no data chunk`);
}

for (const scene of script.scenes) {
  const file = at("public", "voice", `${scene.id}.wav`);
  const hash = sha256(JSON.stringify([scene.vo, script.voice, script.speed]));
  if (scene.recorded) {
    manifest[scene.id] = { file: `voice/${scene.id}.wav`, seconds: wavSeconds(file), recorded: true };
    continue;
  }
  if (!all && manifest[scene.id]?.hash === hash && fs.existsSync(file)) continue;
  console.log(`speaking ${scene.id}`);
  const audio = await (await speaker()).generate(scene.vo, { voice: script.voice, speed: script.speed });
  await audio.save(file);
  manifest[scene.id] = { file: `voice/${scene.id}.wav`, seconds: wavSeconds(file), hash };
}
writeJson(manifestPath, manifest);
