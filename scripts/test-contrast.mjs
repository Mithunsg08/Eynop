#!/usr/bin/env node
// Contrast scan: every visible text in every tool (app shell, Sand + Lora, phone width) must be readable (>= 3:1 here; WCAG AA is 4.5 for body text).
// Also checks hidden overlays/dialogs by force-showing the common ones.  Usage: NODE_PATH=... node scripts/test-contrast.mjs [tool-id ...]
import fs from 'node:fs';
import { chromium, startServer } from './_test-lib.mjs';
const only = process.argv.slice(2);
const ids = fs.readdirSync('.', { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(d.name + '/index.html') && !/^(app|node_modules|native|site|features|about|privacy|security|sitemap|earth-zipcode|device-test|licenses|og|fonts|vendor|scripts|dashboard|dist|docs)$/.test(d.name) && !d.name.startsWith('.')).map(d => d.name).filter(n => !only.length || only.includes(n));
const srv = await startServer(); const b = await chromium.launch(); let failed = 0;
const ctx = await b.newContext({ viewport: { width: 393, height: 800 }, serviceWorkers: 'block', colorScheme: process.env.SCHEME || 'light' });
await ctx.addInitScript(ids => { localStorage.setItem('eynop.onboarded.v1', 'true'); ids.forEach(i => localStorage.setItem('eynop.perm.' + i, '1')); }, ids);
const p = await ctx.newPage();
await p.goto(srv.base + 'app/'); await p.waitForSelector('#hs-pw', { timeout: 4000 }).then(async () => { await p.fill('#hs-pw', 'correct-horse-9'); await p.fill('#hs-pw2', 'correct-horse-9'); await p.click('#hs-go'); await p.waitForTimeout(1500); }).catch(() => {});
const SCAN = () => {
  const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const a = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: a[0], g: a[1], b: a[2], a: a[3] === undefined ? 1 : a[3] }; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const over = (top, bot) => { const a = top.a + bot.a * (1 - top.a); return a === 0 ? { r: 0, g: 0, b: 0, a: 0 } : { r: (top.r * top.a + bot.r * bot.a * (1 - top.a)) / a, g: (top.g * top.a + bot.g * bot.a * (1 - top.a)) / a, b: (top.b * top.a + bot.b * bot.a * (1 - top.a)) / a, a }; };
  const bgOf = el => { // composite ancestor backgrounds; give up (null) on images/gradients/filters
    const stack = []; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage !== 'none' || cs.backdropFilter !== 'none' && cs.backdropFilter) { const c = parse(cs.backgroundColor); if (cs.backgroundImage !== 'none') return null; } stack.push(parse(cs.backgroundColor)); if (stack[stack.length - 1] && stack[stack.length - 1].a >= 1) break; }
    let acc = { r: 255, g: 255, b: 255, a: 1 }; for (let i = stack.length - 1; i >= 0; i--) if (stack[i]) acc = over(stack[i], acc); return acc; };
  const out = [], seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; while ((n = walker.nextNode())) {
    const t = n.nodeValue.trim(); if (t.length < 2) continue; const el = n.parentElement; if (!el || el.closest('button:disabled,[aria-disabled=true],.dim,[disabled]') || /^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(el.tagName)) continue;
    const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    let op = 1, hid = false; for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e); op *= +c.opacity; if (c.visibility === 'hidden' || c.display === 'none') hid = true; } if (hid || op < .3) continue;
    const fg = parse(cs.color); if (!fg) continue; const bg = bgOf(el); if (!bg) continue;
    const f = over({ ...fg, a: fg.a * op }, bg); const L1 = lum(f), L2 = lum(bg); const ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    if (ratio < 3) { const key = el.tagName + '.' + el.className + t.slice(0, 20); if (seen.has(key)) continue; seen.add(key); out.push({ t: t.slice(0, 40), ratio: +ratio.toFixed(2), fg: cs.color, bg: `rgb(${bg.r | 0},${bg.g | 0},${bg.b | 0})`, sel: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') }); }
  }
  // icon-only controls (svg): the icon colour must stand out from what is behind it
  document.querySelectorAll('button svg, a svg, [role=button] svg').forEach(sv => {
    const r = sv.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return;
    let op = 1, hid = false; for (let e = sv; e; e = e.parentElement) { const c = getComputedStyle(e); op *= +c.opacity; if (c.visibility === 'hidden' || c.display === 'none') hid = true; } if (hid || op < .3) return;
    const cs = getComputedStyle(sv); const shape = sv.querySelector('path,circle,rect,line,polyline,polygon') ; const sc = shape ? getComputedStyle(shape) : cs;
    const raw = (sc.stroke && sc.stroke !== 'none' ? sc.stroke : (sc.fill && sc.fill !== 'none' ? sc.fill : cs.color)); const fg = parse(raw); if (!fg) return;
    const bg = bgOf(sv.parentElement); if (!bg) return; const f = over({ ...fg, a: fg.a * op }, bg);
    const L1 = lum(f), L2 = lum(bg); const ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    if (ratio < 2.5) { const b = sv.closest('button,a,[role=button]'); if (b.disabled || b.id === 'tap') return; const key = 'svg' + (b.id || b.className) + (b.getAttribute('aria-label') || ''); if (seen.has(key)) return; seen.add(key); out.push({ t: 'icon ' + (b.getAttribute('aria-label') || b.title || ''), ratio: +ratio.toFixed(2), fg: raw, bg: `rgb(${bg.r | 0},${bg.g | 0},${bg.b | 0})`, sel: b.tagName.toLowerCase() + (b.id ? '#' + b.id : '') }); }
  });
  // colour swatches and other empty round/square buttons must differ from what is behind them
  document.querySelectorAll('button,[role=button]').forEach(b => {
    if (b.textContent.trim() || b.querySelector('svg,img,canvas,i,span')) return;
    const r = b.getBoundingClientRect(); if (r.width < 18 || r.height < 18 || r.width > 90) return;
    const cs = getComputedStyle(b); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < .3) return;
    if (cs.backgroundImage !== 'none') return;
    const bg = parse(cs.backgroundColor); const par = bgOf(b.parentElement); if (!bg || !par) return;
    const f = over(bg, par); const L1 = lum(f), L2 = lum(par); const ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    const bc = parse(cs.borderTopColor), hasBorder = parseFloat(cs.borderTopWidth) >= 1 && bc && bc.a > .2;
    if (ratio < 1.15 && !hasBorder) { const key = 'sw' + (b.id || b.className) + (b.getAttribute('aria-label') || ''); if (seen.has(key)) return; seen.add(key); out.push({ t: 'blank button ' + (b.getAttribute('aria-label') || b.title || ''), ratio: +ratio.toFixed(2), fg: cs.backgroundColor, bg: `rgb(${par.r | 0},${par.g | 0},${par.b | 0})`, sel: b.tagName.toLowerCase() + (b.id ? '#' + b.id : '') + (b.className && typeof b.className === 'string' ? '.' + b.className.trim().split(/\s+/)[0] : '') }); }
  });
  return out;
};
const FORCE = () => { // show common hidden overlays so their text is scanned too
  document.querySelectorAll('.toast,#toast,[class*=toast]').forEach(e => { if (!e.textContent.trim()) e.textContent = 'Sample message'; e.style.opacity = '1'; });
  document.querySelectorAll('.ask,.modal,.dialog,.overlay,[role=dialog],.sheet,.pop,.toast,.scrim').forEach(e => { if (e.closest('#hey-nav')) return; e.classList.add('show', 'open', 'on'); });
};
for (const id of ids) {
  await p.goto(srv.base + 'app/#/' + id); await p.waitForTimeout(1600);
  const f = p.frames().find(x => x !== p.mainFrame() && x.url().includes('/' + id + '/')); if (!f) { console.log('  skip ' + id + ' (no frame)'); continue; }
  let toolBad = 0;
  for (const mode of ['page', 'overlays']) {
    if (mode === 'overlays') { await f.evaluate(FORCE).catch(() => {}); await p.waitForTimeout(1600); }
    const res = await f.evaluate(SCAN).catch(e => [{ t: 'scan error ' + e.message, ratio: 0 }]);
    if (res.length) { toolBad += res.length; failed += res.length; console.log(`  FAIL ${id} (${mode}) ${res.length} low-contrast text`); res.slice(0, 6).forEach(r => console.log(`       ${r.ratio}:1  "${r.t}"  ${r.sel}  ${r.fg} on ${r.bg}`)); }
  }
  if (!toolBad) console.log('  PASS ' + id);
}
await b.close(); srv.close && srv.close();
console.log(failed ? `\n${failed} low-contrast spots` : 'PASS: all text is readable');
process.exit(failed ? 1 : 0);
