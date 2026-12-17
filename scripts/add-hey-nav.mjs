// Idempotent: adds the site bar script to every web tool page and the other standalone pages.
//   <script src="../hey-nav.js" defer></script>  as the last head element
import fs from 'node:fs';
import path from 'node:path';
import { root, webTools } from './_test-lib.mjs';
const SCRIPT = '<script src="../hey-nav.js" defer></script>';
const ids = new Set(webTools().map(t => t.id));
['licenses', 'charge-guard', 'skip-ads'].forEach(x => { if (fs.existsSync(path.join(root, x, 'index.html'))) ids.add(x); });
let n = 0;
for (const id of ids) {
  const f = path.join(root, id, 'index.html');
  let h = fs.readFileSync(f, 'utf8'), o = h;
  h = h.replace(/<script src="\.\.\/hey-nav\.js" defer><\/script>\n?/g, '');
  if (!/<\/head>/i.test(h)) { console.log('NO </head>', id); continue; }
  h = h.replace(/<\/head>/i, SCRIPT + '\n</head>');
  if (h !== o) { fs.writeFileSync(f, h); n++; }
}
console.log('updated', n, 'of', ids.size);
