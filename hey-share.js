/* Share text through other apps. Android app: share sheet. Browser: Web Share, else copy to the clipboard.
   Always tells the person what happened (a short message at the bottom), so a share never looks like it did nothing. */
(function () {
  function say(msg) {
    try {
      var old = document.getElementById('heyShareToast'); if (old) old.remove();
      var t = document.createElement('div'); t.id = 'heyShareToast'; t.setAttribute('role', 'status'); t.textContent = msg;
      t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);max-width:90vw;background:#1d1d1f;color:#fff;padding:12px 18px;border-radius:14px;font:600 14px/1.35 system-ui,sans-serif;z-index:2147483000;box-shadow:0 6px 24px rgba(0,0,0,.35);text-align:center';
      document.body.appendChild(t); setTimeout(function () { try { t.remove(); } catch (e) { /* gone */ } }, 3600);
    } catch (e) { /* no page yet */ }
  }
  window.heyToastMessage = say;
  function nat() { try { var n = (window.parent && window.parent.HeyNative) || window.HeyNative; return n && n.hasShareText ? n : null; } catch (e) { return null; } }
  function legacyCopy(text) {
    try { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); ta.remove(); return ok; } catch (e) { return false; }
  }
  var isCancel = function (e) { return /cancel|dismiss|abort/i.test(String((e && (e.message || e.name)) || e)); };
  window.heyShare = function (title, text) {
    var copy = function (why) {
      var done = function () { say((why || 'Sharing is not available here.') + ' Copied to the clipboard: paste it into any app.'); return 'copied'; };
      var fail = function () { return legacyCopy(text) ? done() : (say('Could not share or copy. Select the text and copy it by hand.'), 'failed'); };
      return (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text).then(done, fail) : Promise.resolve(fail()));
    };
    var web = function (why) {
      if (navigator.share) return navigator.share({ title: title, text: text }).then(function () { return 'shared'; }, function (e) { return isCancel(e) ? 'cancelled' : copy(why); });
      return copy(why);
    };
    var n = nat();
    if (n) { try { return n.shareText(title, text).then(function () { return 'shared'; }, function (e) { return isCancel(e) ? 'cancelled' : web('The share sheet did not open.'); }); } catch (e) { return web('The share sheet did not open.'); } }
    return web();
  };
})();
