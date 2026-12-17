#!/usr/bin/env node
/* Static SEO / AI-search checks for the generated website pages. Fails on: missing or over-long title/description,
   not exactly one <h1>, missing canonical, invalid JSON-LD, broken internal links, tools missing from sitemap / llms.txt. */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '..'), BASE = 'https://eynop.com';
const errs = []; const fail = (m) => errs.push(m);
const pages = ['index.html', 'features/index.html', 'about/index.html', 'privacy/index.html', 'security/index.html', 'tools/index.html', 'faq/index.html', 'sitemap/index.html', 'eynop-flow/index.html', 'eynop-alarm-reminders/index.html', 'eynop-skip/index.html'];
const w = {}; new Function('window', fs.readFileSync(path.join(root, 'app/tools.js'), 'utf8'))(w);
const local = w.HEY_TOOLS.filter((t) => !t.external && !t.appOnly);
local.forEach((t) => pages.push(`tools/${t.id}/index.html`));
const titles = new Map(), descs = new Map();
for (const p of pages) {
  const f = path.join(root, p); if (!fs.existsSync(f)) { fail(p + ' is missing'); continue; }
  const h = fs.readFileSync(f, 'utf8');
  const title = (h.match(/<title>([^<]*)<\/title>/) || [])[1] || '', desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  if (!title || title.length > 75) fail(`${p}: title missing or longer than 75 characters (${title.length})`);
  if (desc.length < 50 || desc.length > 320) fail(`${p}: description should be 50-320 characters (${desc.length})`);
  if (titles.has(title)) fail(`${p}: duplicate title with ${titles.get(title)}`); titles.set(title, p);
  if (descs.has(desc)) fail(`${p}: duplicate description with ${descs.get(desc)}`); descs.set(desc, p);
  if ((h.match(/<h1[ >]/g) || []).length !== 1) fail(`${p}: needs exactly one <h1>`);
  const can = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const want = BASE + '/' + p.replace(/index\.html$/, '');
  if (can !== want) fail(`${p}: canonical is ${can}, expected ${want}`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { fail(`${p}: invalid JSON-LD (${e.message})`); } }
  if (!/<script type="application\/ld\+json">/.test(h)) fail(`${p}: no JSON-LD`);
  for (const m of h.matchAll(/<(?:a|link|img|script)\b[^>]*?(?:href|src)="([^"#?]+)(?:[#?][^"]*)?"/g)) {
    const u = m[1]; if (/^(https?:|mailto:|data:|tel:|\/\/)/.test(u)) continue;
    const t = path.resolve(path.dirname(f), u); const ok = fs.existsSync(t) && (fs.statSync(t).isFile() || fs.existsSync(path.join(t, 'index.html')));
    if (!ok) fail(`${p}: broken link ${u}`);
  }
}
const sm = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8'), ll = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
for (const t of local) {
  if (!sm.includes(`<loc>${BASE}/tools/${t.id}/</loc>`)) fail(`sitemap.xml lacks tools/${t.id}/`);
  if (!ll.includes(`${BASE}/tools/${t.id}/`)) fail(`llms.txt lacks ${t.id}`);
}
const rb = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
if (!/Sitemap: https:\/\/eynop\.com\/sitemap\.xml/.test(rb)) fail('robots.txt lacks the Sitemap line');
if (/Disallow: \/\s*$/m.test(rb)) fail('robots.txt blocks the whole site');
if (errs.length) { console.error('SEO check failed:\n - ' + errs.slice(0, 40).join('\n - ')); process.exit(1); }
console.log(`SEO check passed: ${pages.length} pages, ${local.length} tools in sitemap and llms.txt`);
