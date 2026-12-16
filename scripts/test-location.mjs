#!/usr/bin/env node
// Geo Camera "Refresh location" + accuracy, and Earth Zipcode PIN accuracy, with a faked GPS and faked geocoders (no network needed).
import { chromium, startServer } from './_test-lib.mjs';
const srv = await startServer(); const b = await chromium.launch(); let failed = 0;
const ok = (c, m) => { console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) failed++; };
const mock = () => {
  let n = 0; window.__fixes = 0;
  const fix = acc => ({ coords: { latitude: 12.9716, longitude: 77.5946, accuracy: acc, altitude: 900 }, timestamp: Date.now() });
  navigator.geolocation.watchPosition = (ok) => { const id = ++n; setTimeout(() => { window.__fixes++; ok(fix(80)); }, 50); setTimeout(() => ok(fix(9)), 250); return id; };
  navigator.geolocation.clearWatch = () => {};
  navigator.geolocation.getCurrentPosition = ok => ok(fix(12));
  const real = window.fetch.bind(window);
  window.fetch = (u, o) => {
    u = String(u); const j = d => Promise.resolve(new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json' } }));
    if (u.includes('nominatim') && u.includes('reverse')) return j({ display_name: 'x', address: { road: 'MG Road', city: 'Bengaluru', state: 'Karnataka', postcode: '560 001x', country: 'India', country_code: 'in' } });
    if (u.includes('nominatim') && u.includes('search')) return j([{ lat: '12.9716', lon: '77.5946', display_name: 'MG Road, Bengaluru', address: { postcode: '560001', city: 'Bengaluru', state: 'Karnataka', country: 'India', country_code: 'in' } }]);
    if (u.includes('bigdatacloud')) return j({ postcode: '560001', locality: 'Bengaluru', principalSubdivision: 'Karnataka', countryName: 'India', countryCode: 'IN' });
    if (u.includes('photon')) return j({ features: [{ properties: { postcode: '560001' } }] });
    if (/open-meteo|timeapi|worldtime/.test(u)) return Promise.reject(new Error('off'));
    return real(u, o);
  };
};
const ctx = await b.newContext({ viewport: { width: 393, height: 800 }, serviceWorkers: 'block', permissions: ['geolocation'], geolocation: { latitude: 12.9716, longitude: 77.5946 } });
await ctx.addInitScript(() => { localStorage.setItem('eynop.onboarded.v1', 'true'); localStorage.setItem('eynop.perm.geo-camera', '1'); localStorage.setItem('eynop.perm.earth-zipcode', '1'); });
await ctx.addInitScript(mock);
const p = await ctx.newPage();
p.on('pageerror', e => { console.log('  pageerror', e.message); });
// ---- Geo Camera
await p.goto(srv.base + 'geo-camera/'); await p.waitForTimeout(1500);
ok(await p.isVisible('#gpsRefresh'), 'Geo Camera shows a Refresh location button');
await p.click('#gpsRefresh'); await p.waitForTimeout(1500);
const t = await p.textContent('#toast'); ok(/accuracy ±9 m \(good\)/.test(t), 'refresh reports accuracy: ' + t);
ok(/GPS ±9 m/.test(await p.textContent('#gpsTxt')), 'chip shows ±9 m after refresh');
await p.waitForTimeout(1500);
const addr = await p.evaluate(() => (window.__gcGeo() || {en:{addr:'n/a'}}).en.addr);
console.log('   address:', addr);
ok(/560001/.test(addr) && !/560 001x/.test(addr), 'address carries the verified 6-digit PIN');
ok(await p.isEnabled('#gpsRefresh'), 'button is ready again after refreshing');
// ---- Earth Zipcode
await p.goto(srv.base + 'earth-zipcode/'); await p.waitForTimeout(1500);
await p.evaluate(() => document.getElementById('gps-btn').click()); await p.waitForTimeout(4500);
const z = await p.evaluate(() => document.body.innerText + ' ' + document.getElementById('loc-acc').textContent + ' ' + document.getElementById('loc-src').textContent);
console.log('   acc/src:', await p.evaluate(() => document.getElementById('loc-acc').textContent + ' | ' + document.getElementById('loc-src').textContent));
ok(/560001/.test(z), 'live location shows PIN 560001');
ok(/±\s?\d+/.test(z), 'live location shows GPS accuracy');
await p.fill('#search-input', 'MG Road Bengaluru'); await p.evaluate(() => document.getElementById('search-btn').click()); await p.waitForTimeout(3500);
ok(/560001/.test(await p.evaluate(() => document.body.innerText)), 'search shows PIN 560001');
await b.close(); process.exit(failed ? 1 : 0);
