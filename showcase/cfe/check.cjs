'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    for (const width of [390, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      page.setDefaultTimeout(5000);
      await page.route('https://**', route => route.abort());
      await page.goto('http://127.0.0.1:8000/cfe/');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.ok(await page.locator('.readme tbody tr').count() >= 255);
      for (const selector of ['#open-search', '[part="trigger"]']) {
        await page.locator(selector).click();
        await page.locator('dialog[open]').waitFor();
        await page.keyboard.press('Escape');
      }
      await page.click('#run-example');
      await page.waitForSelector('#result-link');
      assert.equal(await page.getAttribute('#result-link', 'href'), 'https://github.com/jub0t/concat');
      await page.close();
    }
  } finally { await browser.close(); }
})();
