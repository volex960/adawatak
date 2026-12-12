/* أدوات PDF */
(function () {
  'use strict';
  var App = window.App, $ = App.$, PDFDocument = window.PDFLib && window.PDFLib.PDFDocument;

  function needPdfLib() {
    if (!window.PDFLib) throw new Error('مكتبة PDF لسه بتتحمّل، جرّب تاني بعد لحظة');
    return window.PDFLib.PDFDocument;
  }

  /* ---------------- 1) دمج ---------------- */
  App.tools['damj-pdf'] = function () {
    var q = new App.Queue($('#list'), $('#clear'), function (items) {
      $('#run').disabled = items.length < 2;
    });
    $('#run').disabled = true;
    App.wireDrop({
      multiple: true,
      accept: /pdf$/i,
      onFiles: function (files) {
        q.add(files);
        App.status('اتضاف ' + files.length + ' ملف. رتّبهم وبعدين دوس دمج.', 'info');
      }
    });
    $('#run').addEventListener('click', async function () {
      if (q.items.length < 2) return;
      App.clearResult();
      App.busy(true, 'بيتم الدمج...');
      try {
        var Doc = needPdfLib();
        var out = await Doc.create();
        var total = 0;
        for (var i = 0; i < q.items.length; i++) {
          var buf = await App.readBuf(q.items[i]);
          var src = await Doc.load(buf, { ignoreEncryption: true });
          var pages = await out.copyPages(src, src.getPageIndices());
          pages.forEach(function (p) { out.addPage(p); });
          total += pages.length;
          App.status('تم دمج ' + (i + 1) + ' من ' + q.items.length + '...', 'info', ((i + 1) / q.items.length) * 100);
        }
        var bytes = await out.save();
        var blob = new Blob([bytes], { type: 'application/pdf' });
        App.status('تم دمج ' + q.items.length + ' ملف في ' + total + ' صفحة.', 'ok');
        App.showFiles([{ name: 'merged.pdf', blob: blob, note: total + ' صفحة' }]);
      } catch (e) {
        App.status('مش قادر يدمج: ' + (e.message || e), 'err');
      } finally { App.busy(false); }
    });
  };

  /* ---------------- 2) تقسيم ---------------- */
  App.tools['taqsim-pdf'] = function () {
    var file = null, pageCount = 0;
    var mode = $('#mode'), rangeField = $('#rangeField'), everyField = $('#everyField');
    mode.addEventListener('change', function () {
      rangeField.hidden = mode.value !== 'range';
      everyField.hidden = mode.value !== 'every';
    });
    App.wireDrop({
      multiple: false,
      accept: /pdf$/i,
      onFiles: async function (files) {
        file = files[0];
        App.clearResult();
        try {
          var Doc = needPdfLib();
          var doc = await Doc.load(await App.readBuf(file), { ignoreEncryption: true });
          pageCount = doc.getPageCount();
          $('#meta').textContent = file.name + ' — ' + pageCount + ' صفحة · ' + App.fmtBytes(file.size);
          App.status('الملف جاهز: ' + pageCount + ' صفحة.', 'info');
        } catch (e) {
          file = null; pageCount = 0;
          $('#meta').textContent = '';
          App.status('مش قادر يفتح الملف: ' + (e.message || e), 'err');
        }
      }
    });
    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم التقسيم...');
      try {
        var Doc = needPdfLib();
        var src = await Doc.load(await App.readBuf(file), { ignoreEncryption: true });
        var base = App.baseName(file.name);
        var outs = [];
        if (mode.value === 'range') {
          var pages = App.parseRanges($('#range').value, pageCount);
          if (!pages.length) throw new Error('مفيش صفحات مطابقة للمدى اللي كتبته');
          var doc1 = await Doc.create();
          var cp = await doc1.copyPages(src, pages.map(function (p) { return p - 1; }));
          cp.forEach(function (p) { doc1.addPage(p); });
          var b1 = await doc1.save();
          outs.push({ name: base + '-pages.pdf', blob: new Blob([b1], { type: 'application/pdf' }), note: pages.length + ' صفحة' });
        } else if (mode.value === 'each') {
          for (var i = 0; i < pageCount; i++) {
            var d = await Doc.create();
            var c = await d.copyPages(src, [i]);
            c.forEach(function (p) { d.addPage(p); });
            var b = await d.save();
            outs.push({ name: base + '-page-' + (i + 1) + '.pdf', blob: new Blob([b], { type: 'application/pdf' }) });
            App.status('صفحة ' + (i + 1) + ' من ' + pageCount + '...', 'info', ((i + 1) / pageCount) * 100);
          }
        } else {
          var every = Math.max(1, parseInt($('#every').value, 10) || 1);
          var part = 1;
          for (var s = 0; s < pageCount; s += every) {
            var idx = [];
            for (var j = s; j < Math.min(s + every, pageCount); j++) idx.push(j);
            var dd = await Doc.create();
            var cc = await dd.copyPages(src, idx);
            cc.forEach(function (p) { dd.addPage(p); });
            var bb = await dd.save();
            outs.push({ name: base + '-part-' + part + '.pdf', blob: new Blob([bb], { type: 'application/pdf' }), note: idx.length + ' صفحة' });
            part++;
            App.status('جزء ' + (part - 1) + '...', 'info', (Math.min(s + every, pageCount) / pageCount) * 100);
          }
        }
        App.status('تم: ' + outs.length + ' ملف.', 'ok');
        App.showFiles(outs);
      } catch (e) {
        App.status('مش قادر يقسّم: ' + (e.message || e), 'err');
      } finally { App.busy(false); }
    });
  };

  /* ---------------- 3) ضغط ---------------- */
  App.tools['daght-pdf'] = function () {
    var file = null;
    var mode = $('#mode'), strongOpts = $('#strongOpts');
    var quality = $('#quality'), scale = $('#scale');
    mode.addEventListener('change', function () { strongOpts.hidden = mode.value !== 'strong'; });
    quality.addEventListener('input', function () { $('#qualityVal').textContent = quality.value + '%'; });
    scale.addEventListener('input', function () { $('#scaleVal').textContent = scale.value + '×'; });

    App.wireDrop({
      multiple: false,
      accept: /pdf$/i,
      onFiles: function (files) {
        file = files[0];
        App.clearResult();
        $('#meta').textContent = file.name + ' — ' + App.fmtBytes(file.size);
        App.status('الملف جاهز (' + App.fmtBytes(file.size) + ').', 'info');
      }
    });

    async function compressStrong(buf, doc) {
      var pdfjs = await App.getPdfjs();
      var task = pdfjs.getDocument({ data: buf.slice(0) });
      var pdf = await task.promise;
      var out = await PDFDocument.create();
      var q = parseInt(quality.value, 10) / 100;
      var sc = parseFloat(scale.value);
      for (var i = 1; i <= pdf.numPages; i++) {
        var page = await pdf.getPage(i);
        var vp = page.getViewport({ scale: sc });
        var cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(vp.width));
        cv.height = Math.max(1, Math.round(vp.height));
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cv.width, cv.height);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        var jpg = await App.canvasToBlob(cv, 'image/jpeg', q);
        var bytes = new Uint8Array(await jpg.arrayBuffer());
        var img = await out.embedJpg(bytes);
        var base = page.getViewport({ scale: 1 });
        var pg = out.addPage([base.width, base.height]);
        pg.drawImage(img, { x: 0, y: 0, width: base.width, height: base.height });
        App.status('بيضغط صفحة ' + i + ' من ' + pdf.numPages + '...', 'info', (i / pdf.numPages) * 100);
      }
      return await out.save();
    }

    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم الضغط...');
      var before = file.size;
      try {
        var Doc = needPdfLib();
        var buf = await App.readBuf(file);
        var outBytes;
        if (mode.value === 'light') {
          var doc = await Doc.load(buf, { ignoreEncryption: true, updateMetadata: false });
          doc.setProducer('Adawatak');
          outBytes = await doc.save({ useObjectStreams: true });
        } else {
          outBytes = await compressStrong(buf, doc);
        }
        var blob = new Blob([outBytes], { type: 'application/pdf' });
        var after = blob.size;
        var pct = Math.round((1 - after / before) * 100);
        if (after >= before) {
          App.status('الحجم بعد الضغط ' + App.fmtBytes(after) + ' — مفيش توفير في الوضع ده (' + App.fmtBytes(before) + ' قبل). جرّب الوضع القوي.', 'info');
          App.showFiles([{ name: App.baseName(file.name) + '-compressed.pdf', blob: blob, note: 'الحجم ما قلّش' }]);
        } else {
          App.status('تم: من ' + App.fmtBytes(before) + ' إلى ' + App.fmtBytes(after) + ' (توفير ' + pct + '%).', 'ok');
          App.showFiles([{ name: App.baseName(file.name) + '-compressed.pdf', blob: blob, note: 'توفير ' + pct + '%' }]);
        }
      } catch (e) {
        App.status('مش قادر يضغط: ' + (e.message || e), 'err');
      } finally { App.busy(false); }
    });
  };

  /* ---------------- 4) PDF إلى صور ---------------- */
  App.tools['pdf-ila-suwar'] = function () {
    var file = null, pageCount = 0;
    App.wireDrop({
      multiple: false,
      accept: /pdf$/i,
      onFiles: async function (files) {
        file = files[0];
        App.clearResult();
        try {
          var pdfjs = await App.getPdfjs();
          var pdf = await pdfjs.getDocument({ data: new Uint8Array(await App.readBuf(file)) }).promise;
          pageCount = pdf.numPages;
          $('#meta').textContent = file.name + ' — ' + pageCount + ' صفحة';
          App.status('الملف جاهز: ' + pageCount + ' صفحة.', 'info');
        } catch (e) {
          file = null;
          App.status('مش قادر يفتح الملف: ' + (e.message || e), 'err');
        }
      }
    });
    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم التحويل...');
      try {
        var pdfjs = await App.getPdfjs();
        var fmt = $('#format').value;
        var type = fmt === 'jpeg' ? 'image/jpeg' : 'image/png';
        var ext = fmt === 'jpeg' ? 'jpg' : 'png';
        var sc = parseFloat($('#scale').value);
        var pdf = await pdfjs.getDocument({ data: new Uint8Array(await App.readBuf(file)) }).promise;
        var pages = App.parseRanges($('#range').value, pdf.numPages);
        var base = App.baseName(file.name);
        var outs = [];
        for (var k = 0; k < pages.length; k++) {
          var page = await pdf.getPage(pages[k]);
          var vp = page.getViewport({ scale: sc });
          var cv = document.createElement('canvas');
          cv.width = Math.round(vp.width);
          cv.height = Math.round(vp.height);
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cv.width, cv.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          var blob = await App.canvasToBlob(cv, type, 0.92);
          outs.push({ name: base + '-page-' + pages[k] + '.' + ext, blob: blob, note: cv.width + '×' + cv.height });
          App.status('صفحة ' + pages[k] + ' (' + (k + 1) + '/' + pages.length + ')...', 'info', ((k + 1) / pages.length) * 100);
        }
        App.status('تم تحويل ' + outs.length + ' صفحة.', 'ok');
        App.showFiles(outs);
      } catch (e) {
        App.status('مش قادر يحوّل: ' + (e.message || e), 'err');
      } finally { App.busy(false); }
    });
  };

  /* ---------------- 5) صور إلى PDF ---------------- */
  App.tools['suwar-ila-pdf'] = function () {
    var q = new App.Queue($('#list'), $('#clear'), function (items) { $('#run').disabled = items.length === 0; });
    $('#run').disabled = true;
    App.wireDrop({
      multiple: true,
      accept: /image\//i,
      onFiles: function (files) {
        q.add(files);
        App.status('اتضاف ' + files.length + ' صورة. رتّبهم وبعدين كوّن الملف.', 'info');
      }
    });
    var SIZES = { a4: [595.28, 841.89], letter: [612, 792] };

    async function imgBytes(file) {
      var r = await App.loadImage(file);
      var img = r.img;
      var type = (file.type || '').toLowerCase();
      if (type === 'image/jpeg' || type === 'image/png') {
        var buf = await App.readBuf(file);
        return { kind: type === 'image/png' ? 'png' : 'jpg', bytes: new Uint8Array(buf), w: img.naturalWidth, h: img.naturalHeight };
      }
      var cv = document.createElement('canvas');
      cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      cv.getContext('2d').drawImage(img, 0, 0);
      var blob = await App.canvasToBlob(cv, 'image/png');
      return { kind: 'png', bytes: new Uint8Array(await blob.arrayBuffer()), w: cv.width, h: cv.height };
    }

    $('#run').addEventListener('click', async function () {
      if (!q.items.length) return;
      App.clearResult(); App.busy(true, 'بيبني ملف PDF...');
      try {
        var Doc = needPdfLib();
        var out = await Doc.create();
        var sizeKey = $('#size').value;
        var margin = Math.max(0, parseFloat($('#margin').value) || 0) * 2.83465;
        for (var i = 0; i < q.items.length; i++) {
          var d = await imgBytes(q.items[i]);
          var emb = d.kind === 'png' ? await out.embedPng(d.bytes) : await out.embedJpg(d.bytes);
          var pw, ph;
          if (sizeKey === 'fit') {
            pw = d.w; ph = d.h;
          } else {
            pw = SIZES[sizeKey][0]; ph = SIZES[sizeKey][1];
          }
          var page = out.addPage([pw, ph]);
          var maxW = pw - margin * 2, maxH = ph - margin * 2;
          var ratio = Math.min(maxW / d.w, maxH / d.h);
          if (sizeKey === 'fit') ratio = 1;
          var w = d.w * ratio, h = d.h * ratio;
          page.drawImage(emb, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
          App.status('صورة ' + (i + 1) + ' من ' + q.items.length + '...', 'info', ((i + 1) / q.items.length) * 100);
        }
        var bytes = await out.save();
        var blob = new Blob([bytes], { type: 'application/pdf' });
        App.status('تم: PDF فيه ' + q.items.length + ' صفحة.', 'ok');
        App.showFiles([{ name: 'images.pdf', blob: blob, note: q.items.length + ' صفحة' }]);
      } catch (e) {
        App.status('مش قادر يبني الملف: ' + (e.message || e), 'err');
      } finally { App.busy(false); }
    });
  };

  /* ---------------- 6) تدوير ---------------- */
  App.tools['tadwir-safahat'] = function () {
    var file = null, pageCount = 0;
    App.wireDrop({
      multiple: false,
      accept: /pdf$/i,
      onFiles: async function (files) {
        file = files[0]; App.clearResult();
        try {
          var Doc = needPdfLib();
          var doc = await Doc.load(await App.readBuf(file), { ignoreEncryption: true });
          pageCount = doc.getPageCount();
          $('#meta').textContent = file.name + ' — ' + pageCount + ' صفحة';
          App.status('الملف جاهز: ' + pageCount + ' صفحة.', 'info');
        } catch (e) { file = null; App.status('مش قادر يفتح الملف: ' + (e.message || e), 'err'); }
      }
    });
    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم التدوير...');
      try {
        var Doc = needPdfLib();
        var doc = await Doc.load(await App.readBuf(file), { ignoreEncryption: true });
        var total = doc.getPageCount();
        var pages = App.parseRanges($('#range').value, total);
        var angle = parseInt($('#angle').value, 10);
        pages.forEach(function (n) {
          var p = doc.getPage(n - 1);
          var cur = p.getRotation().angle || 0;
          p.setRotation({ type: 'degrees', angle: (cur + angle) % 360 });
        });
        var bytes = await doc.save();
        App.status('تم تدوير ' + pages.length + ' صفحة بزاوية ' + angle + '°.', 'ok');
        App.showFiles([{ name: App.baseName(file.name) + '-rotated.pdf', blob: new Blob([bytes], { type: 'application/pdf' }), note: pages.length + ' صفحة' }]);
      } catch (e) {
        App.status('مش قادر يدوّر: ' + (e.message || e), 'err');
      } finally { App.busy(false); }
    });
  };

  /* ---------------- 7) ترقيم ---------------- */
  App.tools['tarqim-safahat'] = function () {
    var file = null;
    App.wireDrop({
      multiple: false,
      accept: /pdf$/i,
      onFiles: function (files) {
        file = files[0]; App.clearResult();
        $('#meta').textContent = file.name + ' — ' + App.fmtBytes(file.size);
        App.status('الملف جاهز.', 'info');
      }
    });
    $('#run').addEventListener('click', async function () {
      if (!file) { App.status('اختار ملف PDF الأول.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم الترقيم...');
      try {
        var Doc = needPdfLib();
        var doc = await Doc.load(await App.readBuf(file), { ignoreEncryption: true });
        var font = await doc.embedFont(window.PDFLib.StandardFonts.Helvetica);
        var pages = doc.getPages();
        var pos = $('#pos').value;
        var start = parseInt($('#start').value, 10) || 1;
        var size = parseInt($('#size').value, 10) || 12;
        var fmt = $('#fmt').value;
        pages.forEach(function (page, i) {
          var n = start + i;
          var label = fmt === 'n_of_m' ? (n + ' / ' + (start + pages.length - 1)) : String(n);
          var w = page.getWidth(), h = page.getHeight();
          var tw = font.widthOfTextAtSize(label, size);
          var m = 24;
          var x, y;
          if (pos[0] === 'b') y = m; else y = h - m - size;
          if (pos[1] === 'c') x = (w - tw) / 2;
          else if (pos[1] === 'r') x = w - m - tw;
          else x = m;
          page.drawText(label, { x: x, y: y, size: size, font: font, color: window.PDFLib.rgb(0.15, 0.2, 0.27) });
        });
        var bytes = await doc.save();
        App.status('تم ترقيم ' + pages.length + ' صفحة.', 'ok');
        App.showFiles([{ name: App.baseName(file.name) + '-numbered.pdf', blob: new Blob([bytes], { type: 'application/pdf' }), note: pages.length + ' صفحة' }]);
      } catch (e) {
        App.status('مش قادر يرقّم: ' + (e.message || e), 'err');
      } finally { App.busy(false); }
    });
  };
})();
