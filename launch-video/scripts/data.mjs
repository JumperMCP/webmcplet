// Stage: data. Builds the list document from a pinned revision of the Awesome Open*
// README with WebMCPlet's own build step, runs the scenes' queries through
// WebMCPlet's own search, and writes src/generated/data.json for the scenes.
//
//   npm run data
//
// Nothing on screen that claims to be list data is typed by hand: it comes from here.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { at, repo, readScript, sha256, writeJson } from "./lib.mjs";

const LIST = {
  title: "Awesome Open*",
  repo: "awesomeopen/awesome-open",
  revision: "97c4e44432f99749acfc15950728102157fbcdf8",
  pageUrl: "https://awesomeopen.github.io/awesome-open/",
};

const require = createRequire(import.meta.url);
const webmcplet = require(`${repo}/webmcplet.js`);
const script = readScript();

fs.mkdirSync(at(".cache"), { recursive: true });
const readmePath = at(".cache", `README-${LIST.revision}.md`);
if (!fs.existsSync(readmePath)) {
  const url = `https://raw.githubusercontent.com/${LIST.repo}/${LIST.revision}/README.md`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  fs.writeFileSync(readmePath, Buffer.from(await res.arrayBuffer()));
}
const readme = fs.readFileSync(readmePath, "utf8");

const listPath = at(".cache", "list.json");
execFileSync("node", [
  `${repo}/build.cjs`, "markdown", readmePath,
  "--title", LIST.title, "--page-url", LIST.pageUrl,
  "--source-url", `https://github.com/${LIST.repo}`, "--source-revision", LIST.revision,
  "--out", listPath,
], { stdio: "inherit" });
const doc = JSON.parse(fs.readFileSync(listPath, "utf8"));
const list = webmcplet.create(doc);

// The importer keeps the README's stats line in the description; the page shows
// only the sentence, like the README's own first line.
const clean = (d) => d.replace(/\s*\d{4}-\d{2}-\d{2} -- .*$/, "").replace(/Alternative to:.*$/, "").trim();
const item = (i) => ({ id: i.id, name: i.name, description: clean(i.description), url: i.url, sections: i.sections });

// What Cmd+F finds: the exact phrase in the README text, case-insensitive.
const pageText = readme.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").toLowerCase();
const phraseCount = (q) => pageText.split(q.toLowerCase()).length - 1;

const queries = {};
for (const [key, query] of Object.entries(script.queries || {})) {
  const args = { query };
  const result = list.find(args);
  queries[key] = {
    query,
    pagePhraseMatches: phraseCount(query),
    call: { tool: "list_find", args },
    total: result.total,
    items: result.items.map(item),
  };
}

const overview = list.overview({});
const bySection = new Map(overview.sections.map((s) => [s.id, []]));
doc.items.forEach((i) => i.sections.forEach((s) => bySection.get(s)?.push(item(i))));

writeJson(at("src", "generated", "data.json"), {
  generatedBy: "scripts/data.mjs",
  webmcpletRelease: webmcplet.RELEASE,
  list: {
    ...LIST,
    readmeSha256: sha256(readme),
    items: overview.list.items,
    sections: overview.sections.map((s) => ({ id: s.id, title: s.title, items: s.items, sample: bySection.get(s.id).slice(0, 8) })),
  },
  tools: ["list_sections", "list_find", "list_get"],
  queries,
});
