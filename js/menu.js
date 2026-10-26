(function () {
  var menuBtn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('menu-glowne');
  var subBtns = Array.prototype.slice.call(document.querySelectorAll('.sub-toggle'));
  var wide = window.matchMedia('(min-width: 62rem)');

  function setSub(btn, open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function closeSubs(except) {
    subBtns.forEach(function (b) { if (b !== except) setSub(b, false); });
  }

  subBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      closeSubs(btn);
      setSub(btn, open);
    });
  });

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') !== 'true';
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openBtn = subBtns.filter(function (b) { return b.getAttribute('aria-expanded') === 'true'; })[0];
    if (openBtn) {
      setSub(openBtn, false);
      openBtn.focus();
    } else if (menuBtn && menuBtn.getAttribute('aria-expanded') === 'true' && !wide.matches) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.focus();
    }
  });

  // zamknięcie podmenu po przeniesieniu fokusu lub kliknięciu poza menu
  document.addEventListener('focusin', function (e) {
    if (!e.target.closest('.has-sub')) closeSubs(null);
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-sub')) closeSubs(null);
  });
})();
