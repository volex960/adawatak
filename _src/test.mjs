import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const BASE = process.env.BASE || 'http://127.0.0.1:8899';
const OUT = '/tmp/out';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const results = [];
function ok(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : ''));
}

async function makePdf(file, pages, label) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) {
    const p = doc.addPage([595.28, 841.89]);
    p.drawText(`${label} page ${i}`, { x: 60, y: 760, size: 24, font, color: rgb(0.1, 0.1, 0.1) });
    p.drawText(`content line ${i}`, { x: 60, y: 700, size: 14, font });
  }
  fs.writeFileSync(file, await doc.save());
}

async function grab(page) {
  return await page.evaluate(async () => {
    if (!window.App || !App.lastOutputs || !App.lastOutputs.length) return null;
    const out = [];
    for (const f of App.lastOutputs) {
      const buf = new Uint8Array(await f.blob.arrayBuffer());
      let bin = '';
      const chunk = 0x8000;
      for (let i = 0; i < buf.length; i += chunk) {
        bin += String.fromCharCode.apply(null, buf.subarray(i, i + chunk));
      }
      out.push({ name: f.name, size: f.blob.size, type: f.blob.type, b64: btoa(bin) });
    }
    return out;
  });
}

function save(list, prefix) {
  const paths = [];
  for (const f of list) {
    const p = path.join(OUT, prefix + '__' + f.name.replace(/[^\w.\-]+/g, '_'));
    fs.writeFileSync(p, Buffer.from(f.b64, 'base64'));
    paths.push(p);
  }
  return paths;
}

async function openTool(browser, slug) {
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await page.goto(`${BASE}/tools/${slug}/`, { waitUntil: 'networkidle2' });
  await page.waitForFunction(() => !!window.App && !!window.App.tools && Object.keys(window.App.tools).length > 0, { timeout: 15000 });
  return { page, errs };
}

async function runAndWait(page, ms = 60000) {
  await page.click('#run');
  await page.waitForFunction(() => (window.App && App.lastOutputs && App.lastOutputs.length > 0) || (document.querySelector('#status') && document.querySelector('#status').dataset.state === 'err'), { timeout: ms });
  const state = await page.evaluate(() => document.querySelector('#status').dataset.state);
  const msg = await page.evaluate(() => document.querySelector('#status').textContent);
  return { state, msg };
}

async function pdfInfo(file) {
  const { execSync } = await import('node:child_process');
  const out = execSync(`pdfinfo "${file}"`).toString();
  const pages = parseInt((out.match(/Pages:\s+(\d+)/) || [])[1], 10);
  return { pages, raw: out };
}
async function pdfText(file) {
  const { execSync } = await import('node:child_process');
  return execSync(`pdftotext "${file}" -`).toString();
}
async function imgDims(file) {
  const { execSync } = await import('node:child_process');
  const out = execSync(`identify -format "%wx%h %m" "${file}"`).toString().trim();
  return out;
}
async function rotation(file) {
  const doc = await PDFDocument.load(fs.readFileSync(file), { ignoreEncryption: true });
  return doc.getPages().map(p => p.getRotation().angle);
}

