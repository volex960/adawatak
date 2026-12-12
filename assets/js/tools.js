/* أدواتك — النواة المشتركة */
(function () {
  'use strict';
  var App = (window.App = window.App || {});
  App.tools = App.tools || {};
  App.lastOutputs = [];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  App.$ = $; App.$$ = $$;

  App.fmtBytes = function (n) {
    if (n === 0 || n === undefined || n === null) return '0 بايت';
    var u = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
    var i = Math.floor(Math.log(n) / Math.log(1024));
    i = Math.min(i, u.length - 1);
    var v = n / Math.pow(1024, i);
    return (i === 0 ? v : v.toFixed(v >= 10 ? 0 : 1)) + ' ' + u[i];
  };

  /* ---------- status ---------- */
  App.status = function (msg, kind, pct) {
    var el = $('#status');
    if (!el) return;
    el.className = 'status ' + (kind || 'info');
    el.dataset.state = kind || 'info';
    el.textContent = msg || '';
    if (typeof pct === 'number') {
      var bar = document.createElement('div');
      bar.className = 'bar';
      var i = document.createElement('i');
      i.style.width = Math.max(0, Math.min(100, pct)) + '%';
      bar.appendChild(i);
      el.appendChild(bar);
    }
  };
  App.clearStatus = function () { App.status(''); };
  App.clearResult = function () {
    var r = $('#result'); if (r) r.innerHTML = '';
    App.lastOutputs = [];
  };
  App.busy = function (on, label) {
    var btn = $('#run');
    if (btn) { btn.disabled = !!on; btn.dataset.busy = on ? '1' : ''; }
    if (on && label) App.status(label, 'info');
  };

  /* ---------- downloads ---------- */
  App.showFiles = function (list) {
    var box = $('#result');
    if (!box) return;
    App.lastOutputs = list;
    box.innerHTML = '';
    list.forEach(function (f) {
      var url = URL.createObjectURL(f.blob);
      var row = document.createElement('div');
      row.className = 'dl';
      var nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = f.name;
      var sz = document.createElement('span');
      sz.className = 'sz';
      sz.textContent = App.fmtBytes(f.blob.size) + (f.note ? ' · ' + f.note : '');
      var sp = document.createElement('span');
      sp.className = 'spacer';
      var a = document.createElement('a');
      a.className = 'btn btn-primary btn-sm';
      a.href = url;
      a.download = f.name;
      a.textContent = 'تحميل';
      a.dataset.dl = f.name;
      row.appendChild(nm); row.appendChild(sz); row.appendChild(sp); row.appendChild(a);
      box.appendChild(row);
    });
    if (list.length > 1 && window.JSZip) {
      var wrap = document.createElement('div');
      wrap.className = 'dl';
      var t = document.createElement('span');
      t.className = 'nm';
      t.textContent = 'كل الملفات في ZIP';
      var sp2 = document.createElement('span');
      sp2.className = 'spacer';
      var b = document.createElement('button');
      b.className = 'btn btn-ghost btn-sm';
      b.type = 'button';
      b.textContent = 'تحميل ZIP';
      b.addEventListener('click', function () {
        b.disabled = true;
        b.textContent = 'بيتجهّز...';
        App.zip(list).then(function (blob) {
          var name = (list[0].name.replace(/\.[^.]+$/, '') || 'files') + '.zip';
          var a2 = document.createElement('a');
          a2.href = URL.createObjectURL(blob);
          a2.download = name;
          document.body.appendChild(a2);
          a2.click();
          a2.remove();
          b.disabled = false;
          b.textContent = 'تحميل ZIP';
        });
      });
      wrap.appendChild(t); wrap.appendChild(sp2); wrap.appendChild(b);
      box.appendChild(wrap);
    }
  };

  App.zip = function (list) {
    var zip = new window.JSZip();
    list.forEach(function (f) { zip.file(f.name, f.blob); });
    return zip.generateAsync({ type: 'blob' });
  };

  /* ---------- file input ---------- */
  App.wireDrop = function (opts) {
    var drop = opts.drop || $('#drop');
    var input = opts.input || $('#files');
    var pick = opts.pick || $('#pick');
    function handle(files) {
      var arr = Array.prototype.slice.call(files || []);
      if (!arr.length) return;
      if (opts.accept) {
        var re = opts.accept;
        arr = arr.filter(function (f) {
          if (re instanceof RegExp) return re.test(f.type) || re.test(f.name);
          return true;
        });
        if (!arr.length) { App.status('نوع الملف مش مدعوم. اختار ملف من النوع المطلوب.', 'err'); return; }
      }
      if (!opts.multiple && arr.length > 1) arr = [arr[0]];
      opts.onFiles(arr);
    }
    if (pick && input) pick.addEventListener('click', function () { input.click(); });
    if (input) input.addEventListener('change', function () { handle(input.files); input.value = ''; });
    if (drop) {
      ['dragenter', 'dragover'].forEach(function (ev) {
        drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
      });
      ['dragleave', 'drop'].forEach(function (ev) {
        drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); });
      });
      drop.addEventListener('drop', function (e) {
        if (e.dataTransfer && e.dataTransfer.files) handle(e.dataTransfer.files);
      });
      drop.addEventListener('click', function (e) {
        if (e.target === drop || (e.target.tagName === 'P' && !e.target.closest('button'))) {
          if (input) input.click();
        }
      });
    }
  };

  /* ---------- ordered queue ---------- */
  function Queue(listEl, clearEl, onChange) {
    this.items = [];
    this.listEl = listEl;
    this.clearEl = clearEl;
    this.onChange = onChange || function () {};
    var self = this;
    if (clearEl) clearEl.addEventListener('click', function () { self.items = []; self.render(); });
  }
  Queue.prototype.add = function (files) {
    var self = this;
    Array.prototype.forEach.call(files, function (f) { self.items.push(f); });
    this.render();
  };
  Queue.prototype.render = function () {
    var self = this;
    if (!this.listEl) return;
    this.listEl.innerHTML = '';
    this.items.forEach(function (f, i) {
      var li = document.createElement('li');
      var nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = (i + 1) + '. ' + f.name;
      var sz = document.createElement('span');
      sz.className = 'sz';
      sz.textContent = App.fmtBytes(f.size);
      li.appendChild(nm); li.appendChild(sz);
      var up = document.createElement('button');
      up.type = 'button'; up.className = 'iconbtn'; up.textContent = '▲'; up.title = 'لفوق';
      up.addEventListener('click', function () {
        if (i > 0) { var t = self.items[i - 1]; self.items[i - 1] = self.items[i]; self.items[i] = t; self.render(); }
      });
      var dn = document.createElement('button');
      dn.type = 'button'; dn.className = 'iconbtn'; dn.textContent = '▼'; dn.title = 'لتحت';
      dn.addEventListener('click', function () {
        if (i < self.items.length - 1) { var t = self.items[i + 1]; self.items[i + 1] = self.items[i]; self.items[i] = t; self.render(); }
      });
      var rm = document.createElement('button');
      rm.type = 'button'; rm.className = 'iconbtn'; rm.textContent = '×'; rm.title = 'مسح';
      rm.addEventListener('click', function () { self.items.splice(i, 1); self.render(); });
      li.appendChild(up); li.appendChild(dn); li.appendChild(rm);
      self.listEl.appendChild(li);
    });
    if (this.clearEl) this.clearEl.hidden = this.items.length === 0;
    this.onChange(this.items);
  };
  App.Queue = Queue;

  /* ---------- helpers ---------- */
  App.readBuf = function (file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res(r.result); };
      r.onerror = function () { rej(r.error || new Error('مش قادر يقرا الملف')); };
      r.readAsArrayBuffer(file);
    });
  };
  App.readText = function (file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res(r.result); };
      r.onerror = function () { rej(r.error || new Error('مش قادر يقرا الملف')); };
      r.readAsText(file);
    });
  };
  App.loadImage = function (file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { res({ img: img, url: url }); };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('الصيغة مش مدعومة في المتصفح ده')); };
      img.src = url;
    });
  };
  App.canvasToBlob = function (canvas, type, quality) {
    return new Promise(function (res) {
      canvas.toBlob(function (b) { res(b); }, type, quality);
    });
  };
  App.baseName = function (name) { return (name || 'file').replace(/\.[^.]+$/, ''); };
  App.extFor = function (type) {
    return ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' })[type] || 'bin';
  };

  /* "1-3,5,9-12" -> [1,2,3,5,9,10,11,12] ; empty -> all pages */
  App.parseRanges = function (str, total) {
    var all = [];
    for (var i = 1; i <= total; i++) all.push(i);
    str = (str || '').trim();
    if (!str) return all;
    var out = [];
    str.split(/[,،\s]+/).forEach(function (part) {
      if (!part) return;
      var m = part.match(/^(\d+)\s*[-–]\s*(\d+)$/);
      if (m) {
        var a = parseInt(m[1], 10), b = parseInt(m[2], 10);
        if (a > b) { var t = a; a = b; b = t; }
        for (var p = a; p <= b; p++) if (p >= 1 && p <= total) out.push(p);
      } else if (/^\d+$/.test(part)) {
        var n = parseInt(part, 10);
        if (n >= 1 && n <= total) out.push(n);
      }
    });
    var seen = {}, uniq = [];
    out.forEach(function (n) { if (!seen[n]) { seen[n] = 1; uniq.push(n); } });
    return uniq.length ? uniq : all;
  };

  /* pdf.js dynamic loader */
  App.root = function () { return window.SITE_ROOT || ''; };
  App.getPdfjs = function () {
    if (!App._pdfjs) {
      var base = App.root() + 'assets/lib/';
      App._pdfjs = import(base + 'pdf.min.mjs').then(function (m) {
        m.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
        return m;
      });
    }
    return App._pdfjs;
  };

  /* ---------- boot ---------- */
  function bootTool() {
    var slug = document.body.dataset.tool;
    if (!slug) {
      var host = document.querySelector('.aw-page[data-tool]');
      slug = host && host.getAttribute('data-tool');
    }
    if (!slug) return;
    var fn = App.tools[slug];
    if (!fn) { App.status('الأداة دي لسه بتتحمّل...', 'info'); return; }
    try { fn(); } catch (e) { App.status('حصل خطأ: ' + e.message, 'err'); }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootTool);
  } else {
    setTimeout(bootTool, 0);
  }
})();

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

