/* Eynop "Buy me a coffee" prompt.
   Add to any page with:  <script src="../coffee-prompt.js" defer></script>   (use "coffee-prompt.js" on the home page)

   - Shows a small floating "Buy me a coffee" button, the same way install-prompt.js shows
     "Install Eynop app", but pinned to the opposite corner so the two never overlap.
   - Stays hidden inside the app shell's own frames (a tool page opened inside the app already
     has its own Settings > Support button, so this would be a duplicate there).
   - Purely optional and purely a link: no tracking beyond the same click counter used elsewhere.
   - Dismissible; stays hidden for 14 days after the person closes it. */
(function () {
  'use strict';
  if (window.__eynopCoffee) return;
  window.__eynopCoffee = true;

  /* Inside the app shell (or any frame): never show it, the app has its own Support button. */
  try { if (window.self !== window.top) return; } catch (e) { return; }

  var URL = 'https://buymeacoffee.com/mithunsg08n';

  /* Site root = the folder this script lives in, so the click counter can be loaded the same way
     install-prompt.js loads it. */
  var script = document.currentScript;
  var BASE;
  try { BASE = new URL('./', script ? script.src : location.href).href; } catch (e) { BASE = null; }
  if (BASE && !window.HeyTrack) {
    (function () {
      function add(src, next) { var s = document.createElement('script'); s.src = BASE + src; s.onload = next || null; s.onerror = next || null; document.head.appendChild(s); }
      add('track-config.js', function () { add('heytrack.js'); });
    })();
  }

  /* Remember a dismissal for 14 days (storage may be blocked, so never rely on it). */
  var KEY = 'eynop.coffee.dismissed';
  var TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;
  function dismissed() {
    try { var t = parseInt(localStorage.getItem(KEY), 10); return t && Date.now() - t < TWO_WEEKS; } catch (e) { return false; }
  }
  function remember() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { /* ignore */ } }
  if (dismissed()) return;

  var host = null;
  function hide() { if (host) { host.remove(); host = null; } }

  function show() {
    if (host || !document.body) return;
    /* if the install banner is already showing in its own corner, give this one a breath of room
       instead of popping in at the exact same instant */
    host = document.createElement('div');
    host.id = 'eynop-coffee';
    host.style.cssText = 'all:initial;position:fixed;z-index:2147483000;left:16px;bottom:16px;';
    var root = host.attachShadow({ mode: 'open' });
    root.innerHTML =
      '<style>' +
      '.box{display:flex;align-items:center;gap:6px;max-width:calc(100vw - 32px);' +
      'margin:0 0 env(safe-area-inset-bottom,0) env(safe-area-inset-left,0);' +
      'background:#FFDD00;color:#14213D;border:2px solid #14213D;border-radius:14px;padding:6px 6px 6px 8px;' +
      'box-shadow:0 6px 18px rgba(20,33,61,.28);font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;' +
      'animation:in .25s ease-out}' +
      '@keyframes in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
      '@media (prefers-reduced-motion:reduce){.box{animation:none}}' +
      'button{font:inherit;color:inherit;cursor:pointer;border:0;background:transparent}' +
      'button:focus-visible{outline:3px solid #14213D;outline-offset:2px}' +
      '.go{display:flex;align-items:center;gap:10px;padding:6px 10px 6px 4px;border-radius:10px}' +
      '.go:hover{background:rgba(20,33,61,.08)}' +
      '.ico{flex:none;width:30px;height:30px;border-radius:8px;background:#14213D;display:grid;place-items:center;font-size:16px}' +
      '.x{flex:none;width:30px;height:30px;border-radius:8px;font-size:18px;opacity:.7}' +
      '.x:hover{opacity:1;background:rgba(20,33,61,.08)}' +
      '</style>' +
      '<div class="box" role="region" aria-label="Support Eynop">' +
      '<button class="go" type="button"><span class="ico" aria-hidden="true">\u2615</span>' +
      '<span>Buy me a coffee</span></button>' +
      '<button class="x" type="button" aria-label="Dismiss">&#10005;</button>' +
      '</div>';

    root.querySelector('.go').addEventListener('click', function () {
      try { if (window.HeyTrack) HeyTrack.event('coffee_click', { where: 'web:' + location.pathname }); } catch (e) { /* ignore */ }
      window.open(URL, '_blank', 'noopener');
    });
    root.querySelector('.x').addEventListener('click', function () { remember(); hide(); });
    document.body.appendChild(host);
  }

  var go = function () { setTimeout(show, 2200); };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
