// Stage: lists. For the finale card wall: resolves each list's current commit,
// imports its README with WebMCPlet's build.cjs, runs the list's section/query
// through WebMCPlet's own search, and writes src/generated/lists.json.
// With --shots it also screenshots each list's site into public/lists/
// (Playwright; run where the sites are reachable, e.g. your Mac).
//
//   npm run lists               # data only
//   npm run lists -- --shots    # data and screenshots
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import YAML from "yaml";
import { at, repo, sha256, writeJson } from "./lib.mjs";

const require = createRequire(import.meta.url);
const webmcplet = require(`${repo}/webmcplet.js`);
const { lists } = YAML.parse(fs.readFileSync(at("lists.yaml"), "utf8"));
const shots = process.argv.includes("--shots");
const cache = at(".cache", "lists");
fs.mkdirSync(cache, { recursive: true });

async function readme(repoName, sha) {
  for (const name of ["README.md", "readme.md", "Readme.md"]) {
    const res = await fetch(`https://raw.githubusercontent.com/${repoName}/${sha}/${name}`);
    if (res.ok) return Buffer.from(await res.arrayBuffer());
  }
  throw new Error(`${repoName}@${sha}: no README.md`);
}

// The default branch's current commit, without the GitHub API (no token, no rate limit).
const headOf = (repoName) => execFileSync("git", ["ls-remote", `https://github.com/${repoName}`, "HEAD"], { encoding: "utf8" }).split(/\s/)[0];

const out = [];
for (const l of lists) {
  const commit = { sha: l.revision ?? headOf(l.repo) };
  const readmeFile = `${cache}/${l.repo.replace("/", "__")}-${commit.sha}.md`;
  if (!fs.existsSync(readmeFile)) fs.writeFileSync(readmeFile, await readme(l.repo, commit.sha));
  const listFile = readmeFile.replace(/\.md$/, ".json");
  execFileSync("node", [`${repo}/build.cjs`, "markdown", readmeFile, "--title", l.name, "--page-url", l.site,
    "--source-url", `https://github.com/${l.repo}`, "--source-revision", commit.sha, "--out", listFile], { stdio: "pipe" });
  const doc = JSON.parse(fs.readFileSync(listFile, "utf8"));
  const list = webmcplet.create(doc);
  const overview = list.overview({});
  const section = l.section && overview.sections.find((s) => s.title.toLowerCase() === l.section.toLowerCase());
  const args = { ...(l.query && { query: l.query }), ...(section && { section: section.id }) };
  const result = list.find(args);
  const entry = {
    name: l.name, priority: l.priority, repo: l.repo, site: l.site, question: l.question,
    revision: commit.sha, readmeSha256: sha256(fs.readFileSync(readmeFile)), items: overview.list.items,
    call: { tool: "list_find", args }, total: result.total,
    results: result.items.slice(0, 4).map((i) => ({ name: i.name, url: i.url })),
    shot: null,
  };
  if (l.section && !section) entry.warning = `section "${l.section}" not found`;
  out.push(entry);
  console.log(`${l.name}: ${result.total} matches · ${entry.results.slice(0, 2).map((r) => r.name).join(", ")}${entry.warning ? " · " + entry.warning : ""}`);
}

if (shots) {
  const { chromium } = await import("playwright");
  fs.mkdirSync(at("public", "lists"), { recursive: true });
  // Use the installed Google Chrome; fall back to Playwright's own Chromium
  // (`npx playwright install chromium`) where Chrome is missing.
  const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch()).catch(() => {
    throw new Error("No browser for screenshots: install Google Chrome, or run `npx playwright install chromium`.");
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  for (const e of out) {
    const file = `lists/${e.repo.replace("/", "__")}.jpg`;
    await page.goto(e.site, { waitUntil: "networkidle", timeout: 45000 });
    await page.screenshot({ path: at("public", file), type: "jpeg", quality: 85 });
    e.shot = { file, capturedAt: new Date().toISOString() };
    console.log("captured " + file);
  }
  await browser.close();
} else {
  // Keep earlier captures when only the data is refreshed.
  for (const e of out) {
    const file = `lists/${e.repo.replace("/", "__")}.jpg`;
    if (fs.existsSync(at("public", file))) e.shot = { file, capturedAt: fs.statSync(at("public", file)).mtime.toISOString() };
  }
}
writeJson(at("src", "generated", "lists.json"), { generatedBy: "scripts/lists.mjs", lists: out });
