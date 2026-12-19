/* Copies the same app and tools the Android app bundles into desktop/www.
   It reuses native/scripts/prepare-web.js (which also saves the online script libraries so the tools work offline). */
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
execFileSync(process.execPath, [path.join(root, 'native/scripts/prepare-web.js')], { stdio: 'inherit', cwd: root });
const out = path.resolve(__dirname, '../www');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'native/www'), out, { recursive: true });
/* the site's own package.json would be mistaken for the app's */
for (const f of ['package.json', 'package-lock.json']) fs.rmSync(path.join(out, f), { force: true });
console.log('desktop/www ready');
