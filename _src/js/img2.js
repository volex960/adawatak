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
