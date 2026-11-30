// Shared helpers for the pipeline scripts.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const repo = path.resolve(root, "..");
export const at = (...p) => path.join(root, ...p);

export function readScript() {
  return YAML.parse(fs.readFileSync(at("script.yaml"), "utf8"));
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
