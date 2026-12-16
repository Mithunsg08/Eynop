// Flashlight: screen-light colours really apply; with the Android bridge the light is handed to the background
// service and is NOT switched off when the page is hidden. (The service itself is native and cannot run here.)
import { chromium, startServer } from './_test-lib.mjs';
const srv = await startServer(); const b = await chromium.launch(); let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const open = async (mock) => {
  const ctx = await b.newContext(); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  if (mock) await pg.addInitScript(() => { window.__c = []; window.HeyNative = { hasFlash: true, flashOn: m => { __c.push('on:' + m); return Promise.resolve(); }, flashOff: () => { __c.push('off'); return Promise.resolve(); }, flashStatus: () => Promise.resolve({ lit: false, shortcut: false }), flashShortcut: e => { __c.push('sc:' + e); return Promise.resolve(); } }; });
  await pg.goto(srv.base + 'flashlight/'); return { pg, errs };
};
{ const { pg, errs } = await open(false);
  await pg.click('[data-m=screen]');
  for (const [n, rgb] of [['Red', 'rgb(255, 59, 48)'], ['Green', 'rgb(52, 199, 89)'], ['Blue', 'rgb(77, 163, 255)']]) {
    await pg.evaluate(x => document.querySelector('.sw[aria-label=' + x + ']').click(), n); if (n === 'Red') { await pg.click('#pw'); await pg.waitForTimeout(300); }
    const c = await pg.evaluate(() => getComputedStyle(document.getElementById('scr')).backgroundColor);
    ok(c === rgb, 'screen light ' + n + ' = ' + c);
  }
  const sw = await pg.evaluate(() => getComputedStyle(document.querySelector('.sw[aria-label=Blue]')).backgroundColor);
  ok(sw === 'rgb(77, 163, 255)', 'swatch keeps its own colour (' + sw + ')'); ok(!errs.length, 'no page errors'); }
{ const { pg, errs } = await open(true);
  ok(await pg.isVisible('#short'), 'power-button shortcut option shown in the app');
  await pg.click('#pw'); await pg.waitForTimeout(100);
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await pg.waitForTimeout(100);
  let c = await pg.evaluate(() => __c); ok(c.join() === 'on:torch', 'torch handed to the service and kept when app is hidden: ' + c);
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); });
  await pg.click('#pw'); await pg.waitForTimeout(100); c = await pg.evaluate(() => __c); ok(c.join() === 'on:torch,off', 'off reaches the service');
  await pg.click('#short'); c = await pg.evaluate(() => __c); ok(c.includes('sc:true'), 'shortcut toggle reaches the service'); ok(!errs.length, 'no page errors ' + errs); }
await b.close(); srv.close(); process.exit(bad ? 1 : 0);
