// Stage: showcase data. Reads the list document the Composio showcase publishes
// (https://jumpermcp.github.io/webmcplet/composio/list.json), runs the showcase
// video's queries through WebMCPlet's own search, and writes
// src/generated/showcase.json for the showcase scenes.
//
//   npm run showcase-data                       # fetch the published list.json
//   npm run showcase-data -- --list <file>      # or use a local build of it
//
// A local build comes from showcase/composio/build.cjs (see its README) and is
// the same document. Nothing on screen that claims to be list data is typed by
// hand: names, descriptions, counts and tool results come from here.
import fs from "node:fs";
import { createRequire } from "node:module";
import { at, readScript, repo, sha256, writeJson } from "./lib.mjs";

const SHOWCASE = {
  title: "Awesome Claude Skills",
  owner: "Composio",
  repo: "ComposioHQ/awesome-claude-skills",
  // Where the companion page would live if Composio published it themselves.
  ownPageUrl: "https://composiohq.github.io/awesome-claude-skills/",
  // Where JumperMCP hosts the independent showcase today.
  showcaseUrl: "https://jumpermcp.github.io/webmcplet/composio/",
};

const require = createRequire(import.meta.url);
const webmcplet = require(`${repo}/webmcplet.js`);
const script = readScript("showcase.yaml");

const i = process.argv.indexOf("--list");
const cached = at(".cache", "showcase-list.json");
let text;
if (i > 0) {
  text = fs.readFileSync(process.argv[i + 1], "utf8");
  fs.mkdirSync(at(".cache"), { recursive: true });
  fs.writeFileSync(cached, text);
} else {
  try {
    const res = await fetch(new URL("list.json", SHOWCASE.showcaseUrl));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    text = await res.text();
    fs.mkdirSync(at(".cache"), { recursive: true });
    fs.writeFileSync(cached, text);
  } catch (e) {
    if (!fs.existsSync(cached)) throw new Error(`Could not fetch the showcase list.json (${e.message}). Pass --list <file> with a local build.`);
    console.log(`fetch failed (${e.message}); using .cache/showcase-list.json`);
    text = fs.readFileSync(cached, "utf8");
  }
}
const doc = JSON.parse(text);
const list = webmcplet.create(doc);
const overview = list.overview({});
// The README credits authors in Markdown ("*By @name*"); the page shows the sentence.
const clean = (d) => d.replace(/\s*\*By @[^*]+\*\s*$/, "").trim();
const item = (it) => ({ id: it.id, name: it.name, description: clean(it.description), sections: it.sections });

// The README's rows as the page shows them: the first entries of one section.
const sectionRows = (id, n = 9) => doc.items.filter((it) => it.sections.includes(id)).slice(0, n).map(item);

const queries = {};
for (const [key, query] of Object.entries(script.queries || {})) {
  const args = { query };
  const result = list.find(args);
  const first = result.items[0];
  const detail = first ? list.get({ id: first.id }) : null;
  queries[key] = {
    query,
    find: { tool: "list_find", args, total: result.total, items: result.items.map(item) },
    get: detail && {
      tool: "list_get", args: { id: first.id },
      name: detail.name, description: detail.description,
      instructions: detail.fields?.instructions ?? detail.link ?? null,
    },
  };
}

const top = overview.sections.filter((s) => s.parent);
writeJson(at("src", "generated", "showcase.json"), {
  generatedBy: "scripts/showcase-data.mjs",
  webmcpletRelease: webmcplet.RELEASE,
  showcase: {
    ...SHOWCASE,
    revision: overview.list.source_revision,
    listSha256: sha256(text),
    items: overview.list.items,
    sections: top.map((s) => ({ id: s.id, title: s.title, items: s.items })),
  },
  rows: { id: "skills/development-code-tools", title: top.find((s) => s.id === "skills/development-code-tools")?.title, items: sectionRows("skills/development-code-tools") },
  tools: ["list_sections", "list_find", "list_get"],
  queries,
});
