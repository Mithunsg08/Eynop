#!/usr/bin/env node
// Markdown Editor: columns line up, the visual side writes Markdown back, pasted rich text becomes Markdown.
// Site bar: shows on the website, hidden inside the app shell.
// Usage: NODE_PATH=$(npm root -g):/opt/npm-tools/node_modules node scripts/test-markdown-twoway.mjs
import { chromium, startServer } from './_test-lib.mjs';
const srv = await startServer(); const b = await chromium.launch(); let failed = 0;
const ok = (c, m) => { console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) failed++; };
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(srv.base + 'markdown-editor/'); await p.waitForTimeout(600);
await p.fill('#src', '# Title\n\nSome **bold** and *it* text.\n\n- one\n- two\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n\n' + 'x'.repeat(300) + '\n\n```\nlong code line ' + 'y'.repeat(300) + '\n```\n');
await p.waitForTimeout(300);
const w = await p.evaluate(() => [document.querySelector('#cw').offsetWidth, document.querySelector('#cp').offsetWidth]);
ok(Math.abs(w[0] - w[1]) < 4 && w[0] > 400, `Markdown and Visual columns are equal width (${w})`);
ok(await p.evaluate(() => !!document.querySelector('#pv table') && !!document.querySelector('#pv h1')), 'tables and headings render');
// edit on the visual side -> markdown follows
await p.fill('#src', '# Hi\n\nplain');
await p.click('#pv p'); await p.keyboard.press('End'); await p.keyboard.type(' more');
await p.evaluate(() => { const r = document.createRange(), pv = document.querySelector('#pv p'); r.selectNodeContents(pv); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
await p.click('#tb [data-i="0"]'); await p.waitForTimeout(200);
const md1 = await p.inputValue('#src');
ok(/\*\*plain more\*\*/.test(md1), 'Bold applied on the visual side becomes **bold** in Markdown: ' + JSON.stringify(md1));
// rich html paste into the markdown box
await p.fill('#src', '');
await p.evaluate(() => { const ta = document.querySelector('#src'); ta.focus(); const dt = new DataTransfer(); dt.setData('text/html', '<h2>Plan</h2><p>Use <b>bold</b>, <i>italic</i> and <a href="https://example.com">a link</a>.</p><ul><li>one</li><li>two</li></ul><table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table>'); dt.setData('text/plain', 'Plan'); ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); });
await p.waitForTimeout(200);
const md2 = await p.inputValue('#src');
ok(/## Plan/.test(md2) && /\*\*bold\*\*/.test(md2) && /\*italic\*/.test(md2) && /\[a link\]\(https:\/\/example\.com\)/.test(md2) && /- one\n- two/.test(md2) && /\| A \| B \|/.test(md2), 'pasted formatted text became Markdown: ' + JSON.stringify(md2));
// round trip
await p.fill('#src', '## Round\n\n1. a\n2. b\n\n> quote\n\n`code` and ~~gone~~\n'); await p.waitForTimeout(200);
await p.click('#pv h2'); await p.keyboard.press('End'); await p.keyboard.type('!'); await p.waitForTimeout(200);
const md3 = await p.inputValue('#src');
ok(/## Round!/.test(md3) && /1\. a\n2\. b/.test(md3) && /> quote/.test(md3) && /`code` and ~~gone~~/.test(md3), 'round trip keeps headings, lists, quotes, code: ' + JSON.stringify(md3));
// site bar
ok(await p.evaluate(() => { const n = document.querySelector('#hey-nav'); return !!n && [...n.querySelectorAll('a')].some(a => /\/$/.test(a.getAttribute('href')) || a.getAttribute('href').endsWith('../')) && n.querySelectorAll('a').length >= 5; }), 'site bar with Home / All tools / Open web app shows on the website');
const hrefs = await p.$$eval('#hey-nav a', a => a.map(x => new URL(x.href).pathname));
ok(hrefs[0] === '/' && hrefs.some(h => h === '/app/') , 'bar links go to home and the app: ' + hrefs.join(' '));
// not inside the app shell
const c2 = await b.newContext({ viewport: { width: 393, height: 800 }, serviceWorkers: 'block' });
await c2.addInitScript(() => { localStorage.setItem('heytools.onboarded.v1', 'true'); });
const q = await c2.newPage();
await q.goto(srv.base + 'app/'); await q.waitForSelector('#hs-pw', { timeout: 4000 }).then(async () => { await q.fill('#hs-pw', 'correct-horse-9'); await q.fill('#hs-pw2', 'correct-horse-9'); await q.click('#hs-go'); }).catch(() => {});
await q.waitForTimeout(800); await q.goto(srv.base + 'app/#/markdown-editor'); await q.waitForTimeout(2500);
const fr = q.frames().find(x => x !== q.mainFrame() && /markdown-editor/.test(x.url()));
ok(!!fr && await fr.evaluate(() => !document.querySelector('#hey-nav')), 'no site bar inside the app');
ok(errs.length === 0, 'no page errors ' + errs.join('|'));
await p.screenshot({ path: '/tmp/claude-0/shots/md.png' });
await b.close(); srv.close();
console.log(failed ? failed + ' FAILED' : 'markdown two-way checks passed'); process.exit(failed ? 1 : 0);