const main = async () => {
  // fixtures
  const pdfA = '/tmp/out/a.pdf', pdfB = '/tmp/out/b.pdf';
  await makePdf(pdfA, 3, 'Alpha');
  await makePdf(pdfB, 2, 'Beta');
  const { execSync } = await import('node:child_process');
  execSync(`convert -size 800x600 gradient:'#1e3a8a-#93c5fd' /tmp/out/photo.jpg`);
  execSync(`convert -size 400x300 xc:white -fill '#cc2233' -draw "rectangle 120,90 280,210" /tmp/out/bg.png`);
  execSync(`convert -size 500x500 xc:none -fill '#1188ff' -draw "circle 250,250 250,80" /tmp/out/alpha.png`);
  execSync(`convert /tmp/out/photo.jpg -quality 92 /tmp/out/photo2.jpg`);
  execSync(`convert -size 640x480 gradient:'#f59e0b-#7c2d12' /tmp/out/grad.webp`);
  // PDF with big embedded photos for the compress test
  {
    const d = await PDFDocument.create();
    for (const n of [1, 2]) {
      execSync(`convert -size 1700x2200 plasma:fractal -quality 96 /tmp/out/heavy${n}.jpg`);
      const img = await d.embedJpg(fs.readFileSync(`/tmp/out/heavy${n}.jpg`));
      const p = d.addPage([595.28, 841.89]);
      p.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
    }
    fs.writeFileSync('/tmp/out/bigimg.pdf', await d.save());
  }

  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none']
  });

  // ---------- damj-pdf ----------
  {
    const { page, errs } = await openTool(browser, 'damj-pdf');
    const input = await page.$('#files');
    await input.uploadFile(pdfA, pdfB);
    await page.waitForFunction(() => !document.querySelector('#run').disabled);
    const r = await runAndWait(page);
    const list = await grab(page);
    if (!list) { ok('damj-pdf', false, r.msg); }
    else {
      const [f] = save(list, 'merge');
      const info = await pdfInfo(f);
      const txt = await pdfText(f);
      ok('damj-pdf', info.pages === 5 && txt.includes('Alpha') && txt.includes('Beta'), `${info.pages} pages, errs=${errs.length}`);
    }
    await page.close();
  }

  // ---------- taqsim-pdf ----------
  {
    const { page } = await openTool(browser, 'taqsim-pdf');
    await (await page.$('#files')).uploadFile(pdfA);
    await page.waitForFunction(() => document.querySelector('#meta').textContent.includes('3'));
    await page.type('#range', '', { delay: 0 });
    await page.evaluate(() => { document.querySelector('#range').value = '1-2'; });
    const r = await runAndWait(page);
    const list = await grab(page);
    const [f] = save(list, 'split');
    const info = await pdfInfo(f);
    ok('taqsim-pdf range', info.pages === 2, `${info.pages} pages`);
    // each mode
    await page.evaluate(() => { document.querySelector('#mode').value = 'each'; document.querySelector('#mode').dispatchEvent(new Event('change')); App.lastOutputs = []; document.querySelector('#result').innerHTML = ''; });
    const r2 = await runAndWait(page);
    const list2 = await grab(page);
    ok('taqsim-pdf each', list2.length === 3, list2.length + ' files');
    await page.close();
  }

  // ---------- daght-pdf ----------
  {
    const { page } = await openTool(browser, 'daght-pdf');
    await (await page.$('#files')).uploadFile('/tmp/out/bigimg.pdf');
    await page.evaluate(() => { document.querySelector('#mode').value = 'strong'; document.querySelector('#mode').dispatchEvent(new Event('change')); });
    const r = await runAndWait(page, 90000);
    const list = await grab(page);
    const [f] = save(list, 'compressed');
    const info = await pdfInfo(f);
    const before = fs.statSync('/tmp/out/bigimg.pdf').size;
    const after = fs.statSync(f).size;
    ok('daght-pdf strong', info.pages === 2 && after < before, `${before} -> ${after}, pages=${info.pages}`);
    await page.close();
  }

  // ---------- pdf-ila-suwar ----------
  {
    const { page } = await openTool(browser, 'pdf-ila-suwar');
    await (await page.$('#files')).uploadFile(pdfA);
    await page.waitForFunction(() => document.querySelector('#meta').textContent.includes('3'));
    const r = await runAndWait(page, 90000);
    const list = await grab(page);
    const paths = save(list, 'pdf2img');
    const dims = await imgDims(paths[0]);
    ok('pdf-ila-suwar', list.length === 3 && /png/i.test(dims), `${list.length} images, first=${dims}`);
    await page.close();
  }

  // ---------- suwar-ila-pdf ----------
  {
    const { page } = await openTool(browser, 'suwar-ila-pdf');
    await (await page.$('#files')).uploadFile('/tmp/out/photo.jpg', '/tmp/out/alpha.png', '/tmp/out/grad.webp');
    await page.waitForFunction(() => !document.querySelector('#run').disabled);
    const r = await runAndWait(page, 60000);
    const list = await grab(page);
    const [f] = save(list, 'img2pdf');
    const info = await pdfInfo(f);
    ok('suwar-ila-pdf', info.pages === 3, `${info.pages} pages`);
    await page.close();
  }

  // ---------- tadwir ----------
  {
    const { page } = await openTool(browser, 'tadwir-safahat');
    await (await page.$('#files')).uploadFile(pdfA);
    await page.waitForFunction(() => document.querySelector('#meta').textContent.includes('3'));
    const r = await runAndWait(page);
    const list = await grab(page);
    const [f] = save(list, 'rot');
    const rot = await rotation(f);
    ok('tadwir-safahat', rot.every(a => a === 90), JSON.stringify(rot));
    await page.close();
  }

  // ---------- tarqim ----------
  {
    const { page } = await openTool(browser, 'tarqim-safahat');
    await (await page.$('#files')).uploadFile(pdfA);
    await page.waitForFunction(() => document.querySelector('#meta').textContent.length > 0);
    const r = await runAndWait(page);
    const list = await grab(page);
    const [f] = save(list, 'num');
    const txt = await pdfText(f);
    const info = await pdfInfo(f);
    ok('tarqim-safahat', info.pages === 3 && /(^|\n)\s*1\s*\n/.test(txt) && txt.includes('3'), JSON.stringify(txt.slice(-80)));
    await page.close();
  }

  // ---------- tahwil-suwar ----------
  {
    const { page } = await openTool(browser, 'tahwil-suwar');
    await (await page.$('#files')).uploadFile('/tmp/out/alpha.png', '/tmp/out/photo.jpg');
    await page.waitForFunction(() => !document.querySelector('#run').disabled);
    const r = await runAndWait(page);
    const list = await grab(page);
    const paths = save(list, 'conv');
    const d0 = await imgDims(paths[0]);
    ok('tahwil-suwar', list.length === 2 && /JPEG/.test(d0), d0);
    await page.close();
  }

  // ---------- taghyir-maqas ----------
  {
    const { page } = await openTool(browser, 'taghyir-maqas');
    await (await page.$('#files')).uploadFile('/tmp/out/photo.jpg');
    await page.waitForFunction(() => !document.querySelector('#run').disabled);
    await page.evaluate(() => { document.querySelector('#width').value = '400'; });
    const r = await runAndWait(page);
    const list = await grab(page);
    const [f] = save(list, 'resize');
    const d = await imgDims(f);
    ok('taghyir-maqas', d.startsWith('400x300'), d);
    await page.close();
  }

  // ---------- qas-suwar ----------
  {
    const { page } = await openTool(browser, 'qas-suwar');
    await (await page.$('#files')).uploadFile('/tmp/out/photo.jpg');
    await page.waitForFunction(() => !document.querySelector('#editor').hidden);
    await page.click('[data-preset="1:1"]');
    const r = await runAndWait(page);
    const list = await grab(page);
    const [f] = save(list, 'crop');
    const d = await imgDims(f);
    const [w, h] = d.split(' ')[0].split('x').map(Number);
    ok('qas-suwar', Math.abs(w - h) <= 1 && w > 0, d);
    await page.close();
  }

  // ---------- izalat-khalfiya ----------
  {
    const { page } = await openTool(browser, 'izalat-khalfiya');
    await (await page.$('#files')).uploadFile('/tmp/out/bg.png');
    await page.waitForFunction(() => !document.querySelector('#editor').hidden);
    const box = await page.evaluate(() => {
      const r = document.querySelector('#cv').getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    });
    // click near top-left corner (white background)
    await page.mouse.click(box.x + 6, box.y + 6);
    const r = await runAndWait(page, 60000);
    const list = await grab(page);
    const [f] = save(list, 'bgremoved');
    const alpha = execSync(`identify -format "%[pixel:p{5,5}] %[pixel:p{200,150}]" "${f}"`).toString();
    const cornerTransparent = /srgba\([^)]*,0\)|none|transparent/.test(alpha.split(' ')[0]) || alpha.split(' ')[0].includes(',0)');
    const centerOpaque = !/srgba\([^)]*,0\)/.test(alpha.split(' ')[1] || '');
    ok('izalat-khalfiya', cornerTransparent && centerOpaque, alpha);
    await page.close();
  }

  // ---------- daght-suwar ----------
  {
    const { page } = await openTool(browser, 'daght-suwar');
    await (await page.$('#files')).uploadFile('/tmp/out/photo2.jpg');
    await page.waitForFunction(() => !document.querySelector('#run').disabled);
    const r = await runAndWait(page);
    const list = await grab(page);
    const [f] = save(list, 'comp');
    const before = fs.statSync('/tmp/out/photo2.jpg').size, after = fs.statSync(f).size;
    ok('daght-suwar', after < before, `${before} -> ${after}`);
    await page.close();
  }

  // ---------- text tools ----------
  {
    const { page } = await openTool(browser, 'add-kalimat');
    await page.evaluate(() => {
      const t = document.querySelector('#txt');
      t.value = 'أهلاً بيك في أدواتك.\nده سطر تاني فيه كلمات أكتر.\n\nفقرة جديدة.';
      t.dispatchEvent(new Event('input'));
    });
    const st = await page.evaluate(() => App.lastStats);
    ok('add-kalimat', st.words >= 10 && st.paragraphs === 2 && st.chars > 40, JSON.stringify(st));
    await page.close();
  }
  {
    const { page } = await openTool(browser, 'tahwil-halat');
    await page.evaluate(() => { document.querySelector('#txt').value = 'hello world test'; });
    await page.click('[data-op="upper"]');
    const v1 = await page.evaluate(() => document.querySelector('#out').value);
    await page.click('[data-op="title"]');
    const v2 = await page.evaluate(() => document.querySelector('#out').value);
    ok('tahwil-halat', v1 === 'HELLO WORLD TEST' && v2 === 'Hello World Test', v1 + ' | ' + v2);
    await page.close();
  }
  {
    const { page } = await openTool(browser, 'izalat-tikrar');
    await page.evaluate(() => {
      const t = document.querySelector('#txt');
      t.value = 'apple\nbanana\napple\n\nBanana\ncherry';
      t.dispatchEvent(new Event('input'));
      const ic = document.querySelector('#ignoreCase');
      ic.checked = true; ic.dispatchEvent(new Event('change'));
    });
    const out = await page.evaluate(() => document.querySelector('#out').value);
    const st = await page.evaluate(() => App.lastStats);
    ok('izalat-tikrar', out === 'apple\nbanana\ncherry' && st.removed === 3, JSON.stringify(out) + ' ' + JSON.stringify(st));
    await page.close();
  }

  // ---------- home + pages smoke ----------
  {
    const page = await browser.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(String(e)));
    await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
    const cards = await page.$$eval('.card', els => els.length);
    await page.type('#q', 'ضغط');
    const visible = await page.$$eval('.card:not([hidden])', els => els.map(e => e.querySelector('h3').textContent));
    ok('home search', cards === 15 && visible.length >= 2 && visible.length < 15, `${cards} cards, filtered=${JSON.stringify(visible)}`);
    for (const p of ['/about/', '/privacy/', '/contact/', '/sitemap.xml', '/robots.txt', '/ads.txt']) {
      const resp = await page.goto(BASE + p, { waitUntil: 'domcontentloaded' });
      ok('page ' + p, resp.status() === 200, 'status ' + resp.status());
    }
    await page.close();
  }

  await browser.close();
  const failed = results.filter(r => !r.pass);
  console.log('\n==== ' + (results.length - failed.length) + '/' + results.length + ' passed ====');
  if (failed.length) { console.log('FAILED: ' + failed.map(f => f.name).join(', ')); process.exit(1); }
};

main().catch(e => { console.error(e); process.exit(1); });
