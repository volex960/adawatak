import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const BASE = process.env.BASE || 'http://127.0.0.1:8899';
const OUT = '/tmp/shots';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage']
});

const page = await browser.newPage();
await page.setViewport({ width: 1360, height: 1000, deviceScaleFactor: 1 });
await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
await new Promise(r => setTimeout(r, 600));
await page.screenshot({ path: OUT + '/home-desktop.png' });
await page.screenshot({ path: OUT + '/home-full.png', fullPage: true });

const m = await browser.newPage();
await m.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await m.goto(BASE + '/', { waitUntil: 'networkidle2' });
await new Promise(r => setTimeout(r, 500));
await m.screenshot({ path: OUT + '/home-mobile.png' });

// tool page: damj-pdf with files + result
const t = await browser.newPage();
await t.setViewport({ width: 1360, height: 1100 });
await t.goto(BASE + '/tools/damj-pdf/', { waitUntil: 'networkidle2' });
await (await t.$('#files')).uploadFile('/tmp/out/a.pdf', '/tmp/out/b.pdf');
await t.waitForFunction(() => !document.querySelector('#run').disabled);
await new Promise(r => setTimeout(r, 300));
await t.screenshot({ path: OUT + '/tool-merge-queued.png' });
await t.click('#run');
await t.waitForFunction(() => window.App.lastOutputs.length > 0, { timeout: 30000 });
await new Promise(r => setTimeout(r, 300));
await t.screenshot({ path: OUT + '/tool-merge-result.png' });

// crop tool with a selection
const c = await browser.newPage();
await c.setViewport({ width: 1360, height: 1100 });
await c.goto(BASE + '/tools/qas-suwar/', { waitUntil: 'networkidle2' });
await (await c.$('#files')).uploadFile('/tmp/out/photo.jpg');
await c.waitForFunction(() => !document.querySelector('#editor').hidden);
await c.click('[data-preset="16:9"]');
await new Promise(r => setTimeout(r, 300));
await c.screenshot({ path: OUT + '/tool-crop.png' });

// bg removal after click
const b = await browser.newPage();
await b.setViewport({ width: 1360, height: 1100 });
await b.goto(BASE + '/tools/izalat-khalfiya/', { waitUntil: 'networkidle2' });
await (await b.$('#files')).uploadFile('/tmp/out/bg.png');
await b.waitForFunction(() => !document.querySelector('#editor').hidden);
const box = await b.evaluate(() => { const r = document.querySelector('#cv').getBoundingClientRect(); return { x: r.x, y: r.y }; });
await b.mouse.click(box.x + 6, box.y + 6);
await b.click('#run');
await b.waitForFunction(() => window.App.lastOutputs.length > 0, { timeout: 30000 });
await new Promise(r => setTimeout(r, 300));
await b.screenshot({ path: OUT + '/tool-bg.png' });

// light compress + pdf->images range sanity
const lc = await browser.newPage();
await lc.setViewport({ width: 1360, height: 1100 });
await lc.goto(BASE + '/tools/daght-pdf/', { waitUntil: 'networkidle2' });
await (await lc.$('#files')).uploadFile('/tmp/out/bigimg.pdf');
await lc.click('#run');
await lc.waitForFunction(() => window.App.lastOutputs.length > 0 || document.querySelector('#status').dataset.state === 'err', { timeout: 60000 });
const lightMsg = await lc.evaluate(() => document.querySelector('#status').textContent);
console.log('light compress:', lightMsg);

await lc.goto(BASE + '/tools/pdf-ila-suwar/', { waitUntil: 'networkidle2' });
await (await lc.$('#files')).uploadFile('/tmp/out/a.pdf');
await lc.waitForFunction(() => document.querySelector('#meta').textContent.includes('3'));
await lc.evaluate(() => { document.querySelector('#range').value = '2-3'; });
await lc.click('#run');
await lc.waitForFunction(() => window.App.lastOutputs.length > 0 || document.querySelector('#status').dataset.state === 'err', { timeout: 60000 });
const rangeOut = await lc.evaluate(() => App.lastOutputs.map(f => f.name));
console.log('range pages:', JSON.stringify(rangeOut));

await browser.close();
console.log('shots in', OUT);
