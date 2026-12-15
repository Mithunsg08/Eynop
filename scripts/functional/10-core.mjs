// Core scenarios: each tool does its real job. See scripts/test-tools-functional.mjs.
export default [
  { tool: 'calculator', name: '12*3+4 = 40', async run(p, h) {
    await p.fill('#c-in', '12*3+4'); await p.press('#c-in', 'Enter'); await h.wait(p, 400);
    const out = await p.inputValue('#c-in');   // pressing Enter puts the answer into the input
    h.ok(out === '40', 'result is not 40: ' + out);
  } },
  { tool: 'calculator', name: 'tip split: 100 bill, 10% tip, 2 people', async run(p, h) {
    await p.click('#tabs >> text=/tip/i'); await p.fill('#t-bill', '100'); await p.fill('#t-pct', '10'); await p.fill('#t-ppl', '2'); await h.wait(p, 400);
    const t = await h.text(p); h.ok(/110/.test(t) && /55/.test(t), 'total 110 / each 55 not shown');
  } },
  { tool: 'unit-converter', name: 'converts a value and swaps', async run(p, h) {
    await p.fill('#v', '10'); await h.wait(p, 300);
    const a = await p.textContent('#res'); h.ok(/\d/.test(a), 'no result: ' + a);
    await p.click('#swap'); await h.wait(p, 300);
    const b = await p.textContent('#res'); h.ok(b !== a, 'swap did not change the result');
  } },
  { tool: 'word-counter', name: 'counts words, characters and sentences', async run(p, h) {
    await p.fill('#text', 'One two three. Four five!'); await h.wait(p, 400);
    h.ok((await p.textContent('#words')).trim() === '5', 'words: ' + await p.textContent('#words'));
    h.ok((await p.textContent('#chars')).trim() === '25', 'chars: ' + await p.textContent('#chars'));
    h.ok((await p.textContent('#sent')).trim() === '2', 'sentences: ' + await p.textContent('#sent'));
  } },
  { tool: 'password-generator', name: 'makes a password of the chosen length', async run(p, h) {
    await p.evaluate(() => { const l = document.querySelector('#len'); l.value = 24; l.dispatchEvent(new Event('input', { bubbles: true })); });
    await p.click('#regen'); await h.wait(p, 300);
    const v = await p.evaluate(() => document.querySelector('#pw').value || document.querySelector('#pw').textContent);
    h.ok(v.length === 24, 'length ' + v.length);
    await p.click('#regen'); await h.wait(p, 200);
    const w = await p.evaluate(() => document.querySelector('#pw').value || document.querySelector('#pw').textContent);
    h.ok(w !== v, 'two passwords are identical');
  } },
  { tool: 'json-formatter', name: 'formats, minifies and reports invalid JSON', async run(p, h) {
    await p.fill('#in', '{"a":1,"b":[1,2]}'); await p.click('#fmt'); await h.wait(p, 300);
    h.ok(/\n\s+"a": 1/.test(await p.inputValue('#in')), 'not pretty-printed');
    await p.click('#min'); await h.wait(p, 300);
    h.ok((await p.inputValue('#in')) === '{"a":1,"b":[1,2]}', 'not minified');
    await p.fill('#in', '{"a":'); await p.click('#fmt'); await h.wait(p, 300);
    h.ok(/invalid|error|unexpected|expected/i.test(await p.textContent('#msg')), 'no error message for bad JSON');
  } },
  { tool: 'encoder-hash', name: 'base64 and SHA-256 known values', async run(p, h) {
    await p.fill('#b-in', 'hello'); await p.click('#b-enc'); await h.wait(p, 300);
    h.ok(/aGVsbG8=/.test(await p.inputValue('#b-out').catch(() => p.textContent('#b-out'))), 'base64 of hello wrong');
    await p.click('#tabs >> text=/hash/i'); await p.fill('#h-in', 'abc'); await h.wait(p, 800);
    h.ok(/ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad/i.test(await h.text(p)), 'SHA-256 of abc wrong');
  } },
  { tool: 'dice-roller', name: 'rolling shows a result', async run(p, h) {
    await p.click('button >> text=/roll/i'); await h.wait(p, 900);
    h.ok(/\d/.test(await h.text(p)), 'no number after rolling');
  } },
];
