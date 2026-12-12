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
