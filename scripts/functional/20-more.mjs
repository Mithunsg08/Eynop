// More scenarios. See scripts/test-tools-functional.mjs.
const png = () => Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8Dwn4EIwDiqkL4KAEqPCP+9fWV6AAAAAElFTkSuQmCC', 'base64');
export default [
  { tool: 'tally-counter', name: 'tapping counts up, undo and reset work', async run(p, h) {
    for (let i = 0; i < 3; i++) await p.click('#tap');
    h.ok(/\b3\b/.test(await p.textContent('#tap')), 'count is not 3: ' + await p.textContent('#tap'));
    await p.click('#minus'); h.ok(/\b2\b/.test(await p.textContent('#tap')), 'minus did not give 2');
    p.once('dialog', d => d.accept()); await p.click('#reset'); await h.wait(p, 300);
    h.ok(/\b0\b/.test(await p.textContent('#tap')), 'reset did not give 0');
  } },
  { tool: 'markdown-editor', name: 'Markdown renders and Visual edits return Markdown', async run(p, h) {
    await p.setViewportSize({ width: 1100, height: 800 });
    await p.fill('#src', '# Title\n\n**bold** text'); await h.wait(p, 300);
    h.ok(await p.evaluate(() => !!document.querySelector('#pv h1') && !!document.querySelector('#pv strong,#pv b')), 'not rendered');
    await p.evaluate(() => document.querySelector('#pv h1').scrollIntoView({ block: 'center' })); await p.click('#pv h1', { force: true }); await p.keyboard.press('End'); await p.keyboard.type('!'); await h.wait(p, 300);
    h.ok(/# Title!/.test(await p.inputValue('#src')), 'edit on the visual side did not reach the Markdown');
  } },
  { tool: 'color-picker', name: 'hex converts to rgb and hsl', async run(p, h) {
    await p.fill('#hex', '#ff0000'); await p.dispatchEvent('#hex', 'change'); await h.wait(p, 300);
    h.ok(/255\D+0\D+0/.test(await p.inputValue('#rgb')), 'rgb: ' + await p.inputValue('#rgb'));
    h.ok(/0\D+100%?\D+50/.test(await p.inputValue('#hsl')), 'hsl: ' + await p.inputValue('#hsl'));
  } },
  { tool: 'barcode-generate', name: 'a QR code and a barcode are drawn', async run(p, h) {
    await p.fill('#qtext', 'https://eynop.com'); await h.wait(p, 600);
    h.ok(await p.evaluate(() => [...document.querySelectorAll('canvas,svg')].some(c => c.getBoundingClientRect().width > 80 && c.getBoundingClientRect().height > 80)), 'no QR drawn');
    await p.click('#t-bc'); await p.fill('#bv', '123456789012'); await h.wait(p, 600);
    h.ok(await p.evaluate(() => [...document.querySelectorAll('canvas,svg')].filter(c => c.getBoundingClientRect().width > 80).length >= 1), 'no barcode drawn');
  } },
  { tool: 'spin-wheel', name: 'spinning picks one of the options', async run(p, h) {
    await p.fill('#ops', 'Alpha\nBeta'); await h.wait(p, 300);
    await p.click('#spin'); await h.wait(p, 7000);
    h.ok(/Alpha|Beta/.test(await p.textContent('#win')), 'no winner: ' + await p.textContent('#win'));
  } },
  { tool: 'date-calculator', name: 'difference between two dates', async run(p, h) {
    await p.fill('#d1', '2026-01-01'); await p.fill('#d2', '2026-01-31'); await p.dispatchEvent('#d2', 'change'); await h.wait(p, 400);
    h.ok(/\b30\b/.test(await h.text(p)), '30 days not shown');
  } },
  { tool: 'sleep-calculator', name: 'wake-up time gives bedtimes', async run(p, h) {
    await p.fill('#tm', '07:00'); await p.dispatchEvent('#tm', 'change'); await h.wait(p, 400);
    h.ok(/\d{1,2}:\d{2}/.test(await h.text(p)) && /(PM|AM|pm|am|:)/.test(await h.text(p)), 'no times shown');
  } },
  { tool: 'split-bills', name: 'adds people and an expense, shows who pays whom', async run(p, h) {
    for (const n of ['Asha', 'Ravi']) { await p.fill('#pn', n); await p.click('#pa'); }
    await h.wait(p, 300);
    h.ok(/Asha/.test(await h.text(p)) && /Ravi/.test(await h.text(p)), 'people not added');
    await p.fill('#ea', '100'); await p.fill('#ed', 'Dinner'); await p.click('#add'); await h.wait(p, 400);
    h.ok(/50/.test(await p.textContent('#bal')) || /50/.test(await p.textContent('#pay')), 'balance of 50 not shown');
  } },
  { tool: 'expense-tracker', name: 'adds an expense and keeps it after reload', async run(p, h) {
    await p.fill('#amt', '12.50'); await p.fill('#note', 'Lunch'); await p.click('#add'); await h.wait(p, 400);
    h.ok(/Lunch/.test(await p.textContent('#list')), 'expense not listed');
    await p.reload(); await h.wait(p, 600);
    h.ok(/Lunch/.test(await h.text(p)), 'expense lost after reload');
  } },
  { tool: 'image-compress', name: 'compresses a loaded image', async run(p, h) {
    await p.setInputFiles('input[type=file]', { name: 't.png', mimeType: 'image/png', buffer: png() }); await h.wait(p, 1500);
    h.ok(/KB|B\b|%|smaller|saved|compress/i.test(await h.text(p)), 'no result after loading an image');
  } },
  { tool: 'image-resizer', name: 'loads an image and shows its size', async run(p, h) {
    await p.setInputFiles('input[type=file]', { name: 't.png', mimeType: 'image/png', buffer: png() }); await h.wait(p, 1500);
    h.ok(/10\s*[×x]\s*10|10\s*px/i.test(await h.text(p)) || (await p.$$('input[type=number]')).length > 0, 'no size fields after loading an image');
  } },
  { tool: 'background-removal', name: 'accepts an image and shows the edit controls', async run(p, h) {
    await p.setInputFiles('input[type=file]', { name: 't.png', mimeType: 'image/png', buffer: png() }); await h.wait(p, 2500);
    h.ok(await p.isVisible('#sw') || /Download|Edges|Background/i.test(await h.text(p)), 'no controls after loading an image');
  } },
];
