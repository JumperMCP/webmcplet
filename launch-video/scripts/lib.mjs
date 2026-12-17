// Shared helpers for the pipeline scripts.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const repo = path.resolve(root, "..");
export const at = (...p) => path.join(root, ...p);

/** The script file a stage works on: `--script <file>`, else script.yaml. */
export const scriptArg = () => {
  const i = process.argv.indexOf("--script");
  return i > 0 ? process.argv[i + 1] : "script.yaml";
};

/**
 * Reads a script. A script with `extends: <file>` takes that file's settings
 * (fps, size, voice, watermark) and replaces only what it sets itself, so the
 * showcase video speaks and looks like the launch video.
 */
// The videos built from this folder. Stages that take `--script <file>` run on
// that one; otherwise on all of them.
export const SCRIPTS = ["script.yaml", "showcase.yaml"];
export const scripts = () => (process.argv.includes("--script") ? [scriptArg()] : SCRIPTS);

export function readScript(file = scriptArg()) {
  const own = YAML.parse(fs.readFileSync(at(file), "utf8"));
  if (!own.extends) return own;
  const { scenes, queries, ...base } = readScript(own.extends);
  const voice = { ...base.voice, ...own.voice, pronounce: { ...base.voice?.pronounce, ...own.voice?.pronounce } };
  return { ...base, ...own, voice };
}

export function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

export function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n");
  console.log("wrote " + path.relative(root, file));
}

export function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}
