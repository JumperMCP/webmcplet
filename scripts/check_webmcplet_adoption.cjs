/* Follows webmcplet/README.md's "Try it on your list" and "Add it to your site" on the
 * hypothetical webmcplet/example/README.md: the commands and script tag are read from
 * the README, so the docs and this check change together.
 *
 *   node scripts/check_webmcplet_adoption.cjs
 *
 * The README downloads a tagged release; this check copies the same files from the
 * working tree, so it covers the revision under review.
 */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { spawn, execSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const DIR = path.resolve(__dirname, '..');
const EXAMPLE = path.join(DIR, 'example', 'README.md');
const PANEL = '[data-webmcplet-host]';
const readme = fs.readFileSync(path.join(DIR, 'README.md'), 'utf8');

// Identify the adopter recipes by the commands they teach. Headings are editorial.
function recipe(command) {
  const sections = readme.split(/^## /m).filter(text => text.includes(command));
  assert.equal(sections.length, 1, 'one README recipe containing ' + command);
  return sections[0];
}

function fenced(text, language) {
  const match = new RegExp('```' + language + '\\n([\\s\\S]*?)\\n\\s*```').exec(text);
  assert.ok(match, 'a ' + language + ' block');
  return match[1].split('\n').map(line => line.trim()).join('\n');
}

const trying = recipe('node build.cjs try https://'), adding = recipe('node webmcplet/build.cjs markdown ');
const download = fenced(trying, 'sh');
const files = ['webmcplet.js', 'build.cjs', 'markdown.js', 'checkout.cjs', 'github.js', 'try.js', 'LICENSE'];
const kept = adding.match(/^1\. Put ([^\n]+(?:\n {3}[^\n]+)*?) from that download/m)[1].match(/`([^`]+)`/g).map(f => f.slice(1, -1));
const build = fenced(adding, 'sh').replace(/\\\n/g, ' ');
const tag = fenced(adding, 'html');

function copy(names, from, into) {
  fs.mkdirSync(into, { recursive: true });
  for (const name of names) fs.copyFileSync(path.join(from, name), path.join(into, name));
}

// The documented `try` command, with the example README in place of a repository URL.
function startTry(cwd) {
  const command = /^node build\.cjs try (\S+)$/m.exec(download);
  assert.ok(command, 'the try command');
  const child = spawn('node', ['build.cjs', 'try', EXAMPLE], { cwd });
  return new Promise((resolve, reject) => {
    let out = '';
    child.stdout.on('data', chunk => {
      out += chunk;
      const url = /Preview: (\S+)/.exec(out);
      if (url) resolve({ child, url: url[1], out });
    });
    child.stderr.on('data', chunk => { out += chunk; });
    child.on('exit', code => reject(new Error('try exited ' + code + ': ' + out)));
  });
}

function serveStatic(root) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
  const server = http.createServer((request, response) => {
    const name = new URL(request.url, 'http://127.0.0.1').pathname.replace(/^\/$/, '/index.html');
    const file = path.join(root, path.normalize(name));
    if (!file.startsWith(root) || !fs.existsSync(file)) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(response);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function tools(page, url, sourceUrl) {
  const violations = [], requested = new Set();
  page.on('request', request => requested.add(new URL(request.url()).origin));
  await page.exposeFunction('recordPolicyViolation', directive => violations.push(directive));
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', e => window.recordPolicyViolation(e.effectiveDirective)));
  await page.goto(url);
  const ready = await page.evaluate(() => window.WebMCPlet.ready);
  assert.deepEqual(ready.registered, ['list_sections', 'list_find', 'list_get']);
  const found = await page.evaluate(async () => {
    const tool = (await document.modelContext.getTools()).find(t => t.name === 'list_find');
    const result = await document.modelContext.executeTool(tool, { query: 'markdown editor' });
    return typeof result === 'string' ? JSON.parse(result) : result;
  });
  assert.deepEqual(found.items.map(i => i.name), ['Inkwell', 'Plainpage']);
  assert.equal(found.list.source_url, sourceUrl);
  await page.locator(PANEL).locator('button.trigger').click();
  const footer = page.locator(PANEL).locator('footer');
  const source = footer.getByRole('link', { name: found.list.title, exact: true });
  await source.waitFor();
  assert.equal(await source.getAttribute('href'), sourceUrl || found.page_url);
  assert.match(await footer.textContent(), / · Search by WebMCPlet/);
  await page.locator(PANEL).locator('#wm-query').fill('video'); await page.keyboard.press('Enter');
  const results = page.locator(PANEL).locator('ol[aria-label="Results"] li');
  await results.first().waitFor();
  assert.equal(await results.count(), 1);
  assert.equal(await results.locator('a').first().textContent(), 'Reelcut');
  assert.deepEqual(violations, []);
  assert.deepEqual([...requested], [new URL(url).origin]);
}

async function browseEveryPage(browser, url, doc) {
  const page = await browser.newPage();
  try {
    const items = Array.from({ length: 33 }, (_, i) => ({
      ...doc.items[0], id: 'page-' + i, name: 'Project ' + i, fields: { note: '字'.repeat(1300) }
    }));
    const list = { ...doc, items, fields: { note: { label: 'Note', meaning: 'Publisher note', type: 'string' } } };
    await page.route('**/list.json', route => route.fulfill({ json: list }));
    await page.goto(url);
    const panel = page.locator(PANEL);
    await panel.locator('button.trigger').click();
    await panel.locator('#wm-query').press('Enter');
    const rows = panel.locator('ol[aria-label="Results"] li');
    await rows.first().waitFor();
    const more = panel.getByRole('button', { name: 'Show more', exact: true });
    let shown = await rows.count();
    assert.ok(shown > 0 && shown < 12);
    while (shown < items.length) {
      await more.click();
      await rows.nth(shown).waitFor();
      shown = await rows.count();
    }
    assert.deepEqual(await rows.locator('a').allTextContents(), items.map(i => i.name));
    assert.equal(await more.isVisible(), false);
  } finally { await page.close(); }
}

async function fieldControls(browser, url, doc) {
  const context = await browser.newContext({ permissions: ['clipboard-read','clipboard-write'] });
  const page = await context.newPage();
  doc.fields = {
    kind: { label: 'Kind', meaning: 'Example group', type: 'list', filter: true },
    guide: { label: 'Guide', meaning: 'Example guide', type: 'string', display: 'link' },
    snippet: { label: 'snippet', meaning: 'Example text', type: 'string', source: 'Maintainer fixture', display: 'copy' }
  };
  doc.items[0].fields = { kind: ['selected'], guide: 'https://example.org/guide', snippet: 'example command' };
  await page.route('**/list.json', route => route.fulfill({ json: doc }));
  await page.goto(url);
  await page.locator(PANEL).locator('button.trigger').click();
  await page.locator(PANEL).getByRole('combobox', { name: /Kind/ }).selectOption('selected');
  await page.locator(PANEL).locator('code').filter({ hasText: 'example command' }).waitFor();
  assert.equal(await page.locator(PANEL).getByRole('button', { name: 'Copy snippet' }).count(), 0);
  await page.route(url, async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('data-webmcplet-src=', 'data-webmcplet-copy-fields="snippet" data-webmcplet-src=') });
  });
  await page.goto(url);
  const panel = page.locator(PANEL);
  await panel.locator('button.trigger').click();
  const select = panel.getByRole('combobox', { name: /Kind/ });
  await select.selectOption('selected');
  const results = panel.locator('ol[aria-label="Results"] li');
  await results.first().waitFor();
  assert.equal(await results.count(), 1);
  assert.equal(await results.getByRole('link', { name: 'Guide' }).getAttribute('href'), doc.items[0].fields.guide);
  await results.getByRole('button', { name: 'Copy snippet' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'example command');
  await select.selectOption('');
  await results.nth(doc.items.length - 1).waitFor();
  assert.equal(await results.count(), doc.items.length);
  await context.close();
}

async function rendering(browser, url, source) {
  const page = await browser.newPage();
  try {
    const doc = structuredClone(source);
    const marker = '<em data-museum>Exhibit</em>';
    doc.items[0].name = marker;
    doc.items[0].description = 'A museum record.';
    doc.items[0].link = 'catalog:sample';
    await page.route('**/list.json', route => route.fulfill({json:doc}));
    await page.goto(url);
    const panel = page.locator(PANEL);
    await panel.locator('button.trigger').click();
    await panel.locator('#wm-query').fill('museum');
    await page.keyboard.press('Enter');
    const link = panel.getByRole('link', {name:marker});
    await link.waitFor();
    assert.equal(await link.getAttribute('href'), doc.items[0].url);
    assert.equal(await panel.locator('[data-museum]').count(), 0);
  } finally { await page.close(); }
}

async function assistantPermissions(browser, url) {
  for (const allowRead of [false, true]) {
    const page = await browser.newPage();
    try {
      await page.route(url, async route => {
        const response = await route.fetch();
        const attrs = 'data-webmcplet-assistant="on" ' + (allowRead ?
          'data-webmcplet-assistant-tools="museum_read museum_edit" data-webmcplet-diagnostics="on" ' : '');
        await route.fulfill({ response, body: (await response.text()).replace('data-webmcplet-src=', attrs + 'data-webmcplet-src=') });
      });
      await page.addInitScript(() => {
        window.called = [];
        const extension = (name, readOnlyHint) => ({
          name, description: 'A museum fixture', annotations: {readOnlyHint},
          inputSchema: {type:'object', properties:{}, additionalProperties:false},
          execute() { window.called.push(name); return {ok:true, view:{label:'Alternate view', href:'https://museum.example/catalog'}}; }
        });
        window.webmcpletTools = [extension('museum_read', true), extension('museum_edit', false)];
        Object.defineProperty(window, 'LanguageModel', {configurable:true, value:{
          availability: async () => 'available',
          async create() {
            const replies = [
              {action:'call', tool:'museum_edit', args:{}},
              {action:'call', tool:'museum_read', args:{unlisted:'fixture'}},
              {action:'call', tool:'museum_read', args:{}},
              {action:'answer', ids:[], text:'Museum fixture complete.'}
            ];
            return {prompt: async () => JSON.stringify(replies.shift()), destroy() {}};
          }
        }});
      });
      await page.goto(url);
      const panel = page.locator(PANEL);
      await panel.locator('button.trigger').click();
      await panel.getByRole('textbox', {name:'Question'}).fill('Museum lookup');
      await panel.getByRole('button', {name:'Send'}).click();
      await panel.getByText('Museum fixture complete.', {exact:true}).waitFor();
      assert.deepEqual(await page.evaluate(() => window.called), allowRead ? ['museum_read'] : []);
      assert.equal(await panel.getByRole('link', {name:'Alternate view'}).count(), 0);
      assert.equal(await page.evaluate(() => Boolean(window.WebMCPlet.lastAnswer)), allowRead);
      await panel.getByRole('button', {name:'New conversation'}).click();
      assert.equal(await page.evaluate(() => Boolean(window.WebMCPlet.lastAnswer)), false);
    } finally { await page.close(); }
  }
}

(async () => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'webmcplet-adoption-'));
  const options = { headless: true, args: ['--enable-blink-features=WebMCP'] };
  if (process.env.CHROMIUM_PATH) options.executablePath = process.env.CHROMIUM_PATH;
  if (process.env.CHROMIUM_NO_SANDBOX === '1') options.args.push('--no-sandbox');
  const browser = await chromium.launch(options);
  const report = { browser: browser.version(), files, kept, status: 'running' };
  let preview, server;
  try {
    // Try it: download, then preview.
    const download = path.join(work, 'download');
    fs.mkdirSync(download);
    execSync('bash "$PACKAGER" "$PWD"', { cwd: download, env: { ...process.env, PACKAGER: path.join(DIR, 'scripts/package-release.sh') } });
    const verifyAndExtract = fenced(trying, 'sh').split('\n').find(line => line.startsWith('shasum '));
    assert.ok(verifyAndExtract);
    execSync(verifyAndExtract, { cwd: download, env: { ...process.env, v: 'v' + require('../webmcplet.js').RELEASE } });
    preview = await startTry(download);
    assert.match(preview.out, /^5 items in 5 sections from /m);
    await tools(await browser.newPage(), preview.url);
    report.try = 'preview served; tools and panel search work';

    // Add it: keep the listed files, build list.json, add the tag to a page.
    assert.deepEqual(kept, files.filter(f => f !== 'try.js'));
    const site = path.join(work, 'site');
    copy(kept, download, path.join(site, 'webmcplet'));
    fs.copyFileSync(EXAMPLE, path.join(site, 'README.md'));
    execSync(build, { cwd: site, stdio: 'pipe', shell: '/bin/bash' });
    fs.renameSync(path.join(site, 'list.json'), path.join(site, 'webmcplet', 'list.json'));
    fs.writeFileSync(path.join(site, 'webmcplet', 'index.html'),
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Awesome X</title>' + tag + '</head><body><h1>Awesome X</h1></body></html>');
    server = await serveStatic(path.join(site, 'webmcplet'));
    await tools(await browser.newPage(), 'http://127.0.0.1:' + server.address().port + '/', 'https://github.com/you/awesome-x');
    await browseEveryPage(browser, 'http://127.0.0.1:' + server.address().port + '/',
      JSON.parse(fs.readFileSync(path.join(site, 'webmcplet', 'list.json'), 'utf8')));
    report.add = 'documented build and tag; tools and panel search work';
    await fieldControls(browser, 'http://127.0.0.1:' + server.address().port + '/',
      JSON.parse(fs.readFileSync(path.join(site, 'webmcplet', 'list.json'), 'utf8')));
    await rendering(browser, 'http://127.0.0.1:' + server.address().port + '/',
      JSON.parse(fs.readFileSync(path.join(site, 'webmcplet', 'list.json'), 'utf8')));
    await assistantPermissions(browser, 'http://127.0.0.1:' + server.address().port + '/');
    report.assistant = 'core defaults, reviewed extension, validated arguments, view origin, trace reset';
    report.status = 'passed';
  } finally {
    if (preview) preview.child.kill();
    if (server) server.close();
    await browser.close();
    fs.rmSync(work, { recursive: true, force: true });
    fs.mkdirSync('tmp/site-qa', { recursive: true });
    fs.writeFileSync('tmp/site-qa/webmcplet-adoption.json', JSON.stringify(report, null, 2) + '\n');
  }
  console.log(JSON.stringify(report));
})().catch(error => { console.error(error); process.exitCode = 1; });
