/* أدوات PDF — الدفعة التانية */
(function () {
  'use strict';
  var App = window.App, $ = App.$;

  function Doc() {
    if (!window.PDFLib) throw new Error('مكتبة PDF لسه بتتحمل، جرّب تاني بعد لحظة');
    return window.PDFLib.PDFDocument;
  }
  function singlePdf(onReady) {
    App.wireDrop({
      multiple: false,
      accept: /pdf$/i,
      onFiles: async function (files) {
        var f = files[0];
        var meta = $('#meta');
        if (meta) meta.textContent = f.name + ' — ' + App.fmtBytes(f.size);
        App.clearResult();
        App.status('الملف جاهز.', 'info');
        try { await onReady(f); } catch (e) { App.status('مش قادر يفتح الملف: ' + (e.message || e), 'err'); }
      }
    });
  }

  /* ---------- 1) ترتيب الصفحات ---------- */
  App.tools['tartib-safahat'] = function () {
    var file = null, total = 0;
    singlePdf(async function (f) {
      file = f;
      var d = await Doc().load(await App.readBuf(f), { ignoreEncryption: true });
      total = d.getPageCount();
      $('#meta').textContent = f.name + ' — ' + total + ' صفحة';
      $('#order').value = '';
      App.status('الملف فيه ' + total + ' صفحة. اكتب الترتيب الجديد.', 'info');
    });
    $('#reverse').addEventListener('click', function () {
      if (!total) return;
      var a = [];
      for (var i = total; i >= 1; i--) a.push(i);
      $('#order').value = a.join(',');
    });
    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم الترتيب...');
      try {
        var D = Doc();
        var src = await D.load(await App.readBuf(file), { ignoreEncryption: true });
        var n = src.getPageCount();
        var order = App.parseRanges($('#order').value, n);
        var out = await D.create();
        var copied = await out.copyPages(src, order.map(function (p) { return p - 1; }));
        copied.forEach(function (p) { out.addPage(p); });
        var bytes = await out.save();
        App.status('تم ترتيب ' + order.length + ' صفحة.', 'ok');
        App.showFiles([{ name: App.baseName(file.name) + '-reordered.pdf', blob: new Blob([bytes], { type: 'application/pdf' }), note: order.length + ' صفحة' }]);
      } catch (e) { App.status('مش قادر يرتب: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------- 2) علامة مائية ---------- */
  App.tools['alama-maiya-pdf'] = function () {
    var file = null;
    $('#opacity').addEventListener('input', function () { $('#opacityVal').textContent = $('#opacity').value + '%'; });
    singlePdf(async function (f) {
      file = f;
      var d = await Doc().load(await App.readBuf(f), { ignoreEncryption: true });
      $('#meta').textContent = f.name + ' — ' + d.getPageCount() + ' صفحة';
    });

    function textCanvas(text, fontSize) {
      var c = document.createElement('canvas');
      var ctx = c.getContext('2d');
      var font = '700 ' + fontSize + 'px Cairo, Tahoma, "Segoe UI", Arial, sans-serif';
      ctx.font = font;
      var w = Math.ceil(ctx.measureText(text).width) + fontSize;
      var h = Math.ceil(fontSize * 1.7);
      c.width = Math.max(2, w); c.height = Math.max(2, h);
      ctx = c.getContext('2d');
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#5b6b82';
      ctx.fillText(text, c.width / 2, c.height / 2);
      return c;
    }

    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      var text = $('#text').value.trim();
      if (!text) { App.status('اكتب نص العلامة الأول.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم الإضافة...');
      try {
        var D = Doc();
        var doc = await D.load(await App.readBuf(file), { ignoreEncryption: true });
        var size = Math.max(10, parseInt($('#size').value, 10) || 46);
        var op = parseInt($('#opacity').value, 10) / 100;
        var angle = parseFloat($('#angle').value) || 0;
        var cv = textCanvas(text, size * 2);
        var png = await doc.embedPng(new Uint8Array(await (await App.canvasToBlob(cv, 'image/png')).arrayBuffer()));
        var pages = doc.getPages();
        var targets = App.parseRanges($('#range').value, pages.length);
        var rad = angle * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad);
        targets.forEach(function (n) {
          var page = pages[n - 1];
          var pw = page.getWidth(), ph = page.getHeight();
          var scale = Math.min((pw * 0.85) / png.width, (ph * 0.5) / png.height);
          var w = png.width * scale, h = png.height * scale;
          var cx = pw / 2, cy = ph / 2;
          var x = cx - ((w / 2) * cos - (h / 2) * sin);
          var y = cy - ((w / 2) * sin + (h / 2) * cos);
          page.drawImage(png, { x: x, y: y, width: w, height: h, opacity: op, rotate: window.PDFLib.degrees(angle) });
        });
        var bytes = await doc.save();
        App.status('اتضافت العلامة على ' + targets.length + ' صفحة.', 'ok');
        App.showFiles([{ name: App.baseName(file.name) + '-watermark.pdf', blob: new Blob([bytes], { type: 'application/pdf' }), note: targets.length + ' صفحة' }]);
      } catch (e) { App.status('مش قادر يضيف العلامة: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------- 3) استخراج النص ---------- */
  App.tools['istikhraj-nas-pdf'] = function () {
    var file = null;
    singlePdf(async function (f) {
      file = f;
      var pdfjs = await App.getPdfjs();
      var pdf = await pdfjs.getDocument({ data: new Uint8Array(await App.readBuf(f)) }).promise;
      $('#meta').textContent = f.name + ' — ' + pdf.numPages + ' صفحة';
    });

    $('#copy').addEventListener('click', async function () {
      var v = $('#preview').value;
      if (!v) { App.status('مفيش نص للنسخ.', 'err'); return; }
      try { await navigator.clipboard.writeText(v); App.status('اتنسخ.', 'ok'); }
      catch (e) { $('#preview').select(); App.status('اختار النص وانسخه بـ Ctrl+C.', 'info'); }
    });

    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم الاستخراج...');
      try {
        var pdfjs = await App.getPdfjs();
        var pdf = await pdfjs.getDocument({ data: new Uint8Array(await App.readBuf(file)) }).promise;
        var pages = App.parseRanges($('#range').value, pdf.numPages);
        var parts = [];
        for (var k = 0; k < pages.length; k++) {
          var page = await pdf.getPage(pages[k]);
          var tc = await page.getTextContent();
          var line = '', lines = [];
          tc.items.forEach(function (it) {
            line += it.str;
            if (it.hasEOL) { lines.push(line); line = ''; }
          });
          if (line) lines.push(line);
          var body = lines.join('\n').replace(/[ \t]+\n/g, '\n').trim();
          parts.push(body);
          App.status('صفحة ' + pages[k] + ' (' + (k + 1) + '/' + pages.length + ')...', 'info', ((k + 1) / pages.length) * 100);
        }
        var text = parts.join('\n\n');
        $('#preview').value = text.slice(0, 4000);
        App.lastText = text;
        if (!text.trim()) {
          App.status('مفيش نص مستخرج — الملف غالبًا صورة ماسحة بدون طبقة نص.', 'err');
        } else {
          var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
          App.status('تم استخراج ' + text.length + ' حرف من ' + pages.length + ' صفحة.', 'ok');
          App.showFiles([{ name: App.baseName(file.name) + '.txt', blob: blob, note: text.split(/\s+/).filter(Boolean).length + ' كلمة' }]);
        }
      } catch (e) { App.status('مش قادر يستخرج: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------- 4) استخراج الصور ---------- */
  App.tools['istikhraj-suwar-pdf'] = function () {
    var file = null;
    singlePdf(async function (f) {
      file = f;
      var pdfjs = await App.getPdfjs();
      var pdf = await pdfjs.getDocument({ data: new Uint8Array(await App.readBuf(f)) }).promise;
      $('#meta').textContent = f.name + ' — ' + pdf.numPages + ' صفحة';
    });

    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيدوّر على الصور...');
      try {
        var pdfjs = await App.getPdfjs();
        var pdf = await pdfjs.getDocument({ data: new Uint8Array(await App.readBuf(file)) }).promise;
        var minSize = parseInt($('#minSize').value, 10) || 0;
        var seen = {}, outs = [];
        for (var p = 1; p <= pdf.numPages; p++) {
          var page = await pdf.getPage(p);
          var ops = await page.getOperatorList();
          try {
            var probe = document.createElement('canvas');
            var pv = page.getViewport({ scale: 0.35 });
            probe.width = Math.max(1, Math.round(pv.width));
            probe.height = Math.max(1, Math.round(pv.height));
            await page.render({ canvasContext: probe.getContext('2d'), viewport: pv }).promise;
          } catch (e) { /* ignore */ }
          for (var i = 0; i < ops.fnArray.length; i++) {
            var fn = ops.fnArray[i];
            if (fn !== pdfjs.OPS.paintImageXObject && fn !== pdfjs.OPS.paintInlineImageXObject) continue;
            var arg = ops.argsArray[i][0];
            var img = null;
            if (fn === pdfjs.OPS.paintInlineImageXObject) img = arg;
            else {
              var key = typeof arg === 'string' ? arg : (arg && arg.data ? null : String(arg));
              if (key === null) img = arg;
              else { try { img = page.objs.get(key); } catch (e) { img = null; } }
            }
            if (!img || !img.width) continue;
            var id = img.width + 'x' + img.height + ':' + (typeof arg === 'string' ? arg : 'inline');
            if (seen[id]) continue;
            seen[id] = 1;
            if (minSize && Math.min(img.width, img.height) < minSize) continue;
            var cv = document.createElement('canvas');
            cv.width = img.width; cv.height = img.height;
            var ctx = cv.getContext('2d');
            if (img.bitmap) {
              ctx.drawImage(img.bitmap, 0, 0);
              var bmpBlob = await App.canvasToBlob(cv, 'image/png');
              outs.push({ name: 'image-' + (outs.length + 1) + '-p' + p + '.png', blob: bmpBlob, note: img.width + 'x' + img.height });
              continue;
            }
            if (!img.data) continue;
            var out = ctx.createImageData(img.width, img.height);
            var d = img.data;
            if (img.kind === 3 || d.length === img.width * img.height * 4) {
              out.data.set(d.subarray(0, out.data.length));
            } else if (d.length === img.width * img.height * 3) {
              for (var s = 0, t = 0; t < out.data.length; s += 3, t += 4) {
                out.data[t] = d[s]; out.data[t + 1] = d[s + 1]; out.data[t + 2] = d[s + 2]; out.data[t + 3] = 255;
              }
            } else continue;
            ctx.putImageData(out, 0, 0);
            var blob = await App.canvasToBlob(cv, 'image/png');
            outs.push({ name: 'image-' + (outs.length + 1) + '-p' + p + '.png', blob: blob, note: img.width + '×' + img.height });
          }
          App.status('صفحة ' + p + ' من ' + pdf.numPages + '...', 'info', (p / pdf.numPages) * 100);
        }
        if (!outs.length) { App.status('مفيش صور مدمجة في الملف. جرّب أداة «PDF إلى صور» لو عايز كل صفحة كصورة.', 'err'); return; }
        App.status('تم استخراج ' + outs.length + ' صورة.', 'ok');
        App.showFiles(outs);
      } catch (e) { App.status('مش قادر يستخرج الصور: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------- 5) حماية بباسورد ---------- */
  App.tools['himayat-pdf'] = function () {
    var file = null;
    singlePdf(async function (f) { file = f; });
    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      var pass = $('#pass').value;
      if (!pass || pass.length < 4) { App.status('اكتب كلمة سر ٤ حروف على الأقل.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم التشفير...');
      try {
        var D = Doc();
        var doc = await D.load(await App.readBuf(file), { ignoreEncryption: true });
        doc.encrypt({
          userPassword: pass,
          ownerPassword: pass,
          algorithm: 'AES-256',
          permissions: {
            printing: $('#allowPrint').checked ? 'highResolution' : false,
            copying: $('#allowCopy').checked
          }
        });
        var bytes = await doc.save();
        App.status('الملف اتقفل بتشفير AES-256. افتحه بكلمة السر اللي كتبتها.', 'ok');
        App.showFiles([{ name: App.baseName(file.name) + '-locked.pdf', blob: new Blob([bytes], { type: 'application/pdf' }), note: 'مقفول بكلمة سر' }]);
      } catch (e) { App.status('مش قادر يقفل الملف: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------- 6) إزالة الباسورد ---------- */
  App.tools['izalat-basword-pdf'] = function () {
    var file = null;
    singlePdf(async function (f) { file = f; });
    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      var pass = $('#pass').value;
      if (!pass) { App.status('اكتب كلمة سر الملف.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم الفتح...');
      try {
        var D = Doc();
        var doc;
        try {
          doc = await D.load(await App.readBuf(file), { password: pass });
        } catch (e) {
          throw new Error('كلمة السر غلط أو الملف مش مدعوم');
        }
        var bytes = await doc.save();
        App.status('اتشال القفل — الملف الجديد بيفتح من غير كلمة سر.', 'ok');
        App.showFiles([{ name: App.baseName(file.name) + '-unlocked.pdf', blob: new Blob([bytes], { type: 'application/pdf' }), note: 'بدون قفل' }]);
      } catch (e) { App.status('مش قادر يفتح الملف: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------- 7) توقيع ---------- */
  App.tools['tawqi-pdf'] = function () {
    var file = null, pageCount = 0, drawn = false;
    var pad = $('#pad'), ctx = pad.getContext('2d');
    ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0f172a';
    var drawing = false, last = null;
    function pos(e) {
      var r = pad.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (pad.width / r.width), y: (e.clientY - r.top) * (pad.height / r.height) };
    }
    pad.addEventListener('pointerdown', function (e) { drawing = true; drawn = true; last = pos(e); pad.setPointerCapture(e.pointerId); });
    pad.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var p = pos(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { pad.addEventListener(ev, function () { drawing = false; }); });
    $('#clearSig').addEventListener('click', function () { ctx.clearRect(0, 0, pad.width, pad.height); drawn = false; });

    singlePdf(async function (f) {
      file = f;
      var d = await Doc().load(await App.readBuf(f), { ignoreEncryption: true });
      pageCount = d.getPageCount();
      $('#page').max = pageCount;
      $('#meta').textContent = f.name + ' — ' + pageCount + ' صفحة';
    });

    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      if (!drawn) { App.status('ارسم توقيعك في المربع الأول.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم التوقيع...');
      try {
        var D = Doc();
        var doc = await D.load(await App.readBuf(file), { ignoreEncryption: true });
        var pages = doc.getPages();
        var n = Math.min(pages.length, Math.max(1, parseInt($('#page').value, 10) || 1));
        var png = await doc.embedPng(new Uint8Array(await (await App.canvasToBlob(pad, 'image/png')).arrayBuffer()));
        var page = pages[n - 1];
        var w = Math.min(parseInt($('#width').value, 10) || 160, page.getWidth() - 40);
        var h = png.height * (w / png.width);
        var m = 28, posKey = $('#pos').value;
        var x = posKey[1] === 'r' ? page.getWidth() - m - w : posKey[1] === 'l' ? m : (page.getWidth() - w) / 2;
        var y = posKey[0] === 'b' ? m : page.getHeight() - m - h;
        page.drawImage(png, { x: x, y: y, width: w, height: h });
        var bytes = await doc.save();
        App.status('اتحط التوقيع على صفحة ' + n + '.', 'ok');
        App.showFiles([{ name: App.baseName(file.name) + '-signed.pdf', blob: new Blob([bytes], { type: 'application/pdf' }), note: 'صفحة ' + n }]);
      } catch (e) { App.status('مش قادر يوقّع: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------- 8) معلومات الملف ---------- */
  App.tools['ma-lomat-pdf'] = function () {
    function stat(label, value) { return '<div class="stat"><b>' + value + '</b><span>' + label + '</span></div>'; }
    App.wireDrop({
      multiple: false,
      accept: /pdf$/i,
      onFiles: async function (files) {
        var f = files[0];
        App.clearResult();
        try {
          var D = Doc();
          var buf = await App.readBuf(f);
          var encrypted = false;
          try {
            var probe = new TextDecoder('latin1').decode(new Uint8Array(buf).subarray(0, Math.min(buf.byteLength, 4000000)));
            encrypted = probe.indexOf('/Encrypt') !== -1;
          } catch (e) { /* ignore */ }
          var doc = await D.load(buf, { ignoreEncryption: true });
          var pages = doc.getPages();
          var first = pages[0];
          var pw = first ? Math.round(first.getWidth()) : 0;
          var ph = first ? Math.round(first.getHeight()) : 0;
          var meta = { title: doc.getTitle() || '', author: doc.getAuthor() || '', producer: doc.getProducer() || '', creator: doc.getCreator() || '' };
          var html = stat('صفحة', pages.length) + stat('الحجم', App.fmtBytes(f.size)) + stat('مقاس أول صفحة', pw + '×' + ph) + stat('مقفول؟', encrypted ? 'أيوه' : 'لأ');
          $('#info').innerHTML = html;
          $('#meta').textContent = [meta.title && 'العنوان: ' + meta.title, meta.author && 'المؤلف: ' + meta.author, meta.producer && 'البرنامج: ' + meta.producer, meta.creator && 'المنشئ: ' + meta.creator].filter(Boolean).join(' · ') || 'مفيش بيانات وصفية مكتوبة في الملف.';
          App.lastStats = { pages: pages.length, size: f.size, width: pw, height: ph, encrypted: encrypted };
          App.status('الملف فيه ' + pages.length + ' صفحة.', 'ok');
        } catch (e) { App.status('مش قادر يقرا الملف: ' + (e.message || e), 'err'); }
      }
    });
    $('#run').addEventListener('click', function () { App.status('اختار ملف من المربع اللي فوق، المعلومات بتظهر لوحدها.', 'info'); });
  };
})();
