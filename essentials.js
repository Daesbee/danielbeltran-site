/* Essentials v10: core list, four folded categories, search that opens what matches, and the sheet each card opens.
   Without JavaScript the categories still fold and unfold (details), every card shows its text under it, and the links work. */
(function () {
  var list = document.getElementById('list');
  var sheetsBox = document.getElementById('sheets');
  if (!list || !sheetsBox) { return; }

  var cats = [].slice.call(list.querySelectorAll('details.cat'));
  var moreCats = [].slice.call(list.querySelectorAll('details.more-cat'));
  var cards = [].slice.call(list.querySelectorAll('.card'));
  var input = document.getElementById('q');
  var clearBtn = document.getElementById('qclear');
  var countEl = document.getElementById('count');
  var emptyEl = document.getElementById('empty');
  var resetBtn = document.getElementById('reset');
  var coreEl = document.getElementById('core');
  var browseH = document.getElementById('browse-h');
  var legend = document.getElementById('legend');
  var how = document.getElementById('how');
  var root = document.documentElement;
  var total = cards.length;
  var state = { q: '' };
  var searching = false;
  var saved = null;
  var lastHash = '';
  var openDlg = null;
  var catName = {};
  var ALIAS = { bathroom: 'health', train: 'health', bedroom: 'home' }; // links from the old five-room page

  cats.forEach(function (c) { catName[c.id] = c.querySelector('.cat-n').textContent; });

  // one lowercase string per card (its text, its sheet, its category and its job), searched by every word typed
  cards.forEach(function (c) {
    c._t = (c.textContent + ' ' + (catName[c.getAttribute('data-area')] || '') + ' ' + (c.getAttribute('data-job') || '')).toLowerCase().replace(/\s+/g, ' ');
  });

  // the sheets live outside the folded categories, so they can open from anywhere
  [].slice.call(document.querySelectorAll('dialog.sheet')).forEach(function (d) { sheetsBox.appendChild(d); });

  function setHash(h) {
    if (window.history && history.replaceState) {
      try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch (e) {}
    }
  }

  function reveal(card) {
    var cat = card.closest('details.cat');
    var more = card.closest('details.more-cat');
    if (cat) { cat.open = true; }
    if (more) { more.open = true; }
  }

  function apply() {
    var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    var was = searching;
    searching = terms.length > 0;
    if (searching && !was) {
      saved = { cats: cats.map(function (c) { return c.open; }), more: moreCats.map(function (c) { return c.open; }) };
    }
    var shown = 0;
    cards.forEach(function (c) {
      var ok = terms.every(function (t) { return c._t.indexOf(t) > -1; });
      c.hidden = !ok;
      if (ok) { shown++; }
    });
    cats.forEach(function (c) {
      var any = !!c.querySelector('.card:not([hidden])');
      c.hidden = !any;
      if (searching) { c.open = any; }
    });
    moreCats.forEach(function (m) {
      var any = !!m.querySelector('.card:not([hidden])');
      m.hidden = !any;
      if (searching) { m.open = any; }
    });
    if (!searching && was && saved) {
      cats.forEach(function (c, i) { c.open = saved.cats[i]; });
      moreCats.forEach(function (m, i) { m.open = saved.more[i]; });
      saved = null;
    }
    [coreEl, browseH, legend].forEach(function (el) { if (el) { el.hidden = searching; } });
    countEl.textContent = searching ? 'Showing ' + shown + ' of ' + total + ' · “' + state.q.trim() + '”' : '';
    emptyEl.hidden = !searching || shown > 0;
    clearBtn.hidden = !state.q;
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
    if (cur && cur === d.id.slice(2)) { setHash(document.getElementById(lastHash) && lastHash !== cur ? lastHash : ''); }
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
      var dlg = t && t.closest('dialog.sheet');
      if (dlg) {
        e.preventDefault();
        if (how) { how.open = true; }
        openSheet(dlg.id.slice(2));
        t.scrollIntoView({ block: 'center' });
      }
    }
  });

  input.addEventListener('input', function () { state.q = input.value; apply(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { input.value = ''; state.q = ''; apply(); }
  });
  clearBtn.addEventListener('click', function () { input.value = ''; state.q = ''; apply(); input.focus(); });
  resetBtn.addEventListener('click', function () { input.value = ''; state.q = ''; apply(); });

  // links: essentials.html#kitchen opens that category; #coffee (a job) opens the category that holds it and scrolls to the first card;
  // #bedroom and the other old room names open their new category; #kitchen-scale-1-g opens that card's sheet; #how opens the fold
  apply();
  var h = (location.hash || '').slice(1);
  if (h) {
    var target = ALIAS[h] || h;
    var catEl = document.getElementById(target);
    if (catEl && catEl.classList.contains('cat')) {
      catEl.open = true;
      setTimeout(function () { catEl.scrollIntoView(); }, 0);
    } else if (target === 'how' && how) { how.open = true; }
    else if (target === 'core' || target === 'legend') {
      var el = document.getElementById(target); if (el) { if (el.tagName === 'DETAILS') { el.open = true; } el.scrollIntoView(); }
    } else if (dlgFor(target)) {
      var card = document.getElementById(target);
      if (card) { reveal(card); }
      openSheet(target);
    } else {
      var first = list.querySelector('.card[data-job="' + target + '"]');
      if (first) { reveal(first); setTimeout(function () { first.scrollIntoView(); }, 0); }
    }
  }
})();
