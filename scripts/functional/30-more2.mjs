// More scenarios. See scripts/test-tools-functional.mjs.
const png = () => Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8Dwn4EIwDiqkL4KAEqPCP+9fWV6AAAAAElFTkSuQmCC', 'base64');
export default [
  { tool: 'document-scanner', name: 'adding a photo auto-crops it and the export step shows it', async run(p, h) {
    await p.setInputFiles('#fGal', { name: 'page.jpg', mimeType: 'image/jpeg', buffer: png() }); await h.wait(p, 500);
    await p.click('#bDone'); await h.wait(p, 400);
    h.ok(await p.isVisible('#p3'), 'export step (#p3) not shown after adding a page');
    h.ok((await p.$$('#grid li')).length === 1, 'the page thumbnail grid does not list the added page');
    await p.fill('#fname', 'Test Scan');
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 10000 }), p.click('#bPdf')]);
    h.ok(/Test Scan\.pdf/.test(dl.suggestedFilename()), 'PDF filename did not use the name field: ' + dl.suggestedFilename());
  } },
  { tool: 'image-to-pdf-converter', name: 'converting an image downloads a PDF', async run(p, h) {
    const dlPromise = p.waitForEvent('download', { timeout: 15000 }).catch(() => null);
    await p.setInputFiles('#inp', { name: 't.png', mimeType: 'image/png', buffer: png() }); await h.wait(p, 400);
    const fmtBtn = p.locator('#fm button', { hasText: /pdf/i }).first();
    if (await fmtBtn.count()) await fmtBtn.click();
    const dl = await dlPromise;
    h.ok(dl && /\.pdf$/i.test(dl.suggestedFilename()), 'no PDF download after converting an image: ' + (dl ? dl.suggestedFilename() : 'none'));
  } },
  { tool: 'notes-to-do-list', name: 'adding a task shows it in the To Do list', async run(p, h) {
    await p.click('#tab-todo'); await h.wait(p, 300);
    await p.fill('#todo-input', 'Buy milk'); await p.click('#todo-form button[type=submit]'); await h.wait(p, 400);
    h.ok(/Buy milk/.test(await h.text(p)), 'task not listed after adding it');
  } },
  { tool: 'countdown-timers', name: 'starting a timer adds it to the list and it counts down', async run(p, h) {
    await p.fill('#lb', 'Tea'); await p.fill('#mm', '1'); await p.fill('#ss', '0'); await p.click('#add'); await h.wait(p, 300);
    h.ok(/Tea/.test(await h.text(p)), 'timer not added to the list');
    const t0 = await p.textContent('[data-t]'); await h.wait(p, 1500);
    const t1 = await p.textContent('[data-t]');
    h.ok(t0 !== t1, 'timer display did not change after 1.5s: stuck at ' + t0);
  } },
];
