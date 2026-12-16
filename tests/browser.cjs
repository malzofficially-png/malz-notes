const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/chromium', args:['--no-sandbox']});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:960},reducedMotion:'reduce'});
    page.setDefaultTimeout(5500);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', e => { if(e.type() === 'error') errors.push(e.text()); });
    const url = process.env.DEMO || pathToFileURL(path.resolve('index.html')).href;
    const get = id => page.locator('#'+id);
    const click = id => get(id).click();
    const fill = (id,value) => get(id).fill(value);
    const content = id => get(id).innerText();
    const val = id => get(id).inputValue();
    await page.goto(url);
    for (const width of [1440, 820, 390, 320]) {
      await page.setViewportSize({width,height:900});
      for (const mode of ['light','dark']) {
        await click('theme');
        assert.equal(await page.locator('html').getAttribute('data-theme'),mode);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Overflow at '+width);
      }
    }
    await page.setViewportSize({width:1320,height:880});
    await page.waitForFunction(()=>Array.from(document.images).every(i=>i.complete && i.naturalWidth));
    if (process.env.CAPTURE) {
      const fs = require('node:fs');
      fs.mkdirSync('screenshots',{recursive:true});
      await page.screenshot({path:'screenshots/desktop.png',fullPage:true});
      await page.setViewportSize({width:390,height:844});
      await page.screenshot({path:'screenshots/mobile.png',fullPage:true});
      await page.setViewportSize({width:1320,height:880});
    }
    await fill('title','Hello');
    await fill('body','A small notebook');
    await page.reload();
    assert.equal(await val('title'),'Hello');
    await click('new');
    await fill('title','Small plans');
    await click('new');
    await fill('title','Music');
    await fill('query','small');
    const results = get('list').locator('button');
    assert.equal(await results.count(),2);
    await results.last().click();
    assert.equal(await val('body'),'A small notebook');

    // Keep the next match visible even when the newest note is filtered out.
    page.once('dialog',d=>d.accept());
    await click('delete');
    assert.equal(await val('query'),'small');
    assert.equal(await val('title'),'Small plans');
    assert.equal(await results.getAttribute('aria-pressed'),'true');

    // Removing the last match should reveal the remaining notes.
    page.once('dialog',d=>d.accept());
    await click('delete');
    assert.equal(await val('query'),'');
    assert.equal(await val('title'),'Music');
    assert.equal(await results.getAttribute('aria-pressed'),'true');
    const shared = await browser.newContext({viewport:{width:900,height:800},reducedMotion:'reduce'});
    try {
      const a = await shared.newPage();
      const b = await shared.newPage();
      for (const tab of [a,b]) {
        tab.on('pageerror', e => errors.push(e.message));
        await tab.goto(url);
      }
      const titles = tab => tab.locator('#list button b').allTextContents();
      await a.locator('#title').fill('Note from tab A');
      await b.locator('#title').fill('Note from tab B');
      await b.reload();
      assert.deepEqual((await titles(b)).sort(), ['Note from tab A','Note from tab B']);
      a.once('dialog', d => d.accept());
      await a.locator('#delete').click();
      await b.reload();
      assert.deepEqual(await titles(b), ['Note from tab B']);
    } finally {
      await shared.close();
    }
    assert.deepEqual(errors, []);
    console.log('Passed layout, theme, image, interaction and cross-tab storage checks');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e); process.exitCode=1;});
