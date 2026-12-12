import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const BASE = process.env.BASE || 'http://127.0.0.1:8899';
const OUT = '/tmp/out2';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const results = [];
function ok(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : ''));
}
async function grab(page) {
  return await page.evaluate(async () => {
    if (!window.App || !App.lastOutputs || !App.lastOutputs.length) return null;
    const out = [];
    for (const f of App.lastOutputs) {
      const buf = new Uint8Array(await f.blob.arrayBuffer());
      let bin = '';
      const chunk = 0x8000;
      for (let i = 0; i < buf.length; i += chunk) bin += String.fromCharCode.apply(null, buf.subarray(i, i + chunk));
      out.push({ name: f.name, size: f.blob.size, type: f.blob.type, b64: btoa(bin) });
    }
    return out;
  });
}
function save(list, prefix) {
  return list.map(f => {
    const p = path.join(OUT, prefix + '__' + f.name.replace(/[^\w.\-]+/g, '_'));
    fs.writeFileSync(p, Buffer.from(f.b64, 'base64'));
    return p;
  });
}
async function open(browser, slug) {
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('c:' + m.text()); });
  await page.goto(`${BASE}/tools/${slug}/`, { waitUntil: 'networkidle2' });
  await page.waitForFunction(() => !!window.App && Object.keys(window.App.tools).length > 0, { timeout: 20000 });
  return { page, errs };
}
async function run(page, ms = 90000) {
  await page.click('#run');
  await page.waitForFunction(() => (App.lastOutputs && App.lastOutputs.length > 0) || document.querySelector('#status').dataset.state === 'err', { timeout: ms });
  return {
    state: await page.evaluate(() => document.querySelector('#status').dataset.state),
    msg: await page.evaluate(() => document.querySelector('#status').textContent)
  };
}
const pages = f => parseInt((execSync(`pdfinfo "${f}"`).toString().match(/Pages:\s+(\d+)/) || [])[1], 10);
const text = f => execSync(`pdftotext "${f}" -`).toString();
const dims = f => execSync(`identify -format "%wx%h %m" "${f}"`).toString().trim();

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage']
});

// ---------- tartib-safahat ----------
{
  const { page } = await open(browser, 'tartib-safahat');
  await (await page.$('#files')).uploadFile('/tmp/out/a.pdf');
  await page.waitForFunction(() => document.querySelector('#meta').textContent.includes('3'));
  await page.evaluate(() => { document.querySelector('#order').value = '3,1'; });
  const r = await run(page);
  const [f] = save(await grab(page), 'reorder');
  const t = text(f);
  ok('tartib-safahat', pages(f) === 2 && t.indexOf('page 3') < t.indexOf('page 1'), `${pages(f)}p, ${r.msg.slice(0, 40)}`);
  await page.close();
}

// ---------- alama-maiya-pdf ----------
{
  const { page } = await open(browser, 'alama-maiya-pdf');
  await (await page.$('#files')).uploadFile('/tmp/out/a.pdf');
  await page.waitForFunction(() => document.querySelector('#meta').textContent.includes('3'));
  const r = await run(page);
  const [f] = save(await grab(page), 'wm');
  const imgs = execSync(`pdfimages -list "${f}" | tail -n +3 | wc -l`).toString().trim();
  ok('alama-maiya-pdf', pages(f) === 3 && parseInt(imgs, 10) >= 3, `pages=${pages(f)} images=${imgs} ${r.msg.slice(0, 30)}`);
  await page.close();
}

// ---------- istikhraj-nas-pdf ----------
{
  const { page } = await open(browser, 'istikhraj-nas-pdf');
  await (await page.$('#files')).uploadFile('/tmp/out/a.pdf');
  await page.waitForFunction(() => document.querySelector('#meta').textContent.includes('3'));
  const r = await run(page);
  const [f] = save(await grab(page), 'txt');
  const body = fs.readFileSync(f, 'utf8');
  ok('istikhraj-nas-pdf', body.includes('Alpha page 1') && body.includes('page 3'), `${body.length} chars`);
  await page.close();
}

