/* Essentials v3: search, area chips, the owned / on-my-list switch, and the sheet each card opens.
   Without JavaScript every card stays visible, its text shows under it, and the jump links work. */
(function () {
  var list = document.getElementById('list');
  var chipsWrap = document.querySelector('.chips');
  if (!list || !chipsWrap) { return; }

  var cards = [].slice.call(list.querySelectorAll('.card'));
  var groups = [].slice.call(list.querySelectorAll('.group[data-area]'));
  var chips = [].slice.call(chipsWrap.querySelectorAll('button'));
  var segBtns = [].slice.call(document.querySelectorAll('.seg button'));
  var input = document.getElementById('q');
  var clearBtn = document.getElementById('qclear');
  var countEl = document.getElementById('count');
  var emptyEl = document.getElementById('empty');
  var resetBtn = document.getElementById('reset');
  var bar = document.getElementById('chipbar');
  var topEl = document.getElementById('top5');
  var how = document.getElementById('how');
  var root = document.documentElement;
  var total = cards.length;
  var state = { area: 'all', own: 'all', q: '' };
  var areaLabel = {};
  var lastHash = '';
  var openDlg = null;
  chips.forEach(function (c) { areaLabel[c.getAttribute('data-area')] = c.firstChild.textContent; });

  // one lowercase string per card (its text, its sheet and its area name), searched by every word typed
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
    groups.forEach(function (g) { g.hidden = !g.querySelector('.card:not([hidden])'); });
    var filtered = state.area !== 'all' || state.own !== 'all' || terms.length > 0;
    if (topEl) { topEl.hidden = filtered; }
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

  function setHash(h) {
    if (window.history && history.replaceState) {
      try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch (e) {}
    }
  }

  function setArea(a, scroll) {
    state.area = a;
    pressed(chips, 'data-area', a);
    setHash(a === 'all' ? '' : a);
    apply(scroll);
  }

  // the sheet
  function dlgFor(id) { return document.getElementById('d-' + id); }
  function openSheet(id) {
    var d = dlgFor(id);
    if (!d || typeof d.showModal !== 'function') { return; }
    if (openDlg && openDlg !== d) { openDlg.close(); }
    lastHash = (location.hash || '').slice(1);
    if (!d.open) { d.showModal(); }
    openDlg = d;
    root.classList.add('sheet-open');
    var body = d.querySelector('.sheet-b');
    if (body) { body.scrollTop = 0; }
    setHash(id);
  }
  function onClose(e) {
    var d = e.target;
    if (d === openDlg) { openDlg = null; }
    if (!document.querySelector('dialog.sheet[open]')) { root.classList.remove('sheet-open'); }
    var cur = (location.hash || '').slice(1);
    if (cur && cur === d.id.slice(2)) { setHash(areaLabel[lastHash] ? lastHash : ''); }
  }
  [].slice.call(document.querySelectorAll('dialog.sheet')).forEach(function (d) {
    d.addEventListener('close', onClose);
    d.addEventListener('click', function (e) { if (e.target === d) { d.close(); } }); // a tap on the dark area
    var x = d.querySelector('.x');
    if (x) { x.addEventListener('click', function () { d.close(); }); }
  });
  [].slice.call(document.querySelectorAll('[data-open]')).forEach(function (b) {
    b.addEventListener('click', function () { openSheet(b.getAttribute('data-open')); });
  });

  // footnotes: a note number opens the "How I pick" fold, "Back to the card" opens the card's sheet again
  function openHow(id) {
    if (openDlg) { openDlg.close(); }
    if (how) { how.open = true; }
    var t = id && document.getElementById(id);
    if (t) { t.scrollIntoView({ block: 'center' }); }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) { return; }
    var id = a.getAttribute('href').slice(1);
    if (!id) { return; }
    if (a.classList.contains('fn') || id === 'how' || (/^n\d+$/.test(id))) {
      e.preventDefault(); openHow(id === 'how' ? 'how' : id); return;
    }
    if (a.classList.contains('back-note')) {
      var t = document.getElementById(id);
      var card = t && t.closest('.card');
      if (card) {
        e.preventDefault();
        if (how) { how.open = true; }
        openSheet(card.id);
        t.scrollIntoView({ block: 'center' });
      }
    }
  });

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

  // a link such as essentials.html#sleep opens that area; #kitchen-scale-1-g opens that card's sheet
  var h = (location.hash || '').slice(1);
  if (h && areaLabel[h]) { setArea(h, false); }
  else {
    apply(false);
    if (h && dlgFor(h)) { openSheet(h); }
    else if (h === 'how' && how) { how.open = true; }
  }
})();
