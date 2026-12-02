/* Build both editions from the same pinned upstream README and release. */
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { renderReadme, renderPage } = require('./readme.cjs');

const repository = 'https://github.com/ComposioHQ/awesome-claude-skills';
const revision = 'be2a406907dbc61b73e6827ded415c96139d13a2';
const version = '0.4.1';
const digest = 'a3d8706fa5ed3d5e1f42766cbc60b679d07edab773d64d6793d71b9c1d9c777f';
const actionDigest = '042b910b6ccbe6b46d0022b7f6340f95f192cab058045ca94126d6bb26c5f329';
const [checkout, release, output, pageUrl, mode] = process.argv.slice(2);
if (!checkout || !release || !output || !pageUrl || (mode && mode !== '--directory')) {
  throw Error('Expected SOURCE_CHECKOUT RELEASE_DIR OUTPUT_DIR PAGE_URL [--directory]');
}
const page = new URL(pageUrl);
if (!['http:', 'https:'].includes(page.protocol) || page.search || page.hash) throw Error('Use an HTTP(S) site directory URL.');
if (!page.pathname.endsWith('/')) page.pathname += '/';
const sha = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
if (sha(path.join(release, 'webmcplet.js')) !== digest) throw Error('Expected WebMCPlet ' + version);
const { readCheckout } = require(path.resolve(release, 'checkout.cjs'));
const { leadingLink } = require(path.resolve(release, 'markdown.js'));
const { normalizeUrl, validate } = require(path.resolve(release, 'webmcplet.js'));
const readJSON = file => JSON.parse(fs.readFileSync(file, 'utf8'));

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'webmcplet-composio-'));
try {
  // The Action reads HEAD and requires a clean output directory inside the checkout.
  // An isolated clone also works when the supplied checkout is on a different branch.
  const root = path.join(temp, 'upstream');
  execFileSync('git', ['clone', '--quiet', '--local', '--no-checkout', path.resolve(checkout), root]);
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' });
  git('checkout', '--quiet', '--detach', revision);
  // Release archives contain the CLI. The composite Action entry point ships in Git.
  const entry = 'scripts/action-build.cjs';
  const releasedEntry = path.resolve(release, entry);
  const action = fs.existsSync(releasedEntry) ? releasedEntry : path.resolve(__dirname, '../..', entry);
  if (sha(action) !== actionDigest) throw Error('Supply the v0.4.1 scripts/action-build.cjs alongside the released CLI.');
  const install = path.join(temp, 'action');
  fs.mkdirSync(path.join(install, 'scripts'), { recursive: true });
  fs.copyFileSync(action, path.join(install, entry));
  for (const file of ['build.cjs', 'checkout.cjs', 'github.js', 'markdown.js', 'try.js', 'webmcplet.js', 'LICENSE']) {
    fs.copyFileSync(path.join(release, file), path.join(install, file));
  }
  const { build } = require(path.join(install, entry));
  const env = { GITHUB_WORKSPACE: root, GITHUB_SERVER_URL: 'https://github.com',
    GITHUB_REPOSITORY: 'ComposioHQ/awesome-claude-skills', WM_TITLE: 'Awesome Claude Skills', WM_README: 'README.md' };
  build({ ...env, WM_URL: new URL('default/', page).href, WM_OUT: '_default' });
  build({ ...env, WM_URL: page.href, WM_INCLUDE: 'Skills', WM_OUT: '_skills' });

  const { markdown, resolve } = readCheckout(path.join(root, 'README.md'), repository, revision);
  const doc = readJSON(path.join(root, '_skills/list.json'));
  const lines = markdown.split(/\r?\n/);
  const unresolved = readJSON(path.join(root, '_skills/import-report.json'))
    .filter(row => row.reason === 'Target absent at revision').map(({ line, reason }) => {
      const item = leadingLink(lines[line - 1].replace(/^\s*[-*+]\s+/, ''));
      if (!item) throw Error('Could not identify missing link on README line ' + line);
      return { line, name: item.name, target: item.url, reason };
    });
  const report = { repository, revision, runtime: version, runtime_sha256: digest,
    readme_items: doc.items.length, directory_additions: 0, overlaps: 0, unresolved };
  doc.fields.origin = { label: 'Source', type: 'list', meaning: 'Where the entry was found in this checkout.', filter: true };
  for (const item of doc.items) {
    item.fields ||= {};
    item.fields.origin = ['README'];
    if (item.fields.instructions) item.link = item.fields.instructions;
  }
  if (mode === '--directory') {
    const section = 'directory-automations';
    doc.sections.push({ id: section, title: 'Composio directory automations' });
    const byId = new Map(doc.items.map(i => [i.id, i]));
    const files = git('ls-tree', '-rz', '--name-only', revision, 'composio-skills').split('\0');
    for (const file of files.filter(p => /^composio-skills\/[^/]+\/SKILL\.md$/.test(p)).sort()) {
      const dir = path.posix.dirname(file);
      const { url, instructions } = resolve(dir);
      const id = normalizeUrl(url);
      const existing = byId.get(id);
      if (existing) {
        existing.sections.push(section);
        existing.fields.origin.push('Directory');
        report.overlaps++;
      } else {
        doc.items.push({ id, url, link: instructions, name: path.posix.basename(dir),
          description: 'Automation skill from the Composio skills directory.', sections: [section],
          fields: { origin: ['Directory'], instructions } });
        report.directory_additions++;
      }
    }
  }
  const problems = validate(doc);
  if (problems.length) throw Error(problems.join('\n'));
  const article = renderReadme(markdown, resolve);
  const stock = readJSON(path.join(root, '_default/list.json'));
  const html = renderPage({ article, doc, report, stock });
  fs.mkdirSync(output, { recursive: true });
  fs.cpSync(path.join(root, '_default'), path.join(output, 'default'), { recursive: true });
  for (const [filename, value] of Object.entries({ 'index.html': html, 'list.json': JSON.stringify(doc) + '\n',
    'coverage.json': JSON.stringify(report, null, 2) + '\n' })) fs.writeFileSync(path.join(output, filename), value);
  for (const file of ['showcase.css', 'playground.js', 'jumper01_32.png', 'LICENSE-Apache-2.0.txt']) {
    fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
  }
  fs.copyFileSync(path.join(release, 'webmcplet.js'), path.join(output, 'webmcplet.js'));
  fs.copyFileSync(path.join(release, 'LICENSE'), path.join(output, 'LICENSE-WebMCPlet.txt'));
  console.log(doc.items.length + ' searchable skills, ' + unresolved.length + ' unavailable links, ' + stock.items.length + ' stock entries');
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
