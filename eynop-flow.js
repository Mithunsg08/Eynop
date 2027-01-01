/* Eynop Flow: carry a file from one Eynop tool to the next without saving and choosing it again.
   After a tool saves an image, PDF, video or audio file, a "Next step" bar offers the tools that make sense for it
   (compress, resize or change format, make a PDF, remove background...). The file travels through this device's own
   browser storage, so nothing is uploaded. The receiving tool loads it into its normal file picker automatically. */
(function () {
  'use strict';
  if (window.EynopFlow) return;
  var DB = 'eynop-flow', ST = 'handoff', TTL = 10 * 60 * 1000, MAXB = 250 * 1024 * 1024;

  /* which tools can take which kind of file, in the order they are offered */
  var NEXT = [
    { id: 'image-compress', icon: '🗜️', label: 'Compress', hint: 'Make it smaller', kinds: ['image', 'video'] },
    { id: 'image-resizer', icon: '📐', label: 'Resize or change format', hint: 'JPG, PNG, WebP', kinds: ['image'] },
    { id: 'image-to-pdf-converter', icon: '🔁', label: 'Convert or make a PDF', hint: 'Any file to any format', kinds: ['image', 'pdf', 'video', 'audio'] },
    { id: 'document-scanner', icon: '📄', label: 'Scan as a document', hint: 'Crop and tidy a page', kinds: ['image'] },
    { id: 'background-removal', icon: '✂️', label: 'Remove background', hint: 'Cut out the subject', kinds: ['image'] },
    { id: 'qr-scanner', icon: '🔳', label: 'Read a QR or barcode', hint: 'From this picture', kinds: ['image'] },
    { id: 'video-loop', icon: '🔂', label: 'Loop the video', hint: 'Repeat a short clip', kinds: ['video'] },
    { id: 'markdown-editor', icon: '📝', label: 'Open in Markdown Editor', hint: 'Edit, preview and export it', kinds: ['text'] },
    { id: 'word-counter', icon: '🔤', label: 'Count words and characters', hint: 'See reading time too', kinds: ['text'] }
  ];
  var NAMES = { 'image-compress': 'Image Compress', 'image-resizer': 'Image Resizer', 'image-to-pdf-converter': 'Universal Converter', 'document-scanner': 'Document Scanner', 'background-removal': 'Background Removal', 'qr-scanner': 'QR Scanner', 'video-loop': 'Video Loop', 'geo-camera': 'Geo Camera', 'recorder': 'Recorder', 'barcode-generate': 'Barcode Generate', 'emulsion': 'Emulsion Studio', 'markdown-editor': 'Markdown Editor', 'word-counter': 'Word Counter' };

  function kindOf(type, name) {
    type = String(type || ''); name = String(name || '').toLowerCase();
    if (/^image\//.test(type) || /\.(jpe?g|png|webp|gif|bmp|heic|avif)$/.test(name)) return 'image';
    if (type === 'application/pdf' || /\.pdf$/.test(name)) return 'pdf';
    if (/^video\//.test(type) || /\.(mp4|mov|m4v|webm|mkv)$/.test(name)) return 'video';
    if (/^audio\//.test(type) || /\.(mp3|m4a|wav|ogg|aac|flac)$/.test(name)) return 'audio';
    if (/^text\//.test(type) || type === 'application/json' || /\.(txt|md|markdown|csv|json|log)$/.test(name)) return 'text';
    return 'other';
  }
  function selfId() {
    var p = String(location.pathname).split('/').filter(function (x) { return x && x !== 'index.html'; });
    return p.length ? p[p.length - 1] : '';
  }

  function open() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) { rej(new Error('no storage')); return; }
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(ST, { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  /* Opens the database, runs fn(db), then always closes the connection again. Every earlier version of this file
     opened a fresh connection per call and never closed any of them; on a phone that keeps a tool's page running
     for a long session (or an app shell that reuses tool frames), those pile up, and a leftover open connection
     from the previous page can make the very next open() land on an empty, not-yet-upgraded database, silently
     losing whatever was just written to it. Closing after each use is what makes a handed-off file reliably
     still be there once the destination tool loads. */
  function withDB(fn) {
    return open().then(function (db) {
      var close = function () { try { db.close(); } catch (e) { /* ignore */ } };
      return Promise.resolve().then(function () { return fn(db); }).then(
        function (v) { close(); return v; },
        function (e) { close(); throw e; }
      );
    });
  }
  function all(db) {
    return new Promise(function (res) {
      var q = db.transaction(ST).objectStore(ST).getAll();
      q.onsuccess = function () { res(q.result || []); };
      q.onerror = function () { res([]); };
    });
  }
  function put(rec) {
    return withDB(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(ST, 'readwrite'); t.objectStore(ST).put(rec);
        t.oncomplete = function () { res(); }; t.onerror = function () { rej(t.error); }; t.onabort = t.onerror;
      });
    });
  }
  function del(db, id) { try { db.transaction(ST, 'readwrite').objectStore(ST).delete(id); } catch (e) { /* ignore */ } }

  /* ---------- sending ---------- */
  function go(toolId) {
    try {
      /* inside the app shell, a tool opened earlier this session is kept running in a hidden iframe and just
         shown again rather than reloaded, so its page would never re-run and pick up the file waiting for it.
         ?ef=<stamp> tells the shell to reload that tool fresh this one time; the stamp also keeps the hash
         different from whatever it already is, so the shell's hashchange handler is guaranteed to fire even
         when sending a file back into the same tool it came from. */
      if (window.parent !== window && window.parent.document.getElementById('frames')) { window.parent.location.hash = '#/' + toolId + '?ef=' + Date.now(); return; }
    } catch (e) { /* not in the app shell */ }
    location.href = '../' + toolId + '/';
  }
  function send(toolId, files) {
    var rec = { id: String(Date.now()) + Math.random().toString(36).slice(2), to: toolId, from: selfId(), created: Date.now(),
      files: files.map(function (f) { return { name: f.name, type: f.blob.type || '', blob: f.blob }; }) };
    /* clear anything left behind before saving the new copy */
    return withDB(function (db) { return all(db).then(function (recs) { var n = Date.now(); recs.forEach(function (r) { if (n - r.created > TTL) del(db, r.id); }); }); }).catch(function () {})
      .then(function () { return put(rec); }).then(function () { go(toolId); });
  }

  /* ---------- the "Next step" bar ---------- */
  var barEl = null, barTimer = 0, attached = false;
  function css() {
    if (document.getElementById('eynopflow-css')) return;
    var s = document.createElement('style'); s.id = 'eynopflow-css';
    /* always a light "sand" card with dark text, so it is easy to read on top of any tool, dark or light */
    s.textContent = '.hf-back{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,16,10,.6);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}' +
      '.hf-bar{position:relative;width:100%;max-width:440px;max-height:calc(100vh - 32px);overflow:auto;background:#FFFDF9 !important;color:#2A2113 !important;border:1px solid #E7DEC9;border-radius:26px;box-shadow:0 24px 70px rgba(0,0,0,.45);padding:24px 18px 16px;font:500 16px/1.4 Lora,Georgia,serif;text-align:center}' +
      '.hf-bar *{font-family:inherit !important}' +
      '.hf-bar h2{margin:0 40px 6px !important;font-size:1.35rem !important;line-height:1.25;font-weight:700 !important;color:#2A2113 !important}' +
      '.hf-bar p{margin:0 20px 16px !important;font-size:.95rem !important;color:#5F5544 !important;word-break:break-all}' +
      '.hf-list{display:flex;flex-direction:column;gap:10px;margin:0}' +
      '.hf-list button{display:flex !important;align-items:center;gap:14px;width:100%;min-height:64px;padding:10px 16px !important;text-align:left;border-radius:18px !important;border:1.5px solid #E7DEC9 !important;background:#F7F2E9 !important;color:#2A2113 !important;font:inherit;cursor:pointer;box-shadow:none !important}' +
      '.hf-list button:first-child{background:#A06A1C !important;border-color:transparent !important;color:#fff !important}' +
      '.hf-list button:active{transform:scale(.98)}' +
      '.hf-ico{flex:none;font-size:1.6rem;width:2rem;text-align:center}.hf-tx{display:flex;flex-direction:column;min-width:0;color:inherit}.hf-tx b{font-size:1.08rem;font-weight:700;color:inherit}.hf-tx small{font-size:.88rem;color:inherit;opacity:.9}' +
      '.hf-x{position:absolute !important;top:8px;right:8px;width:44px !important;height:44px !important;min-height:0 !important;border-radius:99px !important;border:0 !important;background:transparent !important;color:#2A2113 !important;font-size:1.7rem !important;line-height:1;cursor:pointer;padding:0 !important}' +
      '.hf-skip{margin-top:10px;min-height:48px;width:100%;border:0 !important;background:transparent !important;color:#5F5544 !important;font-size:1rem !important;font-weight:600;cursor:pointer;text-decoration:underline;box-shadow:none !important}' +
      '.hf-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:2147483001;background:#2A2113;color:#fff;border-radius:99px;padding:12px 20px;font:600 14px Lora,Georgia,serif;max-width:90vw;text-align:center}';
    (document.head || document.documentElement).appendChild(s);
  }
  function mk(tag, attrs, text) {
    var e = document.createElement(tag); if (text) e.textContent = text;
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function hide() { if (barEl && barEl.parentNode) barEl.parentNode.removeChild(barEl); barEl = null; clearTimeout(barTimer); document.removeEventListener('keydown', onKey, true); }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); hide(); } }
  function show(card) {
    var back = mk('div', { 'class': 'hf-back' }); back.appendChild(card);
    back.addEventListener('click', function (e) { if (e.target === back) hide(); });
    (document.body || document.documentElement).appendChild(back); barEl = back; document.addEventListener('keydown', onKey, true);
    var f = card.querySelector('.hf-list button'); if (f) try { f.focus(); } catch (e) { /* ignore */ }
  }
  /* Smart suggestions: what usually comes next, by the tool the file came from. The rest follow in the usual order. */
  var AFTER = {
    'image-compress': { 'image-resizer': 'Set exact dimensions after shrinking the size', 'image-to-pdf-converter': 'Put it in a PDF to send', 'background-removal': 'Cut out the subject' },
    'image-resizer': { 'image-compress': 'Make the resized file lighter', 'image-to-pdf-converter': 'Put it in a PDF to send', 'background-removal': 'Cut out the subject' },
    'background-removal': { 'image-resizer': 'Size the cut-out for where it is going', 'image-compress': 'Make the PNG lighter', 'image-to-pdf-converter': 'Put it in a PDF' },
    'document-scanner': { 'image-to-pdf-converter': 'Turn the scan into a PDF', 'image-compress': 'Make the scan smaller to send', 'image-resizer': 'Resize or rotate the scan' },
    'geo-camera': { 'image-compress': 'Make the photo smaller to send', 'image-to-pdf-converter': 'Keep it as proof in a PDF', 'image-resizer': 'Resize it' },
    'recorder': { 'image-compress': 'Make the recording smaller to share', 'image-to-pdf-converter': 'Convert it to another format' },
    'video-loop': { 'image-compress': 'Make the loop smaller' }
  };
  function tools(files) {
    var k = kindOf(files[0].blob.type, files[0].name), me = selfId();
    for (var i = 1; i < files.length; i++) if (kindOf(files[i].blob.type, files[i].name) !== k) return [];
    var list = NEXT.filter(function (n) { return n.id !== me && n.kinds.indexOf(k) >= 0; }), pref = AFTER[me];
    if (!pref) return list;
    var rank = function (n) { var r = Object.keys(pref).indexOf(n.id); return r < 0 ? 99 : r; };
    return list.map(function (n, i) { return { n: n, i: i }; }).sort(function (a, b) { return (rank(a.n) - rank(b.n)) || (a.i - b.i); })
      .map(function (x, j) { return pref[x.n.id] ? Object.assign({}, x.n, { hint: pref[x.n.id], top: j === 0 }) : x.n; });
  }
  function bar(files, sticky) {
    var list = tools(files);
    if (!list.length) { toast('No other tool takes this kind of file. You can still save it.'); return; }
    css(); hide();
    var card = mk('section', { 'class': 'hf-bar', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'What do you want to do next?' });
    var n = files.length;
    card.appendChild(mk('h2', {}, 'What do you want to do next?'));
    card.appendChild(mk('p', {}, n === 1 ? files[0].name : n + ' files'));
    var x = mk('button', { type: 'button', 'class': 'hf-x hs-keep', 'aria-label': 'Close' }, '×'); x.onclick = hide; card.appendChild(x);
    var ul = mk('div', { 'class': 'hf-list' });
    list.forEach(function (t) {
      var b = mk('button', { type: 'button', 'class': 'hs-keep' });
      b.appendChild(mk('span', { 'class': 'hf-ico', 'aria-hidden': 'true' }, t.icon || '➜'));
      var tx = mk('span', { 'class': 'hf-tx' }); tx.appendChild(mk('b', {}, t.label + (t.top ? ' (suggested)' : ''))); tx.appendChild(mk('small', {}, t.hint)); b.appendChild(tx);
      b.onclick = function () { b.disabled = true; send(t.id, files).catch(function () { b.disabled = false; toast('Could not pass the file on. Open ' + NAMES[t.id] + ' and choose it there.'); }); };
      ul.appendChild(b);
    });
    card.appendChild(ul);
    var skip = mk('button', { type: 'button', 'class': 'hf-skip hs-keep' }, 'Not now'); skip.onclick = hide; card.appendChild(skip);
    show(card);
    if (!sticky) barTimer = setTimeout(hide, 25000);
  }
  function toast(t) {
    css(); var e = mk('div', { 'class': 'hf-toast', role: 'status' }, t);
    (document.body || document.documentElement).appendChild(e); setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 4500);
  }

  /* ---------- catching files a tool saves ---------- */
  function captured(blob, name) {
    try {
      if (attached) return;   /* tools with a Next step button on their result screen do not need the after-save bar */
      if (!blob || !blob.size || blob.size > MAXB) return;
      if (kindOf(blob.type, name) === 'other') return;
      bar([{ blob: blob, name: String(name || 'file') }]);
    } catch (e) { /* never break the tool */ }
  }
  window.__heyFlowCapture = captured;   /* the Android app's save bridge calls this too */
  var oc = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    var a = this;
    try {
      if (a.hasAttribute('download') && /^blob:/.test(a.href)) {
        var nm = a.getAttribute('download') || 'file';
        fetch(a.href).then(function (r) { return r.blob(); }).then(function (b) { captured(b, nm); }, function () {});
      }
    } catch (e) { /* ignore */ }
    return oc.apply(this, arguments);
  };


  /* A "Next step" button on a tool's result screen, beside Download, so the choice comes BEFORE saving.
     get: function returning (a promise of) [{blob,name}], or an array of {label,get} when there are several versions
     (for example "As images" and "As PDF"). opts.after: element to place the button after; opts.mirror: element whose
     hidden state the button should follow. */
  /* The most recently registered "Next step" result-getter for this page. Flow Studio (a separate, structured
     "run these tools in order" feature from this file's own after-save bar) uses this through pendingFiles()
     below to pick up whatever result is ready, without the person having to tap a button first. */
  var lastGet = null;
  function pendingFiles() {
    if (!lastGet) return Promise.resolve([]);
    return Promise.resolve().then(lastGet).then(function (files) {
      return (files || []).filter(function (f) { return f && f.blob && f.blob.size; });
    }).catch(function () { return []; });
  }
  /* Stores files for toolId to pick up, same as send(), but does not navigate there itself: Flow Studio is
     already in charge of moving to its next step and will do that its own way. */
  function deliverTo(toolId, files) {
    if (!files || !files.length) return Promise.resolve(false);
    var rec = { id: String(Date.now()) + Math.random().toString(36).slice(2), to: toolId, from: selfId(), created: Date.now(),
      files: files.map(function (f) { return { name: f.name, type: f.blob.type || '', blob: f.blob }; }) };
    return withDB(function (db) { return all(db).then(function (recs) { var n = Date.now(); recs.forEach(function (r) { if (n - r.created > TTL) del(db, r.id); }); }); }).catch(function () {})
      .then(function () { return put(rec); }).then(function () { return true; }, function () { return false; });
  }
  function attach(after, get, opts) {
    opts = opts || {}; attached = true; css();
    if (typeof after === 'string') after = document.querySelector(after); if (!after || !after.parentNode) return null;
    var b = mk('button', { type: 'button', 'class': (after.className || 'btn') + ' hs-keep hf-next', id: 'hfNext' + Math.random().toString(36).slice(2, 6) }, (opts.label || 'Next step ›'));
    b.className = (opts.cls || String(after.className || '').replace(/\b(primary|danger)\b/g, '').trim()) + ' hs-keep hf-next';
    if (opts.style) b.style.cssText = opts.style;
    b.setAttribute('aria-label', 'Next step: use this result in another tool without saving it');
    after.parentNode.insertBefore(b, after.nextSibling);
    var m = opts.mirror && (typeof opts.mirror === 'string' ? document.querySelector(opts.mirror) : opts.mirror);
    if (m) { var sync = function () { b.hidden = m.hidden; }; sync(); new MutationObserver(sync).observe(m, { attributes: true, attributeFilter: ['hidden', 'class'] }); }
    var formats = Array.isArray(get) ? get : [{ label: '', get: get }];
    lastGet = formats[0].get;
    function run(fmt) {
      b.disabled = true; b.textContent = 'Preparing…';
      Promise.resolve().then(fmt.get).then(function (files) {
        files = (files || []).filter(function (f) { return f && f.blob && f.blob.size; });
        if (!files.length) throw new Error('empty');
        bar(files, true);
      }).catch(function () { toast('Nothing ready to pass on yet.'); }).then(function () { b.disabled = false; b.textContent = (opts.label || 'Next step ›'); });
    }
    b.onclick = function () {
      if (formats.length === 1) { run(formats[0]); return; }
      css(); hide();
      var card = mk('section', { 'class': 'hf-bar', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Choose a version' });
      card.appendChild(mk('h2', {}, 'Which version do you want to continue with?'));
      card.appendChild(mk('p', {}, ' '));
      var x = mk('button', { type: 'button', 'class': 'hf-x hs-keep', 'aria-label': 'Close' }, '×'); x.onclick = hide; card.appendChild(x);
      var ul = mk('div', { 'class': 'hf-list' });
      formats.forEach(function (f) { var c = mk('button', { type: 'button', 'class': 'hs-keep' }); var tx = mk('span', { 'class': 'hf-tx' }); tx.appendChild(mk('b', {}, f.label)); c.appendChild(tx); c.onclick = function () { hide(); run(f); }; ul.appendChild(c); });
      card.appendChild(ul); show(card);
    };
    return b;
  }

  /* ---------- receiving ---------- */
  function accepts(inp, f) {
    var acc = String(inp.getAttribute('accept') || '').toLowerCase().trim(); if (!acc) return true;
    var type = String(f.type || '').toLowerCase(), nm = String(f.name || '').toLowerCase();
    return acc.split(',').some(function (t) {
      t = t.trim(); if (!t) return false;
      if (t.charAt(0) === '.') return nm.slice(-t.length) === t;
      if (t.slice(-2) === '/*') return type.indexOf(t.slice(0, -1)) === 0;
      return type === t;
    });
  }
  function feed(rec) {
    var inputs = Array.prototype.slice.call(document.querySelectorAll('input[type=file]'))
      .sort(function (a, b) { return (a.hasAttribute('capture') ? 1 : 0) - (b.hasAttribute('capture') ? 1 : 0); });
    var files = rec.files.map(function (f) { return new File([f.blob], f.name, { type: f.type }); });
    for (var i = 0; i < inputs.length; i++) {
      var inp = inputs[i], ok = files.filter(function (f) { return accepts(inp, f); });
      if (!ok.length) continue;
      try {
        var dt = new DataTransfer(); (inp.multiple ? ok : ok.slice(0, 1)).forEach(function (f) { dt.items.add(f); });
        inp.files = dt.files;
        inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
        toast('Loaded ' + (ok.length === 1 ? ok[0].name : ok.length + ' files') + (rec.from && NAMES[rec.from] ? ' from ' + NAMES[rec.from] : ''));
        return true;
      } catch (e) { /* try the next input */ }
    }
    return false;
  }
  function receive() {
    var me = selfId(); if (!me) return;
    withDB(function (db) {
      return all(db).then(function (recs) {
        var now = Date.now(), mine = null;
        recs.forEach(function (r) {
          if (now - r.created > TTL || (now - r.created > 120000 && r.to === me)) { del(db, r.id); return; }
          if (r.to === me && now - r.created < 120000 && (!mine || r.created > mine.created)) mine = r;
        });
        if (!mine) return;
        /* kept open for the whole retry window (the page's own file input may not exist in the DOM yet), then
           closed by withDB once this resolves, win or lose */
        return new Promise(function (resolve) {
          var tries = 0;
          (function attempt() {
            if (feed(mine)) { del(db, mine.id); resolve(); return; }
            if (++tries < 12) setTimeout(attempt, 400); else { del(db, mine.id); resolve(); }
          })();
        });
      });
    }).catch(function () { /* storage unavailable: the tool still works normally */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', receive); else receive();

  window.EynopFlow = { choose: function (files) { bar(files, true); }, attach: attach, offer: function (blob, name) { captured(blob, name); }, send: send, kindOf: kindOf, tools: NEXT, pendingFiles: pendingFiles, deliverTo: deliverTo };
})();
