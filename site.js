/* Site: the menu button, the footer year, the score card animation trigger,
   and the mobile "Where do I start?" bar. Nothing else runs here.
   The bar shows only after the first call-to-action has scrolled out of view,
   and hides again once the closing band or the footer is on screen. */
(function () {
  document.documentElement.classList.add('js');
  var b = document.querySelector('[data-nav-toggle]');
  var n = document.getElementById('nav');
  if (b && n) {
    b.addEventListener('click', function () {
      var open = n.classList.toggle('is-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  var y = document.querySelector('[data-year]');
  if (y) { y.textContent = String(new Date().getFullYear()); }

  var hasIO = 'IntersectionObserver' in window;

  var card = document.querySelector('.score');
  if (card) {
    if (hasIO) {
      var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { card.classList.add('is-in'); seen.disconnect(); }
        });
      }, { threshold: 0.35 });
      seen.observe(card);
    } else {
      card.classList.add('is-in');
    }
  }

  var dock = document.querySelector('[data-dock]');
  var anchor = document.querySelector('[data-dock-after]');
  if (dock && anchor && hasIO) {
    var passed = false, atEnd = false;
    var paint = function () { dock.classList.toggle('is-on', passed && !atEnd); };
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      passed = !e.isIntersecting && e.boundingClientRect.top < 0;
      paint();
    }, { threshold: 0 }).observe(anchor);
    var end = document.querySelector('.band') || document.querySelector('.site-foot');
    if (end) {
      new IntersectionObserver(function (entries) {
        atEnd = entries[entries.length - 1].isIntersecting;
        paint();
      }, { threshold: 0 }).observe(end);
    }
  }
})();
