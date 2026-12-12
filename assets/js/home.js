// بحث الصفحة الرئيسية
(function () {
  var input = document.getElementById('q');
  var results = document.getElementById('results');
  var empty = document.getElementById('empty');
  if (!input || !results) return;
  var cards = Array.prototype.slice.call(results.querySelectorAll('.card'));
  var blocks = Array.prototype.slice.call(results.querySelectorAll('.cat-block'));
  var index = cards.map(function (c) {
    return { el: c, text: (c.textContent || '').toLowerCase() };
  });
  function apply() {
    var q = input.value.trim().toLowerCase();
    var shown = 0;
    index.forEach(function (item) {
      var hit = !q || item.text.indexOf(q) !== -1;
      item.el.hidden = !hit;
      if (hit) shown++;
    });
    blocks.forEach(function (b) {
      var any = b.querySelector('.card:not([hidden])');
      b.hidden = !any;
    });
    if (empty) empty.hidden = shown !== 0;
  }
  input.addEventListener('input', apply);
  input.addEventListener('search', apply);
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
  });
})();
