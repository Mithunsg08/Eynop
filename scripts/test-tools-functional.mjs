#!/usr/bin/env node
// Functional test of every tool: does the tool do its actual job? Each tool has one or more small scenarios in
// scripts/functional/*.mjs (a default export: array of { tool, name, run(page, h) }). `run` throws to fail.
// Opens the public page of the tool (website mode) at 390x800 with fake camera/mic and a seeded clipboard.
// Usage: NODE_PATH=$(npm root -g):/opt/npm-tools/node_modules node scripts/test-tools-functional.mjs [toolId ...]
// Writes test-results/functional.json (used by scripts/make-test-report.mjs). Exit 1 on any failure.
import fs from 'node:fs';
import path from 'node:path';
import { chromium, webTools, startServer, root } from './_test-lib.mjs';
const only = process.argv.slice(2);
const dir = path.join(root, 'scripts/functional');
const scenarios = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.mjs')).sort()) scenarios.push(...(await import('./functional/' + f)).default);
const tools = webTools().map(t => t.id);
const srv = await startServer();
const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const results = []; let failed = 0;
const h = {
  /** assert */ ok(c, m) { if (!c) throw new Error(m || 'assertion failed'); },
  /** text of the page */ text: p => p.evaluate(() => document.body.innerText),
  wait: (p, ms = 300) => p.waitForTimeout(ms),
};
for (const sc of scenarios) {
  if (only.length && !only.includes(sc.tool)) continue;
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: 'block', acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write', 'camera', 'microphone'] });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const t0 = Date.now(); let err = '';
  try {
    await p.goto(srv.base + sc.tool + '/', { waitUntil: 'load' }); await p.waitForTimeout(400);
    await Promise.race([sc.run(p, h, srv.base), new Promise((_, rej) => setTimeout(() => rej(new Error('timed out after 25 s')), 25000))]);
    const real = errs.filter(e => !(sc.allowErrors || []).some(r => r.test(e)) && !/tailwind is not defined/.test(e));
    if (real.length) throw new Error('page error: ' + real[0]);
  } catch (e) { err = String(e.message || e).split('\n')[0].slice(0, 300); }
  results.push({ tool: sc.tool, name: sc.name, ok: !err, error: err, ms: Date.now() - t0 });
  console.log((err ? '  FAIL ' : '  PASS ') + sc.tool.padEnd(24) + sc.name + (err ? '\n       ' + err : ''));
  if (err) failed++;
  await ctx.close();
}
const covered = new Set(scenarios.map(s => s.tool));
const missing = tools.filter(t => !covered.has(t));
if (!only.length && missing.length) console.log('  NOTE no functional scenario yet (generic checks only): ' + missing.join(', '));
fs.mkdirSync(path.join(root, 'test-results'), { recursive: true });
fs.writeFileSync(path.join(root, 'test-results/functional.json'), JSON.stringify({ at: new Date().toISOString(), results, missing }, null, 1));
await b.close(); srv.close && srv.close();
console.log(failed ? `\n${failed} functional problem(s)` : `\nPASS: ${results.length} scenarios across ${new Set(results.map(r => r.tool)).size} tools`);
process.exit(failed ? 1 : 0);
