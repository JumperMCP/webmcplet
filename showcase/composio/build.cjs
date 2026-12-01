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
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Awesome Claude Skills · WebMCPlet demo</title>
<style>body{font:1.1rem/1.6 system-ui,sans-serif;color:#222b28;background:#faf9f4;max-width:48rem;margin:9vh auto;padding:0 1.3rem}h1{font:600 clamp(2.8rem,8vw,5rem)/1 Georgia,serif;margin:.45em 0}a{color:#154f47;text-underline-offset:.15em}footer{border-top:1px solid #bbb;padding-top:1rem;font-size:.9rem}code{overflow-wrap:anywhere}</style>
<link rel="stylesheet" href="showcase.css">
<script src="webmcplet.js" data-webmcplet-title="Awesome Claude Skills" data-webmcplet-src="list.json" data-webmcplet-panel="button" data-webmcplet-label="Search Awesome Claude Skills" data-webmcplet-caption="" defer></script>
</head><body><main><h1>Awesome Claude Skills</h1>
<p>Open the blue square in the lower-right corner to search Composio’s list by skill or section. Try “Webapp Testing” and open its instructions. A browser agent with WebMCP can use the same list.</p>
<p>${report.readme_items} README entries · ${report.directory_additions} additional directory skills · <a href="coverage.json">${unresolved.length} unresolved README links</a></p>
<p><a href="${escapeHtml(example.link)}">Read Webapp Testing’s SKILL.md</a> · <a href="list.json">Browse the list data</a></p></main>
<footer>Independent demo by <a href="https://github.com/JumperMCP/webmcplet">JumperMCP</a>, using WebMCPlet ${version}.
List entries adapted from <a href="${sourceReadme}">Composio’s README at ${revision.slice(0,7)}</a> under <a href="LICENSE-Apache-2.0.txt">Apache 2.0</a>. Individual skills carry their upstream licenses. <a href="LICENSE-WebMCPlet.txt">WebMCPlet license</a>.</footer></body></html>\n`;
fs.mkdirSync(output, { recursive: true });
for (const [filename, value] of Object.entries({ 'index.html': html, 'list.json': JSON.stringify(doc) + '\n',
  'coverage.json': JSON.stringify(report, null, 2) + '\n', 'webmcplet.js': runtime })) {
  fs.writeFileSync(path.join(output, filename), value);
}
fs.copyFileSync(path.join(__dirname, 'showcase.css'), path.join(output, 'showcase.css'));
fs.copyFileSync(path.join(release, 'LICENSE'), path.join(output, 'LICENSE-WebMCPlet.txt'));
fs.copyFileSync(path.join(__dirname, 'LICENSE-Apache-2.0.txt'), path.join(output, 'LICENSE-Apache-2.0.txt'));
console.log(doc.items.length + ' items, ' + doc.sections.length + ' sections, ' + unresolved.length + ' unresolved links');
