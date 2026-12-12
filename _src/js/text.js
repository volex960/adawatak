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