// ---------- istikhraj-suwar-pdf ----------
{
  const { page } = await open(browser, 'istikhraj-suwar-pdf');
  await (await page.$('#files')).uploadFile('/tmp/out/bigimg.pdf');
  await page.waitForFunction(() => document.querySelector('#meta').textContent.includes('2'));
  const r = await run(page, 120000);
  const list = await grab(page);
  const paths = list ? save(list, 'ex') : [];
  ok('istikhraj-suwar-pdf', paths.length >= 2 && /PNG/.test(dims(paths[0])), paths.length + ' images, first=' + (paths[0] ? dims(paths[0]) : 'none') + ' ' + r.msg.slice(0, 40));
  await page.close();
}

// ---------- himayat-pdf ----------
{
  const { page } = await open(browser, 'himayat-pdf');
  await (await page.$('#files')).uploadFile('/tmp/out/a.pdf');
  await page.waitForFunction(() => document.querySelector('#meta').textContent.length > 0);
  await page.evaluate(() => { document.querySelector('#pass').value = 'TestPass123'; });
  const r = await run(page);
  const [f] = save(await grab(page), 'locked');
  let enc = '', npages = '0';
  try { enc = execSync(`qpdf --show-encryption "${f}"`).toString(); } catch (e) { enc = String(e.stderr || e.message); }
  try { npages = execSync(`qpdf --password=TestPass123 --show-npages "${f}"`).toString().trim(); } catch (e) { npages = 'ERR'; }
  ok('himayat-pdf', /invalid password/i.test(enc) && npages === '3', enc.trim().slice(0, 50) + ' | npages=' + npages);
  await page.close();
}

// ---------- izalat-basword-pdf ----------
{
  const { page } = await open(browser, 'izalat-basword-pdf');
  await (await page.$('#files')).uploadFile('/tmp/out/enc.pdf');
  await page.waitForFunction(() => document.querySelector('#meta').textContent.length > 0);
  await page.evaluate(() => { document.querySelector('#pass').value = 'secret123'; });
  const r = await run(page);
  const list = await grab(page);
  if (!list) ok('izalat-basword-pdf', false, r.msg);
  else {
    const [f] = save(list, 'unlocked');
    const enc = execSync(`qpdf --show-encryption "${f}" 2>&1`).toString();
    ok('izalat-basword-pdf', /not encrypted/i.test(enc) && pages(f) === 3, enc.trim().slice(0, 40));
  }
  await page.close();
}

