/* VT Statyba demo: bendri komponentai (antraštė, mega meniu, paieška, užklausos skydelis, modalas, atsiradimai,
   skaitikliai, video, paralaksas, žymeklis, poraštė). Judesys: GSAP + ScrollTrigger + SplitText, sklandus slinkimas: Lenis.
   ?static=1 arba prefers-reduced-motion išjungia judesį ir video.
   Taisyklės (perimtos iš ankstesnių demo, kad slenkant niekas netrūkčiotų): užvedimo efektai reaguoja tik į tikrą pelės
   judesį (VT.realMove), tekstas slenkant kas kadrą neanimuojamas, tai, kas turi stovėti, laiko position: sticky. */
(function () {
  'use strict';
  var H = document.documentElement, B = document.body;
  var STATIC = H.classList.contains('is-static');
  var REDUCED = H.classList.contains('is-reduced');
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var MOTION = !STATIC && !REDUCED && !!gsap && !!ST;
  var FINE = !!(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches);
  var noop = function () {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var VT = window.__vt = { motion: MOTION, isStatic: STATIC, reduced: REDUCED, fine: FINE, $: $, $$: $$, lenis: null, isReady: false };

  /* Ar pelė tikrai pajudėjo (slenkant po nejudančia pele naršyklės siunčia dirbtinius pointer įvykius) */
  var lastSX = null, lastSY = null, movedNow = true;
  window.addEventListener('pointermove', function (e) {
    movedNow = e.screenX !== lastSX || e.screenY !== lastSY;
    lastSX = e.screenX; lastSY = e.screenY;
  }, { capture: true, passive: true });
  VT.realMove = function () { return movedNow; };
  if (gsap && ST) gsap.registerPlugin(ST);
  if (gsap && window.SplitText) gsap.registerPlugin(window.SplitText);

  /* ---------- sklandus slinkimas ---------- */
  var lenis = null;
  if (MOTION && window.Lenis) {
    lenis = VT.lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, touchMultiplier: 1.4 });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  var locks = 0;
  var inertEls = [$('#main'), $('[data-ftr]')];
  function lock(on) {
    locks = Math.max(0, locks + (on ? 1 : -1));
    if (lenis) { if (locks) lenis.stop(); else lenis.start(); }
    H.style.overflow = locks ? 'hidden' : '';
    inertEls.forEach(function (el) { if (el) el.inert = !!locks; });   // klaviatūra neužklysta į puslapį už lango
  }
  VT.lock = lock;
  VT.scrollTo = function (target, now) {
    var el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    var off = parseFloat(getComputedStyle(H).getPropertyValue('--bar-h')) || 78;
    var y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - off - 24);
    if (lenis && !now) lenis.scrollTo(y, { duration: 1.5 }); else window.scrollTo(0, y);
  };

  /* ---------- pasiruošimo eilė (po įžangos) ---------- */
  var queue = [];
  VT.onReady = function (fn) { if (VT.isReady) fn(); else queue.push(fn); };
  function go() {
    if (VT.isReady) return;
    VT.isReady = true; H.classList.add('is-ready');
    queue.forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
  }

  /* ---------- įžanga ---------- */
  var pre = $('[data-pre]');
  if (!pre || STATIC || REDUCED || H.classList.contains('no-intro')) {
    if (pre) pre.remove();
    setTimeout(go, H.classList.contains('from-nav') ? 480 : 0);
  } else {
    var preN = $('[data-pre-n]', pre), preBar = $('.pre__bar i', pre), t0 = performance.now(), DUR = 1500, done = false;
    lock(true);
    var finish = function () {
      if (done) return; done = true;
      try { sessionStorage.setItem('vt-intro', '1'); } catch (e) {}
      pre.classList.add('is-out'); lock(false);
      setTimeout(go, 380);
      setTimeout(function () { if (pre.parentNode) pre.parentNode.removeChild(pre); }, 1300);
    };
    (function tick(t) {
      var p = Math.min(1, (t - t0) / DUR), e = 1 - Math.pow(1 - p, 3);
      preBar.style.setProperty('--v', e.toFixed(3));
      preN.textContent = Math.round(e * 100) + ' %';
      if (p < 1) requestAnimationFrame(tick); else finish();
    })(t0);
    setTimeout(finish, 3800);
  }

  /* ---------- pranešimai ---------- */
  var toast = $('[data-toast]'), toastT;
  VT.toast = function (msg) {
    if (!toast) return;
    $('span', toast).textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.classList.remove('is-on'); }, 4200);
  };
  var DEMO = {
    lang: 'Demo versijoje rodoma tik lietuvių kalba.',
    privacy: 'Šis puslapis demo versijoje nesukurtas.',
    'default': 'Ši nuoroda demo versijoje neaktyvi.'
  };

  /* ---------- antraštė ---------- */
  var hdr = $('[data-hdr]'), lastY = window.scrollY, ticking = false;
  var sprog = $('[data-sprog]'), totop = $('[data-totop]');
  function onScroll() {
    ticking = false;
    var y = window.scrollY, max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight), p = Math.min(1, y / max);
    if (hdr) {
      hdr.classList.toggle('is-solid', y > 40);
      if (y > 700 && y > lastY + 6 && !hdr.classList.contains('is-mega')) { hdr.classList.add('is-hidden'); closeSubs(); }
      else if (y < lastY - 6 || y <= 700) hdr.classList.remove('is-hidden');
      H.classList.toggle('hdr-hidden', hdr.classList.contains('is-hidden'));
    }
    if (sprog) sprog.style.setProperty('--p', p.toFixed(4));
    if (totop) { totop.classList.toggle('is-on', y > window.innerHeight * 1.2); totop.style.setProperty('--p', p.toFixed(4)); }
    lastY = y;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* Mega meniu ir išskleidžiami submeniu atsidaro tik pelei tikrai pajudėjus (ne nuo :hover), kitaip antraštei grįžtant
     į ekraną po nejudančia pele meniu iššoktų pats. */
  var megaLi = $('[data-mega]'), megaPanel = $('[data-mega-panel]'), subs = $$('[data-sub]'), megaT;
  function setMega(open) {
    if (!hdr || !megaLi) return;
    clearTimeout(megaT);
    hdr.classList.toggle('is-mega', open);
    megaLi.classList.toggle('is-open', open);
    var a = $('.nav__a', megaLi); if (a) a.setAttribute('aria-expanded', String(open));
  }
  function closeSubs() {
    subs.forEach(function (li) { li.classList.remove('is-open'); var a = $('.nav__a', li); if (a) a.setAttribute('aria-expanded', 'false'); });
    setMega(false);
  }
  if (megaLi && megaPanel) {
    megaLi.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch' && VT.realMove()) { subs.forEach(function (li) { li.classList.remove('is-open'); }); setMega(true); } });
    megaPanel.addEventListener('pointermove', function () { clearTimeout(megaT); });
    var leave = function () { clearTimeout(megaT); megaT = setTimeout(function () { setMega(false); }, 160); };
    megaLi.addEventListener('pointerleave', leave);
    megaPanel.addEventListener('pointerleave', leave);
    $('.nav__a', megaLi).addEventListener('focus', function () { setMega(true); });
    document.addEventListener('focusin', function (e) { if (!megaLi.contains(e.target) && !megaPanel.contains(e.target)) setMega(false); });
  }
  var lastPtr = 'mouse';
  window.addEventListener('pointerdown', function (e) { lastPtr = e.pointerType; }, { capture: true, passive: true });
  subs.concat(megaLi ? [megaLi] : []).forEach(function (li) {
    $('.nav__a', li).addEventListener('click', function (e) {
      if (lastPtr !== 'touch') return;
      var open = li === megaLi ? hdr.classList.contains('is-mega') : li.classList.contains('is-open');
      if (open) return;
      e.preventDefault(); e.stopPropagation();
      if (li === megaLi) setMega(true); else { closeSubs(); li.classList.add('is-open'); $('.nav__a', li).setAttribute('aria-expanded', 'true'); }
    }, true);
  });
  document.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' && hdr && !hdr.contains(e.target)) closeSubs(); });
  subs.forEach(function (li) {
    li.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch' && VT.realMove()) { setMega(false); li.classList.add('is-open'); $('.nav__a', li).setAttribute('aria-expanded', 'true'); } });
    li.addEventListener('pointerleave', function () { li.classList.remove('is-open'); $('.nav__a', li).setAttribute('aria-expanded', 'false'); });
  });
  $$('.nav__i:not([data-mega]):not([data-sub])').forEach(function (li) { li.addEventListener('pointermove', function () { if (VT.realMove()) setMega(false); }); });

  var lang = $('[data-lang]');
  if (lang) {
    var lb = $('.lang__btn', lang);
    lb.addEventListener('click', function (e) { e.stopPropagation(); var o = lang.classList.toggle('is-open'); lb.setAttribute('aria-expanded', o); });
    document.addEventListener('click', function () { lang.classList.remove('is-open'); lb.setAttribute('aria-expanded', 'false'); });
  }

  /* ---------- mobilus meniu ---------- */
  var mnav = $('[data-mnav]'), burger = $('[data-menu]'), menuOpen = false;
  function menu(open) {
    if (!mnav || open === menuOpen) return;
    menuOpen = open;
    B.classList.toggle('menu-open', open); mnav.classList.toggle('is-open', open);
    mnav.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Uždaryti meniu' : 'Atidaryti meniu');
    lock(open);
    var hd = $('[data-hdr]'); if (hd) hd.inert = false;
    if (open) setTimeout(function () { var f = $('a', mnav); if (f) f.focus({ preventScroll: true }); }, 300);
    else if (mnav.contains(document.activeElement)) burger.focus({ preventScroll: true });
  }
  if (burger) burger.addEventListener('click', function () { menu(!menuOpen); });

  /* ---------- dialogai: užklausa, paieška, modalas ---------- */
  function dialog(el, open, focusSel) {
    if (!el) return false;
    if (open === el.classList.contains('is-open')) return false;
    el.classList.toggle('is-open', open);
    el.setAttribute('aria-hidden', String(!open));
    lock(open);
    if (open) {
      el.__last = document.activeElement;
      setTimeout(function () { var f = focusSel && $(focusSel, el); if (f) f.focus({ preventScroll: true }); }, 380);
    } else if (el.__last && el.__last.focus) el.__last.focus({ preventScroll: true });
    return true;
  }
  var qd = $('[data-qd]');
  VT.quote = function (open, type) {
    if (open) { menu(false); closeSubs(); if (mdl && mdl.classList.contains('is-open')) dialog(mdl, false); }
    if (open && type) { var s = $('select[name="type"]', qd); if (s) { $$('option', s).forEach(function (o) { if (o.textContent === type) s.value = o.value || o.textContent; }); } }
    dialog(qd, open, 'input');
  };
  var mdl = $('[data-mdl]'), mdlBody = $('[data-mdl-body]');
  VT.modal = function (html) {
    if (html === false) { dialog(mdl, false); return; }
    mdlBody.innerHTML = html;
    var box = $('.mdl__box', mdl); if (box) box.scrollTop = 0;
    if (!mdl.classList.contains('is-open')) dialog(mdl, true, '.mdl__x');
  };

  /* paieška: paprastas indeksas iš puslapio JSON (WordPress: XStore Ajax Search) */
  var srch = $('[data-srch]'), srchIn = $('[data-srch-in]'), srchRes = $('[data-srch-res]'), IDX = [];
  try { IDX = JSON.parse(($('#search-data') || {}).textContent || '[]'); } catch (e) {}
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function runSearch() {
    var q = norm(srchIn.value.trim());
    if (q.length < 2) { srchRes.innerHTML = ''; return; }
    var words = q.split(/\s+/);
    var hits = IDX.filter(function (it) { var h = norm(it.t + ' ' + it.x + ' ' + it.k); return words.every(function (w) { return h.indexOf(w.slice(0, Math.max(3, w.length - 2))) > -1; }); }).slice(0, 8);
    srchRes.innerHTML = hits.length ? hits.map(function (it) {
      return '<li><a href="' + it.u + '"><small>' + esc(it.k) + '</small><span>' + esc(it.t) + '</span><svg class="ic" aria-hidden="true"><use href="#i-arrow-right"/></svg></a></li>';
    }).join('') : '<li class="srch__none">Nieko nerasta. Pabandykite kitą žodį.</li>';
  }
  if (srch) {
    srchIn.addEventListener('input', runSearch);
    $('[data-srch-form]').addEventListener('submit', function (e) { e.preventDefault(); var a = $('a', srchRes); if (a) a.click(); });
  }

  /* ---------- paspaudimai ---------- */
  var here = location.pathname.split('/').pop() || 'index.html';
  document.addEventListener('click', function (e) {
    var t = e.target;
    var d = t.closest('[data-demo]');
    if (d) { e.preventDefault(); VT.toast(DEMO[d.getAttribute('data-demo')] || DEMO['default']); return; }
    if (t.closest('[data-qd-close]')) { VT.quote(false); return; }
    if (t.closest('[data-mdl-close]')) { VT.modal(false); return; }
    if (t.closest('[data-srch-close]')) { dialog(srch, false); return; }
    if (t.closest('[data-search]')) { menu(false); dialog(srch, true, 'input'); return; }
    var sq = t.closest('[data-srch-q]');
    if (sq) { srchIn.value = sq.getAttribute('data-srch-q'); runSearch(); srchIn.focus(); return; }
    var q = t.closest('[data-quote]');
    if (q) { e.preventDefault(); VT.quote(true, q.dataset.type); return; }
    var c = t.closest('[data-copy]');
    if (c) {
      var val = c.getAttribute('data-copy');
      var ok = function () { VT.toast('Nukopijuota: ' + val); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(val).then(ok, ok); else ok();
      return;
    }
    var a = t.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || /^(mailto:|tel:|https?:|\/\/)/.test(href) || a.target || a.hasAttribute('download')) return;
    var file = href.charAt(0) === '#' ? here : (a.pathname.split('/').pop() || 'index.html');
    if (srch && srch.classList.contains('is-open')) dialog(srch, false);
    if (file === here && !a.search) {                     // tas pats puslapis: sklandus slinkimas
      if (a.hash && $(a.hash)) {
        e.preventDefault(); menu(false); closeSubs(); VT.scrollTo(a.hash);
        if (history.replaceState) history.replaceState(null, '', a.hash);
        var tg = $(a.hash); if (!tg.hasAttribute('tabindex')) tg.setAttribute('tabindex', '-1'); tg.focus({ preventScroll: true });
        document.dispatchEvent(new CustomEvent('vt:hash', { detail: a.hash }));
      } else if (a.hash) {                                // pvz. projektai.html#projektas: atidaro pages.js
        e.preventDefault(); menu(false);
        if (history.replaceState) history.replaceState(null, '', a.hash);
        document.dispatchEvent(new CustomEvent('vt:hash', { detail: a.hash }));
      }
      else if (!a.hash) { e.preventDefault(); menu(false); if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo(0, 0); }
      return;
    }
    if (!MOTION || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();                                   // kitas puslapis: užuolaida
    try { sessionStorage.setItem('vt-nav', '1'); } catch (err) {}
    H.classList.add('is-leaving');
    var url = a.href;
    setTimeout(function () { location.href = url; }, 520);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) H.classList.remove('is-leaving'); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (mdl && mdl.classList.contains('is-open')) VT.modal(false);
    else if (srch && srch.classList.contains('is-open')) dialog(srch, false);
    else if (qd && qd.classList.contains('is-open')) VT.quote(false);
    else if (menuOpen) menu(false);
    if (lang) { lang.classList.remove('is-open'); $('.lang__btn', lang).setAttribute('aria-expanded', 'false'); }
    closeSubs();
  });

  /* ---------- formos (demo: niekur nesiunčia) ---------- */
  $$('[data-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      $$('[required]', form).forEach(function (f) {
        var ok = f.type === 'checkbox' ? f.checked : (f.value.trim() !== '' && (f.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value.trim())));
        var w = f.closest('.fld,.chk'); if (w) w.classList.toggle('is-err', !ok);
        f.setAttribute('aria-invalid', String(!ok));
        if (!ok && !bad) bad = f;
      });
      if (bad) { VT.toast(bad.type === 'checkbox' ? 'Pažymėkite sutikimą, kad galėtume atsakyti.' : 'Užpildykite pažymėtus laukus.'); bad.focus({ preventScroll: false }); return; }
      form.classList.add('is-sent');
      VT.toast('Demo versija: užklausa neišsiųsta, bet forma veikia.');
      setTimeout(function () { form.reset(); form.classList.remove('is-sent'); }, 7000);
    });
    var clr = function (e) { var w = e.target.closest('.fld,.chk'); if (w) w.classList.remove('is-err'); e.target.removeAttribute('aria-invalid'); };
    form.addEventListener('input', clr); form.addEventListener('change', clr);
  });

  /* ---------- atsiradimai ---------- */
  var rvEls = $$('[data-rv],[data-reveal],.stat,.mod,[data-ftr-word]');
  var mainEl = $('#main'), ftrEl = $('[data-ftr]');
  if (STATIC || REDUCED || !('IntersectionObserver' in window)) rvEls.forEach(function (el) { el.classList.add('is-in'); });
  else {
    var rvo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); rvo.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px -9% 0px' });
    // Poraštė prilipusi už turinio ir geometriškai visada „ekrane“, todėl jos elementai atsiranda tada, kai turinio pabaiga pakyla.
    var ftrRv = ftrEl ? rvEls.filter(function (el) { return ftrEl.contains(el); }) : [];
    var showFtr = function () { ftrRv.forEach(function (el) { el.classList.add('is-in'); }); };
    if (ftrRv.length && mainEl) VT.onReady(function () {
      var chk = function () {
        if (mainEl.getBoundingClientRect().bottom > window.innerHeight * 0.9) return;
        showFtr(); window.removeEventListener('scroll', chk);
      };
      window.addEventListener('scroll', chk, { passive: true }); chk();
    });
    VT.onReady(function () { rvEls.forEach(function (el) { if (ftrRv.indexOf(el) < 0) rvo.observe(el); }); });
  }

  /* ---------- antraštės eilutėmis ---------- */
  var splits = [];
  function splitAll() {
    var els = $$('[data-split]');
    if (!MOTION || !window.SplitText) { els.forEach(function (el) { el.classList.add('is-split'); }); return; }
    els.forEach(function (el) {
      try {
        var sp = new window.SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
        el.classList.add('is-split');
        var inFtr = ftrEl && ftrEl.contains(el);
        var tw = gsap.from(sp.lines, { force3D: true, yPercent: 135, duration: 1.15, ease: 'power4.out', stagger: 0.08, delay: parseFloat(el.dataset.delay) || 0,
          scrollTrigger: inFtr ? { trigger: mainEl, start: 'bottom 90%', once: true } : { trigger: el, start: 'top 92%', once: true } });
        splits.push({ sp: sp, tw: tw });
      } catch (err) { el.classList.add('is-split'); }
    });
  }
  var splitW = window.innerWidth;
  window.addEventListener('resize', function () {
    if (!splits.length || window.innerWidth === splitW) return;
    splitW = window.innerWidth;
    splits.forEach(function (s) { try { if (s.tw.scrollTrigger) s.tw.scrollTrigger.kill(); s.tw.kill(); s.sp.revert(); } catch (err) {} });
    splits = [];
    if (ST) ST.refresh();
  });
  var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  var fontsOrTimeout = Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 1800); })]);
  VT.onReady(function () { fontsOrTimeout.then(function () { splitAll(); if (ST) ST.refresh(); }); });

  /* ---------- žodžiai ryškėja slenkant: kiekvienas žodys tik perjungia klasę, spalvą keičia CSS (tekstas kas kadrą nejudinamas) ---------- */
  $$('[data-words]').forEach(function (el) {
    if (!MOTION) return;
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' ');
    var ws = $$('.w', el), n = ws.length, last = -1;
    ST.create({ trigger: el, start: 'top 82%', end: 'bottom 46%', onUpdate: function (self) {
      var k = Math.round(self.progress * n);
      if (k === last) return; last = k;
      for (var i = 0; i < n; i++) ws[i].classList.toggle('is-on', i < k);
    } });
  });

  /* ---------- skaitikliai ---------- */
  function fmt(v, dec, plain) { return plain ? String(Math.round(v)) : v.toLocaleString('lt-LT', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  var counters = $$('[data-count]');
  if (MOTION && 'IntersectionObserver' in window) {
    counters.forEach(function (el) { el.textContent = el.hasAttribute('data-plain') ? String(Math.round(parseFloat(el.dataset.count) * 0.97)) : '0'; });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, to = parseFloat(el.dataset.count), plain = el.hasAttribute('data-plain'), o = { v: parseFloat(el.textContent) || 0 };
        gsap.to(o, { v: to, duration: 2, ease: 'power3.out', onUpdate: function () { el.textContent = fmt(o.v, 0, plain); } });
      });
    }, { threshold: 0.4 });
    VT.onReady(function () { counters.forEach(function (el) { co.observe(el); }); });
  }

  /* ---------- video: kraunami iš anksto (maždaug per ekraną iki jų), groja tik matomi ---------- */
  if (!STATIC && !REDUCED && 'IntersectionObserver' in window) {
    var vids = $$('video[data-autoplay]');
    var vload = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var v = e.target;
        if (!v.getAttribute('src')) { v.preload = 'auto'; v.src = v.dataset.src; }
        vload.unobserve(v);
      });
    }, { rootMargin: '1000px 0px' });
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.getAttribute('src')) v.src = v.dataset.src;
          var p = v.play(); if (p && p.catch) p.catch(noop);
        } else if (!v.paused) v.pause();
      });
    }, { rootMargin: '80px 0px' });
    vids.forEach(function (v) { vload.observe(v); vio.observe(v); });
  }

  /* ---------- paslaugų kortelės: užvedus (tikru pelės judesiu) paleidžiamas video, šviesos dėmė seka pelę ---------- */
  if (!FINE && !STATIC && !REDUCED && 'IntersectionObserver' in window) {
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var card = e.target, v = $('video', card); if (!v) return;
        if (e.isIntersecting) {
          if (!v.getAttribute('src')) v.src = v.dataset.src;
          var p = v.play(); if (p && p.then) p.then(function () { card.classList.add('is-play'); }, noop);
        } else { card.classList.remove('is-play'); v.pause(); }
      });
    }, { threshold: 0.6 });
    VT.onReady(function () { $$('[data-svc]').forEach(function (c) { tio.observe(c); }); });
  }
  $$('[data-svc]').forEach(function (card) {
    var v = $('video', card);
    if (!FINE || STATIC || REDUCED) return;
    var on = false;
    card.addEventListener('pointermove', function (e) {
      if (!VT.realMove()) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
      if (on || !v) return;
      on = true;
      if (!v.getAttribute('src')) { v.src = v.dataset.src; }
      var p = v.play(); if (p && p.then) p.then(function () { if (on) card.classList.add('is-play'); }, noop); else card.classList.add('is-play');
    });
    card.addEventListener('pointerleave', function () { on = false; card.classList.remove('is-play'); if (v) setTimeout(function () { if (!on) v.pause(); }, 500); });
  });

  /* ---------- paralaksas ---------- */
  if (MOTION) {
    $$('[data-plx]').forEach(function (el) {
      var p = parseFloat(el.dataset.plx) || 8;
      gsap.fromTo(el, { yPercent: -p }, { yPercent: p, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('[data-plx-bg]').forEach(function (el) {
      gsap.fromTo(el, { yPercent: -9 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('[data-float]').forEach(function (el) {
      var p = parseFloat(el.dataset.float) || 40;
      gsap.fromTo(el, { y: p }, { y: -p, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
    $$('[data-band]').forEach(function (el) {
      gsap.fromTo(el, { scale: 0.92 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 100%', end: 'top 30%', scrub: 0.5 } });
    });
    var ph = $('[data-phero]');
    if (ph) gsap.to(ph, { yPercent: 12, scale: 1.06, ease: 'none', scrollTrigger: { trigger: ph.parentNode, start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------- pakreipimas ir magnetiniai mygtukai ---------- */
  if (MOTION && FINE) {
    $$('[data-tilt]').forEach(function (el) {
      var max = parseFloat(el.dataset.tilt) || 6;
      el.addEventListener('pointermove', function (e) {
        if (!VT.realMove()) return;
        var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', ((px - 0.5) * 2 * max).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - py) * 2 * max).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
        el.classList.add('is-tilt');
      });
      el.addEventListener('pointerleave', function () { el.classList.remove('is-tilt'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
    $$('[data-magnet]').forEach(function (el) {
      var xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' }), yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        if (!VT.realMove()) return;
        var r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.2); yTo((e.clientY - r.top - r.height / 2) * 0.28);
      });
      el.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
    });
  }

  /* ---------- žymeklis ---------- */
  var cur = $('[data-cur]');
  if (cur && MOTION && FINE) {
    var cx = -100, cy = -100, tx = -100, ty = -100, curLbl = $('span', cur);
    var syncCur = function (target, grow) {
      var c = target && target.closest ? target.closest('[data-cursor]') : null, lbl = c ? c.getAttribute('data-cursor') : '';
      if (c && grow) { curLbl.textContent = lbl; cur.classList.add('is-big'); }
      else if (!c || curLbl.textContent !== lbl) cur.classList.remove('is-big');
      cur.classList.toggle('is-hide', !c && !!(target && target.closest && target.closest('a,button,input,textarea,select,label')));
    };
    window.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; cur.classList.add('is-on'); syncCur(e.target, VT.realMove()); }, { passive: true });
    document.addEventListener('pointerover', function (e) { syncCur(e.target, false); }, { passive: true });
    document.addEventListener('pointerleave', function () { cur.classList.remove('is-on'); });
    gsap.ticker.add(function () {
      if (Math.abs(tx - cx) < 0.05 && Math.abs(ty - cy) < 0.05) return;
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      cur.style.setProperty('--x', cx.toFixed(1) + 'px'); cur.style.setProperty('--y', cy.toFixed(1) + 'px');
    });
  }

  /* ---------- kinetinės juostos: pastovus lėtas greitis (tik transform), sustoja užvedus pelę ---------- */
  $$('[data-kin]').forEach(function (kin) {
    if (!MOTION) return;
    var track = $('.kin__track', kin), p = 0, vis = false, hover = false, sp = parseFloat(kin.dataset.kinSpeed) || 1;
    if (!track) return;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { rootMargin: '100px 0px' }).observe(kin);
    kin.addEventListener('pointerenter', function () { if (FINE) hover = true; });
    kin.addEventListener('pointerleave', function () { hover = false; });
    var v = 0;
    gsap.ticker.add(function (t, dt) {
      if (!vis) return;
      v += ((hover ? 0.15 : 1) - v) * 0.06;
      p = (p + 0.000014 * sp * v * Math.min(dt, 50)) % 1;
      track.style.transform = 'translate3d(' + (-p * 50).toFixed(4) + '%,0,0)';
    });
  });

  /* ---------- akordeonas (naujienos) ---------- */
  $$('[data-acc]').forEach(function (row) {
    var btn = $('[data-acc-btn]', row);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var open = !row.classList.contains('is-open');
      row.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open));
      if (ST) setTimeout(function () { ST.refresh(); }, 750);
    });
  });

  /* ---------- šokinėjimo juosta (paslaugų puslapis) ---------- */
  var jump = $('[data-jump]');
  if (jump && 'IntersectionObserver' in window) {
    var links = $$('a', jump), map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var jo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-on'); });
        var a = map[e.target.id];
        if (a) { a.classList.add('is-on'); var box = a.parentNode; box.scrollTo({ left: a.offsetLeft - box.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' }); }
      });
    }, { rootMargin: '-42% 0px -52% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) jo.observe(el); });
  }

  /* ---------- projekto peržiūra modale (pradžia ir projektų puslapis) ---------- */
  var PROJ = {};
  try { PROJ = JSON.parse(($('#projects-data') || {}).textContent || '{}'); } catch (e) {}
  var projList = [];
  VT.project = function (id, list) {
    var p = PROJ[id]; if (!p) return;
    if (list) projList = list.indexOf(id) < 0 ? Object.keys(PROJ) : list;
    var i = projList.indexOf(id), n = projList.length;
    var row = function (k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>' : ''; };
    VT.modal('<article class="pm"><div class="pm__media"><img src="assets/img/photos/' + p.photo + '.webp" alt="' + esc(p.alt) + '"></div>' +
      '<div class="pm__body"><div class="pm__tags"><span class="tag">' + esc(p.cat) + '</span><span class="tag ' + (p.status === 'Įgyvendinamas' ? 'tag--live' : 'tag--done') + '">' + esc(p.status) + '</span></div>' +
      '<h2 class="pm__t" id="mdl-title">' + esc(p.title) + '</h2><p class="pm__full">' + esc(p.full) + '</p>' +
      '<dl class="pm__dl">' + row('Užsakovas', p.client) + row('Vieta', p.place) + row('Darbai', p.work) + row('Būsena', p.status) + '</dl>' +
      '<div class="pm__nav"><a class="btn btn--blue btn--sm" href="kontaktai.html#forma" data-quote><span class="btn__t" data-t="Panašus objektas?"><span>Panašus objektas?</span></span><span class="btn__i"><svg class="ic" aria-hidden="true"><use href="#i-arrow-up-right"/></svg></span></a>' +
      (n > 1 ? '<div class="pm__arrows"><button type="button" data-pm-go="-1" aria-label="Ankstesnis projektas"><svg class="ic" aria-hidden="true"><use href="#i-arrow-left"/></svg></button><button type="button" data-pm-go="1" aria-label="Kitas projektas"><svg class="ic" aria-hidden="true"><use href="#i-arrow-right"/></svg></button></div>' : '') + '</div>' +
      '<p class="pm__note"><svg class="ic" aria-hidden="true"><use href="#i-info"/></svg>Demo: nuotrauka asociatyvi (Pexels). Tikroje svetainėje – objekto nuotraukų galerija.</p></div></article>');
    mdl.__pid = id;
  };
  if (mdl) mdl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pm-go]'); if (!b || !projList.length) return;
    var i = projList.indexOf(mdl.__pid), n = projList.length, dir = b.getAttribute('data-pm-go');
    VT.project(projList[(i + parseInt(dir, 10) + n) % n]);
    var nb = $('[data-pm-go="' + dir + '"]', mdl); if (nb) nb.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', function (e) {
    if (!mdl || !mdl.classList.contains('is-open') || !mdl.__pid || !projList.length) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var i = projList.indexOf(mdl.__pid), n = projList.length; VT.project(projList[(i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n]); }
  });
  function openProj(el) {
    var all = $$('[data-pid]').filter(function (x) { return !x.classList.contains('is-hide'); }).map(function (x) { return x.getAttribute('data-pid'); });
    VT.project(el.getAttribute('data-pid'), all);
  }
  document.addEventListener('click', function (e) { var el = e.target.closest('[data-pid]'); if (el && !e.target.closest('a')) openProj(el); });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-pid]')) { e.preventDefault(); openProj(e.target); } });

  /* ---------- poraštė: atsidengia iš po turinio ---------- */
  var ftr = $('[data-ftr]');
  function ftrCheck() {
    if (!ftr) return;
    var on = !STATIC && window.innerWidth > 820;
    ftr.classList.toggle('is-reveal', on);
    ftr.style.bottom = on ? Math.min(0, window.innerHeight - ftr.offsetHeight) + 'px' : '';
  }
  ftrCheck();
  window.addEventListener('resize', ftrCheck);
  window.addEventListener('load', function () { ftrCheck(); if (ST) { ST.sort(); ST.refresh(); } });

  onScroll();
  /* ---------- nuoroda su # įkėlus puslapį ---------- */
  if (location.hash && $(location.hash)) VT.onReady(function () { setTimeout(function () { VT.scrollTo(location.hash, true); }, 60); });
})();
