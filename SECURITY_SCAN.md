# Security scan log

Public record of automated scans of Eynop's own code. These are **self-run scans with open-source tools, not an independent audit or penetration test**. They find known patterns, not every flaw. Findings that are still open are not described in detail here until they are fixed (report them to info@eynop.com with "security" in the subject).

## Scan of 22 December 2026

| Tool | What it checked | Result |
|---|---|---|
| njsscan (Semgrep rules for JavaScript) | Every JavaScript file, app shell included | 0 real issues. Flags were again non-security random numbers used for record and element IDs, and fixed, bounded regular expressions mistaken for a denial-of-service risk. |
| detect-secrets | Every tracked file | No real secrets. Matches were a public signing-certificate fingerprint, test fixtures (a tiny image, the well-known "correct horse battery staple" test password, placeholder device keys) and nothing live. |
| npm audit | Desktop app and Android build dependencies | 0 known vulnerabilities in either. |
| GitHub Dependabot / code scanning | Open alerts for this repository | Dependabot alerts are turned off for this repository, so none could be read from here; turning them on is listed in SECURITY.md as an owner action. |
| Manual review | Every `postMessage` handler, every `innerHTML` assignment that includes outside text (search results, channel names, file names), the backup/restore code path, and the on-device encryption code | Every message handler checks both the sending frame and its origin; every untrusted string reaching `innerHTML` goes through the shared `esc()` escaper first; backup restore snapshots and restores on failure; encryption uses a fresh random IV per record, PBKDF2 with 600,000 rounds and a random salt, and AES-GCM with bound additional data. No issue found. |
| Manual review | How the website is actually served (GitHub Pages) against what the page's Content-Security-Policy `<meta>` tag can and cannot do | **Found and fixed, see below**: a `<meta>` CSP's `frame-ancestors` directive is ignored by every browser, and GitHub Pages cannot send the real HTTP header either, so the site (including the app and the password/erase-data screens inside it) had no working defence against being loaded in another site's hidden iframe for a clickjacking attack. |

## Fixed because of this scan

- **Clickjacking guard added site-wide (`anti-frame.js`)**, loaded first, before any other script, on every tool, the app shell, the homepage and every other page. If a page is loaded inside a frame whose top window is a different origin, it immediately blanks its own content and tries to send the whole tab to the real page, so nothing in Eynop (a password field, "Erase data and start fresh", a backup restore) can be hidden under another site's page and clicked through by surprise. The app's own legitimate use of same-origin iframes (the shell framing its own tools) is unaffected, since that check passes. `scripts/validate-repo.js` now fails the build if a page is missing it or if anything could run before it.

## Scan of 19 December 2026

| Tool | What it checked | Result |
|---|---|---|
| njsscan (Semgrep rules for JavaScript) | App shell, tools, storage, backup, Flow and desktop code | 0 real issues. Flags were: non-security random numbers used for IDs, a hash used only for cache versions, regular expressions on short fixed text, a false cross-site-scripting match in `backup.js`, and fake keys in test files. |
| detect-secrets | Every tracked file | No real secrets. Matches were pinned action commit IDs and test fixtures. |
| npm audit | Desktop app dependencies | 0 known vulnerabilities. |
| Manual review | Cross-window messages, text inserted as HTML in the players, links from search results | Every message handler checks the origin and the sending frame; inserted text is escaped. |
| Library check (manual) | Bundled `vendor/` libraries | jsPDF 2.5.1 had published vulnerabilities fixed in later versions. |

## Fixed because of this scan

- **jsPDF upgraded from 2.5.1 to 4.2.1** (Image to PDF and Document Scanner). PDF creation was re-tested in a browser. The Office-file conversion path in Image to PDF loads a table plugin from a CDN and was **not** re-tested here.
- Music Player "open original" link now only accepts http or https addresses (defence in depth; the sources were already fixed hosts).
- Spotify sign-in tokens are no longer written to browser storage.
- Eynop Flow leftovers expire after 10 minutes instead of 6 hours.

## Not covered

Real-device behaviour, the Android Java code (compiled only in CI), the signing and update path, third-party services, and anything needing a human attacker's creativity. An independent review is still wanted.

## Re-run

`pip install njsscan detect-secrets`, then `njsscan <folders>`, `detect-secrets scan`, and `npm audit` in `desktop/`.
