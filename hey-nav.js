/* Eynop site bar (hey-nav.js). Load with <script src="../hey-nav.js" defer></script> from any page one folder deep.
   Adds a slim bar at the top of the page on the website: Home, All tools, Web app, Features, Privacy.
   It never shows inside the Android app, inside the app shell, in an installed web app, or when printing.
   No network, no storage. Safe to load twice. Opt out with <html data-hey-nav="off">. */
(function () {
  'use strict';
  if (window.HeyNav) return;
  window.HeyNav = true;
  var de = document.documentElement;
  if (de.getAttribute('data-hey-nav') === 'off' || de.hasAttribute('data-hey-app')) return;
  try { if (window.parent !== window) return; } catch (e) { return; }
  if (window.Capacitor || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)) return;
  var s = document.currentScript, src = s && s.src ? s.src : '';
  var base = src ? src.replace(/hey-nav\.js(\?.*)?$/, '') : '../';
  if (location.pathname.replace(/index\.html$/, '').replace(/\/+$/, '') === base.replace(location.origin, '').replace(/\/+$/, '')) return; // already on the home page
  /* Full-screen tools (camera, scanner, games) pin their own controls to the top of the screen. A bar in the way would cover them, so skip it there. */
  function topIsPinned() {
    var all = document.body ? document.body.getElementsByTagName('*') : [];
    for (var i = 0; i < all.length && i < 4000; i++) {
      var el = all[i];
      if (el.id === 'hey-nav' || (el.closest && el.closest('#hey-nav'))) continue;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      var r = el.getBoundingClientRect();
      if (r.width > 8 && r.height > 8 && r.top < 56 && r.bottom > 0) return true;
    }
    return false;
  }
  function build() {
    if (document.getElementById('hey-nav') || topIsPinned()) return;
    var css = document.createElement('style'); css.id = 'hey-nav-css';
    css.textContent = '#hey-nav{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:6px;margin:0;padding:6px max(10px,env(safe-area-inset-right)) 6px max(10px,env(safe-area-inset-left));' +
      'background:#fff;color:#1d1d1f;border-bottom:1px solid #d9d9de;font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-x:auto;scrollbar-width:none;box-sizing:border-box}' +
      '#hey-nav::-webkit-scrollbar{display:none}#hey-nav a{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border-radius:999px;color:inherit;text-decoration:none;white-space:nowrap}' +
      '#hey-nav a:hover{background:#eef0f4}#hey-nav a:focus-visible{outline:3px solid #0066cc;outline-offset:1px}' +
      '#hey-nav a.hn-home{font-weight:800;letter-spacing:-.01em;padding-left:6px}#hey-nav a.hn-home b{color:#0066cc;font-weight:800}' +
      '#hey-nav a.hn-app{background:#0066cc;color:#fff;margin-left:auto}#hey-nav a.hn-app:hover{background:#0a58b0}' +
      '@media (prefers-color-scheme:dark){#hey-nav{background:#111113;color:#f5f5f7;border-color:#2c2c2e}#hey-nav a:hover{background:#232326}#hey-nav a.hn-home b{color:#6cb2ff}#hey-nav a.hn-app{background:#0a84ff;color:#000}#hey-nav a.hn-app:hover{background:#4aa3ff}}' +
      '#hey-nav{align-self:stretch;justify-self:stretch}' +
      '@media (min-width:700px){#hey-nav{flex-wrap:nowrap!important;padding-left:max(10px,calc((100% - 1120px)/2 + 14px))!important;padding-right:max(10px,calc((100% - 1120px)/2 + 20px))!important;gap:6px!important}#hey-nav a{padding:0 12px!important;margin:0!important}#hey-nav a.hn-app{margin-left:auto!important}#hey-nav a.hn-home{padding-left:6px!important}}' +
      '@media print{#hey-nav{display:none}}';
    document.head.appendChild(css);
    var n = document.createElement('nav'); n.id = 'hey-nav'; n.setAttribute('aria-label', 'Eynop site');
    var L = [['hn-home', '', '<span aria-hidden="true">&#8962;</span><span><b>Eynop</b></span>', 'Eynop home'],
      ['', '#tools', 'All tools', ''], ['', 'features/', 'Features', ''], ['', '#flow', 'Eynop Flow', ''], ['', 'privacy/', 'Privacy', ''], ['', 'security/', 'Security', ''], ['', 'about/', 'About', ''],
      ['hn-app', 'app/', 'Open web app', 'Open the Eynop web app']];
    L.forEach(function (x) {
      var a = document.createElement('a'); a.className = x[0];
      a.href = x[1] === '#tools' ? base + '#tools' : base + x[1]; a.innerHTML = x[2]; if (x[3]) a.setAttribute('aria-label', x[3]); n.appendChild(a);
    });
    document.body.insertBefore(n, document.body.firstChild);
    var bs = getComputedStyle(document.body), pt = parseFloat(bs.paddingTop) || 0, pl = parseFloat(bs.paddingLeft) || 0, pr = parseFloat(bs.paddingRight) || 0;
    if (pt || pl || pr) n.style.margin = -pt + 'px ' + -pr + 'px ' + (pt ? '12px ' : '0 ') + -pl + 'px';
  }
  function go() { build(); setTimeout(function () { var n = document.getElementById('hey-nav'); if (n && topIsPinned()) n.remove(); }, 900); }
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
