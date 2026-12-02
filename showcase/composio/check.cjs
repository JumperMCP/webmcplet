/* Test the served page. Pass a directory as argument two to record the browser run. */
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const [url, recording] = process.argv.slice(2);
async function call(page, name, args) {
  const result = await page.evaluate(async ({ name, args }) => {
    const api = document.modelContext;
    const tool = (await api.getTools()).find(t => t.name === name);
    const value = await api.executeTool(tool, args);
    return typeof value === 'string' ? JSON.parse(value) : value;
  }, { name, args });
  assert.equal(result.ok, true);
  return result;
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--enable-blink-features=WebMCP'] });
  const size = { width: 1100, height: 740 };
  try {
    if (recording) fs.mkdirSync(recording, { recursive: true });
    const context = await browser.newContext({ viewport: size, recordVideo: recording ? { dir: recording, size } : undefined });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    assert.deepEqual(await page.evaluate(async () => (await window.WebMCPlet.ready).registered), ['list_sections','list_find','list_get']);
    const sections = await call(page, 'list_sections', {});
    assert.ok(sections.sections.some(s => s.title === 'Development & Code Tools'));
    const found = await call(page, 'list_find', { query: 'Webapp Testing' });
    const item = found.items.find(i => i.name === 'Webapp Testing');
    assert.ok(item);
    const detail = await call(page, 'list_get', { id: item.id });
    assert.equal(found.list.source_url, 'https://github.com/ComposioHQ/awesome-claude-skills');
    assert.equal(found.list.source_revision, 'be2a406907dbc61b73e6827ded415c96139d13a2');
    assert.deepEqual(detail.list, found.list);
    assert.match(detail.fields.instructions, /\/blob\/[a-f0-9]{40}\/webapp-testing\/SKILL\.md$/);
    const reader = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });
    const articlePage = await reader.newPage();
    await articlePage.goto(url, { waitUntil: 'domcontentloaded' });
    const article = articlePage.locator('article');
    assert.equal(await article.getByRole('heading', { level: 1 }).textContent(), 'Awesome Claude Skills');
    const checkJSON = async name => {
      const response = await articlePage.request.get(new URL(name, url).href);
      assert.equal(response.status(), 200);
      return response.json();
    };
    const coverage = await checkJSON('coverage.json');
    assert.equal(coverage.readme_items, 86);
    assert.equal(coverage.unresolved.length, 78);
    assert.deepEqual(await article.locator('.unavailable').allTextContents(), coverage.unresolved.map(row => row.name));
    assert.equal(await article.getByText('Link unavailable', { exact: true }).count(), 78);
    assert.deepEqual(await article.locator('a[href^="#"]').evaluateAll(links => links
      .map(a => a.hash.slice(1)).filter(id => !document.getElementById(id))), []);
    assert.equal(await article.locator('pre code').filter({ hasText: '## When to Use This Skill' }).count(), 1);
    assert.equal(await article.getByRole('heading', { name: 'License', exact: true }).count(), 1);
    await articlePage.getByRole('navigation').getByRole('link', { name: 'Contents', exact: true }).click();
    await article.getByRole('link', { name: 'Development & Code Tools', exact: true }).click();
    assert.equal(new URL(articlePage.url()).hash, '#development--code-tools');
    const browsed = articlePage.locator('#development--code-tools + ul').getByRole('link', { name: item.name, exact: true });
    assert.equal(await browsed.getAttribute('href'), detail.fields.instructions);
    assert.ok(await articlePage.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await articlePage.getByRole('link', { name: 'Default Action output', exact: true }).click();
    assert.equal(new URL(articlePage.url()).pathname, new URL('default/', url).pathname);
    assert.equal(await articlePage.getByRole('heading', { level: 1 }).textContent(), 'Awesome Claude Skills');
    const stock = await checkJSON('default/list.json');
    assert.equal(stock.items.length, 99);
    assert.equal(stock.sections.length, 16);
    assert.equal(stock.list.source_revision, detail.list.source_revision);
    assert.equal(stock.list.page_url, new URL('default/', (await checkJSON('list.json')).list.page_url).href);
    await reader.close();
    const runExample = page.getByRole('button', { name: 'Run example' });
    await runExample.click();
    const result = page.locator('#example-result');
    await result.waitFor();
    assert.equal(await result.getByRole('link', { name: 'Open SKILL.md' }).getAttribute('href'), detail.fields.instructions);
    await result.locator('summary').click();
    assert.ok((await result.locator('pre').textContent()).includes(item.id));
    assert.equal(await page.locator('#registration').textContent(), '3 tools registered in this browser');
    const evidence = [
      ['list_sections({})', sections.sections.length + ' sections, including Development & Code Tools'],
      ['list_find({query: "Webapp Testing"})', item.name + ' · ' + item.description],
      ['list_get({id: result.id})', detail.fields.instructions]
    ];
    if (recording) {
      // Captions display results from the native calls above in the recorded browser.
      for (const [tool, result] of evidence) {
        await page.evaluate(([tool, result]) => {
          let caption = document.getElementById('recording-caption');
          if (!caption) {
            caption = document.createElement('aside'); caption.id = 'recording-caption';
            caption.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:#123d35;color:white;padding:20px 6vw;font:18px/1.5 system-ui;overflow-wrap:anywhere';
            document.body.append(caption);
          }
          const title = document.createElement('b'); title.textContent = 'Chromium WebMCP · ' + tool;
          const text = document.createElement('div'); text.textContent = result;
          caption.replaceChildren(title, text);
        }, [tool, result]);
        await page.waitForTimeout(2600);
      }
      await page.locator('#recording-caption').evaluate(n => n.remove());
    }
    const panel = page.locator('[data-webmcplet-host]');
    const trigger = panel.getByRole('button', { name: 'Search Awesome Claude Skills', exact: true });
    const box = await trigger.boundingBox();
    assert.equal(box.width, 30);
    assert.equal(box.height, 30);
    assert.equal(await trigger.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(0, 123, 255)');
    await trigger.focus();
    await trigger.press('Enter');
    await panel.locator('#wm-query').fill('Webapp Testing');
    await panel.locator('#wm-query').press('Enter');
    const link = panel.getByRole('link', { name: 'Webapp Testing', exact: true });
    await link.waitFor();
    assert.equal(await link.getAttribute('href'), detail.fields.instructions);
    const source = panel.locator('footer').getByRole('link', { name: 'Awesome Claude Skills' });
    assert.equal(await source.getAttribute('href'), found.list.source_url);
    if (recording) await page.waitForTimeout(2500);
    await panel.getByRole('button', { name: 'Close', exact: true }).click();
    const inlineSearch = page.locator('.list-search').getByRole('button', { name: 'Search', exact: true });
    await inlineSearch.focus();
    await inlineSearch.press('Enter');
    await panel.getByRole('dialog').waitFor();
    assert.equal(await panel.locator('#wm-query').inputValue(), 'Webapp Testing');
    assert.equal(await panel.locator('#wm-query').evaluate(el => el.matches(':focus')), true);
    await panel.getByRole('button', { name: 'Close', exact: true }).click();
    await page.waitForFunction(() => document.activeElement.id === 'open-search', null, { timeout: 3000 });
    const video = page.video();
    await context.close();
    if (video) {
      await video.saveAs(path.join(recording, 'composio-webmcplet.webm'));
      await video.delete();
    }
    console.log(JSON.stringify({ browser: browser.version(), tools: evidence, panel: 'passed' }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
