// Shared by build-site.js and build-seo.js: inserts the clickjacking guard (anti-frame.js, see that file for why)
// as the very first thing in <head>, for every generated HTML page, computing the right "../" prefix from the
// page's own output path. Not deferred, so it runs before anything else on the page can be laid out or tapped.
const path = require('node:path');

function withGuard(html, relPath) {
  if (!relPath.endsWith('.html') || !/<head[ >]/i.test(html)) return html;
  const dir = path.dirname(relPath);
  const depth = dir === '.' ? 0 : dir.split('/').length;
  const tag = `<script src="${'../'.repeat(depth)}anti-frame.js"></script>`;
  return html.includes(tag) ? html : html.replace(/(<head[^>]*>)/i, `$1${tag}`);
}

module.exports = { withGuard };
