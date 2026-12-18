/* VT Statyba demo: vidinių puslapių sąveikos (projektų filtrai, laiko juosta). */
(function () {
  'use strict';
  var VT = window.__vt; if (!VT) return;
  var $ = VT.$, $$ = VT.$$, gsap = window.gsap, ST = window.ScrollTrigger, MOTION = VT.motion;

  /* ---------- projektai: filtrai pagal sritį ir būseną (WordPress: XStore Portfolio su filtrais / Posts su kategorijomis) ---------- */
  var grid = $('[data-pgrid]');
  if (grid) {
    var cards = $$('[data-pc]', grid), catB = $$('[data-f-cat]'), stB = $$('[data-f-st]'), countEl = $('[data-f-count]');
    var params = new URLSearchParams(location.search);
    var state = { cat: 'all', st: params.get('b') || 'all' };
    if (['all', 'igyvendinami', 'igyvendinti'].indexOf(state.st) < 0) state.st = 'all';
    function apply(animate) {
      var n = 0, k = 0;
      cards.forEach(function (c) {
        var ok = (state.cat === 'all' || c.dataset.cat === state.cat) && (state.st === 'all' || c.dataset.status === state.st);
        var was = !c.classList.contains('is-hide');
        c.classList.toggle('is-hide', !ok);
        if (ok) {
          n++;
          if (animate && MOTION) {
            c.classList.add('is-enter'); c.style.transitionDelay = Math.min(k++, 9) * 45 + 'ms';
            requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.remove('is-enter'); }); });
          }
        }
      });
      catB.forEach(function (b) { var on = b.dataset.fCat === state.cat; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      stB.forEach(function (b) { var on = b.dataset.fSt === state.st; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      if (countEl) countEl.textContent = n;
      if (ST) setTimeout(function () { ST.refresh(); }, 60);
    }
    catB.forEach(function (b) { b.addEventListener('click', function () { state.cat = b.dataset.fCat; apply(true); }); });
    stB.forEach(function (b) { b.addEventListener('click', function () {
      state.st = b.dataset.fSt; apply(true);
      if (history.replaceState) history.replaceState(null, '', state.st === 'all' ? location.pathname : '?b=' + state.st);
    }); });
    apply(false);
    /* projektai.html#projekto-id atidaro projektą modale */
    var openHash = function (h) {
      var id = (h || '').replace('#', ''); var el = id && grid.querySelector('[data-pid="' + id + '"]');
      if (!el) return;
      VT.project(id, cards.filter(function (c) { return !c.classList.contains('is-hide'); }).map(function (c) { return c.dataset.pid; }));
    };
    if (location.hash) VT.onReady(function () { setTimeout(function () { openHash(location.hash); }, 500); });
    document.addEventListener('vt:hash', function (e) { openHash(e.detail); });   // pvz. paieškos rezultatas tame pačiame puslapyje
    window.addEventListener('hashchange', function () { openHash(location.hash); });
  }

  /* ---------- laiko juosta (apie mus) ---------- */
  var tl = $('[data-tl]');
  if (tl) {
    var items = $$('.tl__i', tl), fill = $('.tl__fill', tl);
    if (!MOTION) { items.forEach(function (i) { i.classList.add('is-on'); }); if (fill) fill.style.setProperty('--p', 1); }
    else ST.create({ trigger: tl, start: 'top 70%', end: 'bottom 60%', scrub: 0.4, onUpdate: function (s) {
      if (fill) fill.style.setProperty('--p', s.progress.toFixed(4));
      items.forEach(function (it, i) { it.classList.toggle('is-on', s.progress >= i / items.length + 0.02 || s.progress > 0.98); });
    } });
  }
})();
