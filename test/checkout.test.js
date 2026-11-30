'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const { importMarkdown } = require('../markdown.js');
const { readCheckout } = require('../checkout.cjs');
const list = { title: 'Demo', page_url: 'https://example.org/list/' };

test('pinned nested README, folder, file and missing targets', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'webmcplet-tree-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' });
  git('init', '-q');
  fs.mkdirSync(path.join(root, 'docs'));
  fs.mkdirSync(path.join(root, 'a b'));
  fs.writeFileSync(path.join(root, 'a b/SKILL.md'), '# Skill');
  const readme = path.join(root, 'docs/README.md');
  fs.writeFileSync(readme, '## Skills\n- [Kit](../a%20b/)\n- [Doc](../a%20b/SKILL.md#usage)\n- [Missing](../other/)\n');
  git('add', '.');
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', 'commit', '-qm', 'fixture');
  const sha = git('rev-parse', 'HEAD').trim();
  fs.writeFileSync(readme, 'changed since checkout');
  const { markdown, resolve } = readCheckout(readme, 'https://github.com/example/repo', sha);
  const { doc, report } = importMarkdown(markdown, list, { resolve });
  assert.equal(doc.items[0].url, 'https://github.com/example/repo/tree/' + sha + '/a%20b');
  assert.equal(doc.items[1].url, doc.items[0].fields.instructions + '#usage');
  assert.deepEqual(report.map(r => [r.line, r.target]), [[4, '../other/']]);
});

test('heading scopes, exclusion precedence, emphasized siblings and base URL', () => {
  const input = '## Skills\n**CRM**\n- [One](./one)\n_Sheets_\n- [Two](./two)\n### Resources\n- [Noise](./noise)\n## About\n- [Meta](./meta)';
  const { doc } = importMarkdown(input, list, { baseUrl: 'https://example.org/docs/README.md', includeSections: ['Skills'],
    excludeSections: ['Resources'], emphasisSections: ['Skills'] });
  assert.deepEqual(doc.items.map(i => [i.url, i.sections[0]]),
    [['https://example.org/docs/one', 'skills/crm'], ['https://example.org/docs/two', 'skills/sheets']]);
});
