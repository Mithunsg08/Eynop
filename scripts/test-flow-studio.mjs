#!/usr/bin/env node
// Flow Studio: choose ready-made flows, run one with a progress bar, carry text to the next tool, skip steps by "when" rule,
// set a reminder, open a start link. Runs the real app shell in a browser (not a phone).
// Usage: NODE_PATH=$(npm root -g):/opt/npm-tools/node_modules node scripts/test-flow-studio.mjs
import { chromium, startServer } from './_test-lib.mjs';
const srv = await startServer(); const b = await chromium.launch(); let failed = 0;
const ok = (c, m) => { console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) failed++; };
const ctx = await b.newContext({ viewport: { width: 430, height: 900 }, serviceWorkers: 'block' });
await ctx.addInitScript(() => { localStorage.setItem('eynop.onboarded.v1', 'true'); });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
const boot = async (url) => { await p.goto(url); await p.waitForTimeout(1300); await p.click('#hs-nopw', { timeout: 1500 }).then(() => p.waitForTimeout(700), () => {}); };
const frame = (part) => p.frames().filter(f => f.url().includes(part)).pop();
await boot(srv.base + 'app/');
ok(await p.$$eval('#flowRow .fs-mini b', e => e.map(x => x.textContent)).then(a => a.includes('Choose your flows')), 'a new user sees "Choose your flows", not a wall of flows');
await p.click('#flowOpen');
ok(await p.$eval('#fsBody .fs-seg button[aria-pressed=true]', e => e.textContent) === 'Browse', 'Studio opens on Browse when nothing is chosen');
await p.click('#fsBody .fs-card:has-text("Study Mode") button:has-text("Add to My flows")');
await p.click('#fsBody .fs-seg button:has-text("My flows")');
let mine = await p.$$eval('#fsBody .fs-card .fs-mt b', e => e.map(x => x.textContent));
ok(mine.length === 1 && mine[0] === 'Study Mode', 'only the chosen flow shows in My flows: ' + mine.join(','));
await p.click('#fsBody .fs-card:has-text("Study Mode") button:has-text("Preview")'); await p.click('button:has-text("Begin")'); await p.waitForTimeout(2000);
const n = frame('notes-to-do-list'); await n.click('#empty-note'); await n.fill('#note-title', 'Biology'); await n.fill('#note-body', 'Cells are the basic unit of life.');
await p.click('#fbNext'); await p.waitForTimeout(2500);
const m = frame('markdown-editor');
ok(await m.evaluate(() => document.querySelector('#src').value) === 'Biology\n\nCells are the basic unit of life.', 'text written in Notes is carried into Markdown Editor');
ok(await p.$$eval('#fbDots i', e => e.map(x => x.className)).then(a => a[0] === 'done' && a[1] === 'now'), 'progress shows step 1 done and step 2 current');
await p.click('.fb-x'); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(400);
await p.evaluate(() => { localStorage.setItem('eynop.flows.mine.v1', JSON.stringify([{ id: 'ucond', name: 'Cond', steps: [{ t: 'habit-tracker', n: 'a', c: '' }, { t: 'alarm-clock', n: 'b', c: 'weekdays' }, { t: 'breathing', n: 'c', c: 'weekends' }, { t: 'focus-timer', n: 'd', c: '' }] }])); });
await boot(srv.base + 'app/#/');
await p.click('#flowOpen'); await p.click('#fsBody .fs-card:has-text("Cond") button:has-text("Preview")');
const wkday = new Date().getDay() >= 1 && new Date().getDay() <= 5;
await p.click('button:has-text("Begin")'); await p.waitForTimeout(1800);
const total = await p.evaluate(() => JSON.parse(localStorage.getItem('eynop.flows.active.v1')).steps.length);
ok(total === 3, 'a step whose "when" rule does not match today is skipped (' + (wkday ? 'weekday' : 'weekend') + ': ' + total + ' of 4 steps run)');
await p.click('.fb-x'); await p.evaluate(() => { location.hash = '#/'; });
await p.click('#flowOpen'); await p.click('#fsBody .fs-card:has-text("Cond") button:has-text("Remind")');
await p.fill('#scTime', '08:15'); await p.click('button:has-text("Save reminder")'); await p.waitForTimeout(400);
ok(await p.evaluate(() => JSON.parse(localStorage.getItem('eynop.flows.sched.v1')).ucond.time) === '08:15', 'a flow reminder is saved');
await boot(srv.base + 'app/#/flows/start/bill-splitting');
ok(/Bill Splitting/.test(await p.innerText('#fsBody')), 'a start link opens the flow preview');
ok(errs.length === 0, 'no page errors ' + errs.join('|'));
await b.close(); srv.close();
console.log(failed ? 'flow studio checks FAILED' : 'flow studio checks passed'); process.exit(failed ? 1 : 0);
