/* Wording that fits the device. The tools were written for a phone, so on a computer "Save to my phone" becomes "Save to this device".
   Runs only on computers (not on Android or iPhone) and only changes how words are shown, never saved data. */
(function () {
  if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')) return;
  var RULES = [
    [/\bSave to my phone\b/g, 'Save to this device'], [/\bsave to my phone\b/g, 'save to this device'],
    [/\b(on|to|in|from) my phone\b/gi, '$1 this device'], [/\bmy phone\b/gi, 'this device'],
    [/\b(your|the|this|a|any) phone\b/gi, function (m, a) { return a.toLowerCase() === 'a' || a.toLowerCase() === 'any' ? a + ' device' : a + ' device'; }],
    [/\b(unlocked|lost|stolen|new|old|Android) phone\b/g, function (m, a) { return a === 'Android' ? m : a + ' device'; }],
    [/\bphone (settings|storage|memory|gallery|screen|camera)\b/gi, 'device $1'],
    [/\bphone\/tablet\b/gi, 'device'], [/\bon a phone\b/gi, 'on a device'], [/\bon phones\b/gi, 'on devices']
  ];
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1, NOSCRIPT: 1 };
  function fix(s) { for (var i = 0; i < RULES.length; i++) s = s.replace(RULES[i][0], RULES[i][1]); return s; }
  function node(n) {
    if (n.nodeType === 3) { var v = n.nodeValue; if (v && /phone/i.test(v)) { var w = fix(v); if (w !== v) n.nodeValue = w; } return; }
    if (n.nodeType !== 1 || SKIP[n.tagName] || n.isContentEditable) return;
    ['aria-label', 'title', 'placeholder', 'alt'].forEach(function (a) { var v = n.getAttribute && n.getAttribute(a); if (v && /phone/i.test(v)) { var w = fix(v); if (w !== v) n.setAttribute(a, w); } });
    for (var c = n.firstChild; c; c = c.nextSibling) node(c);
  }
  function start() {
    node(document.body);
    new MutationObserver(function (list) {
      list.forEach(function (m) { if (m.type === 'characterData') node(m.target); else m.addedNodes.forEach(node); });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
