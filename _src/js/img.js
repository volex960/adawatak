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
