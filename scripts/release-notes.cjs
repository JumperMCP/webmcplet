// Generate the GitHub release description from the version being packaged.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

function releaseNotes(changelog, version, tags, repository) {
  const text = changelog.replace(/\r\n/g, "\n");
  const headings = [...text.matchAll(/^##[ \t]+(.+)$/gm)];
  const matches = headings.filter(heading => heading[1].trim() === version);
  if (matches.length !== 1) throw Error("Expected one CHANGELOG.md section for " + version);

  const heading = matches[0];
  const following = headings.slice(headings.indexOf(heading) + 1);
  const body = text.slice(heading.index + heading[0].length, following[0]?.index).trim();
  if (!body) throw Error("Empty CHANGELOG.md section for " + version);

  const tag = "v" + version;
  // The changelog also includes versions from before this repository had release tags.
  const previous = following.map(h => "v" + h[1].trim()).find(t => tags.has(t));
  const link = previous
    ? "[Compare " + previous + " to " + tag + "](" + repository + "/compare/" + previous + "..." + tag + ")"
    : "[Full changelog](" + repository + "/blob/" + tag + "/CHANGELOG.md)";
  return body + "\n\n" + link + "\n";
}

if (require.main === module) {
  const root = path.join(__dirname, "..");
  const changelog = fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8");
  const tags = execFileSync("git", ["tag", "--list", "v[0-9]*"], { cwd: root, encoding: "utf8" });
  const repository = (process.env.GITHUB_SERVER_URL || "https://github.com") + "/" +
    (process.env.GITHUB_REPOSITORY || "JumperMCP/webmcplet");
  process.stdout.write(releaseNotes(changelog, require("../webmcplet.js").RELEASE, new Set(tags.trim().split("\n")), repository));
}

module.exports = { releaseNotes };
