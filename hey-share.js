/* Share text through other apps. Android app: share sheet. Browser: Web Share, else copy to clipboard. */
(function () {
  function nat() { try { var n = (window.parent && window.parent.HeyNative) || window.HeyNative; return n && n.hasShareText ? n : null; } catch (e) { return null; } }
  window.heyShare = function (title, text) {
    var n = nat();
    var copy = function () {
      return (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { return 'copied'; }, function () { return 'failed'; });
    };
    if (n) return n.shareText(title, text).then(function () { return 'shared'; }, function (e) { return /cancel|dismiss/i.test(String((e && e.message) || e)) ? 'cancelled' : copy(); });
    if (navigator.share) return navigator.share({ title: title, text: text }).then(function () { return 'shared'; }, function (e) { return e && e.name === 'AbortError' ? 'cancelled' : copy(); });
    return copy();
  };
})();
