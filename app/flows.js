/* Eynop Flow Studio: connect Eynop tools into a flow and run it step by step.
   - Ready-made flows (app/flows-data.js) and your own flows, saved on this device only.
   - A progress bar over the open tool shows the step, what to do, and Back / Next.
   - Flows can be shared as a link or a code; opening one only adds a flow, it never runs anything by itself.
   Honest limits: a flow opens the right tool for each step and tells you what to do. It does not pass your data between
   tools (except files that Eynop Flow already hands on), and it has no schedules, conditions or home-screen shortcuts yet. */
(function () {
  'use strict';
  var SH = window.EynopShell;
  if (!SH || !window.EYNOP_FLOWS) return;
  var K_SEL = 'eynop.flows.sel.v1', K_SCH = 'eynop.flows.sched.v1', K_OPT = 'eynop.flows.opts.v1', K_FAV = 'eynop.flows.fav.v1', K_MINE = 'eynop.flows.mine.v1', K_HIST = 'eynop.flows.history.v1', K_ACT = 'eynop.flows.active.v1';
  var MAX_STEPS = 12, MAX_FLOWS = 40, MAX_HIST = 20, LINK = 'https://eynop.com/app/#/flows/import/';
  var TX = window.EYNOP_FLOW_TEXT || { from: [], to: [] }, WHEN = window.EYNOP_FLOW_WHEN || [['any', 'Always']];
  var tools = SH.tools, tb = {}, all = {};
  tools.forEach(function (t) { tb[t.id] = t; });
  (window.HEY_TOOLS || []).forEach(function (t) { all[t.id] = t; });

  function $(id) { return document.getElementById(id); }
  function h(tag, a, kids) {
    var e = document.createElement(tag), k, v;
    a = a || {};
    for (k in a) {
      v = a[k];
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, '');
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }
  function say(m) { try { SH.toast(m); } catch (e) { /* ignore */ } }
  function uid() { return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- data ---------- */
  function clean(f) {   /* untrusted input (saved data, shared code): keep only what is valid */
    if (!f || typeof f !== 'object' || !Array.isArray(f.steps)) return null;
    var steps = [];
    f.steps.slice(0, MAX_STEPS).forEach(function (s) {
      var t = s && typeof s.t === 'string' ? s.t : '', n = s && typeof s.n === 'string' ? s.n.slice(0, 140) : '';
      var c = s && typeof s.c === 'string' && WHEN.some(function (w) { return w[0] === s.c && w[0] !== 'any'; }) ? s.c : '';
      if (all[t] && !all[t].external) steps.push({ t: t, n: n, c: c });
    });
    if (steps.length < 2) return null;
    return { id: typeof f.id === 'string' && /^[\w-]{1,40}$/.test(f.id) ? f.id : uid(), name: String(f.name || 'My flow').trim().slice(0, 40) || 'My flow', steps: steps };
  }
  function mine() { var a = load(K_MINE, []); return Array.isArray(a) ? a.map(clean).filter(Boolean).slice(0, MAX_FLOWS) : []; }
  function saveMine(a) { save(K_MINE, a.slice(0, MAX_FLOWS)); }
  function ready() {
    return window.EYNOP_FLOWS.map(function (f) { return { id: f.id, cat: f.cat, icon: f.icon, name: f.name, blurb: f.blurb, steps: f.steps.map(function (s) { return { t: s[0], n: s[1], c: '' }; }) }; })
      .filter(function (f) { return avail(f.steps).length >= 2; });
  }
  function avail(steps) { return steps.filter(function (s) { return tb[s.t]; }); }
  function tname(id) { return (all[id] && all[id].name) || id; }
  function ticon(id) { return (all[id] && all[id].icon) || '🔹'; }
  function favs() { var a = load(K_FAV, []); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }).slice(0, 60) : []; }
  function isFav(id) { return favs().indexOf(id) >= 0; }
  function toggleFav(f) { var a = favs(), i = a.indexOf(f.id); if (i >= 0) a.splice(i, 1); else a.unshift(f.id); save(K_FAV, a); }
  function sel() { var a = load(K_SEL, []); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }).slice(0, 60) : []; }
  function isSel(id) { return sel().indexOf(id) >= 0; }
  function toggleSel(f) {
    var a = sel(), i = a.indexOf(f.id);
    if (i >= 0) { a.splice(i, 1); setSched(f, null); } else a.push(f.id);
    save(K_SEL, a);
  }
  function chosen() { var a = sel(); return ready().filter(function (f) { return a.indexOf(f.id) >= 0; }); }
  function allFlows() { return mine().concat(chosen()); }
  function opts() { var o = load(K_OPT, {}); return { carry: !(o && o.carry === false) }; }
  function setOpt(k, v) { var o = opts(); o[k] = v; save(K_OPT, o); }
  function whenLabel(c) { var w = WHEN.filter(function (x) { return x[0] === c; })[0]; return w ? w[1] : ''; }
  function condOk(c, d) {
    if (!c) return true; d = d || new Date(); var day = d.getDay(), h = d.getHours();
    if (c === 'weekdays') return day >= 1 && day <= 5; if (c === 'weekends') return day === 0 || day === 6;
    if (c === 'morning') return h < 12; if (c === 'afternoon') return h >= 12 && h < 17; if (c === 'evening') return h >= 17; return true;
  }
  /* reminders that offer to start a flow: stored here, scheduled through the shared notification system */
  var DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function sched() { var o = load(K_SCH, {}); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }
  function schedText(r) { if (!r) return ''; var d = r.days.length === 7 ? 'every day' : r.days.map(function (x) { return DAYN[x]; }).join(' '); return '⏰ ' + r.time + ', ' + d; }
  function slotFor(o) { var used = {}; Object.keys(o).forEach(function (k) { used[o[k].slot] = 1; }); for (var i = 1; i < 99; i++) if (!used[i]) return i; return 99; }
  function setSched(f, r) {
    var o = sched(), old = o[f.id];
    if (!r) { if (old && window.HeyNotify) { try { window.HeyNotify.cancelIds([7000000 + old.slot]); } catch (e) { /* ignore */ } } delete o[f.id]; save(K_SCH, o); return; }
    var slot = old ? old.slot : slotFor(o); o[f.id] = { time: r.time, days: r.days, slot: slot, name: f.name }; save(K_SCH, o); syncSched();
  }
  function syncSched() {
    var HN = window.HeyNotify; if (!HN || !HN.schedule) return; var o = sched();
    var items = Object.keys(o).map(function (id) {
      var r = o[id], hm = String(r.time).split(':'), days = r.days.map(function (d) { return d + 1; });
      return { id: 7000000 + r.slot, title: 'Time for ' + r.name, body: 'Tap to start this flow in Eynop.', group: 'flow', kind: 'flow:' + id, repeat: { hour: +hm[0] || 0, minute: +hm[1] || 0, weekdays: days } };
    });
    try { if (items.length) { var p = HN.requestPermission ? HN.requestPermission() : null; Promise.resolve(p).catch(function () { /* ignore */ }).then(function () { return HN.schedule(items); }); } } catch (e) { /* ignore */ }
  }
  function byFav(list) { var a = favs(); return list.slice().sort(function (x, y) { var i = a.indexOf(x.id), j = a.indexOf(y.id); return (i < 0 ? 999 : i) - (j < 0 ? 999 : j); }); }
  function catLabel(id) { var c = window.EYNOP_FLOW_CATS.filter(function (x) { return x.id === id; })[0]; return c ? c.label : ''; }
  function matches(f, q) {
    q = String(q || '').trim().toLowerCase(); if (!q) return true;
    var hay = [f.name, f.blurb || '', f.cat ? catLabel(f.cat) : 'my flow'].concat(f.steps.map(function (st) { return tname(st.t); })).join(' ').toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
  }
  function hist() { var a = load(K_HIST, []); return Array.isArray(a) ? a.slice(0, MAX_HIST) : []; }
  function addHist(a, ok) {
    var l = hist(); l.unshift({ n: a.name, t: Date.now(), ok: !!ok, at: Math.min(a.i + 1, a.steps.length), of: a.steps.length, steps: a.steps });
    save(K_HIST, l.slice(0, MAX_HIST));
  }
  function ago(t) {
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; if (m < 1440) return Math.round(m / 60) + ' h ago';
    return new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short' });
  }

  /* ---------- sharing ---------- */
  function enc(f) {
    var j = JSON.stringify({ v: 1, n: f.name, s: f.steps.map(function (s) { return s.c ? [s.t, s.n || '', s.c] : (s.n ? [s.t, s.n] : [s.t]); }) });
    return btoa(unescape(encodeURIComponent(j))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function dec(code) {
    try {
      code = String(code || '').trim(); var m = code.match(/import\/([A-Za-z0-9_-]+)/); if (m) code = m[1];
      if (!/^[A-Za-z0-9_-]{8,4000}$/.test(code)) return null;
      code = code.replace(/-/g, '+').replace(/_/g, '/'); while (code.length % 4) code += '=';
      var j = JSON.parse(decodeURIComponent(escape(atob(code))));
      if (!j || j.v !== 1 || !Array.isArray(j.s)) return null;
      return clean({ name: j.n, steps: j.s.map(function (x) { return { t: Array.isArray(x) ? x[0] : '', n: Array.isArray(x) ? x[1] : '', c: Array.isArray(x) ? x[2] : '' }; }) });
    } catch (e) { return null; }
  }
  function share(f) {
    var code = enc(f), names = f.steps.map(function (s) { return tname(s.t); }).join(' → ');
    var text = 'My Eynop flow "' + f.name + '": ' + names + '\nOpen it: ' + LINK + code + '\nOr paste this code in Eynop → Flow Studio → Import:\n' + code;
    if (window.heyShare) window.heyShare('Eynop flow: ' + f.name, text);
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { say('Copied. Paste it into any app.'); }, function () { say('Could not copy.'); });
  }

  /* ---------- running a flow ---------- */
  var act = (function () { var a = load(K_ACT, null); a = a && clean(a) ? Object.assign(clean(a), { i: Math.max(0, Math.min(+a.i || 0, MAX_STEPS)), done: Array.isArray(a.done) ? a.done.filter(function (d) { return d >= 0 && d < MAX_STEPS; }) : [] }) : null; if (a) { a.steps = avail(a.steps); if (a.steps.length < 2) a = null; else a.i = Math.min(a.i, a.steps.length - 1); } return a; })();
  function saveAct() { if (act) save(K_ACT, act); else { try { localStorage.removeItem(K_ACT); } catch (e) { /* ignore */ } } }
  function hashId() { var m = String(location.hash || '').match(/^#\/?([^/?#]+)/); try { return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; } }
  function start(f) {
    var steps = avail(f.steps), now = new Date(), run = steps.filter(function (x) { return condOk(x.c, now); }), skipped = steps.length - run.length;
    if (steps.length < 2) { say('This flow needs tools that are not on this device.'); return; }
    if (run.length < 2) { say('Not enough steps apply right now: ' + skipped + ' skipped by their “when” rule.'); return; }
    if (act) addHist(act, false);
    act = { id: f.id, name: f.name, steps: run, i: 0, done: [] }; carry = null; saveAct(); closeStudio(); go(0);
    if (skipped) say(skipped + ' step' + (skipped > 1 ? 's' : '') + ' skipped for now (their “when” rule does not match).');
  }
  function go(i, fresh) {
    if (!act) return; act.i = Math.max(0, Math.min(i, act.steps.length - 1)); saveAct();
    /* fresh: a file was just handed to this step (see tryCarryFile below). The step's tool may already be open
       from earlier in the session, in which case the app shell would just show it again rather than reload it,
       and it would never notice the file waiting for it - ?ef= tells the shell to reload it this one time. */
    var target = '#/' + act.steps[act.i].t + (fresh ? '?ef=' + Date.now() : '');
    var plain = '#/' + act.steps[act.i].t;
    if (location.hash === plain && !fresh) paintBar(); else location.hash = target;
  }
  /* ---------- carrying a file (image, PDF, video, audio) to the next step, piggybacking on this file's own
     after-save "Next step" mechanism (see eynop-flow.js) so there is exactly one file hand-off system, not two. */
  function tryCarryFile(from, to) {
    try {
      var f = frameOf(from), w = f && f.contentWindow;
      if (!w || !w.EynopFlow || !w.EynopFlow.pendingFiles) return Promise.resolve(false);
      return w.EynopFlow.pendingFiles().then(function (files) {
        if (!files || !files.length) return false;
        return w.EynopFlow.deliverTo(to, files).catch(function () { return false; });
      });
    } catch (e) { return Promise.resolve(false); }
  }
  function next() {
    if (!act) return;
    act.done = (act.done || []).filter(function (d) { return d !== act.i; }).concat(act.i);
    if (act.i < act.steps.length - 1) {
      var from = act.steps[act.i].t, to = act.steps[act.i + 1].t; carry = null;
      if (opts().carry && canCarry(from, to)) { var tx = readText(from); if (tx) carry = { from: from, to: to, text: tx }; }
      tryCarryFile(from, to).then(function (handedFile) { go(act.i + 1, handedFile); if (carry) deliver(); });
      return;
    }
    var n = act.name; addHist(Object.assign({}, act, { i: act.steps.length - 1 }), true); act = null; saveAct(); paintBar(); paintStrip();
    say('Flow finished: ' + n + ' 🎉'); location.hash = '#/';
  }
  function stop() {
    if (!act) return; addHist(act, false); act = null; saveAct(); paintBar(); paintStrip(); say('Flow stopped.');
  }
  /* ---------- carrying text to the next step (memory only, used once, then forgotten) ---------- */
  var TXSEL = {
    'notes-to-do-list': { get: ['#note-body'], title: '#note-title' }, 'markdown-editor': { get: ['#src'], set: ['#src'], fresh: /^# Welcome\s+This is \*\*Eynop Markdown\*\*/ },
    'word-counter': { get: ['#text'], set: ['#text'] }, 'json-formatter': { get: ['#in'], set: ['#in'] },
    'encoder-hash': { set: ['#b-in', '#u-in', '#h-in'] }, 'barcode-generate': { get: ['#qtext'], set: ['#qtext'] }, 'password-generator': { get: ['#pw'] }
  };
  var carry = null;
  function canCarry(a, b) { return TX.from.indexOf(a) >= 0 && TX.to.indexOf(b) >= 0 && a !== b; }
  function frameOf(id) { return document.querySelector('#frames iframe[data-id="' + id + '"]'); }
  function shown(el) { return !!(el && (el.offsetWidth || el.offsetHeight || (el.getClientRects && el.getClientRects().length))); }
  function readText(id) {
    var d = TXSEL[id], f = frameOf(id); if (!d || !d.get || !f) return '';
    try {
      var doc = f.contentDocument;
      for (var i = 0; i < d.get.length; i++) {
        var el = doc.querySelector(d.get[i]); if (!el) continue;
        var v = String(el.value != null ? el.value : el.textContent || '').trim(); if (!v) continue;
        if (d.title) { var t = doc.querySelector(d.title); if (t && String(t.value || '').trim()) v = String(t.value).trim() + '\n\n' + v; }
        return v.slice(0, 200000);
      }
    } catch (e) { /* not readable */ }
    return '';
  }
  function writeText(id, text) {   /* 'ok', 'full' (the field already has text), or 'wait' */
    var d = TXSEL[id], f = frameOf(id); if (!d || !d.set || !f) return 'wait';
    try {
      var doc = f.contentDocument; if (!doc || doc.readyState === 'loading') return 'wait';
      var seen = false;
      for (var i = 0; i < d.set.length; i++) {
        var el = doc.querySelector(d.set[i]); if (!el || !shown(el)) continue; seen = true;
        var cur = String(el.value || '').trim(); if (cur && !(d.fresh && d.fresh.test(cur))) return 'full';   // the starter text of a fresh tool does not count
        el.value = text; el.dispatchEvent(new f.contentWindow.Event('input', { bubbles: true })); el.dispatchEvent(new f.contentWindow.Event('change', { bubbles: true }));
        return 'ok';
      }
      return seen ? 'full' : 'wait';
    } catch (e) { return 'wait'; }
  }
  function deliver() {
    if (!carry) return; var c = carry, tries = 0;
    var iv = setInterval(function () {
      if (carry !== c) { clearInterval(iv); return; }
      var r = writeText(c.to, c.text);
      if (r === 'wait' && ++tries < 50) return;
      clearInterval(iv); carry = null;
      if (r === 'ok') say('Text from ' + tname(c.from) + ' carried to ' + tname(c.to) + '.');
      else if (r === 'full') say(tname(c.to) + ' already has text, so I left it as it is.');
      else say('Could not carry the text to ' + tname(c.to) + '.');
    }, 200);
  }
  function stepState(i) { return (act.done || []).indexOf(i) >= 0 ? 'done' : (i === act.i ? 'now' : 'todo'); }
  function progressText() {
    var d = 0; act.steps.forEach(function (x, i) { if (stepState(i) === 'done') d++; });
    return d + ' done, ' + (act.steps.length - d) + ' to go';
  }
  var bar = null;
  function buildBar() {
    var wrap = $('frameWrap'); if (!wrap || bar) return;
    bar = h('div', { class: 'flowbar', id: 'flowBar', role: 'region', 'aria-label': 'Flow progress', hidden: true }, [
      h('button', { class: 'fb-x', type: 'button', 'aria-label': 'Stop this flow', onclick: stop, text: '✕' }),
      h('div', { class: 'fb-t' }, [h('b', { id: 'fbName' }), h('span', { id: 'fbSay' }), h('span', { class: 'fb-dots', id: 'fbDots', role: 'img' })]),
      h('button', { class: 'btn fb-b', id: 'fbBack', type: 'button', 'aria-label': 'Previous step', onclick: function () { go(act.i - 1); }, text: '‹' }),
      h('button', { class: 'btn primary fb-n', id: 'fbNext', type: 'button' })
    ]);
    wrap.appendChild(bar);
  }
  function paintBar() {
    buildBar(); if (!bar) return;
    var id = hashId(), on = false;
    if (act && tb[id]) {
      var at = act.steps[act.i] && act.steps[act.i].t === id ? act.i : -1;
      if (at < 0) { for (var k = 0; k < act.steps.length; k++) if (act.steps[k].t === id) { at = k; break; } }
      if (at >= 0) { act.i = at; saveAct(); }
      var st = act.steps[act.i], last = act.i === act.steps.length - 1;
      $('fbName').textContent = act.name + ' · ' + (act.i + 1) + '/' + act.steps.length + (at < 0 ? ' · other tool' : '');
      $('fbSay').textContent = at < 0 ? 'Tap Next to return to ' + tname(st.t) + '.' : (st.n || tname(st.t));
      $('fbBack').hidden = act.i === 0 || at < 0;
      var nb = $('fbNext');
      if (at < 0) { nb.textContent = tname(st.t) + ' ›'; nb.setAttribute('aria-label', 'Go back to ' + tname(st.t)); nb.onclick = function () { go(act.i); }; }
      else { nb.textContent = last ? 'Finish ✓' : tname(act.steps[act.i + 1].t) + ' ›'; nb.setAttribute('aria-label', last ? 'Finish this flow' : 'Next step: ' + tname(act.steps[act.i + 1].t)); nb.onclick = next; }
      var dots = $('fbDots'); dots.textContent = '';
      act.steps.forEach(function (x, i) { dots.appendChild(h('i', { class: stepState(i), title: tname(x.t) })); });
      dots.setAttribute('aria-label', 'Progress: ' + progressText());
      on = true;
    }
    bar.hidden = !on; document.body.classList.toggle('flow-on', on);
  }

  /* ---------- home strip ---------- */
  function mini(icon, title, sub, fn, cls) {
    return h('button', { class: 'rcard fs-mini' + (cls ? ' ' + cls : ''), type: 'button', onclick: fn }, [
      h('span', { class: 'fs-ico', 'aria-hidden': 'true', text: icon }), h('span', { class: 'fs-mt' }, [h('b', { text: title }), h('small', { text: sub })])]);
  }
  function paintStrip() {
    var box = $('flowStrip'), row = $('flowRow'); if (!box || !row) return;
    var q = $('q'), searching = q && q.value.trim(), editing = document.body.classList.contains('editing');
    box.hidden = !!searching || editing; if (box.hidden) return;
    row.textContent = '';
    if (act) row.appendChild(mini('▶️', 'Continue: ' + act.name, 'Step ' + (act.i + 1) + ' of ' + act.steps.length + ' · ' + progressText(), function () { go(act.i); }, 'fs-cont'));
    var fv = favs(), seen = {}, shown = 0, mineL = mine(), pick = chosen();
    byFav(allFlows()).filter(function (f) { return fv.indexOf(f.id) >= 0; }).forEach(function (f) { seen[f.id] = 1; shown++; row.appendChild(mini('★', f.name, f.steps.length + ' steps · pinned', function () { openPreview(f); })); });
    mineL.concat(pick).forEach(function (f) { if (seen[f.id]) return; seen[f.id] = 1; shown++; row.appendChild(mini(f.icon || '⭐', f.name, f.steps.length + ' steps' + (sched()[f.id] ? ' · ⏰' : ''), function () { openPreview(f); })); });
    if (!shown && !act) row.appendChild(mini('🧭', 'Choose your flows', 'Pick the ones you want here', function () { tab = 'ready'; openStudio(); }));
    row.appendChild(mini('✨', 'Flow Studio', 'Choose, build and share', function () { openStudio(); }, 'fs-studio'));
  }

  /* ---------- Flow Studio ---------- */
  var wrap = null, tab = '', cat = 'all', fq = '', pv = null, sc = null, ed = null, picking = false, pq = '', imp = null, impMsg = '', delArm = '';
  function chain(steps) {
    var d = h('div', { class: 'fs-chain', role: 'list' });
    steps.forEach(function (s, i) {
      if (i) { var cc = canCarry(steps[i - 1].t, s.t); d.appendChild(h('span', { class: 'fs-arr', 'aria-hidden': cc ? null : 'true', title: cc ? 'Text is carried to this step' : null, 'aria-label': cc ? 'text is carried to the next step' : null, text: cc ? '📋›' : '›' })); }
      d.appendChild(h('span', { class: 'fs-step' + (tb[s.t] ? '' : ' na'), role: 'listitem', title: tb[s.t] ? '' : 'Not available on this device' }, [h('span', { 'aria-hidden': 'true', text: ticon(s.t) }), ' ' + tname(s.t)]));
    });
    return d;
  }
  function openStudio() {
    if (!wrap) {
      wrap = h('div', { class: 'sheet-wrap', id: 'flowSheet', hidden: true }, [
        h('div', { class: 'sheet-scrim', onclick: closeStudio }),
        h('div', { class: 'sheet fs', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'fsTitle' }, [
          h('div', { class: 'sheet-head' }, [h('h2', { id: 'fsTitle', text: 'Flow Studio' }), h('button', { class: 'btn', id: 'fsDone', type: 'button', onclick: closeStudio, text: 'Done' })]),
          h('div', { class: 'sheet-body', id: 'fsBody' })])]);
      document.body.appendChild(wrap);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wrap && !wrap.hidden) closeStudio(); });
    }
    paintStudio(); wrap.hidden = false; try { $('fsDone').focus(); } catch (e) { /* ignore */ }
  }
  function closeStudio() { if (wrap) wrap.hidden = true; ed = null; picking = false; imp = null; impMsg = ''; pv = null; sc = null; paintStrip(); }
  function seg(items, cur, fn) {
    return h('div', { class: 'seg fs-seg', role: 'group' }, items.map(function (it) { return h('button', { type: 'button', 'aria-pressed': String(it[0] === cur), onclick: function () { fn(it[0]); }, text: it[1] }); }));
  }
  function paintStudio() { clearTimeout(syncT); syncT = setTimeout(syncShortcuts, 600);
    var b = $('fsBody'); if (!b) return; b.textContent = '';
    if (imp) return paintImport(b);
    if (pv) return paintPreview(b);
    if (ed) return picking ? paintPicker(b) : paintEditor(b);
    if (sc) return paintSched(b);
    if (!tab) tab = (mine().length || sel().length) ? 'mine' : 'ready';
    b.appendChild(seg([['mine', 'My flows'], ['ready', 'Browse'], ['hist', 'History']], tab, function (t) { tab = t; delArm = ''; paintStudio(); }));
    if (act) b.appendChild(h('div', { class: 'set fs-act' }, [h('span', { text: 'Running: ' + act.name + ' · ' + progressText() }), h('ol', { class: 'fs-prog' }, act.steps.map(function (x, i) { var st = stepState(i); return h('li', { class: st, text: (st === 'done' ? '✓ ' : st === 'now' ? '● ' : '○ ') + tname(x.t) }); })), h('button', { class: 'btn primary', type: 'button', onclick: function () { closeStudio(); go(act.i); }, text: 'Continue' }), h('button', { class: 'btn', type: 'button', onclick: function () { stop(); paintStudio(); }, text: 'Stop' })]));
    if (tab === 'ready') paintReady(b); else if (tab === 'mine') paintMine(b); else paintHist(b);
    b.appendChild(h('p', { class: 'hint fs-note', text: 'Only the flows you choose or build are shown on your home screen. Flow files are plain text: they hold tool names and your step notes, so keep secrets out of notes. A flow opens the right tool for each step and tells you what to do. Your flows stay on this device. Schedules, conditions and passing data between tools are not available yet.' }));
  }
  function flowCard(f, mode) {   /* mode: 'own' (built or imported), 'chosen' (ready-made you picked), 'browse' (the full ready-made list) */
    var own = mode === 'own', fav = isFav(f.id), r = sched()[f.id], picked = isSel(f.id);
    var sub = own ? f.steps.length + ' steps · yours' : f.blurb;
    var kids = [h('div', { class: 'fs-head' }, [h('span', { class: 'fs-ico', 'aria-hidden': 'true', text: own ? '⭐' : f.icon }), h('div', { class: 'fs-mt' }, [h('b', { text: f.name }), h('small', { text: sub + (r ? ' · ' + schedText(r) : '') })]),
      mode === 'browse' ? null : h('button', { class: 'icon-btn fs-fav', type: 'button', 'aria-pressed': String(fav), 'aria-label': (fav ? 'Unpin ' : 'Pin ') + f.name + (fav ? '' : ' to the top'), onclick: function () { toggleFav(f); paintStudio(); }, text: fav ? '★' : '☆' })]), chain(f.steps)];
    var btns = [];
    if (mode === 'browse') btns.push(h('button', { class: 'btn ' + (picked ? '' : 'primary'), type: 'button', 'aria-pressed': String(picked), onclick: function () { toggleSel(f); paintStudio(); say(picked ? 'Removed from your flows.' : 'Added to My flows.'); }, text: picked ? '✓ In My flows (tap to remove)' : '+ Add to My flows' }));
    btns.push(h('button', { class: 'btn' + (mode === 'browse' ? '' : ' primary'), type: 'button', onclick: function () { pv = f; paintStudio(); }, text: 'Preview & start' }));
    if (own) {
      btns.push(h('button', { class: 'btn', type: 'button', onclick: function () { ed = { id: f.id, name: f.name, steps: f.steps.map(function (x) { return { t: x.t, n: x.n, c: x.c }; }) }; paintStudio(); }, text: 'Edit' }));
      btns.push(h('button', { class: 'btn', type: 'button', onclick: function () {
        var l = mine(); if (l.length >= MAX_FLOWS) { say('You can keep up to ' + MAX_FLOWS + ' flows. Delete one first.'); return; }
        var c = clean({ name: (f.name + ' (copy)').slice(0, 40), steps: f.steps }); c.id = uid(); l.unshift(c); saveMine(l); paintStudio(); say('Duplicated. The copy is at the top.');
      }, text: 'Duplicate' }));
      btns.push(h('button', { class: 'btn', type: 'button', onclick: function () { share(f); }, text: 'Share' }));
    } else {
      btns.push(h('button', { class: 'btn', type: 'button', onclick: function () { ed = { id: null, name: f.name + ' (mine)', steps: avail(f.steps).map(function (x) { return { t: x.t, n: x.n, c: x.c }; }) }; paintStudio(); }, text: 'Customize' }));
    }
    if (mode !== 'browse') btns.push(h('button', { class: 'btn', type: 'button', onclick: function () { sc = f; paintStudio(); }, text: r ? 'Change reminder' : '⏰ Remind me' }));
    if (own) btns.push(h('button', { class: 'btn' + (delArm === f.id ? ' danger' : ''), type: 'button', onclick: function () {
      if (delArm !== f.id) { delArm = f.id; paintStudio(); setTimeout(function () { if (delArm === f.id) { delArm = ''; if (wrap && !wrap.hidden) paintStudio(); } }, 3500); return; }
      setSched(f, null); saveMine(mine().filter(function (x) { return x.id !== f.id; })); save(K_FAV, favs().filter(function (x) { return x !== f.id; })); delArm = ''; paintStudio(); say('Flow deleted.');
    }, text: delArm === f.id ? 'Tap again to delete' : 'Delete' }));
    else if (mode === 'chosen') btns.push(h('button', { class: 'btn', type: 'button', onclick: function () { toggleSel(f); paintStudio(); say('Removed from your flows. It is still in Browse.'); }, text: 'Remove' }));
    kids.push(h('div', { class: 'row-btns' }, btns));
    return h('article', { class: 'set fs-card' }, kids);
  }
  function searchBox(ph) {
    return h('input', { class: 'fs-in fs-search', type: 'search', placeholder: ph, 'aria-label': ph, value: fq, autocomplete: 'off', oninput: function (e) { fq = e.target.value; var pos = e.target.selectionStart; paintStudio(); var n = $('fsBody').querySelector('.fs-search'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { /* ignore */ } } } });
  }
  function paintPreview(b) {
    var f = pv, steps = avail(f.steps), miss = f.steps.length - steps.length;
    b.appendChild(h('div', { class: 'set fs-card' }, [
      h('div', { class: 'fs-head' }, [h('span', { class: 'fs-ico', 'aria-hidden': 'true', text: f.icon || '⭐' }), h('div', { class: 'fs-mt' }, [h('b', { text: f.name }), h('small', { text: steps.length + ' steps' + (f.blurb ? ' · ' + f.blurb : '') })])]),
      h('ol', { class: 'fs-steps fs-prev' }, steps.map(function (x) { return h('li', {}, [h('b', { text: ticon(x.t) + ' ' + tname(x.t) }), x.n ? h('span', { text: x.n }) : null, x.c ? h('span', { class: 'fs-cond', text: '⏱ ' + whenLabel(x.c) + (condOk(x.c) ? '' : ' · skipped right now') }) : null]); })),
      miss ? h('p', { class: 'hint', text: miss + ' step' + (miss > 1 ? 's are' : ' is') + ' not available on this device and will be skipped.' }) : null,
      h('div', { class: 'row-btns' }, [
        h('button', { class: 'btn primary', type: 'button', onclick: function () { start(f); }, text: 'Begin' }),
        h('button', { class: 'btn', type: 'button', onclick: function () { pv = null; paintStudio(); }, text: 'Back' }),
        FS() ? h('button', { class: 'btn', type: 'button', onclick: function () { pinFlow(f); }, text: 'Add to home screen' }) : null,
        !f.cat ? null : h('button', { class: 'btn', type: 'button', onclick: function () { copyLink(f); }, text: 'Copy start link' })])]));
  }
  /* Android only: pin a flow to the home screen and keep a few in the launcher's long-press menu. */
  var syncT = 0;
  function FS() { try { var C = window.Capacitor; if (C && C.isNativePlatform && C.isNativePlatform()) return C.registerPlugin ? C.registerPlugin('FlowShortcut') : C.Plugins.FlowShortcut; } catch (e) { /* ignore */ } return null; }
  function pinFlow(f) {
    var P = FS(); if (!P) { copyLink(f); return; }
    P.pin({ id: f.id, label: f.name }).then(function (r) { say(r && r.supported === false ? 'Your launcher cannot pin shortcuts. Long-press the Eynop icon instead.' : 'Confirm on your phone to add it to the home screen.'); }, function () { say('Could not add the shortcut.'); });
  }
  function syncShortcuts() {
    var P = FS(); if (!P) return;
    try { var pins = (function () { try { return JSON.parse(localStorage.getItem('eynop.flows.fav.v1') || '[]'); } catch (e) { return []; } })(), all = allFlows(), list = [];
      pins.forEach(function (id) { var f = all.filter(function (x) { return x.id === id; })[0]; if (f) list.push({ id: f.id, label: f.name }); });
      all.forEach(function (f) { if (list.length < 4 && !list.some(function (x) { return x.id === f.id; })) list.push({ id: f.id, label: f.name }); });
      P.sync({ items: list.slice(0, 4) }).catch(function () { /* ignore */ });
    } catch (e) { /* ignore */ }
  }
  function copyLink(f) {
    var url = 'https://eynop.com/app/#/flows/start/' + f.id;
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { say('Link copied. Use it as a bookmark or add it to your home screen.'); }, function () { say('Could not copy the link.'); });
    else say('Copy this link: ' + url);
  }
  function paintSched(b) {
    var f = sc, cur = sched()[f.id] || { time: '07:30', days: [1, 2, 3, 4, 5] }, st = { time: cur.time, days: cur.days.slice() };
    b.appendChild(h('div', { class: 'set fs-card' }, [
      h('div', { class: 'fs-head' }, [h('span', { class: 'fs-ico', 'aria-hidden': 'true', text: '⏰' }), h('div', { class: 'fs-mt' }, [h('b', { text: 'Remind me: ' + f.name }), h('small', { text: 'A notification offers to start this flow. It does not run by itself.' })])]),
      h('label', { class: 'set-l', for: 'scTime', text: 'Time' }), h('input', { id: 'scTime', class: 'fs-in', type: 'time', value: st.time, onchange: function (e) { st.time = e.target.value || '07:30'; } }),
      h('p', { class: 'set-l', text: 'Days' }),
      h('div', { class: 'fs-cats', role: 'group', 'aria-label': 'Days' }, DAYN.map(function (n, d) { return h('button', { class: 'chip-btn', type: 'button', 'aria-pressed': String(st.days.indexOf(d) >= 0), onclick: function (e) { var i = st.days.indexOf(d); if (i >= 0) st.days.splice(i, 1); else st.days.push(d); e.target.setAttribute('aria-pressed', String(i < 0)); }, text: n }); })),
      h('p', { class: 'hint', id: 'scMsg', role: 'status', text: 'Reminders follow your Eynop reminder settings and need notifications allowed. On the website they only appear while Eynop is open.' }),
      h('div', { class: 'row-btns' }, [
        h('button', { class: 'btn primary', type: 'button', onclick: function () { if (!st.days.length) { $('scMsg').textContent = 'Pick at least one day.'; return; } setSched(f, { time: st.time, days: st.days.slice().sort() }); sc = null; paintStudio(); say('Reminder set.'); }, text: 'Save reminder' }),
        sched()[f.id] ? h('button', { class: 'btn', type: 'button', onclick: function () { setSched(f, null); sc = null; paintStudio(); say('Reminder turned off.'); }, text: 'Turn off' }) : null,
        h('button', { class: 'btn', type: 'button', onclick: function () { sc = null; paintStudio(); }, text: 'Back' })])]));
  }
  function openPreview(f) { pv = f; openStudio(); }
  /* export / import flows as a file */
  function exportFlows() {
    var l = mine(); if (!l.length) { say('You have no flows of your own to export yet.'); return; }
    var text = JSON.stringify({ app: 'eynop-flows', v: 1, exported: new Date().toISOString(), flows: l.map(function (f) { return { name: f.name, steps: f.steps }; }) }, null, 1);
    if (SH.saveFile) SH.saveFile('eynop-flows.json', text, 'application/json'); else say('Saving files is not available here.');
  }
  function importFile(file) {
    if (!file) return;
    if (file.size > 300000) { say('That file is too big to be a flow file.'); return; }
    var fr = new FileReader();
    fr.onerror = function () { say('Could not read that file.'); };
    fr.onload = function () {
      var j; try { j = JSON.parse(String(fr.result)); } catch (e) { j = null; }
      if (!j || j.app !== 'eynop-flows' || j.v !== 1 || !Array.isArray(j.flows)) { say('That is not an Eynop flows file.'); return; }
      var l = mine(), add = 0;
      j.flows.slice(0, MAX_FLOWS).forEach(function (x) { var c = clean(x); if (c && l.length < MAX_FLOWS) { c.id = uid(); l.push(c); add++; } });
      saveMine(l); tab = 'mine'; paintStudio();
      say(add ? add + ' flow' + (add > 1 ? 's' : '') + ' added to My flows.' : 'No usable flows in that file.');
    };
    fr.readAsText(file);
  }
  function paintReady(b) {
    var cats = [['all', 'All']].concat(window.EYNOP_FLOW_CATS.map(function (c) { return [c.id, c.label]; }));
    b.appendChild(h('div', { class: 'fs-cats', role: 'group', 'aria-label': 'Flow categories' }, cats.map(function (c) { return h('button', { class: 'chip-btn', type: 'button', 'aria-pressed': String(cat === c[0]), onclick: function () { cat = c[0]; paintStudio(); }, text: c[1] }); })));
    b.appendChild(searchBox('Search flows by name, group or tool'));
    var list = byFav(ready().filter(function (f) { return (cat === 'all' || f.cat === cat) && matches(f, fq); }));
    if (!list.length) b.appendChild(h('p', { class: 'empty', text: fq ? 'No flows match “' + fq + '”.' : 'No ready-made flows in this group work on this device.' }));
    b.appendChild(h('p', { class: 'hint', text: 'Add the flows you want. Only those show on your home screen and in My flows; the rest stay hidden here.' }));
    list.forEach(function (f) { b.appendChild(flowCard(f, 'browse')); });
  }
  function paintMine(b) {
    b.appendChild(h('div', { class: 'row-btns' }, [
      h('button', { class: 'btn primary', type: 'button', onclick: function () { ed = { id: null, name: 'My flow', steps: [] }; paintStudio(); }, text: '+ New flow' }),
      h('button', { class: 'btn', type: 'button', onclick: function () { imp = { code: '', f: null }; impMsg = ''; paintStudio(); }, text: 'Import code' }),
      h('button', { class: 'btn', type: 'button', onclick: exportFlows, text: 'Export file' }),
      h('button', { class: 'btn', type: 'button', onclick: function () { $('fsFile').click(); }, text: 'Import file' }),
      h('input', { id: 'fsFile', type: 'file', accept: '.json,application/json', hidden: true, 'aria-label': 'Choose a flows file', onchange: function (e) { var f = e.target.files && e.target.files[0]; e.target.value = ''; importFile(f); } })]));
    var own = byFav(mine().filter(function (f) { return matches(f, fq); })), pick = byFav(chosen().filter(function (f) { return matches(f, fq); }));
    if (mine().length + chosen().length > 3) b.appendChild(searchBox('Search your flows'));
    if (!mine().length && !chosen().length) b.appendChild(h('div', { class: 'set' }, [h('b', { text: 'Nothing here yet' }), h('p', { class: 'set-s', text: 'Open Browse to add the ready-made flows you want, or build your own with + New flow. Flows you do not add stay hidden.' }),
      h('div', { class: 'row-btns' }, [h('button', { class: 'btn primary', type: 'button', onclick: function () { tab = 'ready'; paintStudio(); }, text: 'Browse ready-made flows' })])]));
    else if (!own.length && !pick.length) b.appendChild(h('p', { class: 'empty', text: 'No flows match “' + fq + '”.' }));
    own.forEach(function (f) { b.appendChild(flowCard(f, 'own')); });
    pick.forEach(function (f) { b.appendChild(flowCard(f, 'chosen')); });
    b.appendChild(h('div', { class: 'set fs-opt' }, [
      h('label', { class: 'set-l', for: 'optCarry', text: 'Carry text to the next step' }),
      h('p', { class: 'set-s', text: 'When a flow moves on, text you wrote in one tool is copied into the next tool if that tool is empty (marked 📋 in the steps). It stays in memory only and is forgotten right after.' }),
      h('input', { id: 'optCarry', class: 'switch', type: 'checkbox', checked: opts().carry, onchange: function (e) { setOpt('carry', e.target.checked); } })]));
  }
  function paintHist(b) {
    var l = hist();
    if (!l.length) { b.appendChild(h('p', { class: 'empty', text: 'Flows you run will be listed here.' })); return; }
    b.appendChild(h('div', { class: 'row-btns' }, [h('button', { class: 'btn', type: 'button', onclick: function () { save(K_HIST, []); paintStudio(); }, text: 'Clear history' })]));
    l.forEach(function (e) {
      var f = clean({ name: e.n, steps: e.steps });
      b.appendChild(h('article', { class: 'set fs-card' }, [
        h('div', { class: 'fs-head' }, [h('span', { class: 'fs-ico', 'aria-hidden': 'true', text: e.ok ? '✅' : '⏸️' }), h('div', { class: 'fs-mt' }, [h('b', { text: String(e.n || 'Flow').slice(0, 40) }), h('small', { text: (e.ok ? 'Finished' : 'Stopped at step ' + e.at + ' of ' + e.of) + ' · ' + ago(e.t) })])]),
        f ? h('div', { class: 'row-btns' }, [h('button', { class: 'btn', type: 'button', onclick: function () { pv = f; paintStudio(); }, text: 'Preview & run again' })]) : null]));
    });
  }
  function paintEditor(b) {
    b.appendChild(h('div', { class: 'set' }, [
      h('label', { class: 'set-l', for: 'edName', text: 'Flow name' }),
      h('input', { id: 'edName', class: 'fs-in', type: 'text', maxlength: '40', value: ed.name, autocomplete: 'off', oninput: function (e) { ed.name = e.target.value; } })]));
    if (!ed.steps.length) b.appendChild(h('p', { class: 'empty', text: 'No steps yet. Add at least two tools.' }));
    ed.steps.forEach(function (s, i) {
      var nm = tname(s.t);
      b.appendChild(h('div', { class: 'set fs-edstep' }, [
        h('div', { class: 'fs-head' }, [h('span', { class: 'fs-num', 'aria-hidden': 'true', text: String(i + 1) }), h('span', { class: 'fs-ico', 'aria-hidden': 'true', text: ticon(s.t) }), h('b', { class: 'fs-grow', text: nm }),
          h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Move ' + nm + ' up', disabled: i === 0, onclick: function () { ed.steps.splice(i - 1, 0, ed.steps.splice(i, 1)[0]); paintStudio(); }, text: '↑' }),
          h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Move ' + nm + ' down', disabled: i === ed.steps.length - 1, onclick: function () { ed.steps.splice(i + 1, 0, ed.steps.splice(i, 1)[0]); paintStudio(); }, text: '↓' }),
          h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Remove ' + nm, onclick: function () { ed.steps.splice(i, 1); paintStudio(); }, text: '✕' })]),
        h('label', { class: 'fs-when' }, [h('span', { text: 'When: ' }), h('select', { class: 'fs-in fs-sel', 'aria-label': 'When to include step ' + (i + 1) + ', ' + nm, onchange: function (e) { s.c = e.target.value === 'any' ? '' : e.target.value; } }, WHEN.map(function (w) { return h('option', { value: w[0], selected: (s.c || 'any') === w[0] ? true : null, text: w[1] }); }))]),
        h('input', { class: 'fs-in', type: 'text', maxlength: '140', placeholder: 'What to do in this step (optional)', 'aria-label': 'Note for step ' + (i + 1) + ', ' + nm, value: s.n || '', oninput: function (e) { s.n = e.target.value; } })]));
    });
    b.appendChild(h('div', { class: 'row-btns' }, [
      h('button', { class: 'btn', type: 'button', disabled: ed.steps.length >= MAX_STEPS, onclick: function () { picking = true; pq = ''; paintStudio(); }, text: '+ Add a tool' }),
      h('button', { class: 'btn primary', type: 'button', onclick: saveEd, text: 'Save flow' }),
      h('button', { class: 'btn', type: 'button', onclick: function () { ed = null; paintStudio(); }, text: 'Cancel' })]));
    b.appendChild(h('p', { class: 'hint', id: 'edMsg', role: 'status', text: ed.steps.length >= MAX_STEPS ? 'A flow can have up to ' + MAX_STEPS + ' steps.' : '' }));
  }
  function saveEd() {
    var f = clean({ id: ed.id, name: ed.name, steps: ed.steps });
    if (!f) { $('edMsg').textContent = 'Add at least two tools to save this flow.'; return; }
    var l = mine(), i = l.map(function (x) { return x.id; }).indexOf(f.id);
    if (i >= 0) l[i] = f; else { if (l.length >= MAX_FLOWS) { $('edMsg').textContent = 'You can keep up to ' + MAX_FLOWS + ' flows. Delete one first.'; return; } l.unshift(f); }
    saveMine(l); ed = null; tab = 'mine'; paintStudio(); say('Flow saved.');
  }
  function paintPicker(b) {
    b.appendChild(h('div', { class: 'set' }, [h('label', { class: 'set-l', for: 'pkQ', text: 'Add a tool' }),
      h('input', { id: 'pkQ', class: 'fs-in', type: 'search', placeholder: 'Search tools', value: pq, autocomplete: 'off', oninput: function (e) { pq = e.target.value; paintPickList(); } })]));
    b.appendChild(h('div', { id: 'pkList', class: 'fs-pick' }));
    b.appendChild(h('div', { class: 'row-btns' }, [h('button', { class: 'btn', type: 'button', onclick: function () { picking = false; paintStudio(); }, text: 'Back to flow' })]));
    paintPickList(); try { $('pkQ').focus(); } catch (e) { /* ignore */ }
  }
  function paintPickList() {
    var box = $('pkList'); if (!box) return; box.textContent = '';
    var q = pq.trim().toLowerCase();
    tools.filter(function (t) { return !t.external && (!q || (t.name + ' ' + (t.desc || '')).toLowerCase().indexOf(q) >= 0); }).forEach(function (t) {
      box.appendChild(h('button', { class: 'fs-pk', type: 'button', onclick: function () { if (ed.steps.length < MAX_STEPS) ed.steps.push({ t: t.id, n: '', c: '' }); picking = false; paintStudio(); }}, [
        h('span', { class: 'fs-ico', 'aria-hidden': 'true', text: t.icon }), h('span', { class: 'fs-mt' }, [h('b', { text: t.name }), h('small', { text: t.desc || '' })])]));
    });
    if (!box.firstChild) box.appendChild(h('p', { class: 'empty', text: 'No tool matches.' }));
  }
  function paintImport(b) {
    if (!imp.f) {
      b.appendChild(h('div', { class: 'set' }, [h('label', { class: 'set-l', for: 'impC', text: 'Paste a flow link or code' }), h('p', { class: 'set-s', text: 'Only add flows from people you trust. Importing never runs anything: it just adds the flow so you can read it first.' }),
        h('textarea', { id: 'impC', class: 'fs-in', rows: '4', 'aria-describedby': 'impM', oninput: function (e) { imp.code = e.target.value; } }, [imp.code])]));
      b.appendChild(h('p', { class: 'hint', id: 'impM', role: 'status', text: impMsg }));
      b.appendChild(h('div', { class: 'row-btns' }, [
        h('button', { class: 'btn primary', type: 'button', onclick: function () { var f = dec(imp.code); if (!f) { impMsg = 'That does not look like an Eynop flow.'; paintStudio(); return; } imp.f = f; paintStudio(); }, text: 'Check it' }),
        h('button', { class: 'btn', type: 'button', onclick: function () { imp = null; tab = 'mine'; paintStudio(); }, text: 'Cancel' })]));
      return;
    }
    b.appendChild(h('div', { class: 'set fs-card' }, [h('div', { class: 'fs-head' }, [h('span', { class: 'fs-ico', 'aria-hidden': 'true', text: '📥' }), h('div', { class: 'fs-mt' }, [h('b', { text: imp.f.name }), h('small', { text: imp.f.steps.length + ' steps · shared with you' })])]), chain(imp.f.steps),
      h('ol', { class: 'fs-steps' }, imp.f.steps.map(function (s) { return h('li', { text: tname(s.t) + (s.n ? ': ' + s.n : '') }); })),
      h('div', { class: 'row-btns' }, [
        h('button', { class: 'btn primary', type: 'button', onclick: function () { var f = imp.f; f.id = uid(); var l = mine(); l.unshift(f); saveMine(l); imp = null; tab = 'mine'; paintStudio(); say('Flow added to My flows.'); }, text: 'Add to My flows' }),
        h('button', { class: 'btn', type: 'button', onclick: function () { imp = null; paintStudio(); }, text: 'Cancel' })])]));
  }

  /* ---------- links: #/flows and #/flows/import/CODE ---------- */
  function fromHash(id) {
    var sm = String(id || '').match(/^flows\/start\/([\w-]{1,40})$/), sf = sm ? ready().filter(function (x) { return x.id === sm[1]; })[0] : null;
    if (sm) { try { history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) { /* ignore */ } tab = ''; ed = null; picking = false; imp = null; pv = sf || null; openStudio(); if (!sf) say('That flow is not available on this device.'); return; }
    var m = String(id || '').match(/^flows\/import\/(.+)$/), f = m ? dec(m[1]) : null;
    try { history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) { /* ignore */ }
    tab = 'mine'; ed = null; picking = false; pv = null;
    if (m) { if (f) { imp = { code: m[1], f: f }; } else { imp = { code: m[1], f: null }; impMsg = 'That link is not a valid Eynop flow.'; } } else imp = null;
    openStudio();
  }
  window.EynopFlows = { fromHash: fromHash, open: openStudio, start: start, preview: openPreview, previewById: function (id) { var f = allFlows().concat(ready()).filter(function (x) { return x.id === id; })[0]; if (f) openPreview(f); else openStudio(); } };
  syncSched(); syncShortcuts();

  var o = $('flowOpen'); if (o) o.addEventListener('click', function () { openStudio(); });
  var q = $('q'); if (q) q.addEventListener('input', paintStrip);
  window.addEventListener('hashchange', function () { paintBar(); paintStrip(); });
  buildBar(); paintBar(); paintStrip();
  var first = String(location.hash || '').replace(/^#\/?/, ''); if (/^flows(\/|$)/.test(first)) fromHash(first);
})();
