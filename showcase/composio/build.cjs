/* Build the Composio demo using the files installed from the pinned release.
 * node build.cjs SOURCE_CHECKOUT RELEASE_DIR OUTPUT_DIR PAGE_URL [--directory]
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const repository = 'https://github.com/ComposioHQ/awesome-claude-skills';
const revision = 'be2a406907dbc61b73e6827ded415c96139d13a2';
const version = '0.4.1';
const digest = 'a3d8706fa5ed3d5e1f42766cbc60b679d07edab773d64d6793d71b9c1d9c777f';
const [checkout, release, output, pageUrl, mode] = process.argv.slice(2);
if (!checkout || !release || !output || !pageUrl || (mode && mode !== '--directory')) {
  throw Error('Expected SOURCE_CHECKOUT RELEASE_DIR OUTPUT_DIR PAGE_URL [--directory]');
}
const page = new URL(pageUrl);
if (!['http:', 'https:'].includes(page.protocol)) throw Error('Use an HTTP(S) page URL');
const runtime = fs.readFileSync(path.join(release, 'webmcplet.js'));
if (crypto.createHash('sha256').update(runtime).digest('hex') !== digest) throw Error('Expected WebMCPlet ' + version);
const { importMarkdown, leadingLink } = require(path.resolve(release, 'markdown.js'));
const { validate, normalizeUrl } = require(path.resolve(release, 'webmcplet.js'));

function git(...args) {
  return execFileSync('git', ['-C', checkout, ...args], { encoding: 'utf8' });
}
const paths = new Set(git('ls-tree', '-rz', '--name-only', revision).split('\0').filter(Boolean));
const directories = new Set();
for (const name of paths) {
  let dir = path.posix.dirname(name);
  while (dir !== '.') {
    directories.add(dir);
    dir = path.posix.dirname(dir);
  }
}
function source(kind, name) {
  return repository + '/' + kind + '/' + revision + '/' + name.split('/').map(encodeURIComponent).join('/');
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
}

const markdown = [], documents = new Map(), unresolved = [];
let inSkills = false, automation = false, fence = null;
const lines = git('show', revision + ':README.md').split(/\r?\n/);
for (const [index, line] of lines.entries()) {
  const marker = /^\s*(`{3,}|~{3,})/.exec(line);
  if (marker) {
    if (!fence) fence = marker[1];
    else if (marker[1].startsWith(fence)) fence = null;
    continue;
  }
  if (fence) continue;
  if (/^##\s/.test(line)) {
    inSkills = line.trim() === '## Skills';
    automation = false;
  }
  if (!inSkills) continue;
  if (/^###\s/.test(line)) automation = line.trim() === '### App Automation via Composio';
  const group = automation && /^\*\*(.+)\*\*$/.exec(line.trim());
  if (group) { markdown.push('#### ' + group[1]); continue; }

  const bullet = /^[-*+]\s+(.*)$/.exec(line);
  const entry = bullet && leadingLink(bullet[1]);
  if (!entry) { markdown.push(line); continue; }
  if (/^https?:\/\//i.test(entry.url)) { markdown.push(line); continue; }
  const local = path.posix.normalize(entry.url).replace(/\/$/, '');
  const kind = directories.has(local) ? 'tree' : paths.has(local) ? 'blob' : null;
  if (!kind) {
    unresolved.push({ line: index + 1, name: entry.name, target: entry.url, reason: 'Target absent at the pinned revision' });
    continue;
  }
  const url = source(kind, local);
  markdown.push(line.replace('(' + entry.url + ')', '(' + url + ')'));
  const file = local + '/SKILL.md';
  if (paths.has(file)) documents.set(normalizeUrl(url), source('blob', file));
}
const list = { title: 'Awesome Claude Skills', page_url: page.href, source_url: repository, source_revision: revision };
const { doc } = importMarkdown(markdown.join('\n'), list);
doc.fields = {
  origin: { label: 'Source', type: 'list', meaning: 'Where the entry was found in this checkout.', filter: true },
  instructions: { label: 'Skill instructions', type: 'string', meaning: 'Verified SKILL.md in this source revision.' }
};
const byId = new Map();
for (const item of doc.items) {
  item.fields = { origin: ['README'] };
  const instructions = documents.get(item.id);
  if (instructions) { item.link = instructions; item.fields.instructions = instructions; }
  byId.set(item.id, item);
}
const report = { repository, revision, runtime: version, runtime_sha256: digest, readme_items: doc.items.length,
  directory_additions: 0, overlaps: 0, unresolved };
if (mode === '--directory') {
  const section = 'directory-automations';
  doc.sections.push({ id: section, title: 'Composio directory automations' });
  for (const file of [...paths].filter(p => /^composio-skills\/[^/]+\/SKILL\.md$/.test(p)).sort()) {
    const dir = path.posix.dirname(file), url = source('tree', dir), id = normalizeUrl(url);
    if (byId.has(id)) {
      const item = byId.get(id);
      item.sections.push(section);
      item.fields.origin.push('Directory');
      report.overlaps++;
      continue;
    }
    const link = source('blob', file);
    const item = { id, url, link, name: path.posix.basename(dir), description: 'Automation skill from the Composio skills directory.',
      sections: [section], fields: { origin: ['Directory'], instructions: link } };
    doc.items.push(item);
    byId.set(id, item);
    report.directory_additions++;
  }
}
const problems = validate(doc);
if (problems.length) throw Error(problems.join('\n'));
const example = doc.items.find(item => item.name === 'Webapp Testing');
if (!example?.fields.instructions) throw Error('Missing verified Webapp Testing instructions');

const sourceReadme = source('blob', 'README.md');
const project = 'https://github.com/JumperMCP/webmcplet';
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Search Composio’s Awesome Claude Skills with WebMCPlet</title>
<meta name="description" content="Run a browser tool against Composio’s Awesome Claude Skills README and open the skill it finds.">
<link rel="icon" type="image/png" sizes="32x32" href="jumper01_32.png">
<link rel="stylesheet" href="showcase.css">
<script src="webmcplet.js" data-webmcplet-title="Awesome Claude Skills" data-webmcplet-src="list.json" data-webmcplet-panel="button" data-webmcplet-label="Search Awesome Claude Skills" data-webmcplet-caption="" defer></script>
<script src="playground.js" defer></script>
</head><body>
<header><nav class="shell"><a class="brand" href="${project}">WebMCPlet</a><span class="crumb">Composio showcase</span>
<a class="install" href="${project}#add-it-to-your-site">Use on your list <span aria-hidden="true">↗︎</span></a></nav></header>
<main><div class="shell stage">
<section class="intro" aria-labelledby="page-title">
<h1 id="page-title">Let your agent search</h1>
<p>WebMCPlet turns Composio’s <a href="${sourceReadme}">Awesome Claude Skills</a> into a list a browser agent can search. Try the example to see the calls and the instructions they return.</p>
<p class="counts"><strong>${report.readme_items}</strong> README entries <span>·</span> <strong>${doc.sections.length}</strong> sections${report.directory_additions ? ' · <strong>' + report.directory_additions + '</strong> directory skills' : ''}</p>
</section>
<section class="console" aria-labelledby="task"><div class="console-head"><span>Tool playground</span><span class="readonly">Read-only</span></div>
<div class="console-body"><h2 id="task">Find a skill for testing a web app.</h2>
<p>Search the list, then look up the matching skill’s instructions.</p>
<div class="request"><code>list_find</code><code>{ "query": "Webapp Testing" }</code></div>
<button id="run-example" type="button" disabled><span class="play" aria-hidden="true"></span> Run example</button>
<span id="example-status" role="status"></span>
<noscript><p><a href="${escapeHtml(example.link)}">Read the Webapp Testing instructions</a>. Enable JavaScript to run the example.</p></noscript>
</div>
<div id="example-result" class="result" hidden><h3 id="result-name"></h3><p id="result-description"></p>
<a id="result-link">Open SKILL.md <span aria-hidden="true">↗︎</span></a>
<details><summary>Inspect the two tool calls</summary><pre id="trace"></pre></details></div>
</section></div>
<section class="shell browse" aria-label="Search options"><div class="list-search"><h2>Search the whole list</h2>
<button id="open-search" type="button" aria-haspopup="dialog" disabled>Search</button></div>
<div><h2>Try it with an agent</h2><p>In a WebMCP-enabled browser, ask your agent to find Webapp Testing and link to its instructions.</p>
<p id="registration"></p></div></section>
</main>
<footer><div class="shell"><p>Independent showcase by <a href="${project}">JumperMCP</a> · WebMCPlet ${version}</p>
<p>List data from <a href="${sourceReadme}">Composio’s README at ${revision.slice(0,7)}</a>.
<a href="list.json">List JSON</a> · <a href="coverage.json">Import report (${unresolved.length} unresolved links)</a></p>
<p><a href="LICENSE-Apache-2.0.txt">Apache 2.0</a> · <a href="LICENSE-WebMCPlet.txt">WebMCPlet license</a>. Individual skills carry their upstream licenses.</p></div></footer>
</body></html>\n`;
fs.mkdirSync(output, { recursive: true });
for (const [filename, value] of Object.entries({ 'index.html': html, 'list.json': JSON.stringify(doc) + '\n',
  'coverage.json': JSON.stringify(report, null, 2) + '\n', 'webmcplet.js': runtime })) {
  fs.writeFileSync(path.join(output, filename), value);
}
for (const file of ['showcase.css', 'playground.js', 'jumper01_32.png']) {
  fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
}
fs.copyFileSync(path.join(release, 'LICENSE'), path.join(output, 'LICENSE-WebMCPlet.txt'));
fs.copyFileSync(path.join(__dirname, 'LICENSE-Apache-2.0.txt'), path.join(output, 'LICENSE-Apache-2.0.txt'));
console.log(doc.items.length + ' items, ' + doc.sections.length + ' sections, ' + unresolved.length + ' unresolved links');