/* أدوات الصور */
(function () {
  'use strict';
  var App = window.App, $ = App.$, $$ = App.$$;

  function ensureMeta() {
    var m = $('#meta');
    if (m) return m;
    var list = $('#list');
    if (!list) return null;
    m = document.createElement('p');
    m.className = 'file-meta';
    m.id = 'meta';
    list.parentNode.insertBefore(m, list.nextSibling);
    return m;
  }

  /* ---------------- 1) تحويل صيغ ---------------- */
  App.tools['tahwil-suwar'] = function () {
    var q = new App.Queue($('#list'), $('#clear'), function (items) { $('#run').disabled = items.length === 0; });
    $('#run').disabled = true;
    var fmt = $('#format'), qf = $('#qualityField'), quality = $('#quality');
    fmt.addEventListener('change', function () { qf.hidden = fmt.value === 'image/png'; });
    quality.addEventListener('input', function () { $('#qualityVal').textContent = quality.value + '%'; });
    App.wireDrop({
      multiple: true, accept: /image\//i,
      onFiles: function (files) { q.add(files); App.status('اتضاف ' + files.length + ' صورة.', 'info'); }
    });
    $('#run').addEventListener('click', async function () {
      if (!q.items.length) return;
      App.clearResult(); App.busy(true, 'بيتم التحويل...');
      try {
        var type = fmt.value, ext = App.extFor(type), outs = [];
        for (var i = 0; i < q.items.length; i++) {
          var f = q.items[i];
          var r = await App.loadImage(f);
          var cv = document.createElement('canvas');
          cv.width = r.img.naturalWidth; cv.height = r.img.naturalHeight;
          var ctx = cv.getContext('2d');
          if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); }
          ctx.drawImage(r.img, 0, 0);
          URL.revokeObjectURL(r.url);
          var blob = await App.canvasToBlob(cv, type, parseInt(quality.value, 10) / 100);
          outs.push({ name: App.baseName(f.name) + '.' + ext, blob: blob, note: cv.width + '×' + cv.height });
          App.status('صورة ' + (i + 1) + ' من ' + q.items.length + '...', 'info', ((i + 1) / q.items.length) * 100);
        }
        App.status('تم تحويل ' + outs.length + ' صورة.', 'ok');
        App.showFiles(outs);
      } catch (e) { App.status('مش قادر يحوّل: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------------- 2) تغيير مقاس ---------------- */
  App.tools['taghyir-maqas'] = function () {
    var meta = ensureMeta();
    var q = new App.Queue($('#list'), $('#clear'), function (items) { $('#run').disabled = items.length === 0; });
    $('#run').disabled = true;
    var fmt = $('#format'), qf = $('#qualityField'), quality = $('#quality');
    fmt.addEventListener('change', function () { qf.hidden = fmt.value === 'same' || fmt.value === 'image/png'; });
    quality.addEventListener('input', function () { $('#qualityVal').textContent = quality.value + '%'; });
    App.wireDrop({
      multiple: true, accept: /image\//i,
      onFiles: async function (files) {
        q.add(files);
        try {
          var r = await App.loadImage(q.items[0]);
          if (meta) meta.textContent = 'أبعاد أول صورة: ' + r.img.naturalWidth + '×' + r.img.naturalHeight + ' بكسل';
          URL.revokeObjectURL(r.url);
        } catch (e) { /* ignore */ }
        App.status('اتضاف ' + files.length + ' صورة.', 'info');
      }
    });
    $('#run').addEventListener('click', async function () {
      if (!q.items.length) return;
      var W = parseInt($('#width').value, 10) || 0;
      var H = parseInt($('#height').value, 10) || 0;
      if (!W && !H) { App.status('اكتب العرض أو الارتفاع (واحد منهم على الأقل).', 'err'); return; }
      var keep = $('#keep').checked;
      App.clearResult(); App.busy(true, 'بيتم تغيير المقاس...');
      try {
        var outs = [];
        for (var i = 0; i < q.items.length; i++) {
          var f = q.items[i];
          var r = await App.loadImage(f);
          var ow = r.img.naturalWidth, oh = r.img.naturalHeight;
          var nw, nh;
          if (keep) {
            if (W && H) { var k = Math.min(W / ow, H / oh); nw = Math.round(ow * k); nh = Math.round(oh * k); }
            else if (W) { nw = W; nh = Math.round(oh * (W / ow)); }
            else { nh = H; nw = Math.round(ow * (H / oh)); }
          } else { nw = W || ow; nh = H || oh; }
          var cv = document.createElement('canvas');
          cv.width = nw; cv.height = nh;
          var ctx = cv.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          var outType = fmt.value === 'same' ? (f.type === 'image/png' || f.type === 'image/jpeg' || f.type === 'image/webp' ? f.type : 'image/png') : fmt.value;
          if (outType === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, nw, nh); }
          ctx.drawImage(r.img, 0, 0, nw, nh);
          URL.revokeObjectURL(r.url);
          var blob = await App.canvasToBlob(cv, outType, parseInt(quality.value, 10) / 100);
          outs.push({ name: App.baseName(f.name) + '-resized.' + App.extFor(outType), blob: blob, note: ow + '×' + oh + ' ← ' + nw + '×' + nh });
          App.status('صورة ' + (i + 1) + ' من ' + q.items.length + '...', 'info', ((i + 1) / q.items.length) * 100);
        }
        App.status('تم تغيير مقاس ' + outs.length + ' صورة.', 'ok');
        App.showFiles(outs);
      } catch (e) { App.status('مش قادر يغيّر المقاس: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------------- 3) قص ---------------- */
  App.tools['qas-suwar'] = function () {
    var img = null, natural = { w: 0, h: 0 }, sel = { x: 0, y: 0, w: 0, h: 0 }, ratio = 0;
    var cv = $('#cv'), wrap = $('#wrap'), selEl = $('#sel'), editor = $('#editor');
    var cx = $('#cx'), cy = $('#cy'), cw = $('#cw'), ch = $('#ch');

    function scaleFactor() { return natural.w / cv.clientWidth || 1; }

    function drawSel() {
      if (!sel.w || !sel.h) { selEl.hidden = true; return; }
      var f = cv.clientWidth / natural.w;
      selEl.hidden = false;
      selEl.style.left = (sel.x * f) + 'px';
      selEl.style.top = (sel.y * f) + 'px';
      selEl.style.width = (sel.w * f) + 'px';
      selEl.style.height = (sel.h * f) + 'px';
    }
    function syncInputs() {
      cx.value = Math.round(sel.x); cy.value = Math.round(sel.y);
      cw.value = Math.round(sel.w); ch.value = Math.round(sel.h);
    }
    function clampSel() {
      sel.x = Math.max(0, Math.min(sel.x, natural.w));
      sel.y = Math.max(0, Math.min(sel.y, natural.h));
      sel.w = Math.max(1, Math.min(sel.w, natural.w - sel.x));
      sel.h = Math.max(1, Math.min(sel.h, natural.h - sel.y));
    }

    App.wireDrop({
      multiple: false, accept: /image\//i,
      onFiles: async function (files) {
        try {
          var r = await App.loadImage(files[0]);
          img = r.img; natural.w = img.naturalWidth; natural.h = img.naturalHeight;
          cv.width = natural.w; cv.height = natural.h;
          cv.getContext('2d').drawImage(img, 0, 0);
          URL.revokeObjectURL(r.url);
          editor.hidden = false;
          $('#meta').textContent = files[0].name + ' — ' + natural.w + '×' + natural.h + ' بكسل';
          sel = { x: 0, y: 0, w: natural.w, h: natural.h };
          ratio = 0;
          drawSel(); syncInputs();
          App.clearResult();
          App.status('اسحب على الصورة لتحديد الجزء اللي عايزه.', 'info');
        } catch (e) { App.status('مش قادر يفتح الصورة: ' + (e.message || e), 'err'); }
      }
    });

    var dragging = false, start = { x: 0, y: 0 };
    function pos(e) {
      var rect = cv.getBoundingClientRect();
      var px = (e.clientX - rect.left) * (natural.w / rect.width);
      var py = (e.clientY - rect.top) * (natural.h / rect.height);
      return { x: Math.max(0, Math.min(px, natural.w)), y: Math.max(0, Math.min(py, natural.h)) };
    }
    wrap.addEventListener('pointerdown', function (e) {
      if (!img) return;
      dragging = true; wrap.setPointerCapture(e.pointerId);
      start = pos(e);
      sel = { x: start.x, y: start.y, w: 0, h: 0 };
      drawSel();
    });
    wrap.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var p = pos(e);
      var x = Math.min(start.x, p.x), y = Math.min(start.y, p.y);
      var w = Math.abs(p.x - start.x), h = Math.abs(p.y - start.y);
      if (ratio) { h = w / ratio; if (y + h > natural.h) { h = natural.h - y; w = h * ratio; } }
      sel = { x: x, y: y, w: w, h: h };
      drawSel();
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      wrap.addEventListener(ev, function () {
        if (!dragging) return;
        dragging = false;
        if (sel.w < 4 || sel.h < 4) { sel = { x: 0, y: 0, w: natural.w, h: natural.h }; }
        clampSel(); drawSel(); syncInputs();
      });
    });
    $$('[data-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.dataset.preset;
        if (!img) return;
        if (p === 'reset') { sel = { x: 0, y: 0, w: natural.w, h: natural.h }; ratio = 0; }
        else if (p === 'free') { ratio = 0; }
        else {
          var parts = p.split(':');
          ratio = parseFloat(parts[0]) / parseFloat(parts[1]);
          var w = Math.min(natural.w, natural.h * ratio);
          var h = w / ratio;
          sel = { x: (natural.w - w) / 2, y: (natural.h - h) / 2, w: w, h: h };
        }
        drawSel(); syncInputs();
      });
    });
    [cx, cy, cw, ch].forEach(function (inp) {
      inp.addEventListener('input', function () {
        sel.x = parseInt(cx.value, 10) || 0;
        sel.y = parseInt(cy.value, 10) || 0;
        sel.w = parseInt(cw.value, 10) || 1;
        sel.h = parseInt(ch.value, 10) || 1;
        clampSel(); drawSel();
      });
    });
    window.addEventListener('resize', drawSel);

    $('#run').addEventListener('click', async function () {
      if (!img) { App.status('اختار صورة الأول.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم القص...');
      try {
        var w = Math.round(sel.w), h = Math.round(sel.h);
        var cv2 = document.createElement('canvas');
        cv2.width = w; cv2.height = h;
        cv2.getContext('2d').drawImage(img, Math.round(sel.x), Math.round(sel.y), w, h, 0, 0, w, h);
        var blob = await App.canvasToBlob(cv2, 'image/png');
        App.status('تم القص: ' + w + '×' + h + ' بكسل.', 'ok');
        App.showFiles([{ name: 'cropped.png', blob: blob, note: w + '×' + h }]);
      } catch (e) { App.status('مش قادر يقص: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------------- 4) إزالة خلفية ---------------- */
  App.tools['izalat-khalfiya'] = function () {
    var img = null, src = null, target = null, editor = $('#editor');
    var cv = $('#cv'), tol = $('#tol'), mode = $('#mode'), edge = $('#edge');
    tol.addEventListener('input', function () { $('#tolVal').textContent = tol.value; });

    App.wireDrop({
      multiple: false, accept: /image\//i,
      onFiles: async function (files) {
        try {
          var r = await App.loadImage(files[0]);
          img = r.img;
          var w = img.naturalWidth, h = img.naturalHeight;
          var base = document.createElement('canvas');
          base.width = w; base.height = h;
          var bctx = base.getContext('2d');
          bctx.drawImage(img, 0, 0);
          src = bctx.getImageData(0, 0, w, h);
          target = null;
          cv.width = w; cv.height = h;
          cv.getContext('2d').putImageData(src, 0, 0);
          URL.revokeObjectURL(r.url);
          editor.hidden = false;
          $('#meta').textContent = files[0].name + ' — ' + w + '×' + h + ' بكسل';
          App.clearResult();
          App.status('دوس على لون الخلفية في الصورة.', 'info');
        } catch (e) { App.status('مش قادر يفتح الصورة: ' + (e.message || e), 'err'); }
      }
    });

    cv.addEventListener('click', function (e) {
      if (!src) return;
      var rect = cv.getBoundingClientRect();
      var x = Math.round((e.clientX - rect.left) * (src.width / rect.width));
      var y = Math.round((e.clientY - rect.top) * (src.height / rect.height));
      x = Math.max(0, Math.min(x, src.width - 1));
      y = Math.max(0, Math.min(y, src.height - 1));
      var i = (y * src.width + x) * 4;
      target = [src.data[i], src.data[i + 1], src.data[i + 2]];
      App.status('اللون المختار: RGB(' + target.join(', ') + ') — دوس «إزالة الخلفية».', 'info');
      var c2 = cv.getContext('2d');
      c2.putImageData(src, 0, 0);
      c2.strokeStyle = '#e08a00'; c2.lineWidth = Math.max(2, src.width / 300);
      c2.beginPath(); c2.arc(x, y, Math.max(6, src.width / 90), 0, Math.PI * 2); c2.stroke();
    });

    $('#run').addEventListener('click', async function () {
      if (!src) { App.status('اختار صورة الأول.', 'err'); return; }
      if (!target) { App.status('دوس على لون الخلفية في الصورة الأول.', 'err'); return; }
      App.busy(true, 'بيتم المسح...');
      try {
        var w = src.width, h = src.height;
        var data = new Uint8ClampedArray(src.data);
        var t = parseInt(tol.value, 10);
        var t2 = t * t * 3;
        var removed = new Uint8Array(w * h);
        function close(i) {
          var dr = data[i] - target[0], dg = data[i + 1] - target[1], db = data[i + 2] - target[2];
          return (dr * dr + dg * dg + db * db) <= t2;
        }
        if (mode.value === 'global') {
          for (var i = 0; i < data.length; i += 4) {
            if (close(i)) { data[i + 3] = 0; removed[i / 4] = 1; }
          }
        } else {
          var stack = [0];
          // seed from every border pixel that matches
          stack = [];
          for (var x = 0; x < w; x++) { stack.push(x); stack.push((h - 1) * w + x); }
          for (var y = 0; y < h; y++) { stack.push(y * w); stack.push(y * w + w - 1); }
          while (stack.length) {
            var p = stack.pop();
            if (removed[p]) continue;
            var pi = p * 4;
            if (!close(pi)) continue;
            removed[p] = 1;
            data[pi + 3] = 0;
            var px = p % w, py = (p - px) / w;
            if (px > 0) stack.push(p - 1);
            if (px < w - 1) stack.push(p + 1);
            if (py > 0) stack.push(p - w);
            if (py < h - 1) stack.push(p + w);
          }
        }
        if (edge.checked) {
          for (var q = 0; q < removed.length; q++) {
            if (removed[q]) continue;
            var qx = q % w, qy = (q - qx) / w, near = false;
            if (qx > 0 && removed[q - 1]) near = true;
            else if (qx < w - 1 && removed[q + 1]) near = true;
            else if (qy > 0 && removed[q - w]) near = true;
            else if (qy < h - 1 && removed[q + w]) near = true;
            if (near) data[q * 4 + 3] = Math.min(data[q * 4 + 3], 110);
          }
        }
        var out = document.createElement('canvas');
        out.width = w; out.height = h;
        var outData = new ImageData(data, w, h);
        out.getContext('2d').putImageData(outData, 0, 0);
        // show the result in place (transparent areas reveal the checkerboard)
        cv.getContext('2d').putImageData(outData, 0, 0);
        document.querySelector('#wrap').classList.add('bgcheck');
        var blob = await App.canvasToBlob(out, 'image/png');
        var count = 0;
        for (var k = 0; k < removed.length; k++) if (removed[k]) count++;
        App.status('اتمسح ' + Math.round((count / removed.length) * 100) + '% من الصورة. النتيجة PNG بخلفية شفافة.', 'ok');
        App.showFiles([{ name: 'no-background.png', blob: blob, note: w + '×' + h }]);
      } catch (e) { App.status('مش قادر يشيل الخلفية: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------------- 5) ضغط صورة ---------------- */
  App.tools['daght-suwar'] = function () {
    var q = new App.Queue($('#list'), $('#clear'), function (items) { $('#run').disabled = items.length === 0; });
    $('#run').disabled = true;
    var quality = $('#quality');
    quality.addEventListener('input', function () { $('#qualityVal').textContent = quality.value + '%'; });
    App.wireDrop({
      multiple: true, accept: /image\//i,
      onFiles: function (files) { q.add(files); App.status('اتضاف ' + files.length + ' صورة.', 'info'); }
    });
    $('#run').addEventListener('click', async function () {
      if (!q.items.length) return;
      App.clearResult(); App.busy(true, 'بيتم الضغط...');
      try {
        var type = $('#format').value, maxw = parseInt($('#maxw').value, 10) || 0;
        var qual = parseInt(quality.value, 10) / 100;
        var outs = [];
        for (var i = 0; i < q.items.length; i++) {
          var f = q.items[i];
          var r = await App.loadImage(f);
          var w = r.img.naturalWidth, h = r.img.naturalHeight;
          if (maxw && w > maxw) { h = Math.round(h * (maxw / w)); w = maxw; }
          var cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          var ctx = cv.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
          ctx.drawImage(r.img, 0, 0, w, h);
          URL.revokeObjectURL(r.url);
          var blob = await App.canvasToBlob(cv, type, qual);
          var pct = Math.round((1 - blob.size / f.size) * 100);
          outs.push({
            name: App.baseName(f.name) + '-min.' + App.extFor(type),
            blob: blob,
            note: App.fmtBytes(f.size) + ' ← ' + App.fmtBytes(blob.size) + (pct > 0 ? ' (توفير ' + pct + '%)' : '')
          });
          App.status('صورة ' + (i + 1) + ' من ' + q.items.length + '...', 'info', ((i + 1) / q.items.length) * 100);
        }
        App.status('تم ضغط ' + outs.length + ' صورة.', 'ok');
        App.showFiles(outs);
      } catch (e) { App.status('مش قادر يضغط: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };
})();

/* أدوات الصور — الدفعة التانية */
(function () {
  'use strict';
  var App = window.App, $ = App.$;

  /* ---------- 1) دمج صور ---------- */
  App.tools['damj-suwar'] = function () {
    var q = new App.Queue($('#list'), $('#clear'), function (items) { $('#run').disabled = items.length === 0; });
    $('#run').disabled = true;
    var dir = $('#dir'), colsField = $('#colsField');
    dir.addEventListener('change', function () { colsField.hidden = dir.value !== 'grid'; });
    App.wireDrop({
      multiple: true, accept: /image\//i,
      onFiles: function (files) { q.add(files); App.status('اتضاف ' + files.length + ' صورة.', 'info'); }
    });
    $('#run').addEventListener('click', async function () {
      if (!q.items.length) return;
      App.clearResult(); App.busy(true, 'بيتم الدمج...');
      try {
        var imgs = [];
        for (var i = 0; i < q.items.length; i++) {
          var r = await App.loadImage(q.items[i]);
          imgs.push({ img: r.img, w: r.img.naturalWidth, h: r.img.naturalHeight });
          URL.revokeObjectURL(r.url);
          App.status('قراءة صورة ' + (i + 1) + ' من ' + q.items.length + '...', 'info', ((i + 1) / q.items.length) * 40);
        }
        var gap = Math.max(0, parseInt($('#gap').value, 10) || 0);
        var cols = Math.max(1, parseInt($('#cols').value, 10) || 2);
        var mode = dir.value;
        var align = $('#align').value;
        var W = 0, H = 0, positions = [];
        if (mode === 'v') {
          W = Math.max.apply(null, imgs.map(function (x) { return x.w; }));
          H = imgs.reduce(function (a, x) { return a + x.h; }, 0) + gap * (imgs.length - 1);
          var y = 0;
          imgs.forEach(function (x) {
            var px = align === 'start' ? 0 : align === 'stretch' ? 0 : (W - x.w) / 2;
            var dw = align === 'stretch' ? W : x.w;
            positions.push({ x: px, y: y, w: dw, h: x.h, img: x.img });
            y += x.h + gap;
          });
        } else if (mode === 'h') {
          W = imgs.reduce(function (a, x) { return a + x.w; }, 0) + gap * (imgs.length - 1);
          H = Math.max.apply(null, imgs.map(function (x) { return x.h; }));
          var x0 = 0;
          imgs.forEach(function (x) {
            var py = align === 'start' ? 0 : align === 'stretch' ? 0 : (H - x.h) / 2;
            var dh = align === 'stretch' ? H : x.h;
            positions.push({ x: x0, y: py, w: x.w, h: dh, img: x.img });
            x0 += x.w + gap;
          });
        } else {
          var colW = [];
          imgs.forEach(function (x, i) {
            var c = i % cols;
            colW[c] = Math.max(colW[c] || 0, x.w);
          });
          var rowH = [];
          imgs.forEach(function (x, i) {
            var row = Math.floor(i / cols);
            rowH[row] = Math.max(rowH[row] || 0, x.h);
          });
          W = colW.reduce(function (a, b) { return a + b; }, 0) + gap * (cols - 1);
          H = rowH.reduce(function (a, b) { return a + b; }, 0) + gap * (rowH.length - 1);
          var yOff = [];
          var acc = 0;
          rowH.forEach(function (h, r) { yOff[r] = acc; acc += h + gap; });
          var xOff = [];
          acc = 0;
          colW.forEach(function (w, c) { xOff[c] = acc; acc += w + gap; });
          imgs.forEach(function (x, i) {
            var c = i % cols, row = Math.floor(i / cols);
            positions.push({
              x: xOff[c] + (colW[c] - x.w) / 2,
              y: yOff[row] + (rowH[row] - x.h) / 2,
              w: x.w, h: x.h, img: x.img
            });
          });
        }
        if (W * H > 120e6) throw new Error('الناتج كبير جدًا (' + Math.round(W) + '×' + Math.round(H) + ') — قلّل عدد الصور');
        var cv = document.createElement('canvas');
        cv.width = Math.round(W); cv.height = Math.round(H);
        var ctx = cv.getContext('2d');
        ctx.fillStyle = $('#bg').value || '#ffffff';
        ctx.fillRect(0, 0, cv.width, cv.height);
        positions.forEach(function (p) { ctx.drawImage(p.img, p.x, p.y, p.w, p.h); });
        var blob = await App.canvasToBlob(cv, 'image/png');
        App.status('تم دمج ' + imgs.length + ' صورة في ' + cv.width + '×' + cv.height + '.', 'ok');
        App.showFiles([{ name: 'merged.png', blob: blob, note: cv.width + '×' + cv.height }]);
      } catch (e) { App.status('مش قادر يدمج: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------- 2) تدوير صورة ---------- */
  App.tools['tadwir-suwar'] = function () {
    var q = new App.Queue($('#list'), $('#clear'), function (items) { $('#run').disabled = items.length === 0; });
    $('#run').disabled = true;
    App.wireDrop({
      multiple: true, accept: /image\//i,
      onFiles: function (files) { q.add(files); App.status('اتضاف ' + files.length + ' صورة.', 'info'); }
    });
    $('#run').addEventListener('click', async function () {
      if (!q.items.length) return;
      App.clearResult(); App.busy(true, 'بيتم التدوير...');
      try {
        var angle = parseInt($('#angle').value, 10) || 0;
        var flip = $('#flip').value;
        var fmt = $('#format').value;
        var outs = [];
        for (var i = 0; i < q.items.length; i++) {
          var f = q.items[i];
          var r = await App.loadImage(f);
          var w = r.img.naturalWidth, h = r.img.naturalHeight;
          var swap = angle === 90 || angle === 270;
          var cv = document.createElement('canvas');
          cv.width = swap ? h : w;
          cv.height = swap ? w : h;
          var ctx = cv.getContext('2d');
          ctx.translate(cv.width / 2, cv.height / 2);
          ctx.rotate(angle * Math.PI / 180);
          if (flip === 'h') ctx.scale(-1, 1);
          if (flip === 'v') ctx.scale(1, -1);
          ctx.drawImage(r.img, -w / 2, -h / 2);
          URL.revokeObjectURL(r.url);
          var type = fmt === 'same' ? (f.type === 'image/png' || f.type === 'image/jpeg' || f.type === 'image/webp' ? f.type : 'image/png') : fmt;
          if (type === 'image/jpeg') {
            var cv2 = document.createElement('canvas');
            cv2.width = cv.width; cv2.height = cv.height;
            var c2 = cv2.getContext('2d');
            c2.fillStyle = '#fff'; c2.fillRect(0, 0, cv2.width, cv2.height);
            c2.drawImage(cv, 0, 0);
            cv = cv2;
          }
          var blob = await App.canvasToBlob(cv, type, 0.92);
          outs.push({ name: App.baseName(f.name) + '-rotated.' + App.extFor(type), blob: blob, note: cv.width + '×' + cv.height });
          App.status('صورة ' + (i + 1) + ' من ' + q.items.length + '...', 'info', ((i + 1) / q.items.length) * 100);
        }
        App.status('تم تدوير ' + outs.length + ' صورة.', 'ok');
        App.showFiles(outs);
      } catch (e) { App.status('مش قادر يدوّر: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------- 3) علامة مائية على صورة ---------- */
  App.tools['alama-maiya-suwar'] = function () {
    var img = null, file = null;
    $('#opacity').addEventListener('input', function () { $('#opacityVal').textContent = $('#opacity').value + '%'; });
    App.wireDrop({
      multiple: false, accept: /image\//i,
      onFiles: async function (files) {
        try {
          file = files[0];
          var r = await App.loadImage(file);
          img = r.img;
          URL.revokeObjectURL(r.url);
          $('#editor').hidden = false;
          $('#meta').textContent = file.name + ' — ' + img.naturalWidth + '×' + img.naturalHeight;
          App.clearResult();
          App.status('الصورة جاهزة — اكتب نص العلامة ودوس التنفيذ.', 'info');
        } catch (e) { App.status('مش قادر يفتح الصورة: ' + (e.message || e), 'err'); }
      }
    });
    $('#run').addEventListener('click', async function () {
      if (!img) { App.status('اختار صورة الأول.', 'err'); return; }
      var text = $('#text').value.trim();
      if (!text) { App.status('اكتب نص العلامة.', 'err'); return; }
      App.clearResult(); App.busy(true, 'بيتم الإضافة...');
      try {
        var w = img.naturalWidth, h = img.naturalHeight;
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        var ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0);
        var fs = Math.max(10, Math.round(w * (parseFloat($('#size').value) || 5) / 100));
        ctx.font = '700 ' + fs + 'px Cairo, Tahoma, Arial, sans-serif';
        ctx.textBaseline = 'alphabetic';
        var tw = ctx.measureText(text).width;
        var m = Math.round(w * 0.03);
        var pos = $('#pos').value;
        var x = pos[1] === 'r' ? w - m - tw : pos[1] === 'l' ? m : (w - tw) / 2;
        var y = pos[0] === 'b' ? h - m : pos[0] === 't' ? m + fs : h / 2 + fs / 3;
        ctx.globalAlpha = parseInt($('#opacity').value, 10) / 100;
        if ($('#shadow').checked) {
          ctx.shadowColor = 'rgba(0,0,0,.55)';
          ctx.shadowBlur = Math.max(2, fs / 6);
          ctx.shadowOffsetX = 1; ctx.shadowOffsetY = 1;
        }
        ctx.fillStyle = $('#color').value || '#ffffff';
        ctx.fillText(text, x, y);
        var type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        var blob = await App.canvasToBlob(cv, type, 0.92);
        App.status('اتضافت العلامة على الصورة.', 'ok');
        App.showFiles([{ name: App.baseName(file.name) + '-watermarked.' + App.extFor(type), blob: blob, note: w + '×' + h }]);
      } catch (e) { App.status('مش قادر يضيف العلامة: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };

  /* ---------- 4) تحويل HEIC ---------- */
  App.tools['tahwil-heic'] = function () {
    var q = new App.Queue($('#list'), $('#clear'), function (items) { $('#run').disabled = items.length === 0; });
    $('#run').disabled = true;
    var fmt = $('#format'), qf = $('#qualityField'), quality = $('#quality');
    fmt.addEventListener('change', function () { qf.hidden = fmt.value === 'image/png'; });
    quality.addEventListener('input', function () { $('#qualityVal').textContent = quality.value + '%'; });
    App.wireDrop({
      multiple: true,
      accept: /\.(heic|heif)$/i,
      onFiles: function (files) { q.add(files); App.status('اتضاف ' + files.length + ' صورة HEIC.', 'info'); }
    });

    function loadHeif() {
      if (App._heifMod) return Promise.resolve(App._heifMod);
      if (App._heif) return App._heif;
      App.status('بيحمّل مشغّل HEIC أول مرة (حوالي ٢ ميجا)...', 'info');
      App._heif = new Promise(function (res, rej) {
        var s = document.createElement('script');
        s.src = App.root() + 'assets/lib/libheif.js';
        s.onload = function () {
          try {
            var g = window.libheif;
            if (typeof g === 'function') {
              var maybe = g();
              if (maybe && typeof maybe.then === 'function') { maybe.then(function (m) { App._heifMod = m; res(m); }, rej); return; }
              App._heifMod = maybe; res(maybe); return;
            }
            App._heifMod = g; res(g);
          } catch (e) { rej(e); }
        };
        s.onerror = function () { rej(new Error('مش قادر يحمّل مشغّل HEIC')); };
        document.head.appendChild(s);
      });
      return App._heif;
    }

    $('#run').addEventListener('click', async function () {
      if (!q.items.length) return;
      App.clearResult(); App.busy(true, 'بيتم التحويل...');
      try {
        var lib = await loadHeif();
        var decoder = new lib.HeifDecoder();
        var type = fmt.value, ext = App.extFor(type), qual = parseInt(quality.value, 10) / 100;
        var outs = [];
        for (var i = 0; i < q.items.length; i++) {
          var f = q.items[i];
          var buf = new Uint8Array(await App.readBuf(f));
          var images = decoder.decode(buf);
          if (!images || !images.length) throw new Error('الملف مش صورة HEIC صالحة');
          var im = images[0];
          var w = im.get_width(), h = im.get_height();
          var cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          var ctx = cv.getContext('2d');
          var idata = ctx.createImageData(w, h);
          await new Promise(function (res, rej) {
            im.display(idata, function (out) { out ? res(out) : rej(new Error('فشل فك الصورة')); });
          });
          ctx.putImageData(idata, 0, 0);
          if (type === 'image/jpeg') {
            var cv2 = document.createElement('canvas');
            cv2.width = w; cv2.height = h;
            var c2 = cv2.getContext('2d');
            c2.fillStyle = '#fff'; c2.fillRect(0, 0, w, h);
            c2.drawImage(cv, 0, 0);
            cv = cv2;
          }
          var blob = await App.canvasToBlob(cv, type, qual);
          outs.push({ name: App.baseName(f.name) + '.' + ext, blob: blob, note: w + '×' + h });
          if (im.free) im.free();
          App.status('صورة ' + (i + 1) + ' من ' + q.items.length + '...', 'info', ((i + 1) / q.items.length) * 100);
        }
        App.status('تم تحويل ' + outs.length + ' صورة.', 'ok');
        App.showFiles(outs);
      } catch (e) { App.status('مش قادر يحوّل: ' + (e.message || e), 'err'); }
      finally { App.busy(false); }
    });
  };
})();

/* أدوات النصوص */
(function () {
  'use strict';
  var App = window.App, $ = App.$;

  /* ---------------- 1) عد الكلمات ---------------- */
  App.tools['add-kalimat'] = function () {
    var txt = $('#txt'), stats = $('#stats');
    function countWords(s) {
      var t = s.replace(/[\u064B-\u0652]/g, '').trim();
      if (!t) return 0;
      return t.split(/[\s\u00A0]+/).filter(function (w) { return w.length > 0; }).length;
    }
    function update() {
      var s = txt.value;
      var words = countWords(s);
      var chars = s.length;
      var charsNoSpace = s.replace(/\s/g, '').length;
      var lines = s ? s.split(/\r\n|\r|\n/).length : 0;
      var nonEmpty = s.split(/\r\n|\r|\n/).filter(function (l) { return l.trim().length; }).length;
      var paras = s.trim() ? s.trim().split(/\n\s*\n/).filter(function (p) { return p.trim(); }).length : 0;
      var sentences = s.trim() ? s.split(/[.!؟?…]+/).filter(function (x) { return x.trim().length; }).length : 0;
      var readMin = words ? Math.max(1, Math.round(words / 200)) : 0;
      var speakMin = words ? Math.max(1, Math.round(words / 130)) : 0;
      var items = [
        ['كلمات', words], ['حروف', chars], ['بدون مسافات', charsNoSpace],
        ['أسطر', lines], ['أسطر مش فاضية', nonEmpty], ['فقرات', paras],
        ['جمل', sentences], ['دقيقة قراءة', readMin], ['دقيقة كلام', speakMin]
      ];
      stats.innerHTML = items.map(function (it) {
        return '<div class="stat"><b>' + it[1] + '</b><span>' + it[0] + '</span></div>';
      }).join('');
      App.lastStats = { words: words, chars: chars, charsNoSpace: charsNoSpace, lines: lines, nonEmpty: nonEmpty, paragraphs: paras, sentences: sentences };
    }
    txt.addEventListener('input', update);
    $('#clear').addEventListener('click', function () { txt.value = ''; update(); txt.focus(); });
    $('#paste').addEventListener('click', async function () {
      try {
        var t = await navigator.clipboard.readText();
        txt.value = t; update();
        App.status('اتلصق ' + t.length + ' حرف.', 'ok');
      } catch (e) {
        App.status('المتصفح مش سامح باللصق التلقائي — الصق بـ Ctrl+V جوه الخانة.', 'info');
      }
    });
    update();
  };

  /* ---------------- 2) حالة الأحرف ---------------- */
  App.tools['tahwil-halat'] = function () {
    var txt = $('#txt'), out = $('#out');
    var OPS = {
      upper: function (s) { return s.toUpperCase(); },
      lower: function (s) { return s.toLowerCase(); },
      title: function (s) { return s.replace(/(^|[\s\-–—("'«])(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); }); },
      sentence: function (s) {
        return s.toLowerCase().replace(/(^\s*|[.!؟?…]\s+|\n\s*)(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); });
      },
      toggle: function (s) {
        return s.replace(/\p{L}/gu, function (c) { return c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(); });
      }
    };
    document.querySelectorAll('#ops [data-op]').forEach(function (b) {
      b.addEventListener('click', function () {
        var op = b.dataset.op;
        out.value = OPS[op](txt.value);
        App.status('اتعمل: ' + b.textContent.trim() + '.', 'ok');
      });
    });
    $('#copy').addEventListener('click', async function () {
      if (!out.value) { App.status('مفيش نتيجة للنسخ.', 'err'); return; }
      try { await navigator.clipboard.writeText(out.value); App.status('اتنسخ.', 'ok'); }
      catch (e) { out.select(); App.status('اختار النص وانسخه بـ Ctrl+C.', 'info'); }
    });
    $('#useAsInput').addEventListener('click', function () {
      if (!out.value) return;
      txt.value = out.value; out.value = '';
      App.status('النتيجة بقت النص الأساسي.', 'ok');
    });
  };

  /* ---------------- 3) إزالة التكرار ---------------- */
  App.tools['izalat-tikrar'] = function () {
    var txt = $('#txt'), out = $('#out'), meta = $('#meta');
    function run() {
      var lines = txt.value.split(/\r\n|\r|\n/);
      var total = lines.length;
      var trim = $('#trim').checked, ic = $('#ignoreCase').checked, dropEmpty = $('#dropEmpty').checked, sort = $('#sort').checked;
      var seen = {}, res = [], dup = 0;
      lines.forEach(function (l) {
        var v = trim ? l.trim() : l;
        if (dropEmpty && v.length === 0) { dup++; return; }
        var key = ic ? v.toLowerCase() : v;
        if (seen[key]) { dup++; return; }
        seen[key] = 1;
        res.push(v);
      });
      if (sort) res.sort(function (a, b) { return a.localeCompare(b, 'ar'); });
      out.value = res.join('\n');
      if (meta) meta.textContent = 'الأصل: ' + total + ' سطر — النتيجة: ' + res.length + ' سطر — اتشال ' + dup + ' سطر.';
      App.lastStats = { total: total, result: res.length, removed: dup };
    }
    ['trim', 'ignoreCase', 'dropEmpty', 'sort'].forEach(function (id) {
      var el = $('#' + id); if (el) el.addEventListener('change', run);
    });
    txt.addEventListener('input', run);
    $('#copy').addEventListener('click', async function () {
      if (!out.value) { App.status('مفيش نتيجة للنسخ.', 'err'); return; }
      try { await navigator.clipboard.writeText(out.value); App.status('اتنسخ.', 'ok'); }
      catch (e) { out.select(); App.status('اختار النص وانسخه بـ Ctrl+C.', 'info'); }
    });
    $('#useAsInput').addEventListener('click', function () {
      if (!out.value) return;
      txt.value = out.value;
      run();
      App.status('النتيجة بقت القائمة الأساسية.', 'ok');
    });
    run();
  };
})();

/* أدوات النصوص — الدفعة التانية */
(function () {
  'use strict';
  var App = window.App, $ = App.$;

  function wireCopy(slug) {
    var out = $('#out');
    var copy = $('#copy');
    if (copy) copy.addEventListener('click', async function () {
      if (!out.value) { App.status('مفيش نتيجة للنسخ.', 'err'); return; }
      try { await navigator.clipboard.writeText(out.value); App.status('اتنسخ.', 'ok'); }
      catch (e) { out.select(); App.status('اختار النص وانسخه بـ Ctrl+C.', 'info'); }
    });
    var use = $('#useAsInput');
    if (use) use.addEventListener('click', function () {
      if (!out.value) return;
      $('#txt').value = out.value;
      $('#txt').dispatchEvent(new Event('input'));
      App.status('الناتج بقى النص الأساسي.', 'ok');
    });
  }

  /* ---------- 1) إزالة التشكيل ---------- */
  App.tools['izalat-tashkeel'] = function () {
    var txt = $('#txt'), out = $('#out'), meta = $('#meta');
    function run() {
      var s = txt.value;
      var before = s.length;
      var res = s.replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '');
      if ($('#tatweel').checked) res = res.replace(/\u0640/g, '');
      out.value = res;
      if (meta) meta.textContent = 'اتشال ' + (before - res.length) + ' علامة تشكيل من ' + before + ' حرف.';
      App.lastStats = { removed: before - res.length, length: res.length };
    }
    txt.addEventListener('input', run);
    $('#tatweel').addEventListener('change', run);
    wireCopy('izalat-tashkeel');
    run();
  };

  /* ---------- 2) ترتيب الأسطر ---------- */
  App.tools['tartib-asr'] = function () {
    var txt = $('#txt'), out = $('#out');
    function run() {
      var lines = txt.value.split(/\r\n|\r|\n/);
      var trim = $('#trim').checked, dropEmpty = $('#dropEmpty').checked;
      lines = lines.map(function (l) { return trim ? l.trim() : l; });
      if (dropEmpty) lines = lines.filter(function (l) { return l.length > 0; });
      var mode = $('#mode').value;
      if (mode === 'az') lines.sort(function (a, b) { return a.localeCompare(b, 'ar'); });
      else if (mode === 'za') lines.sort(function (a, b) { return b.localeCompare(a, 'ar'); });
      else if (mode === 'len') lines.sort(function (a, b) { return a.length - b.length; });
      else if (mode === 'lenDesc') lines.sort(function (a, b) { return b.length - a.length; });
      else if (mode === 'shuffle') {
        for (var i = lines.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = lines[i]; lines[i] = lines[j]; lines[j] = t;
        }
      }
      out.value = lines.join('\n');
      App.lastStats = { count: lines.length };
    }
    ['mode', 'trim', 'dropEmpty'].forEach(function (id) {
      var el = $('#' + id);
      if (el) el.addEventListener('change', run);
    });
    txt.addEventListener('input', run);
    wireCopy('tartib-asr');
    run();
  };

  /* ---------- 3) تحويل الأرقام ---------- */
  App.tools['aqsam-arqam'] = function () {
    var AR = '٠١٢٣٤٥٦٧٨٩', FA = '۰۱۲۳۴۵۶۷۸۹', EN = '0123456789';
    var txt = $('#txt'), out = $('#out'), meta = $('#meta');
    function run() {
      var s = txt.value, n = 0;
      var res = s.replace(/[0-9٠-٩۰-۹]/g, function (ch) {
        n++;
        if ($('#mode').value === 'toLatin') {
          var i1 = AR.indexOf(ch), i2 = FA.indexOf(ch), i3 = EN.indexOf(ch);
          return i3 !== -1 ? ch : (i1 !== -1 ? EN[i1] : EN[i2]);
        }
        var k = EN.indexOf(ch);
        return k !== -1 ? AR[k] : ch;
      });
      out.value = res;
      if (meta) meta.textContent = 'اتحول ' + n + ' رقم.';
      App.lastStats = { converted: n };
    }
    txt.addEventListener('input', run);
    $('#mode').addEventListener('change', run);
    wireCopy('aqsam-arqam');
    run();
  };

  /* ---------- 4) Base64 ---------- */
  App.tools['base64'] = function () {
    var txt = $('#txt'), out = $('#out'), meta = $('#meta');
    function toB64(str) {
      var bytes = new TextEncoder().encode(str);
      var bin = '';
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    }
    function fromB64(b64) {
      var clean = b64.replace(/\s+/g, '');
      var bin = atob(clean);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    }
    document.querySelectorAll('#ops [data-op]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = txt.value;
        if (!v.trim()) { App.status('اكتب نص الأول.', 'err'); return; }
        try {
          if (b.dataset.op === 'encode') {
            out.value = toB64(v);
            if (meta) meta.textContent = 'الناتج ' + out.value.length + ' حرف Base64.';
            App.status('اتشفّر.', 'ok');
          } else {
            out.value = fromB64(v);
            if (meta) meta.textContent = 'الناتج ' + out.value.length + ' حرف.';
            App.status('اتفك التشفير.', 'ok');
          }
        } catch (e) {
          out.value = '';
          if (meta) meta.textContent = '';
          App.status('النص ده مش Base64 صحيح.', 'err');
        }
      });
    });
    wireCopy('base64');
  };
})();
