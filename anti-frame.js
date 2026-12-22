/* Eynop clickjacking guard (anti-frame.js). Load first, not deferred: <script src="anti-frame.js"></script>
   (or "../anti-frame.js" from a tool folder, "../../anti-frame.js" from two folders deep, and so on).
   No dependencies, no network, no storage, safe to load twice.

   GitHub Pages, which serves eynop.com, cannot send a Content-Security-Policy or X-Frame-Options HTTP header, and
   a CSP set through a <meta> tag has no effect on framing (every browser ignores frame-ancestors there), so the
   site had no real defence against another page loading it inside a hidden iframe for a clickjacking attack: a
   tap aimed at the attacker's own page could land instead on, say, "Erase data and start fresh" or a password
   field in Eynop underneath it. Eynop's own app legitimately frames its own tools on the same origin (the app
   shell), so this only acts on framing from a different origin: reading the top window's location throws for a
   genuinely cross-origin or sandboxed frame, the same way it does for an attacker's frame, so that failure (or an
   outright mismatched origin) is the signal to act.

   It first tries to send the whole tab to the real page. Current Chrome can also simply refuse a script-driven
   top-level navigation that has no click behind it, so as a second, unconditional layer this also blanks this
   page's own content immediately, so there is nothing left to tap even if the browser silently drops the
   navigation attempt. */
(function () {
  'use strict';
  if (window.top === window.self) return;
  var hostile = false;
  try { hostile = window.top.location.origin !== window.location.origin; } catch (e) { hostile = true; }
  if (!hostile) return;
  try { window.top.location = window.location.href; } catch (e) { /* blocked without a click; the blank page below is the fallback */ }
  var hide = function () {
    try {
      document.documentElement.style.display = 'none';
      document.title = 'Blocked';
      document.body.innerHTML = '<p style="font:14px system-ui;padding:24px;color:#444">' +
        'This page will not display inside another site. Open it directly at <a href="' + window.location.href + '" target="_top">' +
        window.location.href.replace(/^https?:\/\//, '') + '</a>.</p>';
      document.documentElement.style.display = '';
    } catch (e) { /* nothing left to try */ }
  };
  if (document.body) hide(); else document.addEventListener('DOMContentLoaded', hide);
})();
