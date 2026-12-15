#!/usr/bin/env node
// Music Player on a phone: the library button opens the panel, typing in Search keeps it open and finds songs already in the library.
import { chromium, startServer } from './_test-lib.mjs';
const srv = await startServer(); const b = await chromium.launch(); let failed = 0;
const ok = (c, m) => { console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) failed++; };
const ctx = await b.newContext({ viewport: { width: 393, height: 800 }, serviceWorkers: 'block' });
await ctx.addInitScript(() => { localStorage.setItem('heytools.onboarded.v1', 'true'); localStorage.setItem('heytools.perm.music-player', '1'); });
const p = await ctx.newPage();
await p.goto(srv.base + 'app/'); await p.waitForSelector('#hs-pw', { timeout: 4000 }).then(async () => { await p.fill('#hs-pw', 'correct-horse-9'); await p.fill('#hs-pw2', 'correct-horse-9'); await p.click('#hs-go'); await p.waitForTimeout(1500); }).catch(() => {});
await p.goto(srv.base + 'app/#/music-player'); await p.waitForTimeout(2500);
const f = p.frames().find(x => x !== p.mainFrame() && x.url().includes('/music-player/'));
const open = () => f.evaluate(() => document.body.classList.contains('open'));
ok(!(await f.isVisible('#bFocus')), 'the confusing show/hide button is hidden on phones');
await f.click('#bPanel'); await p.waitForTimeout(400); ok(await open(), 'library button opens the panel');
await f.evaluate(() => [...document.querySelectorAll('button')].find(x => /Try the demo/i.test(x.textContent))?.click()); await p.waitForTimeout(1200);
await f.click('.tab[data-tab="search"]'); await p.setViewportSize({ width: 393, height: 480 }); await p.waitForTimeout(300);
await f.click('#sQ'); await p.keyboard.type('amb'); await p.waitForTimeout(700);
ok(await open(), 'panel stays open while typing a search');
ok(/Ambient/i.test(await f.evaluate(() => document.querySelector('#sList').innerText)), 'typing finds songs already in the library');
await f.press('#sQ', 'Enter'); await p.waitForTimeout(1200);
ok(await open(), 'panel stays open after pressing Search');
await b.close(); process.exit(failed ? 1 : 0);
