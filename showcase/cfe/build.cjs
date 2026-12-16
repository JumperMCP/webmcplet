'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { renderReadme } = require('../composio/readme.cjs');
const [source, release, output] = process.argv.slice(2).map(p => path.resolve(p));
const { build } = require(path.join(release, 'scripts/action-build.cjs'));
const { readCheckout } = require(path.join(release, 'checkout.cjs'));
const repo = 'nishaj0/claude-for-everything';
const url = 'https://jumpermcp.github.io/webmcplet/cfe/';
const env = { GITHUB_WORKSPACE: source, GITHUB_SERVER_URL: 'https://github.com',
  GITHUB_REPOSITORY: repo, WM_TITLE: 'Claude for Everything', WM_README: 'README.md' };
build({ ...env, WM_URL: url + 'default/', WM_OUT: '_stock' });
build({ ...env, WM_URL: url, WM_OUT: '_search', WM_EXCLUDE: 'Start here,Recently added' });
const doc = require(path.join(source, '_search/list.json'));
const stock = require(path.join(source, '_stock/list.json'));
const { source_url, source_revision } = doc.list;
assert.equal(source_revision, '62753272836fa3520fe98c835e8cfcbdae7e3ded');
assert.equal(source_url, 'https://github.com/' + repo);
assert.deepEqual(new Set(doc.items.map(i => i.id)), new Set(stock.items.map(i => i.id)));
assert.equal(doc.items.length, 255);
const { markdown, resolve } = readCheckout(path.join(source, 'README.md'), source_url, source_revision);
const article = renderReadme(markdown, resolve);
const readme = source_url + '/blob/' + source_revision + '/README.md';
const project = 'https://github.com/JumperMCP/webmcplet';
fs.mkdirSync(output, { recursive: true });
fs.cpSync(path.join(source, '_stock'), path.join(output, 'default'), { recursive: true });
for (const file of ['showcase.css', 'playground.js', 'jumper01_32.png'])
  fs.copyFileSync(path.join(__dirname, '../composio', file), path.join(output, file));
for (const file of ['list.json', 'webmcplet.js'])
  fs.copyFileSync(path.join(source, '_search', file), path.join(output, file));
fs.copyFileSync(path.join(release, 'LICENSE'), path.join(output, 'LICENSE-WebMCPlet.txt'));
fs.writeFileSync(path.join(output, 'index.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Claude for Everything · WebMCPlet showcase</title>
<meta name="description" content="Browse the complete Claude for Everything README and search its tools with WebMCPlet.">
<link rel="icon" type="image/png" sizes="32x32" href="jumper01_32.png">
<link rel="stylesheet" href="showcase.css">
<script src="webmcplet.js" data-webmcplet-title="Claude for Everything" data-webmcplet-src="list.json" data-webmcplet-panel="button" data-webmcplet-assistant="on" data-webmcplet-label="Search Claude for Everything" data-webmcplet-caption="" defer></script>
<script src="playground.js" defer></script></head><body>
<a class="skip" href="#contents">Skip to contents</a>
<header class="edition"><div class="shell edition-inner">
<p>Showcase by <a href="${project}">JumperMCP</a> · Claude for Everything plus WebMCPlet · No affiliation</p>
<div class="edition-links"><a href="${readme}">Source data</a><a href="https://cfe.zyrodev.in/">Original site</a><a href="default/">Default output</a></div></div></header>
<div class="tools list-search"><div class="shell toolbar">
<button id="open-search" type="button" aria-haspopup="dialog" disabled>Search</button></div></div>
<main class="shell">
<article class="readme" aria-label="Claude for Everything README">${article}</article>
</main>
<footer class="edition-footer"><div class="shell footer-columns">
<section class="console" id="agent-example" aria-labelledby="agent-heading">
<h2 id="agent-heading">Let your agent search</h2>
<p>In a WebMCP-enabled browser, ask your agent to find concat in this list and open its repository.</p>
<p id="registration" role="status"></p>
<div class="example"><h3>Find a local video editor with an MCP server</h3>
<p>Run the same search here and inspect the two tool calls.</p>
<button id="run-example" data-query="concat" type="button" disabled>Run example</button> <span id="example-status" role="status"></span>
<div id="example-result" class="result" hidden><h3 id="result-name"></h3><p id="result-description"></p>
<a id="result-link">Open repository <span aria-hidden="true">↗</span></a>
<details><summary>Inspect the two tool calls</summary><pre id="trace"></pre></details></div></div>
</section>
<section aria-labelledby="build-heading">
<h2 id="build-heading">Build this with WebMCPlet</h2>
<p>Search <a href="list.json">${doc.items.length} projects</a> by name or description. Search uses the category tables so each result includes the full description. The quick picks remain in the README.</p>
<div class="footer-links"><a href="default/">See the default Action output</a><a href="${project}#add-it-to-your-site">Add WebMCPlet to your list</a></div>
<p class="licenses"><a href="${readme}">README by nishaj0 and contributors</a> · <a href="LICENSE-WebMCPlet.txt">WebMCPlet license</a></p></section></div></footer>
</body></html>`);
fs.appendFileSync(path.join(output, 'showcase.css'), `
.readme table { width:100%; table-layout:fixed; border-collapse:collapse; }
.readme :is(td,th) { text-align:left; vertical-align:top; padding:.65rem; border-bottom:1px solid var(--rule); }
.readme th:first-child { width:24%; }
.readme th:nth-child(2) { width:17%; }
@media(max-width:640px) {
  .readme :is(table,tbody,tr,td) { display:block; }
  .readme thead { display:none; }
  .readme td { padding:.15rem 0; border:0; }
  .readme td:first-child { font-weight:700; }
  .readme td:nth-child(2) { color:var(--muted); font-size:.9rem; }
  .readme tr { padding:.75rem 0; border-bottom:1px solid var(--rule); }
}`);
