#!/usr/bin/env node
// Emulsion on a phone: the picture stays on screen while a tool panel is open; fonts/shapes/photos can Add or Replace.
// Usage: NODE_PATH=$(npm root -g):/opt/npm-tools/node_modules node scripts/test-emulsion-phone.mjs [--shots dir]
import { chromium, startServer } from './_test-lib.mjs';
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : '';
const srv = await startServer(); const b = await chromium.launch(); let failed = 0;
const ok = (c, m) => { console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) failed++; };
const ctx = await b.newContext({ viewport: { width: 393, height: 800 }, serviceWorkers: 'block' });
await ctx.addInitScript(() => { localStorage.setItem('heytools.onboarded.v1', 'true'); });
const q = await ctx.newPage(); const errs = []; q.on('pageerror', e => errs.push(e.message));
await q.goto(srv.base + 'app/');
await q.waitForSelector('#hs-pw', { timeout: 4000 }).then(async () => { await q.fill('#hs-pw', 'correct-horse-9'); await q.fill('#hs-pw2', 'correct-horse-9'); await q.click('#hs-go'); }).catch(() => {});
await q.waitForTimeout(800);
await q.goto(srv.base + 'app/#/emulsion'); await q.waitForTimeout(3000);
const f = q.frames().find(x => x !== q.mainFrame() && /emulsion/.test(x.url()));
const vis = async () => f.evaluate(() => { const r = document.querySelector('#imgStage').getBoundingClientRect(), c = document.querySelector('#c').getBoundingClientRect(); return { sh: r.height, ch: c.height, top: c.top, bottom: c.bottom, vh: innerHeight, sw: r.width }; });
let v = await vis();
ok(v.sh >= 200 && v.ch > 60 && v.bottom <= v.vh, `picture visible on load (stage ${Math.round(v.sh)}px, picture ${Math.round(v.ch)}px)`);
await f.click('#rail [data-pane="txt"]'); await f.waitForTimeout(300);
v = await vis(); ok(v.sh >= 200 && v.bottom <= v.vh, `picture still visible with Text panel open (stage ${Math.round(v.sh)}px)`);
ok(await f.evaluate(() => !document.querySelector('#addMode').hidden), 'Add / Replace bar shows on the Text panel');
// add a font -> text selected -> next font REPLACES it
await f.click('#fontList [data-f="2"]'); await f.waitForTimeout(300);
const n1 = await f.evaluate(() => __emu.canvas.getObjects().filter(o => o.type === 'textbox').length);
ok(n1 === 1, 'first font tap adds one text');
ok(await f.evaluate(() => document.querySelector('#addMode [data-am="rep"]').getAttribute('aria-pressed') === 'true'), 'Replace is now the active mode');
const fam1 = await f.evaluate(() => __emu.canvas.getObjects().find(o => o.type === 'textbox').fontFamily);
await f.click('#fontList [data-f="5"]'); await f.waitForTimeout(400);
const r = await f.evaluate(() => { const t = __emu.canvas.getObjects().filter(o => o.type === 'textbox'); return { n: t.length, fam: t[0] && t[0].fontFamily }; });
ok(r.n === 1 && r.fam !== fam1, `second font tap replaced the font on the same text (${fam1} -> ${r.fam})`);
await f.click('#addMode [data-am="add"]'); await f.click('#fontList [data-f="7"]'); await f.waitForTimeout(300);
ok(await f.evaluate(() => __emu.canvas.getObjects().filter(o => o.type === 'textbox').length) === 2, '"Add new" then a font adds a second text');
// shapes: select a shape, replace
await f.click('#rail [data-pane="shp"]'); await f.evaluate(() => __emu.canvas.discardActiveObject()); await f.waitForTimeout(200);
await f.click('#shpGrid [data-sh="rect"]'); await f.waitForTimeout(200);
await f.click('#shpGrid [data-sh="circle"]'); await f.waitForTimeout(300);
const sh = await f.evaluate(() => __emu.canvas.getObjects().filter(o => !['textbox', 'image'].includes(o.type) && o.name !== 'Backdrop').map(o => o.name));
ok(sh.length === 1 && sh[0] === 'Circle', 'a shape tap replaced the selected square with a circle: ' + sh.join());
// backdrop: replace vs add as layer
await f.click('#rail [data-pane="bgd"]'); await f.waitForTimeout(200);
await f.click('#gradGrid [data-g="1"]'); await f.waitForTimeout(200);
ok(await f.evaluate(() => __emu.canvas.getObjects().filter(o => o.name === 'Backdrop').length === 1 && !__emu.canvas.getObjects().some(o => o.name === 'Fill layer')), 'backdrop tap replaces the backdrop (no extra layer)');
await f.click('#addMode [data-am="add"]'); await f.click('#gradGrid [data-g="2"]'); await f.waitForTimeout(200);
ok(await f.evaluate(() => __emu.canvas.getObjects().some(o => o.name === 'Fill layer')), '"Add as layer" adds a fill layer');
// edit sheet
await f.click('#rail [data-pane="edit"]'); await f.waitForTimeout(300);
v = await vis(); ok(v.sh >= 200 && v.bottom <= v.vh && await f.evaluate(() => document.querySelector('#imgRight').offsetHeight > 40), 'Edit panel opens below the picture; picture still visible');
if (shots) { await q.screenshot({ path: shots + '/emu-edit.png' }); }
await f.click('#rail [data-pane="txt"]'); if (shots) await q.screenshot({ path: shots + '/emu-text.png' });
// video
await f.click('#tabVid'); await f.waitForTimeout(500);
const vv = await f.evaluate(() => { const r = document.querySelector('#vStage').getBoundingClientRect(); return { h: r.height, b: r.bottom, vh: innerHeight, tabs: !!document.querySelector('#vTabs') && getComputedStyle(document.querySelector('#vTabs')).display !== 'none' }; });
ok(vv.h >= 150 && vv.b <= vv.vh && vv.tabs, `video preview stays visible (${Math.round(vv.h)}px) with Media / Timeline / Clip settings tabs`);
await f.click('#vTabs [data-vs="tl"]'); await f.waitForTimeout(200);
ok(await f.evaluate(() => getComputedStyle(document.querySelector('#tl')).display !== 'none'), 'Timeline tab shows the timeline');
if (shots) await q.screenshot({ path: shots + '/emu-video.png' });
ok(errs.length === 0, 'no page errors ' + errs.join('|'));
await b.close(); srv.close();
console.log(failed ? failed + ' FAILED' : 'emulsion phone checks passed'); process.exit(failed ? 1 : 0);
