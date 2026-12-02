'use strict';
const MarkdownIt = require('markdown-it');
const sanitizeHtml = require('sanitize-html');

function renderReadme(markdown, resolve) {
  const md = new MarkdownIt({ html: true });
  const tokens = md.parse(markdown, {});
  const ids = new Set();
  for (const [i, token] of tokens.entries()) {
    if (token.type !== 'heading_open') continue;
    const slug = tokens[i + 1].content.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/ /g, '-');
    let id = slug;
    for (let n = 1; ids.has(id); n++) id = slug + '-' + n;
    ids.add(id);
    token.attrSet('id', id);
  }
  function destination(href) {
    if (!href) return null;
    if (href.startsWith('#')) return href;
    if (/^(https?:\/\/|mailto:)/i.test(href)) return href;
    if (/^(\/|[a-z][a-z0-9+.-]*:)/i.test(href)) return null;
    const target = resolve(href);
    return target && (target.instructions || target.url);
  }

  // Keep the link's original words and its following description when a local
  // destination is absent. The visible status is also present without CSS or JS.
  for (const { children } of tokens) {
    if (!children) continue;
    let missing = false;
    for (const child of children) {
      if (child.type === 'link_open') {
        missing = !destination(child.attrGet('href'));
        if (missing) Object.assign(child, { type: 'html_inline', content: '<span class="unavailable">' });
      } else if (child.type === 'link_close' && missing) {
        Object.assign(child, { type: 'html_inline', content: '</span> <small class="link-status">Link unavailable</small>' });
        missing = false;
      }
    }
  }
  return sanitizeHtml(md.renderer.render(tokens, md.options, {}), {
    allowedTags: ['h1','h2','h3','h4','h5','h6','p','div','ul','ol','li','a','img','strong','em','b','s','hr','br',
      'blockquote','pre','code','table','thead','tbody','tr','td','th','span','small'],
    allowedAttributes: { h1: ['align'], h2: ['id'], h3: ['id'], h4: ['id'], h5: ['id'], h6: ['id'],
      p: ['align'], a: ['href'], img: ['src','alt','width','height'], ol: ['start'], small: ['class'], span: ['class'] },
    allowedClasses: { small: ['link-status'], span: ['unavailable'] },
    allowedSchemes: ['https', 'http', 'mailto'], allowedSchemesByTag: { img: ['https'] }, allowProtocolRelative: false,
    transformTags: { a(tagName, attrs) {
      const href = destination(attrs.href);
      return href ? { tagName, attribs: { href } } : { tagName: 'span', attribs: {} };
    } }
  });
}

function renderPage({ article, doc, report, stock }) {
  const { revision, repository, runtime, unresolved } = report;
  const readme = repository + '/blob/' + revision + '/README.md';
  const project = 'https://github.com/JumperMCP/webmcplet';
  const example = doc.items.find(i => i.name === 'Webapp Testing');
  if (!example?.fields.instructions) throw Error('Missing verified Webapp Testing instructions');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Awesome Claude Skills · WebMCPlet showcase</title>
<meta name="description" content="Browse Composio’s complete Awesome Claude Skills README and search its skills with WebMCPlet.">
<link rel="icon" type="image/png" sizes="32x32" href="jumper01_32.png">
<link rel="stylesheet" href="showcase.css">
<script src="webmcplet.js" data-webmcplet-title="Awesome Claude Skills" data-webmcplet-src="list.json" data-webmcplet-panel="button" data-webmcplet-label="Search Awesome Claude Skills" data-webmcplet-caption="" defer></script>
<script src="playground.js" defer></script></head><body>
<a class="skip" href="#contents">Skip to contents</a>
<header class="edition"><div class="shell edition-inner">
<p>Independent showcase by <a href="${project}">JumperMCP</a> · Composio’s README with WebMCPlet search</p>
<div class="edition-links"><a href="${readme}">Source README</a><a href="default/">Default Action output</a></div></div></header>
<nav class="tools" aria-label="Browse and search"><div class="shell toolbar">
<a href="#contents">Contents</a><span class="list-search"><button id="open-search" type="button" aria-haspopup="dialog" disabled>Search</button></span>
<a href="#agent-example">Let your agent search</a></div></nav>
<main class="shell">
<article class="readme" aria-label="Composio’s README">${article}</article>
<section class="console" id="agent-example" aria-labelledby="agent-heading">
<h2 id="agent-heading">Let your agent search</h2>
<p>In a WebMCP-enabled browser, ask your agent to find Webapp Testing in this list and open its skill instructions.</p>
<p id="registration" role="status"></p>
<div class="example"><h3>Find a skill for testing a web app</h3>
<p>Run the same search here and inspect the two tool calls.</p>
<button id="run-example" type="button" disabled>Run example</button> <span id="example-status" role="status"></span>
<noscript><p><a href="${example.link}">Read the Webapp Testing instructions</a>.</p></noscript>
<div id="example-result" class="result" hidden><h3 id="result-name"></h3><p id="result-description"></p>
<a id="result-link">Open SKILL.md <span aria-hidden="true">↗</span></a>
<details><summary>Inspect the two tool calls</summary><pre id="trace"></pre></details></div></div>
</section></main>
<footer><div class="shell">
<h2>Build this with WebMCPlet</h2><p>This edition renders the full README and indexes the Skills section.
<a href="list.json">${report.readme_items} README entries</a> are searchable.${report.directory_additions ? ' The directory adds ' + report.directory_additions + ' skills.' : ''}
<a href="coverage.json">${unresolved.length} entries have unavailable links</a> at <a href="${readme}">revision ${revision.slice(0,7)}</a>.</p>
<p>The unfiltered v${runtime} Action imports ${stock.items.length} entries across ${stock.sections.length} sections from the same README.</p>
<div class="footer-links"><a href="default/">See the default Action output</a><a href="${project}#add-it-to-your-site">Add WebMCPlet to your list</a></div>
<p class="licenses"><a href="LICENSE-Apache-2.0.txt">README license</a> · <a href="LICENSE-WebMCPlet.txt">WebMCPlet license</a></p></div></footer>
</body></html>\n`;
}

module.exports = { renderReadme, renderPage };