// ---------- tawqi-pdf ----------
{
  const { page } = await open(browser, 'tawqi-pdf');
  await (await page.$('#files')).uploadFile('/tmp/out/a.pdf');
  await page.waitForFunction(() => document.querySelector('#meta').textContent.includes('3'));
  const box = await page.evaluate(() => { const r = document.querySelector('#pad').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  await page.mouse.move(box.x + 40, box.y + 100);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + 60, { steps: 8 });
  await page.mouse.move(box.x + 220, box.y + 140, { steps: 8 });
  await page.mouse.up();
  const r = await run(page);
  const [f] = save(await grab(page), 'signed');
  const imgs = execSync(`pdfimages -list "${f}" | tail -n +3 | wc -l`).toString().trim();
  ok('tawqi-pdf', pages(f) === 3 && parseInt(imgs, 10) >= 1, `images=${imgs} ${r.msg.slice(0, 30)}`);
  await page.close();
}

// ---------- ma-lomat-pdf ----------
{
  const { page } = await open(browser, 'ma-lomat-pdf');
  await (await page.$('#files')).uploadFile('/tmp/out/bigimg.pdf');
  await page.waitForFunction(() => window.App.lastStats && window.App.lastStats.pages, { timeout: 30000 });
  const st = await page.evaluate(() => App.lastStats);
  ok('ma-lomat-pdf', st.pages === 2 && st.encrypted === false && st.width > 500, JSON.stringify(st));
  await page.close();
}

// ---------- damj-suwar ----------
{
  const { page } = await open(browser, 'damj-suwar');
  await (await page.$('#files')).uploadFile('/tmp/out/photo.jpg', '/tmp/out/bg.png');
  await page.waitForFunction(() => !document.querySelector('#run').disabled);
  const r = await run(page);
  const [f] = save(await grab(page), 'mergeimg');
  ok('damj-suwar', dims(f).startsWith('800x900'), dims(f) + ' ' + r.msg.slice(0, 30));
  await page.close();
}

// ---------- tadwir-suwar ----------
{
  const { page } = await open(browser, 'tadwir-suwar');
  await (await page.$('#files')).uploadFile('/tmp/out/photo.jpg');
  await page.waitForFunction(() => !document.querySelector('#run').disabled);
  const r = await run(page);
  const [f] = save(await grab(page), 'rotimg');
  ok('tadwir-suwar', dims(f).startsWith('600x800'), dims(f));
  await page.close();
}

// ---------- alama-maiya-suwar ----------
{
  const { page } = await open(browser, 'alama-maiya-suwar');
  await (await page.$('#files')).uploadFile('/tmp/out/photo.jpg');
  await page.waitForFunction(() => !document.querySelector('#editor').hidden);
  await page.evaluate(() => { document.querySelector('#text').value = 'أدواتك — تجربة'; });
  const r = await run(page);
  const [f] = save(await grab(page), 'wmimg');
  ok('alama-maiya-suwar', dims(f).startsWith('800x600'), dims(f));
  await page.close();
}

// ---------- tahwil-heic ----------
{
  const { page } = await open(browser, 'tahwil-heic');
  await (await page.$('#files')).uploadFile('/tmp/out/sample.heic');
  await page.waitForFunction(() => !document.querySelector('#run').disabled);
  const r = await run(page, 120000);
  const list = await grab(page);
  if (!list) ok('tahwil-heic', false, r.msg);
  else {
    const [f] = save(list, 'heic');
    ok('tahwil-heic', /JPEG/.test(dims(f)) && dims(f).startsWith('800x600'), dims(f) + ' ' + r.msg.slice(0, 30));
  }
  await page.close();
}

// ---------- text tools ----------
{
  const { page } = await open(browser, 'izalat-tashkeel');
  await page.evaluate(() => { const t = document.querySelector('#txt'); t.value = 'مُحَمَّدٌ يَكْتُبُ الدَّرْسَ'; t.dispatchEvent(new Event('input')); });
  const out = await page.evaluate(() => document.querySelector('#out').value);
  const st = await page.evaluate(() => App.lastStats);
  ok('izalat-tashkeel', out === 'محمد يكتب الدرس' && st.removed > 3, JSON.stringify(out) + ' removed=' + st.removed);
  await page.close();
}
{
  const { page } = await open(browser, 'tartib-asr');
  await page.evaluate(() => { const t = document.querySelector('#txt'); t.value = 'banana\napple\ncherry'; t.dispatchEvent(new Event('input')); });
  const out = await page.evaluate(() => document.querySelector('#out').value);
  ok('tartib-asr', out === 'apple\nbanana\ncherry', JSON.stringify(out));
  await page.close();
}
{
  const { page } = await open(browser, 'aqsam-arqam');
  await page.evaluate(() => { const t = document.querySelector('#txt'); t.value = 'السعر ١٢٣ جنيه و 45 دولار'; t.dispatchEvent(new Event('input')); });
  const out1 = await page.evaluate(() => document.querySelector('#out').value);
  await page.evaluate(() => { const m = document.querySelector('#mode'); m.value = 'toArabic'; m.dispatchEvent(new Event('change')); });
  const out2 = await page.evaluate(() => document.querySelector('#out').value);
  ok('aqsam-arqam', out1.includes('123') && out1.includes('45') && out2.includes('٤٥'), JSON.stringify(out1) + ' | ' + JSON.stringify(out2));
  await page.close();
}
{
  const { page } = await open(browser, 'base64');
  await page.evaluate(() => { const t = document.querySelector('#txt'); t.value = 'مرحبا أدواتك 2026'; t.dispatchEvent(new Event('input')); });
  await page.click('[data-op="encode"]');
  const enc = await page.evaluate(() => document.querySelector('#out').value);
  await page.evaluate(v => { document.querySelector('#txt').value = v; }, enc);
  await page.click('[data-op="decode"]');
  const dec = await page.evaluate(() => document.querySelector('#out').value);
  ok('base64', dec === 'مرحبا أدواتك 2026' && /^[A-Za-z0-9+/=]+$/.test(enc), enc.slice(0, 24) + ' -> ' + JSON.stringify(dec));
  await page.close();
}

await browser.close();
const failed = results.filter(r => !r.pass);
console.log('\n==== ' + (results.length - failed.length) + '/' + results.length + ' passed ====');
if (failed.length) { console.log('FAILED: ' + failed.map(f => f.name + ' (' + (f.detail || '') + ')').join(' | ')); process.exit(1); }
