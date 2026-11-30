/* Resolve README links against a specific GitHub tree without network access. */
'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { SOURCE_BYTES } = require('./webmcplet.js');

function readCheckout(filename, repository, revision) {
  const match = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)\/?$/.exec(repository || '');
  if (!match || !/^[0-9a-f]{40}$/i.test(revision || '')) {
    throw Error('A verified checkout requires --source-url https://github.com/OWNER/REPO and --source-revision FULL_SHA.');
  }
  const base = 'https://github.com/' + match[1] + '/' + match[2].replace(/\.git$/, '');
  const cwd = path.dirname(path.resolve(filename));
  const git = (...args) => execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const root = git('rev-parse', '--show-toplevel').trim();
  const readme = path.relative(root, path.resolve(filename)).split(path.sep).join('/');
  const entries = new Map();
  for (const line of git('ls-tree', '--full-tree', '-rzt', revision).split('\0')) {
    if (!line) continue;
    const tab = line.indexOf('\t');
    const [mode, kind] = line.slice(0, tab).split(' ');
    if (kind === 'tree' || (kind === 'blob' && /^100/.test(mode))) entries.set(line.slice(tab + 1), kind);
  }
  function target(name) {
    const kind = entries.get(name);
    if (!kind) return null;
    return base + '/' + kind + '/' + revision + '/' + name.split('/').map(encodeURIComponent).join('/');
  }
  function resolve(href) {
    // A synthetic URL decodes path and fragment separately. Reject escapes above
    // the repository root before generating a GitHub URL.
    const index = href.search(/[?#]/);
    const encoded = index < 0 ? href : href.slice(0, index);
    let decoded;
    try { decoded = decodeURIComponent(encoded); } catch (_) { return null; }
    if (!decoded || decoded.startsWith('/') || decoded.includes('\\')) return null;
    const name = path.posix.join(path.posix.dirname(readme), decoded).replace(/\/$/, '');
    if (name === '..' || name.startsWith('../')) return null;
    const url = target(name);
    return url && { url: url + (index < 0 ? '' : href.slice(index)), instructions: target(name + '/SKILL.md') };
  }
  if (entries.get(readme) !== 'blob') throw Error('Expected a tracked regular README.');
  if (Number(git('cat-file', '-s', revision + ':' + readme)) > SOURCE_BYTES) throw Error('README exceeds 8 MiB.');
  return { markdown: git('show', revision + ':' + readme), resolve };
}
module.exports = { readCheckout };
