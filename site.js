/* Eynop website scroll engine (patterns from Scrolltide AI Studio: one rAF loop, pinned stages, beats as windows of progress).
   Lenis (vendor/lenis-1.3.11.min.js, MIT) smooths the scroll; every scene reads its own progress and writes styles directly. */
(function () {
  'use strict';
  var d = document, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); };
  var range = function (v, a, b) { return clamp((v - a) / (b - a)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var subs = [], lenis = null;

  /* ---- loop ---- */
  function start() {
    if (!reduced && window.Lenis) { try { lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 }); } catch (e) { lenis = null; } }
    (function loop(t) { if (lenis) lenis.raf(t); for (var i = 0; i < subs.length; i++) subs[i](t); requestAnimationFrame(loop); })(0);
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
      var id = a.getAttribute('href'); if (id.length < 2) return; var el = d.querySelector(id); if (!el) return;
      e.preventDefault(); if (lenis) lenis.scrollTo(el, { duration: 1.4, offset: -48 }); else el.scrollIntoView(); history.replaceState(null, '', id);
    });
  }
  function drive(section, render) {
    var last = -1;
    subs.push(function () {
      var r = section.getBoundingClientRect(), vh = innerHeight;
      if (r.bottom < -50 || r.top > vh + 50) return;
      var p = clamp(-r.top / Math.max(1, r.height - vh));
      if (Math.abs(p - last) < 0.00005) return; last = p; render(p, vh);
    });
  }

  /* ---- reveals: hidden only once the js class is set; 2 s safety net ---- */
  function reveals() {
    var els = [].slice.call(d.querySelectorAll('[data-reveal]'));
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add('is-in'); }); }, 6000);
  }
  function counters() {
    [].forEach.call(d.querySelectorAll('[data-count]'), function (el) {
      var to = +el.getAttribute('data-count'), final = el.textContent;
      if (reduced || !('IntersectionObserver' in window)) return;
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; io.disconnect(); var s = performance.now();
        (function f(n) { var p = Math.min(1, (n - s) / 1100); el.textContent = Math.round(to * ease(p)); if (p < 1) requestAnimationFrame(f); else el.textContent = final; })(s);
      }); io.observe(el);
    });
  }

  /* ---- scene 1: the phone rises into the headline, then walks through the tools ---- */
  function hero() {
    var st = d.getElementById('stage'); if (!st) return;
    var steps = []; try { steps = JSON.parse(st.getAttribute('data-steps')); } catch (e) {}
    var copy = st.querySelector('.ap-copy'), dev = st.querySelector('.ap-dev'), glow = st.querySelector('.ap-glow'), say = st.querySelector('.ap-say');
    var imgs = [].slice.call(st.querySelectorAll('.ap-scr img')), w = st.querySelector('.ap-word b'), wp = st.querySelector('.ap-word p'), wa = st.querySelector('.ap-word a');
    var side = st.querySelector('.ap-side'), wn = side.querySelector('span'), bars = [].slice.call(side.querySelectorAll('i'));
    var n = steps.length, cur = -1;
    // 0.00-0.20 phone rises, headline lifts away | 0.12-0.26 words arrive | 0.24-0.97 one tool per slice, cross-fading at the end of each slice
    drive(st, function (p, vh) {
      var rise = ease(range(p, 0.02, 0.2)), out = range(p, 0.1, 0.2), small = innerWidth < 760;
      dev.style.transform = 'translate3d(-50%,-50%,0) translate3d(0,' + (lerp(small ? 56 : 60, small ? -3 : 0, rise) * vh / 100) + 'px,0) scale(' + lerp(0.94, 1, rise) + ')';
      copy.style.opacity = String(1 - smooth(out)); copy.style.transform = 'translate3d(0,' + (-out * 7 * vh / 100) + 'px,0) scale(' + (1 - out * 0.05) + ')';
      copy.style.pointerEvents = out > 0.6 ? 'none' : '';
      glow.style.opacity = String(range(p, 0.08, 0.3));
      var sayA = smooth(range(p, 0.18, 0.28)); say.style.opacity = String(sayA);
      var u = range(p, 0.24, 0.97) * n, i = clamp(Math.floor(u), 0, n - 1), f = u - i;
      imgs.forEach(function (im, j) {
        var a = 0;
        if (j === i) a = i < n - 1 ? 1 - smooth(range(f, 0.8, 1)) : 1; else if (j === i + 1) a = smooth(range(f, 0.8, 1));
        if (j === 0 && p < 0.24) a = 1;
        im.style.opacity = String(a); im.style.transform = 'translate3d(0,' + ((1 - a) * 2.5) + '%,0)';
      });
      var idx = clamp(Math.floor(u + 0.15), 0, n - 1); if (p < 0.24) idx = 0;
      if (idx !== cur) {
        cur = idx; var s = steps[idx];
        w.textContent = s.w; w.classList.remove('sw'); void w.offsetWidth; w.classList.add('sw');
        wp.textContent = s.p; wa.textContent = 'Open ' + s.n + ' ›'; wa.setAttribute('href', 'tools/' + s.id + '/');
        wn.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
        bars.forEach(function (b, k) { b.classList.toggle('on', k === idx); });
        st.setAttribute('data-now', s.id);
      }
      say.style.pointerEvents = sayA > 0.6 ? '' : 'none';
    });
  }

  /* ---- scene 2: the Eynop Flow path draws itself ---- */
  function flow() {
    var st = d.getElementById('flow-stage'); if (!st) return;
    var path = st.querySelector('.leg'), rider = st.querySelector('.rider'), nodes = [].slice.call(st.querySelectorAll('.node'));
    var title = st.querySelector('.step b'), body = st.querySelector('.step p'), cnt = st.querySelector('.cnt');
    var steps = JSON.parse(st.getAttribute('data-steps')), n = steps.length, cur = -1, len = path.getTotalLength();
    // 0.05-0.92 the line inks itself; the rider and the caption follow the nodes
    drive(st, function (p) {
      var k = ease(range(p, 0.05, 0.92)); path.style.strokeDashoffset = String(1 - k);
      var pt = path.getPointAtLength(len * k); rider.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')');
      rider.style.opacity = String(range(p, 0.03, 0.08));
      var idx = clamp(Math.round(k * (n - 1) + 0.0001), 0, n - 1); if (k * (n - 1) % 1 > 0.5 && idx < n - 1) idx = Math.floor(k * (n - 1)) + 1;
      var reach = Math.floor(k * (n - 1) + 0.02);
      nodes.forEach(function (nd, j) { nd.classList.toggle('on', j <= reach); });
      var s = clamp(Math.floor(k * (n - 1) + 0.5), 0, n - 1);
      if (s !== cur) { cur = s; title.textContent = steps[s][0]; body.textContent = steps[s][1]; cnt.textContent = String(s + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0'); }
    });
  }

  /* ---- scene 3: the sideways reel ---- */
  function reel() {
    var st = d.getElementById('reel-stage'); if (!st) return;
    var track = st.querySelector('.reel__track'), cards = [].slice.call(st.querySelectorAll('.reel__card')), imgs = cards.map(function (c) { return c.querySelector('img'); });
    var bar = st.querySelector('.rbar > span'), now = st.querySelector('.now'), FOCUS = 0.58;
    drive(st, function (p) {
      var vw = innerWidth, k = range(p, 0.04, 0.96), travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw * 0.94);
      track.style.transform = 'translate3d(' + (-k * travel) + 'px,0,0)';
      var rects = cards.map(function (c) { return c.getBoundingClientRect(); }), near = 0, best = 1e9;
      rects.forEach(function (r, i) {
        var off = (r.left + r.width / 2 - vw * FOCUS) / vw, a = clamp(Math.abs(off) * 1.6);
        cards[i].style.opacity = String(1 - a * 0.55); cards[i].style.transform = 'scale(' + (1 - a * 0.07) + ')';
        if (!reduced) imgs[i].style.transform = 'translate3d(' + (off * -40) + 'px,0,0) scale(1.12)';
        if (Math.abs(off) < best) { best = Math.abs(off); near = i; }
      });
      bar.style.transform = 'scaleX(' + k + ')'; now.textContent = String(near + 1).padStart(2, '0');
    });
  }

  function init() { reveals(); counters(); hero(); flow(); reel(); start(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
