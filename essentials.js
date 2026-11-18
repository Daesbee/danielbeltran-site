/* Essentials: search, life-area chips and the owned / on-my-list switch.
   Without JavaScript every card stays visible and the jump links work. */
(function () {
  var list = document.getElementById('list');
  var chipsWrap = document.querySelector('.chips');
  if (!list || !chipsWrap) { return; }

  var cards = [].slice.call(list.querySelectorAll('.cat'));
  var groups = [].slice.call(list.querySelectorAll('.group[data-area]'));
  var chips = [].slice.call(chipsWrap.querySelectorAll('button'));
  var segBtns = [].slice.call(document.querySelectorAll('.seg button'));
  var input = document.getElementById('q');
  var clearBtn = document.getElementById('qclear');
  var countEl = document.getElementById('count');
  var emptyEl = document.getElementById('empty');
  var resetBtn = document.getElementById('reset');
  var bar = document.getElementById('chipbar');
  var total = cards.length;
  var state = { area: 'all', own: 'all', q: '' };
  var areaLabel = {};
  chips.forEach(function (c) { areaLabel[c.getAttribute('data-area')] = c.firstChild.textContent; });

  // one lowercase string per card (its own text plus its area name), searched by every word typed
  cards.forEach(function (c) {
    c._t = (c.textContent + ' ' + (areaLabel[c.getAttribute('data-area')] || '')).toLowerCase().replace(/\s+/g, ' ');
  });

  function pressed(btns, attr, val) {
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute(attr) === val ? 'true' : 'false'); });
  }

  function apply(scroll) {
    var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    var shown = 0;
    cards.forEach(function (c) {
      var own = c.getAttribute('data-own');
      var ok = (state.area === 'all' || c.getAttribute('data-area') === state.area) &&
        (state.own === 'all' || own === state.own || own === 'both') &&
        terms.every(function (t) { return c._t.indexOf(t) > -1; });
      c.hidden = !ok;
      if (ok) { shown++; }
    });
    groups.forEach(function (g) { g.hidden = !g.querySelector('.cat:not([hidden])'); });
    var parts = [];
    if (state.area !== 'all') { parts.push(areaLabel[state.area]); }
    if (state.own === 'own') { parts.push('I own it'); }
    if (state.own === 'list') { parts.push('on my list'); }
    if (terms.length) { parts.push('“' + state.q.trim() + '”'); }
    countEl.textContent = 'Showing ' + shown + ' of ' + total + (parts.length ? ' · ' + parts.join(' · ') : '');
    emptyEl.hidden = shown > 0;
    clearBtn.hidden = !state.q;
    list.classList.toggle('searching', terms.length > 0);
    if (scroll) {
      var top = list.getBoundingClientRect().top;
      var need = bar.offsetHeight + 8;
      if (top < need) { window.scrollTo(0, window.pageYOffset + top - need); }
    }
  }

  function setArea(a, scroll) {
    state.area = a;
    pressed(chips, 'data-area', a);
    if (window.history && history.replaceState) {
      try { history.replaceState(null, '', a === 'all' ? location.pathname + location.search : '#' + a); } catch (e) {}
    }
    apply(scroll);
  }

  chips.forEach(function (c) {
    c.addEventListener('click', function () { setArea(c.getAttribute('data-area'), true); });
  });
  segBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      state.own = b.getAttribute('data-own');
      pressed(segBtns, 'data-own', state.own);
      apply(true);
    });
  });
  input.addEventListener('input', function () { state.q = input.value; apply(false); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { input.value = ''; state.q = ''; apply(false); }
  });
  clearBtn.addEventListener('click', function () { input.value = ''; state.q = ''; apply(false); input.focus(); });
  resetBtn.addEventListener('click', function () {
    input.value = ''; state.q = ''; state.own = 'all';
    pressed(segBtns, 'data-own', 'all');
    setArea('all', true);
  });

  // a link such as essentials.html#sleep opens that area
  var h = (location.hash || '').slice(1);
  if (h && areaLabel[h]) { setArea(h, false); } else { apply(false); }
})();
