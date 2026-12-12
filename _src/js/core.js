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
  document.addEventListener('DOMContentLoaded', function () {
    var slug = document.body.dataset.tool;
    if (!slug) return;
    var fn = App.tools[slug];
    if (!fn) { App.status('الأداة دي لسه بتتحمّل...', 'info'); return; }
    try { fn(); } catch (e) { App.status('حصل خطأ: ' + e.message, 'err'); }
  });
})();
