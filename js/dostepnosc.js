(function () {
  var KEY = 'razem-a11y';
  var root = document.documentElement;
  var state = { contrast: 0 };
  var CONTRASTS = [
    ['Kontrast standardowy', 'std'],
    ['Kontrast: żółty tekst na czarnym tle', 'c1'],
    ['Kontrast: czarny tekst na żółtym tle', 'c2']
  ];

  try {
    var s = JSON.parse(localStorage.getItem(KEY)) || {};
    if (s.contrast >= 0 && s.contrast < CONTRASTS.length) state.contrast = s.contrast | 0;
  } catch (e) {}

  function apply() {
    root.classList.remove('a11y-c1', 'a11y-c2');
    if (state.contrast) root.classList.add('a11y-c' + state.contrast);
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function build() {
    var bar = document.createElement('div');
    bar.className = 'a11y-bar';

    var html = '<div class="a11y-group" role="group" aria-labelledby="a11y-l1"><span id="a11y-l1" class="a11y-gl">Kontrast</span>';
    CONTRASTS.forEach(function (c, i) {
      html += '<button type="button" class="a11y-opt a11y-k-' + c[1] + '" data-contrast="' + i + '" aria-label="' + c[0] + '">A</button>';
    });
    html += '</div><p class="sr-only" role="status" aria-live="polite" id="a11y-status"></p>';
    bar.innerHTML = html;
    // pierwszy element w nagłówku (przed logo), więc Tab zaczyna od przycisków kontrastu
    var row = document.querySelector('.header-row');
    if (row) row.insertBefore(bar, row.firstChild);
    else document.body.insertBefore(bar, document.body.firstChild);

    var status = bar.querySelector('#a11y-status');
    function sync(announce) {
      Array.prototype.forEach.call(bar.querySelectorAll('[data-contrast]'), function (b) {
        b.setAttribute('aria-pressed', +b.getAttribute('data-contrast') === state.contrast ? 'true' : 'false');
      });
      if (announce) {
        status.textContent = '';
        setTimeout(function () { status.textContent = announce; }, 50);
      }
    }
    sync();

    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (!b.hasAttribute('data-contrast')) return;
      state.contrast = +b.getAttribute('data-contrast');
      sync(b.getAttribute('aria-label') + ' włączony');
      apply();
      save();
    });
  }

  apply();
  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
