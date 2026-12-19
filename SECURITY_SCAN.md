# Security scan log

Public record of automated scans of Eynop's own code. These are **self-run scans with open-source tools, not an independent audit or penetration test**. They find known patterns, not every flaw. Findings that are still open are not described in detail here until they are fixed (report them to info@eynop.com with "security" in the subject).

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
