// The composite Action owns its output directory. The CLI also supports arbitrary local paths.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

function workspacePath(root, input, kind) {
  const parts = input.split('/');
  if (path.isAbsolute(input) || parts.some(p => !p || p === '.' || p === '..' || p.toLowerCase() === '.git' || p.includes('\\'))) {
    throw Error(kind + ' must be a relative path inside the checkout.');
  }
  let current = root;
  for (const [i, part] of parts.entries()) {
    current = path.join(current, part);
    const leaf = i === parts.length - 1;
    const stat = fs.lstatSync(current, { throwIfNoEntry: false });
    if (stat && (stat.isSymbolicLink() || (leaf && kind === 'README' ? !stat.isFile() : !stat.isDirectory()))) {
      throw Error('Unexpected file type in ' + kind + ' path.');
    }
    if (!stat && kind === 'README') throw Error('README missing.');
    if (!stat && !leaf) fs.mkdirSync(current);
  }
  return current;
}

function build(env) {
  const root = fs.realpathSync(env.GITHUB_WORKSPACE);
  const source = workspacePath(root, env.WM_README.replace(/^\.\//, ''), 'README');
  const out = workspacePath(root, env.WM_OUT.replace(/^\.\//, '').replace(/\/$/, ''), 'output');
  if (fs.existsSync(out) && fs.readdirSync(out).length) throw Error('Select a new or empty output directory.');
  const stage = fs.mkdtempSync(path.join(path.dirname(out), '.webmcplet-build-'));
  try {
    const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' }).trim();
    if (fs.realpathSync(git('rev-parse', '--show-toplevel')) !== root) throw Error('Expected a checkout at the workspace root.');
    if (fs.realpathSync(execFileSync('git', ['-C', path.dirname(source), 'rev-parse', '--show-toplevel'], {encoding:'utf8'}).trim()) !== root)
      throw Error('README must belong to the workspace checkout.');
    const revision = git('rev-parse', 'HEAD');
    const cli = path.resolve(__dirname, '../build.cjs');
    const run = (...args) => execFileSync(process.execPath, [cli, ...args], { cwd: root, stdio: 'inherit' });
    const report = path.join(stage, 'import-report.json'), doc = path.join(stage, 'list.json');
    run('markdown', source, '--title', env.WM_TITLE, '--page-url', env.WM_URL, '--source-url',
      env.GITHUB_SERVER_URL + '/' + env.GITHUB_REPOSITORY, '--source-revision', revision,
      '--verify-checkout', 'on', '--include-sections', env.WM_INCLUDE || '', '--exclude-sections',
      env.WM_EXCLUDE || '', '--report', report, '--out', doc);
    const summaries = JSON.parse(fs.readFileSync(report, 'utf8')).map(({line, reason, codepoint}) =>
      codepoint ? {line, reason, codepoint} : {line, reason});
    fs.writeFileSync(report, JSON.stringify(summaries) + '\n');
    run('site', doc, '--out', stage);
    const manifest = ['LICENSE', 'import-report.json', 'index.html', 'list.json', 'webmcplet.js'];
    if (JSON.stringify(fs.readdirSync(stage).sort()) !== JSON.stringify(manifest)) throw Error('Unexpected output manifest.');
    fs.renameSync(stage, out);
  } finally { fs.rmSync(stage, { recursive: true, force: true }); }
}
if (require.main === module) build(process.env);
module.exports = { build };
