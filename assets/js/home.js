/* VT Statyba demo: pradžios puslapio sekcijos (hero video slaideris, horizontali projektų juosta, procesas, kortelių kaladė). */
(function () {
  'use strict';
  var VT = window.__vt; if (!VT) return;
  var $ = VT.$, $$ = VT.$$, gsap = window.gsap, ST = window.ScrollTrigger, MOTION = VT.motion;
  var noop = function () {};

  /* ---------- hero: trys video skaidrės ---------- */
  var hero = $('[data-hero]');
  if (hero) {
    var slides = $$('[data-slide]', hero), titles = $$('[data-htitle]', hero), tabs = $$('[data-go]', hero);
    var pp = $('[data-hero-pp]', hero), media = $('[data-hero-media]', hero);
    var DUR = 8500, cur = 0, timer = null, paused = !MOTION, visible = true, started = 0, left = DUR;
    var small = window.matchMedia && matchMedia('(max-width: 760px)').matches;
    var vidOf = function (i) { return $('video', slides[i]); };
    function load(i) {
      var v = vidOf(i);
      if (!v || v.getAttribute('src') || VT.isStatic || VT.reduced) return v;
      v.src = v.dataset.hsrc + (small ? '-m' : '') + '.mp4';
      v.preload = 'auto';
      v.loop = true;
      return v;
    }
    function playCur() {
      if (VT.isStatic || VT.reduced) return;
      var v = load(cur);
      if (v && visible && !paused) { var p = v.play(); if (p && p.catch) p.catch(noop); }
    }
    function setBar(i, run) {
      tabs.forEach(function (t, k) {
        var b = $('b', t);
        t.classList.toggle('is-on', k === i);
        t.setAttribute('aria-selected', String(k === i));
        t.classList.toggle('is-done', k < i);
        b.style.transition = 'none';
        b.style.transform = k < i ? 'scaleX(1)' : 'scaleX(0)';
      });
      if (!run) return;
      var b = $('b', tabs[i]);
      void b.offsetWidth;
      b.style.transform = 'scaleX(' + (1 - left / DUR) + ')';
      void b.offsetWidth;
      b.style.transition = 'transform ' + left + 'ms linear';
      b.style.transform = 'scaleX(1)';
    }
    function freezeBar() {
      var b = $('b', tabs[cur]);
      var m = getComputedStyle(b).transform, sx = 0;
      if (m && m !== 'none') sx = parseFloat(m.split('(')[1]) || 0;
      b.style.transition = 'none'; b.style.transform = 'scaleX(' + sx + ')';
    }
    function schedule() {
      clearTimeout(timer);
      if (paused || !visible || !MOTION) return;
      started = performance.now();
      setBar(cur, true);
      timer = setTimeout(function () { show((cur + 1) % slides.length); }, left);
      setTimeout(function () { load((cur + 1) % slides.length); }, Math.max(0, left - 3200));
    }
    function show(i) {
      if (i === cur) return;
      var prev = cur; cur = i; left = DUR;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === i); s.classList.toggle('is-prev', k === prev); });
      titles.forEach(function (t, k) {
        t.classList.remove('is-out');
        if (k === prev) t.classList.add('is-out');
        t.classList.toggle('is-on', k === i);
      });
      var nv = load(i); if (nv) { try { nv.currentTime = 0; } catch (e) {} }
      playCur();
      var pv = vidOf(prev); setTimeout(function () { if (cur !== prev && pv) pv.pause(); }, 1500);
      setBar(i, false);
      schedule();
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(parseInt(t.getAttribute('data-go'), 10)); }); });
    if (pp && !MOTION) pp.hidden = true;            // be judesio video negroja, todėl mygtukas nereikalingas
    if (pp && MOTION) {
      pp.addEventListener('click', function () {
        paused = !paused;
        pp.classList.toggle('is-paused', paused);
        pp.setAttribute('aria-label', paused ? 'Paleisti video' : 'Sustabdyti video');
        var v = vidOf(cur);
        if (paused) { clearTimeout(timer); left = Math.max(400, left - (performance.now() - started)); freezeBar(); if (v) v.pause(); }
        else { playCur(); schedule(); }
      });
    }
    VT.onReady(function () { playCur(); schedule(); });
    if (!VT.isStatic && !VT.reduced) load(0);

    if (MOTION) {
      /* slenkant video priartėja ir slenka lėčiau; tekstas lieka vietoje (hero prilipęs), turinys užslenka ant viršaus */
      gsap.to(media, { yPercent: 14, scale: 1.08, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      var sheet = $('.sheet');
      if (sheet) ST.create({ trigger: sheet, start: 'top top', onEnter: function () { hero.classList.add('is-covered'); visible = false; clearTimeout(timer); var v = vidOf(cur); if (v) v.pause(); },
        onLeaveBack: function () { hero.classList.remove('is-covered'); visible = true; playCur(); if (!paused) { left = DUR; schedule(); } } });
      /* gylis pagal pelę: skaidrės ir kortelė juda skirtingu greičiu (tik tikram pelės judesiui) */
      if (VT.fine) {
        var mx = gsap.quickTo(slides, 'x', { duration: 1.2, ease: 'power3.out' }), my = gsap.quickTo(slides, 'y', { duration: 1.2, ease: 'power3.out' });
        var card = $('.hero__card', hero);
        var cx = card ? gsap.quickTo(card, 'x', { duration: 1, ease: 'power3.out' }) : noop, cy = card ? gsap.quickTo(card, 'y', { duration: 1, ease: 'power3.out' }) : noop;
        hero.addEventListener('pointermove', function (e) {
          if (!VT.realMove() || !visible) return;
          var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
          mx(nx * -22); my(ny * -14); cx(nx * 14); cy(ny * 10);
        });
        hero.addEventListener('pointerleave', function () { mx(0); my(0); cx(0); cy(0); });
      }
    }
  }

  /* ---------- horizontali projektų juosta ---------- */
  var hps = $('[data-hps]');
  if (hps && MOTION) {
    var pin = $('[data-hps-pin]', hps), track = $('[data-hps-track]', hps), bar = $('[data-hps-bar]', hps);
    var mm = gsap.matchMedia();
    mm.add('(min-width: 821px)', function () {
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      var tw = gsap.to(track, { x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: pin, start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1,
          onUpdate: function (s) { if (bar) bar.parentNode.style.setProperty('--p', s.progress.toFixed(4)); } } });
      $$('[data-hp-img]', track).forEach(function (im) {
        gsap.fromTo(im, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: im.parentNode, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
      });
      return function () { gsap.set(track, { clearProps: 'transform' }); };
    });
  }

  /* ---------- procesas: linija pildosi, žingsniai užsidega ---------- */
  var proc = $('[data-proc]');
  if (proc) {
    var steps = $$('[data-pstep]', proc), fill = $('[data-proc-fill]', proc);
    if (!MOTION) { steps.forEach(function (s) { s.classList.add('is-on'); }); if (fill) fill.parentNode.style.setProperty('--p', 1); }
    else ST.create({ trigger: proc, start: 'top 72%', end: 'bottom 60%', scrub: 0.4, onUpdate: function (s) {
      if (fill) fill.parentNode.style.setProperty('--p', s.progress.toFixed(4));
      steps.forEach(function (st, i) { st.classList.toggle('is-on', s.progress >= (i + 0.35) / steps.length || s.progress > 0.98); });
    } });
  }

  /* ---------- kortelių kaladė: ankstesnė kortelė patamsėja, kai ją uždengia kita (keičiamas tik perdangos skaidrumas) ---------- */
  if (MOTION) {
    var stk = $$('[data-stk]');
    stk.forEach(function (s, i) {
      var next = stk[i + 1], dim = $('[data-stk-dim]', s);
      if (!next || !dim) return;
      gsap.fromTo(dim, { opacity: 0 }, { opacity: 0.42, ease: 'none', scrollTrigger: { trigger: next, start: 'top 85%', end: 'top 30%', scrub: true } });
    });
  }

  /* ---------- prieš darbus ir po jų: slankiklis, pirmą kartą pats parodo skirtumą ---------- */
  var ba = $('[data-ba]');
  if (ba) {
    var rng = $('input', ba), baT = $$('[data-ba-t]'), baS = $$('[data-ba-s]', ba), touched = false;
    var setP = function (v) { ba.style.setProperty('--p', v + '%'); };
    var sweep = function () {
      if (!MOTION) { setP(50); rng.value = 50; return; }
      var o = { v: 96 }; setP(96);
      gsap.to(o, { v: 50, duration: 1.7, ease: 'power3.inOut', onUpdate: function () { if (!touched) { setP(o.v); rng.value = o.v; } } });
    };
    rng.addEventListener('input', function () { touched = true; setP(rng.value); });
    baT.forEach(function (b, i) { b.addEventListener('click', function () {
      baT.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      baS.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      touched = false; sweep();
    }); });
    if (MOTION) ST.create({ trigger: ba, start: 'top 62%', once: true, onEnter: sweep });
  }

  /* ---------- mozaika: slenkant centrinė nuotrauka priartėja iki viso ekrano (juda tik vaizdai, tekstas tik atsiranda) ---------- */
  var zm = $('[data-zm]');
  if (zm && MOTION) {
    var zx = $('[data-zm-x]', zm), K = [1, 5, 6, 5, 6, 8, 9];
    var ztl = gsap.timeline({ scrollTrigger: { trigger: zm, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: function (s) { zx.classList.toggle('is-in', s.progress > 0.74); } } });
    $$('[data-zm-l]', zm).forEach(function (l, i) { ztl.fromTo(l, { scale: i ? 1 : 0.25 }, { scale: K[i], ease: 'power1.in', duration: 0.8 }, 0); });
    ztl.fromTo('.zm__i0', { borderRadius: 40 }, { borderRadius: 0, ease: 'power1.in', duration: 0.8 }, 0);
    ztl.to({}, { duration: 0.2 });
  }
})();
