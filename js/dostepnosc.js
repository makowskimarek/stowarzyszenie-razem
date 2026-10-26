(function () {
  var KEY = 'razem-a11y';
  var root = document.documentElement;
  var defaults = { contrast: false, readable: false, links: false, focus: false, nomotion: false, size: 0 };
  var state = {};
  var SIZES = ['100%', '125%', '150%', '200%'];
  var SIZE_NAMES = ['100%', '125%', '150%', '200%'];

  function load() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    for (var k in defaults) state[k] = saved.hasOwnProperty(k) ? saved[k] : defaults[k];
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function apply() {
    ['contrast', 'readable', 'links', 'focus', 'nomotion'].forEach(function (k) {
      root.classList.toggle('a11y-' + k, !!state[k]);
    });
    for (var i = 0; i < SIZES.length; i++) root.classList.remove('a11y-size-' + i);
    if (state.size) root.classList.add('a11y-size-' + state.size);
  }

  load();
  apply();

  var toggles = [
    ['contrast', 'Wysoki kontrast'],
    ['readable', 'Czytelna czcionka'],
    ['links', 'Podkreśl linki i przyciski'],
    ['focus', 'Wyraźne zaznaczenie podczas nawigacji klawiaturą'],
    ['nomotion', 'Zatrzymaj animacje']
  ];

  function build() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'a11y-btn';
    btn.className = 'a11y-btn';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'a11y-panel');
    btn.innerHTML = '<svg aria-hidden="true" focusable="false" width="30" height="30" viewBox="0 0 20 20"><circle cx="10" cy="3.6" r="1.9" fill="currentColor"/><path d="M3.5 7.2h13M10 7.2v5M10 12.2l-3 5.3M10 12.2l3 5.3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg><span class="sr-only">Ustawienia dostępności</span>';

    var panel = document.createElement('div');
    panel.id = 'a11y-panel';
    panel.className = 'a11y-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'a11y-title');
    panel.hidden = true;

    var h = '<div class="a11y-head"><h2 id="a11y-title">Dostępność</h2>' +
      '<button type="button" class="a11y-close">Zamknij<span class="sr-only"> panel dostępności</span></button></div>' +
      '<div class="a11y-body"><ul class="a11y-list">';
    toggles.forEach(function (t) {
      h += '<li><label class="a11y-row"><input type="checkbox" role="switch" data-key="' + t[0] + '"><span class="a11y-label">' + t[1] + '</span><span class="a11y-switch" aria-hidden="true"></span></label></li>';
    });
    h += '</ul><div class="a11y-size" role="group" aria-labelledby="a11y-size-label"><p id="a11y-size-label">Rozmiar tekstu</p><div class="a11y-size-btns">' +
      '<button type="button" data-size="dec" aria-label="Zmniejsz tekst">A−</button>' +
      '<button type="button" data-size="reset" aria-label="Domyślny rozmiar tekstu">A</button>' +
      '<button type="button" data-size="inc" aria-label="Zwiększ tekst">A+</button></div>' +
      '<p class="a11y-size-info">Aktualnie: <span id="a11y-size-val"></span></p></div>' +
      '<button type="button" class="a11y-reset">Przywróć ustawienia domyślne</button>' +
      '<p class="a11y-note">Ustawienia zapisują się tylko w tej przeglądarce. Strona obsługuje też powiększanie w przeglądarce (Ctrl + „+”).</p>' +
      '</div><div class="sr-only" role="status" aria-live="polite" id="a11y-status"></div>';
    panel.innerHTML = h;

    document.body.appendChild(btn);
    document.body.appendChild(panel);

    var status = panel.querySelector('#a11y-status');
    var sizeVal = panel.querySelector('#a11y-size-val');
    var inputs = panel.querySelectorAll('input[data-key]');

    function say(t) { status.textContent = ''; setTimeout(function () { status.textContent = t; }, 50); }
    function sync() {
      Array.prototype.forEach.call(inputs, function (i) { i.checked = !!state[i.getAttribute('data-key')]; });
      sizeVal.textContent = SIZE_NAMES[state.size];
      panel.querySelector('[data-size="dec"]').disabled = state.size === 0;
      panel.querySelector('[data-size="inc"]').disabled = state.size === SIZES.length - 1;
    }
    sync();

    function setOpen(open, returnFocus) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) panel.querySelector('.a11y-close').focus();
      else if (returnFocus) btn.focus();
    }
    btn.addEventListener('click', function () { setOpen(panel.hidden, false); });
    panel.querySelector('.a11y-close').addEventListener('click', function () { setOpen(false, true); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) setOpen(false, true);
    });

    Array.prototype.forEach.call(inputs, function (i) {
      i.addEventListener('change', function () {
        var k = i.getAttribute('data-key');
        state[k] = i.checked; apply(); save();
        var name = i.parentNode.querySelector('.a11y-label').textContent;
        say(name + (i.checked ? ': włączone' : ': wyłączone'));
      });
    });
    panel.querySelector('.a11y-size-btns').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-size');
      if (a === 'inc' && state.size < SIZES.length - 1) state.size++;
      if (a === 'dec' && state.size > 0) state.size--;
      if (a === 'reset') state.size = 0;
      apply(); save(); sync();
      say('Rozmiar tekstu: ' + SIZE_NAMES[state.size]);
      if (b.disabled) panel.querySelector('[data-size="reset"]').focus();
    });
    panel.querySelector('.a11y-reset').addEventListener('click', function () {
      for (var k in defaults) state[k] = defaults[k];
      apply(); save(); sync();
      say('Przywrócono ustawienia domyślne');
    });
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
