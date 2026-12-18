#!/usr/bin/env node
/* IndexNow: tells Bing, Yandex and other IndexNow search engines which Eynop pages changed.
   The key is public by design: the same text is served at https://eynop.com/<key>.txt so engines can verify ownership.
   Usage: node scripts/indexnow.mjs            submit every URL in sitemap.xml
          node scripts/indexnow.mjs --dry-run  print the request without sending it */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'eynop.com';
const keyFile = fs.readdirSync(root).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) { console.error('No IndexNow key file (<32 hex>.txt) in the repository root.'); process.exit(1); }
const key = keyFile.replace('.txt', '');
if (fs.readFileSync(path.join(root, keyFile), 'utf8').trim() !== key) { console.error('Key file content does not match its name.'); process.exit(1); }
const urls = [...fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const body = { host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList: urls };
if (process.argv.includes('--dry-run')) { console.log(JSON.stringify({ ...body, urlList: urls.length + ' urls' }, null, 2)); process.exit(0); }
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
console.log('IndexNow responded', r.status, r.statusText, '(200 or 202 means accepted)');
process.exit(r.status === 200 || r.status === 202 ? 0 : 1);
