"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { releaseNotes } = require("../scripts/release-notes.cjs");

const repository = "https://github.com/JumperMCP/webmcplet";
const tags = new Set(["v0.4.1", "v0.3.1", "v0.3.0"]);
const changelog = [
  "# Changelog", "## Unreleased", "Upcoming.", "## 0.4.1", "Newer release.",
  "## 0.3.1", "", "Runtime digest.", "", "### Fixes", "- First line", "  continuation.",
  "## 0.3.0", "First standalone release.", "## 0.2.3", "Before standalone tags."
].join("\r\n");

test("selects the exact section and compares to its preceding tagged version", () => {
  const notes = releaseNotes(changelog, "0.3.1", tags, repository);
  assert.equal(notes, "Runtime digest.\n\n### Fixes\n- First line\n  continuation.\n\n" +
    "[Compare v0.3.0 to v0.3.1](" + repository + "/compare/v0.3.0...v0.3.1)\n");
});

test("the first standalone release links to its tagged changelog", () => {
  assert.equal(releaseNotes(changelog, "0.3.0", tags, repository),
    "First standalone release.\n\n[Full changelog](" + repository + "/blob/v0.3.0/CHANGELOG.md)\n");
});

test("missing, duplicate and empty sections stop the release", () => {
  assert.throws(() => releaseNotes(changelog, "0.4.0", tags, repository), /Expected one/);
  assert.throws(() => releaseNotes(changelog + "\n## 0.4.1", "0.4.1", tags, repository), /Expected one/);
  assert.throws(() => releaseNotes("## 0.4.1\n\n## 0.4.0\nEarlier.", "0.4.1", tags, repository), /Empty/);
});
