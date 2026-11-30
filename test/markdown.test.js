"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { importMarkdown, leadingLink, headingTitle } = require("../markdown.js");
const { validate } = require("../webmcplet.js");

const README = `# Awesome Test

## Contents
- [Editors](#editors)
- [Contributing](CONTRIBUTING.md)

## 📝 Editors (3)
- [[Un]Mute](https://github.com/a/unmute) - Mutes the microphone.
- [Writer](https://github.com/b/writer) ![macOS 14+](https://img.shields.io/badge/x) - A **Markdown** editor with [CommonMark](https://commonmark.org).

  **Website:** [https://writer.example](https://writer.example)

### Markdown
* [MarkIt](https://github.com/c/markit/) – Previews Markdown.

\`\`\`
- [Ignored](https://example.org/ignored) - Inside a code block.
\`\`\`

## Tools
| Name | Description |
| --- | --- |
| [Writer](https://www.github.com/B/Writer.git) | Listed twice. |
| [Shell](https://shell.example) | A shell. |

## License
Text only.
`;

test("headings become nested sections without emoji or counts", () => {
  assert.equal(headingTitle("📝 Editors (3)"), "Editors");
  const { doc } = importMarkdown(README, { title: "Awesome Test", page_url: "https://example.org/" });
  assert.deepEqual(doc.sections, [
    { id: "awesome-test", title: "Awesome Test" },
    { id: "awesome-test/editors", title: "Editors", parent: "awesome-test" },
    { id: "awesome-test/editors/markdown", title: "Markdown", parent: "awesome-test/editors" },
    { id: "awesome-test/tools", title: "Tools", parent: "awesome-test" }
  ]);
  assert.deepEqual(validate(doc), []);
});

test("entries keep bracketed names, plain descriptions and one identity per URL", () => {
  const { doc, counts } = importMarkdown(README, { title: "Awesome Test", page_url: "https://example.org/" });
  assert.deepEqual(doc.items.map(i => [i.id, i.name, i.description, i.sections]), [
    ["github.com/a/unmute", "[Un]Mute", "Mutes the microphone.", ["awesome-test/editors"]],
    ["github.com/b/writer", "Writer", "A Markdown editor with CommonMark.", ["awesome-test/editors", "awesome-test/tools"]],
    ["github.com/c/markit", "MarkIt", "Previews Markdown.", ["awesome-test/editors/markdown"]],
    ["shell.example", "Shell", "A shell.", ["awesome-test/tools"]]
  ]);
  assert.deepEqual(counts, { entries: 5, items: 4, skipped: 2 });
});

test("leadingLink reads bold links and ignores text without one", () => {
  assert.deepEqual(leadingLink("**[Bold](https://x.example)** - d").name, "Bold");
  assert.equal(leadingLink("Plain text"), null);
});

test("formatting diagnostics keep legitimate names intact and identify review locations", () => {
  const data = "## List\n- [Über 日本語 👩‍💻](https://one.example/) — فارسی\n- [Beta](https://two.example/) — Edit\u00ador";
  const result = importMarkdown(data, {title: "Test", page_url: "https://catalog.example/"});
  assert.equal(result.doc.items[0].name, "Über 日本語 👩‍💻");
  assert.deepEqual(result.report, [{line: 3, reason: "Review formatting character", codepoint: "U+00AD"}]);
});

test("repeated headings receive stable unique ids within the input limits", () => {
  const data = Array.from({length: 1000}, (_, i) => "## Tools\n- [Tool " + i + "](https://e.example/" + i + ")").join("\n");
  const doc = importMarkdown(data, { title: "T", page_url: "https://e.example/" }).doc;
  assert.equal(doc.sections.at(-1).id, "tools~1000");
  assert.equal(doc.items.length, 1000);
});

test("structured input diagnostics identify the field while keeping its value private", () => {
  const {documentWarnings} = require("../markdown.js");
  const doc = {list:{title:"Library"}, sections:[], fields:{note:{display:"copy"}},
    items:[{name:"A", aliases:["alph\u00ada"], fields:{note:"one; two"}}]};
  assert.deepEqual(documentWarnings(doc), [
    {path:"items[0].aliases", reason:"Review formatting character", codepoint:"U+00AD"},
    {path:"items[0].fields.note", reason:"Review copy field syntax"}
  ]);
});
