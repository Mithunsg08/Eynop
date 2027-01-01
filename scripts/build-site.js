#!/usr/bin/env node
/* Generates the homepage (index.html) and the features page (features/index.html)
   from app/tools.js (the tool registry) + features-data.json (what each tool does) + screenshots/<id>.webp.
   Run: node scripts/build-site.js     Screenshots: node scripts/make-screenshots.js */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const BASE = 'https://eynop.com';
const APK = 'https://github.com/Mithunsg08/eynop/releases/download/android-latest/Eynop.apk';
const sandbox = { window: {} };
new Function('window', fs.readFileSync(path.join(root, 'app/tools.js'), 'utf8'))(sandbox.window);
const CATS = sandbox.window.HEY_CATS, ALL = sandbox.window.HEY_TOOLS;
const _esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const DT_NO = ALL.filter((t) => t.desktop === 'no'), DT_LIM = ALL.filter((t) => t.desktop === 'limited'), DT_OK = ALL.filter((t) => !t.desktop && !t.external && !t.appOnly);
const DESKTOP_LISTS = '<div class="ap-bento"><div class="a" data-reveal><div><span class="k">Works fully (' + DT_OK.length + ')</span><p>' + DT_OK.map((t) => _esc(t.name)).join(', ') + '.</p></div></div>'
  + '<div class="b" data-reveal style="--i:1"><div><span class="k">Works with limits (' + DT_LIM.length + ')</span><ul style="margin:8px 0 0;padding-left:18px">' + DT_LIM.map((t) => '<li><b>' + _esc(t.name) + '</b>: ' + _esc(t.desktopNote.replace(/^Desktop: /, '')) + '</li>').join('') + '</ul></div></div>'
  + '<div class="c" data-reveal><div><span class="k">Not in the desktop app (' + DT_NO.length + ')</span><ul style="margin:8px 0 0;padding-left:18px">' + DT_NO.map((t) => '<li><b>' + _esc(t.name) + '</b>: ' + _esc(t.desktopNote) + '</li>').join('') + '</ul><p style="margin-top:10px">Also Android only: background alarms, home-screen widgets and the update notification.</p></div></div></div>';
const vidBox = require('./video-box.js');
const { withGuard } = require('./head-guard.js');
const FLOWDATA = (() => { const ctx = { window: {} }; require('vm').runInNewContext(fs.readFileSync(path.join(root, 'app/flows-data.js'), 'utf8'), ctx); return ctx.window; })();
const FD = JSON.parse(fs.readFileSync(path.join(root, 'features-data.json'), 'utf8'));
const FDET = JSON.parse(fs.readFileSync(path.join(root, 'features-detail.json'), 'utf8'));
const SPOL = JSON.parse(fs.readFileSync(path.join(root, 'storage-policy.json'), 'utf8'));
/* Measured size of the release APK (GitHub release asset android-latest, 9 Dec 2026): 21,902,935 bytes. Update when a release changes. */
const APK_BYTES = 21902935, APK_MB = Math.round(APK_BYTES / 1e6 * 10) / 10, CHECKED = '10 December 2026';
const local = ALL.filter((t) => !t.external && !t.appOnly);
const ext = ALL.filter((t) => t.external);
const guard = ALL.find((t) => t.appOnly);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const WIDGET_FIGS = [["tools", "Quick Tools widget with eight tool tiles", 1120, 600, "Quick Tools"], ["clock", "Eynop clock widget with the time, date and four shortcuts", 1120, 600, "Clock"], ["note", "Quick Note widget: a Write a note bar with Scan and Alarm buttons", 1120, 600, "Quick Note"], ["daily", "Daily widget with Water, Habits and Breathe", 1120, 600, "Daily"], ["torch", "Flashlight widget, off", 1120, 600, "Flashlight"], ["alarm", "Next Alarm widget showing 6:30 AM", 1120, 600, "Next Alarm"]];
const widgetFigs = (up = '') => WIDGET_FIGS.map(([id, alt, w, h, cap]) => `<figure style="margin:0;text-align:center" data-reveal><picture><source media="(prefers-color-scheme: dark)" srcset="${up}screenshots/widgets/${id}-dark.webp"><img src="${up}screenshots/widgets/${id}-light.webp" alt="${alt}" width="${w}" height="${h}" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:22px"></picture><figcaption class="fine" style="margin-top:8px">${cap}</figcaption></figure>`).join('');
const NET = { offline: ['Works offline', 'ok'], partial: ['Partly online', 'mid'], online: ['Needs internet', 'net'] };
const missing = local.filter((t) => !FD[t.id] || !fs.existsSync(path.join(root, 'screenshots', t.id + '.webp')));
if (missing.length) { console.error('Missing features/screenshot for: ' + missing.map((t) => t.id).join(', ')); process.exit(1); }
/* N = every Eynop tool: the web tools plus the app-only Anti-Theft Guard (OpsReveal is an external link and is not counted). NW = tools that have their own web page. */
const NW = local.length, N = local.length + ALL.filter((t) => t.appOnly).length;

const FONT = `<style>@font-face{font-family:"Geist";src:url(%fonts%fonts/geist-latin-ext.woff2) format("woff2");font-weight:100 900;font-style:normal;font-display:swap;unicode-range:%EXT%}@font-face{font-family:"Geist";src:url(%fonts%fonts/geist-latin.woff2) format("woff2");font-weight:100 900;font-style:normal;font-display:swap;unicode-range:%LAT%}</style>`.replace('%EXT%', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF').replace('%LAT%', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD');
/* Look: themes and fonts come from the app (app/app.js) so the website and the app always match. Sand + Lora is the default.
   scripts/site-look.tpl.js is turned into site-look.js, which applies the saved look before paint and draws the picker. */
const appSrc = fs.readFileSync(path.join(root, 'app/app.js'), 'utf8');
const cut = (from, to) => { const a = appSrc.indexOf(from), b = appSrc.indexOf(to, a); if (a < 0 || b < 0) throw new Error('app.js changed: cannot find ' + from); return appSrc.slice(a, b); };
const LOOK = new Function(cut('var THEMES = [', 'var themeById') + '\n' + cut('function lum(', 'function rgba(') + '\nvar SYS = ' + cut('var SYS = ', ';\n').slice(10) + ';\n' + cut('var FONTS = [', 'var fontById') + '\nreturn { THEMES: THEMES, FONTS: FONTS };')();
const SAND = LOOK.THEMES.find((t) => t.id === 'sand'), LORA = LOOK.FONTS.find((t) => t.id === 'lora');
fs.writeFileSync(path.join(root, 'site.css'), fs.readFileSync(path.join(__dirname, 'site-apple.css'), 'utf8'));
fs.writeFileSync(path.join(root, 'site.js'), fs.readFileSync(path.join(__dirname, 'site-apple.js'), 'utf8'));
const ASSETV = require('crypto').createHash('md5').update(fs.readFileSync(path.join(__dirname, 'site-apple.css'))).update(fs.readFileSync(path.join(__dirname, 'site-apple.js'))).digest('hex').slice(0, 8);
const LOOK_SCRIPT = () => `<script>document.documentElement.classList.add('js')</script>`;
const LOOK_BTN = '';
const CSS = `
.rotline{margin:-8px 0 22px;color:var(--muted);font-size:1.1rem}.rot{color:var(--blue);display:inline-block;transition:opacity .35s,transform .35s}.rot.out{opacity:0;transform:translateY(8px)}
.what{display:grid;gap:clamp(20px,4vw,48px);grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);align-items:start}@media(max-width:820px){.what{grid-template-columns:1fr}}.what p{margin:0 0 14px;color:var(--muted);font-size:1.05rem}.what .ans{color:var(--ink);font-size:1.18rem}
.kv{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0}.kv>div{padding:14px 16px;border:1px solid var(--hair);border-radius:14px;background:var(--panel)}.kv dt{font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600}.kv dd{margin:3px 0 0;font-weight:600}
.int-g{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}.card.int{display:flex;align-items:center;gap:12px;padding:16px 18px;color:var(--ink)}.card.int:hover{text-decoration:none}.card.int .ico{font-size:1.5rem;margin:0}.card.int b{font-weight:600;font-size:.98rem}
.scrollbar{position:fixed;left:0;top:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,var(--blue),#E8590C);z-index:60}
.hero::before{content:"";position:absolute;width:420px;height:420px;border-radius:50%;left:6%;top:6%;background:color-mix(in srgb,var(--blue) 22%,transparent);filter:blur(90px);animation:orb 14s ease-in-out infinite alternate;pointer-events:none}.hero{position:relative;overflow:hidden}@keyframes orb{to{transform:translate(160px,60px) scale(1.2)}}@media (prefers-reduced-motion:reduce){.hero::before{animation:none}}
:root{--bg:${SAND.bg};--ink:${SAND.ink};--muted:${SAND.muted};--line:${SAND.line};--hair:${SAND.line};--panel:${SAND.panel};--panel2:${SAND.panel2};--blue:${SAND.accent};--blue2:${SAND.ink};--blue-ink:${SAND.accentInk};--tint:${SAND.panel};--ok:#1f7a35;--warn:#a04a00;--net:#c4001a;--r:18px;--btn-r:14px;--sf:${LORA.stack};color-scheme:light}
*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.55 var(--sf);letter-spacing:-.006em;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-variant-numeric:tabular-nums;transition:background-color .2s,color .2s}
h1,h2,h3{font-family:var(--sf);line-height:1.1;margin:0;letter-spacing:-.02em;font-weight:600}
a{color:var(--blue);text-decoration:none}a:hover{text-decoration:underline}p a:not(.btn),.crumb a,footer .wrap>a{text-decoration:underline;text-underline-offset:2px}:focus-visible{outline:3px solid var(--blue);outline-offset:3px;border-radius:10px}
.wrap{max-width:1080px;margin:0 auto;padding:0 22px}
.skip{position:absolute;left:-999px}.skip:focus{left:12px;top:12px;background:#000;color:#fff;padding:8px 14px;border-radius:10px;z-index:99}
header.top{position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--bg) 80%,transparent);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);border-bottom:1px solid var(--hair)}
.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px}
.logo{font-weight:600;font-size:1.2rem;color:var(--ink);letter-spacing:-.02em}.logo:hover{text-decoration:none}.logo span{opacity:.55;margin-left:1px}
nav.m{display:flex;gap:4px;align-items:center}nav.m a{color:var(--ink);opacity:.72;font-size:.9rem;font-weight:500;padding:8px 14px;border-radius:99px;transition:background .15s,opacity .15s}nav.m a:hover,nav.m a[aria-current]{opacity:1;text-decoration:none;background:var(--panel)}
nav.m a.btn{opacity:1;background:var(--blue);color:var(--blue-ink);min-height:40px;padding:8px 18px;border:0;font-size:.88rem;border-radius:99px;margin-left:4px}
.tt{display:inline-grid;place-items:center;width:40px;height:40px;margin-left:4px;padding:0;border:1px solid var(--hair);border-radius:50%;background:var(--panel);color:var(--ink);cursor:pointer;transition:background .15s,transform .15s}.tt:hover{background:var(--panel2)}.tt:active{transform:scale(.94)}.tt svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.tt-moon{display:none}:root[data-theme=dark] .tt-sun{display:none}:root[data-theme=dark] .tt-moon{display:block}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:12px 26px;border-radius:var(--btn-r);font:600 1rem var(--sf);border:1px solid var(--line);color:var(--ink);background:var(--panel);cursor:pointer;letter-spacing:-.01em;transition:background .15s,transform .15s,box-shadow .15s;box-shadow:0 1px 0 rgba(255,255,255,.06) inset,0 1px 2px rgba(0,0,0,.06)}.btn:active{transform:scale(.97)}
.btn:hover{text-decoration:none;background:var(--panel2)}
.btn.pri{background:var(--blue);color:var(--blue-ink);border-color:transparent}.btn.pri:hover{background:var(--blue2)}
.hero{padding:clamp(48px,9vw,110px) 0 clamp(20px,4vw,40px);text-align:center}
.hero-g{display:block}.hero .lead{margin-left:auto;margin-right:auto}.hero .btns{justify-content:center}
.pill{display:inline-block;font-weight:600;font-size:.95rem;color:var(--ink);margin:0 0 14px;letter-spacing:-.01em}
h1{font-size:clamp(2.1rem,7.6vw,4.8rem);font-weight:600;letter-spacing:-.035em;line-height:1.04}h1 em{font-style:normal;color:var(--ink)}
.lead{font-size:clamp(1.05rem,2vw,1.3rem);color:var(--muted);max-width:46ch;margin:22px 0 32px;line-height:1.5;letter-spacing:-.01em}
.btns{display:flex;flex-wrap:wrap;gap:12px}.fine{font-size:.85rem;color:var(--muted);margin:16px 0 0}
.shots{display:flex;gap:clamp(12px,3vw,24px);justify-content:center;align-items:flex-start;margin-top:clamp(28px,5vw,56px)}
.phone{width:min(44%,250px);max-width:250px;border-radius:34px;border:7px solid #1d1d1f;background:#1d1d1f;box-shadow:0 40px 80px -30px rgba(0,0,0,.45);overflow:hidden;flex:1 1 0;min-width:0}
.phone img{width:100%;height:auto;aspect-ratio:600/1077;object-fit:cover;object-position:top;display:block}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin:clamp(28px,5vw,48px) 0 0;border-top:1px solid var(--hair);border-bottom:1px solid var(--hair)}
.stat{padding:26px 14px;text-align:center}.stat+.stat{border-left:1px solid var(--hair)}.stat b{display:block;font-size:clamp(1.8rem,4vw,2.6rem);letter-spacing:-.03em;font-weight:600;font-variant-numeric:tabular-nums}.stat span{color:var(--muted);font-size:.9rem}
section{padding:clamp(64px,10vw,120px) 0}
.alt{background:var(--panel)}
.sh{max-width:760px;margin:0 auto 48px;text-align:center}.sh h2{font-size:clamp(1.9rem,5vw,3.2rem);font-weight:600;letter-spacing:-.03em}.sh p{color:var(--muted);margin:16px auto 0;font-size:clamp(1rem,1.8vw,1.2rem);line-height:1.5;max-width:54ch}
.cols{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.card{background:var(--panel);border:1px solid var(--hair);border-radius:var(--r);padding:28px}.alt .card{background:var(--bg)}
.card h3{font-size:1.25rem;margin-bottom:8px;letter-spacing:-.02em}.card p{margin:0;color:var(--muted)}.card ul{margin:10px 0 0;padding-left:1.1em;color:var(--muted)}
.ico{font-size:1.6rem;display:grid;place-items:center;width:52px;height:52px;border-radius:14px;background:var(--panel2);margin-bottom:16px}.alt .ico{background:var(--panel)}
.tools-bar{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 24px;align-items:center;justify-content:center}
.chip{min-height:40px;padding:8px 18px;border-radius:99px;border:1px solid var(--hair);background:var(--panel);color:var(--ink);font:500 .9rem var(--sf);cursor:pointer;transition:background .15s,transform .15s}.chip:active{transform:scale(.96)}.alt .chip{background:var(--bg)}
.chip[aria-pressed=true]{background:var(--ink);color:var(--bg)}.chip:hover{text-decoration:none}
.search{flex:1 1 100%;max-width:420px;min-height:44px;padding:8px 18px;border-radius:99px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:1rem var(--sf);height:48px}.search:focus{outline:0;border-color:var(--blue);box-shadow:0 0 0 3px color-mix(in srgb,var(--blue) 30%,transparent)}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.tool{display:flex;flex-direction:column;background:var(--bg);border-radius:var(--r);overflow:hidden;color:var(--ink);transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.tool:hover{transform:translateY(-3px);box-shadow:0 20px 40px -24px rgba(0,0,0,.45);text-decoration:none}
.tool .im{aspect-ratio:5/4;overflow:hidden;display:flex;justify-content:center;align-items:flex-start;padding-top:18px;background:linear-gradient(180deg,var(--alt,#f2f3f5),var(--hair,#e5e5ea))}.tool .im img{width:min(56%,230px);height:auto;aspect-ratio:600/1077;object-fit:cover;object-position:top;display:block;border:5px solid #1d1d1f;border-bottom:0;border-radius:22px 22px 0 0;box-shadow:0 18px 40px -18px rgba(0,0,0,.5)}
.tool .tx{padding:16px 18px 20px;display:flex;flex-direction:column;gap:6px;flex:1}.tool h3{font-size:1.1rem}.tool p{margin:0;color:var(--muted);font-size:.92rem}
.bd{display:inline-block;align-self:flex-start;font-size:.72rem;font-weight:600;padding:2px 10px;border-radius:99px;background:var(--panel);margin-top:2px}.bd.ok{color:var(--ok)}.bd.mid{color:var(--warn)}.bd.net{color:var(--net)}
.alt .bd{background:var(--bg)}.tool .bd{background:var(--panel)}.tool{border:1px solid var(--hair)}
.three{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(270px,1fr))}.three .card b.n{display:block;font-size:.85rem;color:var(--blue);margin-bottom:10px;font-weight:600}
.faq{max-width:760px}.faq details{border-bottom:1px solid var(--hair);padding:2px 0}.faq summary{cursor:pointer;font-weight:600;font-size:1.1rem;padding:18px 0;min-height:44px;list-style:none;display:flex;justify-content:space-between;gap:12px}.faq summary::after{content:'+';font-size:1.5rem;line-height:1;color:var(--muted)}.faq details[open] summary::after{content:'–'}.faq summary::-webkit-details-marker{display:none}.faq p{margin:0 0 18px;color:var(--muted)}
.getg{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}.getg .card.is-you{box-shadow:0 0 0 2px var(--blue)}
footer{padding:36px 0 56px;background:var(--panel);color:var(--muted);font-size:.8rem;border-top:1px solid var(--hair)}.fl{display:flex;flex-wrap:wrap;gap:6px 22px;margin:0 0 14px}.fl a{color:var(--ink);opacity:.85;font-size:.85rem}
.feat{display:grid;grid-template-columns:minmax(0,260px) 1fr;gap:clamp(22px,5vw,64px);align-items:start;padding:clamp(32px,6vw,64px) 0;border-top:1px solid var(--hair);scroll-margin-top:70px}
.feat .phone{width:100%;max-width:260px;position:sticky;top:84px;flex:none}@media(max-width:860px){.feat .phone{position:static}}.feat h2{font-size:clamp(1.7rem,3.6vw,2.5rem);letter-spacing:-.03em}.feat ul{padding-left:1.15em;margin:16px 0 22px;color:var(--muted)}.feat li{margin:7px 0}.feat li::marker{color:var(--ink)}
.cat-h{font-size:.85rem;color:var(--muted);margin:48px 0 0;text-transform:uppercase;letter-spacing:.1em;font-weight:600}
.crumb{font-size:.88rem;color:var(--muted);margin:0 0 14px}
.prose{max-width:720px}.prose h2{font-size:clamp(1.5rem,3vw,2rem);margin:48px 0 12px;letter-spacing:-.025em}.prose p,.prose li{color:var(--muted);font-size:1rem;line-height:1.6}.prose strong{color:var(--ink)}
.center{text-align:center}
@media(max-width:560px){.wrap{padding:0 20px}nav.m a.btn{padding:8px 14px}}
.nav-toggle{display:none;flex:none;width:40px;height:40px;align-items:center;justify-content:center;border:0;border-radius:99px;background:transparent;color:var(--ink);font-size:1.2rem;cursor:pointer}.nav-toggle:hover{background:var(--panel)}
@media(max-width:860px){.stats{grid-template-columns:repeat(2,1fr)}.stat:nth-child(3){border-left:0}.stat:nth-child(n+3){border-top:1px solid var(--line)}.bar{position:relative}nav.m a.hide-s{display:none}.nav-toggle{display:inline-flex}nav.m.open{position:absolute;top:100%;left:0;right:0;flex-direction:column;align-items:stretch;gap:2px;background:var(--bg);border-bottom:1px solid var(--hair);box-shadow:0 10px 30px -18px rgba(0,0,0,.4);padding:8px 20px 16px;z-index:39}nav.m.open a{opacity:1;padding:12px 8px}nav.m.open a.hide-s{display:block}nav.m.open a.btn{margin:8px 0 0}.feat{grid-template-columns:1fr;text-align:left}.feat .phone{max-width:240px;margin-inline:auto}}

.why{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}.why .card h3{margin-bottom:6px}
.calc{display:grid;gap:22px;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}
.calc .box{border:1px solid var(--hair);border-radius:22px;background:var(--panel);padding:clamp(20px,3vw,30px)}
.calc label{display:flex;justify-content:space-between;gap:10px;font-weight:600;margin:18px 0 8px}.calc label:first-child{margin-top:0}.calc label output{font-variant-numeric:tabular-nums;color:var(--blue)}
.calc input[type=range]{width:100%;min-height:44px;accent-color:var(--blue)}
.calc .pre{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}.calc .pre button{min-height:40px;padding:6px 14px;border-radius:99px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:600 .85rem var(--sf);cursor:pointer}.calc .pre button[aria-pressed=true]{background:var(--blue);color:var(--blue-ink);border-color:transparent}
.res{display:grid;gap:14px}.res .row{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--hair)}.res .row:last-child{border:0;padding:0}.res b{font-size:clamp(1.5rem,3.4vw,2.1rem);letter-spacing:-.03em;font-variant-numeric:tabular-nums}.res .hi b{color:var(--blue)}
.bar2{height:12px;border-radius:99px;background:var(--panel2);overflow:hidden;margin-top:6px}.bar2 i{display:block;height:100%;background:var(--blue);border-radius:99px;min-width:3px;transition:width .3s}
.tabs2{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 18px}.tabs2 button{min-height:44px;padding:8px 18px;border-radius:99px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:600 .92rem var(--sf);cursor:pointer}.tabs2 button[aria-selected=true]{background:var(--blue);color:var(--blue-ink);border-color:transparent}
.sheet{overflow-x:auto;border:1px solid var(--hair);border-radius:18px;background:var(--bg)}.sheet table{border-collapse:collapse;width:100%;min-width:620px;font-size:.93rem}
.sheet th,.sheet td{padding:13px 16px;text-align:left;vertical-align:top;border-bottom:1px solid var(--hair)}.sheet tr:last-child th,.sheet tr:last-child td{border-bottom:0}
.sheet thead th{background:var(--panel);font-weight:600;position:sticky;top:0}.sheet tbody th{font-weight:600;width:22%;color:var(--ink)}.sheet td{color:var(--muted)}.sheet .us{background:color-mix(in srgb,var(--blue) 7%,transparent);color:var(--ink)}
.sheet .y::before{content:"\\2713  ";color:var(--ok);font-weight:700}.sheet .n::before{content:"\\2715  ";color:var(--muted);font-weight:700}
.srcs{font-size:.82rem;color:var(--muted);margin-top:14px;line-height:1.6}
.det{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-top:18px}.det h3{font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:0 0 6px;font-weight:600}.det ol,.det ul{margin:0;padding-left:1.15em;font-size:.92rem;color:var(--ink)}.det li{margin:3px 0}
.data-line{font-size:.88rem;color:var(--muted);margin:12px 0 0;padding:10px 14px;border-radius:12px;background:var(--panel)}

.logo{display:inline-flex;align-items:center;gap:9px}.logo .mk{flex:none;border-radius:8px}
.name-g{display:grid;gap:18px;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);align-items:center;max-width:980px;margin:0 auto}@media(max-width:760px){.name-g{grid-template-columns:1fr}}
.name-w{font-size:clamp(3rem,10vw,5.6rem);font-weight:700;letter-spacing:-.04em;line-height:1}.name-w small{display:block;font-size:.95rem;font-weight:500;letter-spacing:0;color:var(--muted);margin-top:10px}
.name-m{font-size:clamp(1.3rem,3vw,1.9rem);font-weight:600;letter-spacing:-.02em;margin:0 0 10px;line-height:1.25}.name-g p{color:var(--muted);margin:0 0 10px}
.cols.four{grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}.chain{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;margin:0 auto 34px;max-width:980px;padding:0;list-style:none}
.chain li.st{display:flex;align-items:center;gap:10px;padding:12px 18px;border-radius:16px;background:var(--panel);border:1px solid var(--hair);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.04)}.chain li.st span{font-size:1.4rem}
.chain li.ar{color:var(--muted);font-size:1.5rem;font-weight:700}.chain li.go{background:var(--blue);color:var(--blue-ink);border-color:transparent}
.fl-tools{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:26px auto 0;max-width:900px;padding:0;list-style:none}.fl-tools li{padding:8px 14px;border-radius:99px;background:var(--panel);border:1px solid var(--hair);font-size:.92rem;font-weight:500}.fl-tools li small{color:var(--muted);font-weight:400}
.facts{max-width:760px;margin:34px auto 0;padding:0;list-style:none;border:1px solid var(--hair);border-radius:var(--r);background:var(--panel);overflow:hidden}.facts li{display:flex;justify-content:space-between;gap:16px;padding:14px 20px;border-bottom:1px solid var(--hair)}.facts li:last-child{border:0}.facts b{font-weight:600}.facts span{color:var(--muted);text-align:right}.facts .y{color:var(--ok);font-weight:600}
.sec-g{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.contact{max-width:760px;margin:0 auto;text-align:center}.contact .mail{display:inline-block;font-size:clamp(1.4rem,4vw,2.2rem);font-weight:700;letter-spacing:-.02em;margin:10px 0 14px;word-break:break-all}
.pv .promise{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin:22px 0}.pv .promise .card{margin:0;padding:20px;border-radius:16px}.pv .promise strong{display:block;margin-bottom:4px;color:var(--ink)}
.pv .table-wrap{overflow-x:auto;border:1px solid var(--hair);border-radius:16px;background:var(--panel);margin:12px 0 24px}.pv table{border-collapse:collapse;width:100%;min-width:560px;font-size:.92rem}.pv th,.pv td{padding:10px 14px;text-align:left;vertical-align:top;border-bottom:1px solid var(--hair);color:var(--ink)}.pv th{font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}.pv tr:last-child td{border-bottom:0}
.pv .tag{display:inline-block;padding:1px 9px;border-radius:99px;border:1px solid var(--line);font-size:.78rem;color:var(--muted)}.pv code{background:var(--panel2);padding:1px 6px;border-radius:6px;font-size:.88em}.pv li{margin:.35em 0}.prose.wide{max-width:860px}
@media(max-width:760px){.calc{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}

/* ===== v2 look: glow, motion, depth ===== */
body{position:relative}
.hero{position:relative;isolation:isolate;overflow:hidden}
.hero::before,.hero::after{content:"";position:absolute;z-index:-1;border-radius:50%;filter:blur(70px);pointer-events:none}
.hero::before{width:min(620px,80vw);aspect-ratio:1;left:-8%;top:-18%;background:radial-gradient(circle,color-mix(in srgb,var(--blue) 38%,transparent),transparent 68%);animation:drift 14s ease-in-out infinite alternate}
.hero::after{width:min(560px,70vw);aspect-ratio:1;right:-10%;top:8%;background:radial-gradient(circle,color-mix(in srgb,#E8590C 30%,transparent),transparent 68%);animation:drift 17s ease-in-out infinite alternate-reverse}
@keyframes drift{to{transform:translate3d(40px,30px,0) scale(1.12)}}
.hero-grid{position:absolute;inset:0;z-index:-1;background-image:linear-gradient(var(--hair) 1px,transparent 1px),linear-gradient(90deg,var(--hair) 1px,transparent 1px);background-size:44px 44px;opacity:.5;-webkit-mask-image:radial-gradient(ellipse at 50% 30%,#000 10%,transparent 70%);mask-image:radial-gradient(ellipse at 50% 30%,#000 10%,transparent 70%)}
.pill{display:inline-flex;align-items:center;gap:8px;padding:7px 16px;border-radius:99px;border:1px solid var(--hair);background:color-mix(in srgb,var(--panel) 80%,transparent);backdrop-filter:blur(10px);box-shadow:0 6px 20px -12px rgba(0,0,0,.4)}
.pill::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--ok,#2e8b57);box-shadow:0 0 0 4px color-mix(in srgb,var(--ok,#2e8b57) 25%,transparent);animation:pulse 2.4s infinite}
@keyframes pulse{50%{box-shadow:0 0 0 8px transparent}}
h1 em{padding-bottom:.1em;background:linear-gradient(100deg,var(--blue),#E8590C 70%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:var(--blue)}
.btn{transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s,background .15s}
.btn:hover{transform:translateY(-2px)}.btn:active{transform:none}
.btn.pri{background:linear-gradient(135deg,var(--blue),color-mix(in srgb,var(--blue) 70%,#E8590C));box-shadow:0 12px 28px -12px color-mix(in srgb,var(--blue) 80%,transparent),inset 0 1px 0 rgba(255,255,255,.25)}
.btn.pri:hover{background:linear-gradient(135deg,var(--blue),color-mix(in srgb,var(--blue) 60%,#E8590C));box-shadow:0 18px 34px -12px color-mix(in srgb,var(--blue) 90%,transparent)}
.shots .phone{transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.shots .phone:nth-child(1){transform:rotate(-4deg) translateY(14px)}.shots .phone:nth-child(2){transform:rotate(3deg)}
.shots:hover .phone{transform:none}
.shots .phone{box-shadow:0 50px 90px -30px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.08) inset}
.marq{overflow:hidden;border-block:1px solid var(--hair);background:color-mix(in srgb,var(--panel) 70%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);margin-top:clamp(28px,5vw,48px)}
.marq-t{display:flex;gap:12px;width:max-content;padding:16px 0;animation:marq 60s linear infinite}.marq:hover .marq-t{animation-play-state:paused}
.marq-t span{padding:8px 18px;border-radius:99px;border:1px solid var(--hair);background:var(--bg);font-weight:500;font-size:.92rem;white-space:nowrap}
@keyframes marq{to{transform:translateX(-50%)}}
.stats{border:0;gap:14px}.stat{border:1px solid var(--hair)!important;border-radius:var(--r);background:var(--panel);transition:transform .25s,box-shadow .25s}.stat:hover{transform:translateY(-3px);box-shadow:0 18px 34px -22px rgba(0,0,0,.5)}
.stat b{background:linear-gradient(120deg,var(--ink),var(--blue));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.card{position:relative;transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s,border-color .3s;overflow:hidden}
.card::before{content:"";position:absolute;inset:0;background:radial-gradient(400px circle at var(--mx,50%) var(--my,0%),color-mix(in srgb,var(--blue) 14%,transparent),transparent 60%);opacity:0;transition:opacity .3s;pointer-events:none}
.card:hover{transform:translateY(-4px);border-color:color-mix(in srgb,var(--blue) 45%,var(--hair));box-shadow:0 24px 44px -26px rgba(0,0,0,.5)}.card:hover::before{opacity:1}
.ico{background:linear-gradient(135deg,color-mix(in srgb,var(--blue) 18%,var(--panel2)),var(--panel2));box-shadow:inset 0 0 0 1px var(--hair)}
.sh h2{padding-bottom:.12em;background:linear-gradient(120deg,var(--ink) 40%,color-mix(in srgb,var(--blue) 80%,var(--ink)));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.sh::before{content:"";display:block;width:44px;height:4px;border-radius:4px;margin:0 auto 18px;background:linear-gradient(90deg,var(--blue),#E8590C)}
.alt{background:linear-gradient(180deg,var(--panel),color-mix(in srgb,var(--panel) 60%,var(--bg)))}
.tool{box-shadow:0 1px 0 var(--hair)}.tool:hover{border-color:color-mix(in srgb,var(--blue) 50%,var(--hair))}
.chain{position:relative}
.name-w{background:linear-gradient(120deg,var(--ink),var(--blue) 80%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.name-w small{-webkit-text-fill-color:var(--muted)}
header.top{box-shadow:0 1px 0 var(--hair),0 10px 30px -24px rgba(0,0,0,.4)}
.logo{display:inline-flex;align-items:center;gap:9px;font-size:1.3rem}.logo svg{width:30px;height:30px;transition:transform .4s cubic-bezier(.2,.8,.2,1)}.logo:hover svg{transform:rotate(-12deg) scale(1.08)}
.cta-band{padding:clamp(40px,7vw,80px) 0}.cta-in{position:relative;overflow:hidden;border-radius:calc(var(--r) + 10px);padding:clamp(34px,6vw,70px) clamp(22px,5vw,60px);text-align:center;color:var(--blue-ink);background:linear-gradient(135deg,var(--blue),color-mix(in srgb,var(--blue) 55%,#E8590C))}
.cta-in::after{content:"";position:absolute;inset:-40% -10% auto auto;width:60%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.28),transparent 65%)}
.cta-in h2{color:inherit;-webkit-text-fill-color:currentColor;font-size:clamp(1.8rem,4.5vw,3rem);letter-spacing:-.03em;position:relative}.cta-in p{color:inherit;opacity:.9;max-width:52ch;margin:14px auto 26px;position:relative}
.cta-in .btn{position:relative;background:#fff;color:#1a1208;border-color:transparent;box-shadow:0 14px 30px -14px rgba(0,0,0,.5)}.cta-in .btn.ghost{background:transparent;color:inherit;border:1px solid rgba(255,255,255,.55);box-shadow:none}
.cta-in .btns{justify-content:center}
.rv{opacity:0;transform:translateY(22px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.8,.2,1)}.rv.in{opacity:1;transform:none}
.no-js .rv{opacity:1;transform:none}
nav.m a.btn{white-space:nowrap}
@media(max-width:560px){.logo{font-size:1.15rem}.logo svg{width:26px;height:26px}.shots .phone:nth-child(n){transform:none}.hero::before,.hero::after{filter:blur(50px)}}
@media(prefers-reduced-motion:reduce){.rv{opacity:1;transform:none}.marq-t{animation:none}.hero::before,.hero::after{animation:none}}

`;
const MARK = '<svg class="mk" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#14213D"/><rect x="6" y="6" width="10" height="10" rx="3" fill="#FFC93C"/><rect x="16" y="16" width="10" height="10" rx="3" fill="#2B4EFF"/></svg>';
const NAV = (cur, up) => `<header class="top"><div class="wrap bar"><a class="logo" href="${up}" aria-label="Eynop home">${MARK}Eynop</a><nav class="m" id="navMain" aria-label="Main"><a href="${up}tools/"${cur === 'tools' ? ' aria-current="page"' : ''}>Tools</a><a href="${up}features/"${cur === 'features' ? ' aria-current="page"' : ''}>Features</a><a class="hide-s" href="${up}eynop-flow/">Eynop Flow</a><a class="hide-s" href="${up}eynop-alarm-reminders/">Alarm Reminders</a><a class="hide-s" href="${up}privacy/">Privacy</a><a class="hide-s" href="${up}security/">Security</a><a class="hide-s" href="${up}about/"${cur === 'about' ? ' aria-current="page"' : ''}>About</a><a class="btn pri" href="${up}#get-app">Get the app</a>${LOOK_BTN}</nav><button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="navMain" aria-label="More pages"><span aria-hidden="true">&#9776;</span></button></div></header><script>(function(){var b=document.getElementById('navToggle'),n=document.getElementById('navMain');if(!b||!n)return;b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false')});n.addEventListener('click',function(e){if(e.target.tagName==='A')n.classList.remove('open'),b.setAttribute('aria-expanded','false')})})()</script>`;
const FOOT = (up) => `<footer><div class="wrap"><div class="fl"><a href="${up}">Home</a><a href="${up}tools/">All tools</a><a href="${up}features/">Features</a><a href="${up}faq/">FAQ</a><a href="${up}about/">About</a><a href="${up}privacy/">Privacy</a><a href="${up}security/">Security</a><a href="${up}terms/">Terms</a><a href="${up}sitemap/">Sitemap</a><a href="${up}licenses/">Licenses</a><a href="https://github.com/Mithunsg08/eynop" rel="noopener">GitHub</a><a href="https://buymeacoffee.com/mithunsg08n" rel="noopener" target="_blank">\u2615 Buy me a coffee</a><a href="mailto:info@eynop.com">info@eynop.com</a></div>© <span id="yr">2026</span> Eynop: everything you need in one place. No accounts, no ads. Built to run on your device. Safeguards are listed honestly on the <a href="${up}privacy/">privacy page</a>; <strong>Eynop has not been independently security audited</strong> and these are not a security certification. Report problems to info@eynop.com (subject: security).</div></footer><script>document.getElementById('yr').textContent=new Date().getFullYear()</script><script src="${up}vendor/lenis-1.3.11.min.js"></script><script src="${up}site.js?v=${ASSETV}" defer></script><script src="${up}coffee-prompt.js" defer></script>`;
const HEAD = ({ title, desc, url, up, ld, og = 'og/eynop.jpg' }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="${url}"><link rel="sitemap" type="application/xml" href="${BASE}/sitemap.xml"><link rel="alternate" type="text/plain" href="${BASE}/llms.txt" title="Eynop summary for AI assistants"><meta name="author" content="Eynop"><meta name="application-name" content="Eynop"><meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#161617"><link rel="manifest" href="${up}app/manifest.webmanifest"><link rel="apple-touch-icon" href="${up}app/icons/apple-touch-icon.png"><meta property="og:image:alt" content="Eynop: everything you need in one place"><meta name="twitter:image:alt" content="Eynop: everything you need in one place"><meta name="format-detection" content="telephone=no"><meta name="color-scheme" content="light dark">
<meta property="og:type" content="website"><meta property="og:site_name" content="Eynop"><meta property="og:locale" content="en">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}/${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${BASE}/${og}">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%2314213D'/><rect x='6' y='6' width='10' height='10' rx='3' fill='%23FFC93C'/><rect x='16' y='16' width='10' height='10' rx='3' fill='%232B4EFF'/></svg>">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${LOOK_SCRIPT(up)}
<link rel="preload" href="${up}fonts/lora-500-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${up}fonts/lora-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}fonts/fonts.css">
${FONT.replace(/%fonts%/g, up)}
<style>${CSS}</style><link rel="stylesheet" href="${up}site.css?v=${ASSETV}"></head><body><a class="skip" href="#main">Skip to content</a>`;

const badge = (t) => { const [l, c] = NET[t.net] || NET.offline; return `<span class="bd ${c}">${l}</span>`; };
const shot = (t, w) => `<img src="${w}screenshots/${t.id}.webp" alt="${esc(t.name)} screenshot" width="600" height="1077" loading="lazy" decoding="async">`;
const FAQ = [
  ['Is Eynop really free? Do I need an account?', 'Yes, it is free, and there is no account, no sign-up and no advertising. You can open any tool straight away.'],
  ['Where is my data stored?', 'On your device. Notes, trackers, expenses, recordings and photos are never sent to a Eynop server, because there is no such server. In the Android app, private tool data is encrypted on the device.'],
  ['What is Flow Studio?', `A way to connect Eynop tools into a flow. Choose the ${FLOWDATA.EYNOP_FLOWS.length} ready-made flows you want (the rest stay hidden), or build your own by adding tools, reordering them and adding a note to each step. A bar over each tool says what to do and takes you to the next. Flows are saved on your device and can be shared as a link or a code. Text can be carried between some tools, steps can depend on the time of day, and you can set a reminder. On Android you can pin a flow to the home screen. A flow never runs by itself; reminders ask you to start it.`],
  ['Which tools use the internet?', `Mainly Music Player and Video Player (streaming, live TV, search), Geo Camera (weather, address, map), Earth’s Zipcode, Internet Speed and Media Downloads. Everything else works offline. The privacy page lists every service and what it receives.`],
  ['Can I lock my private data with a password or my fingerprint?', 'In the Android app you choose: a password (with optional fingerprint or face unlock, which needs the password to turn on), or no password, where the data is still encrypted with a key kept on the device and opens automatically.'],
  ['What happens if I forget my password?', 'It cannot be recovered, by design: nobody, including us, can open the encrypted data. You can erase it and start fresh, or restore an encrypted backup with that backup’s own password.'],
  ['Is Eynop security-certified?', 'No. It uses safeguards such as a Content Security Policy, blocked cleartext traffic, disabled Android backup, Android Keystore encryption, encrypted backups, dependency audits and source checks, all verified automatically. That is not a certification or an independent audit, and SECURITY.md lists the limits.'],
  ['What is Anti-Theft Guard?', 'An Android-app-only tool. It alerts you with a loud alarm if it senses the charger being unplugged or the phone being snatched. It is an alert only: it cannot stop a force-restart or the power menu, and Eynop does not promise to protect your phone, and it cannot stop a restart or power-off.'],
  ['Is there a Windows, Mac or Linux app?', 'Yes. Eynop for desktop runs the same tools on Windows (installer or portable), macOS (Intel and Apple silicon) and Linux (AppImage or .deb). Download it from the GitHub releases page. The builds are not code-signed yet, so Windows or macOS may show a warning the first time. Android-only features such as background alarms, widgets and Anti-Theft Guard are not in it. There is no iPhone or iPad app yet.'],
  ['Does Eynop have home-screen widgets?', 'Yes, on Android. There are six: Quick Tools, Quick Note, Flashlight, Next Alarm, Daily and Clock. Each one can be customised: pick a colour (Classic, Ocean, Orchid, Berry, Sunset, Forest or Graphite), light or dark, how transparent it is (Solid, Low, Medium, High or fully Clear, so your wallpaper shows through), and the tools it shows. They open a tool with one tap, show no private data and use no network. Touch and hold your home screen, choose Widgets, then Eynop.'],
  ['Does it work offline?', `Yes, most of the ${N} tools do. Each tool shows whether it works offline, partly online or needs internet.`],
  ['What permissions does the Android app ask for, and why?', 'Only what a tool needs, when you use it: camera and microphone for recording and scanning, location for Geo Camera and Compass, notifications and exact alarms for reminders, and media access for the player. The Storage Analyzer can use Android’s All files access, which stays off until you switch it on in Android settings. The privacy page lists every permission.'],
  ['Can the Clipboard Manager save everything I copy in the background?', 'Not in the background. Android 10 and later, and browsers, only let an app read the clipboard while it is open on screen. If you choose Allow all access, Eynop saves your last 1000 copies whenever the tool is open or you return to it. If you copy several things in a row elsewhere, only the latest one is picked up. Choose Only paste manually if you prefer to decide each time.'],
  ['Is Eynop accessible with a screen reader?', 'We have worked to make it usable: keyboard access, labelled controls, focus handling in dialogs, spoken results in the calculator and text descriptions for the wheel and games, checked automatically on every change. It has not yet been tested on real TalkBack or VoiceOver devices and it is not a conformance certificate, so please tell us about any barrier you find.'],
  ['Is Eynop open source?', 'The source is public to read, but it is not open source: all rights are reserved and copying or redistributing it needs written permission. Bundled libraries keep their own open-source licenses, listed on the licenses page.'],
  ['How do I install it?', 'On Android, download the APK from the Get the app section. On iPhone, iPad, open the web app and use Add to Home Screen. On Windows, Mac and Linux, download the Eynop desktop app.']
];

/* ---------------- homepage ---------------- */
/* Eynop Flow demo steps and the combined (cross-tool) feature sections: Eynop Flow, Flow Studio, Widgets,
   Alarm Reminders. Shared by the homepage and the features page, which only shows combined features
   (not each single tool's own feature list, which lives on that tool's own page). */
const FLOW = [['Scan', 'Scan a page with the Document Scanner.', '📄'], ['Compress', 'Tap Next step. The Image Compressor opens with your page already loaded.', '🗜️'], ['Convert', 'Resize or change the format. No picking the file again.', '🖼️'], ['Make a PDF', 'Image to PDF takes the result.', '📑'], ['Save once', 'Download when you are happy. Nothing was uploaded.', '⬇️']];
function flowSections(up) {
  return `
<section class="stage ap-flow dk" id="flow-stage" data-steps="${esc(JSON.stringify(FLOW))}" aria-labelledby="flow-h">
<div class="pin"><p class="eyebrow">Eynop Flow</p><h2 id="flow-h">Pass it on.<br>Don’t pick it again.</h2><p class="sub">Eynop Flow hands your file from one tool to the next, right on your device.</p>
<svg viewBox="0 0 1200 330" role="img" aria-label="Eynop Flow: scan, compress, change format, make a PDF, save once.">
<path d="M100 165 C 225 20 225 310 350 165 S 475 20 600 165 S 725 310 850 165 S 975 20 1100 165" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>
<path class="leg" pathLength="1" d="M100 165 C 225 20 225 310 350 165 S 475 20 600 165 S 725 310 850 165 S 975 20 1100 165" fill="none" stroke="#2997ff" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 1" stroke-dashoffset="1"/>
${FLOW.map((f, i) => `<g class="node" transform="translate(${100 + i * 250} 165)"><circle r="40" fill="#1d1d1f" stroke="#424245" stroke-width="2"/><text class="ic" y="11" style="font-size:32px">${f[2]}</text><text y="82">${esc(f[0])}</text></g>`).join('')}
<g class="rider" opacity="0"><circle r="16" fill="#2997ff" opacity=".3"/><circle r="6" fill="#fff"/></g></svg>
<div class="step" aria-live="polite"><b></b><p></p></div><span class="cnt" aria-hidden="true">01 / 05</span></div></section>

<section id="flow-studio"><div class="wrap"><div class="sh" data-reveal><h2>Flow Studio.</h2><p>A different, separate feature from Eynop Flow above: pick or build a multi-step flow, with a progress bar that guides you tool by tool.</p></div>
<div data-reveal style="margin-bottom:28px">${vidBox({ up, file: 'eynop-flow-how-it-works.mp4', poster: 'eynop-flow-how-it-works-poster.jpg', label: 'How Flow Studio works: pick a ready-made flow, see the steps, run it tool by tool, or build your own', caption: 'How Flow Studio works · 42 seconds' })}</div>
<div class="ap-bento">
<div class="a dk-t" data-reveal><div><span class="k">Ready-made</span><h3>${FLOWDATA.EYNOP_FLOWS.length} flows to start with.</h3><p>Daily Planning, Study Mode, Meeting Flow, Bill Splitting, Privacy Check-up, Travel Preparation, Scan to PDF and more. A bar over each tool says what to do, then takes you to the next.</p></div></div>
<div class="b" data-reveal style="--i:1"><div><span class="k">Build your own</span><h3>Pick, reorder, save.</h3></div><p style="margin:0">Add tools, move them around, write a note for each step and rename the flow.</p></div>
<div class="c" data-reveal><div><span class="k">Share</span><h3>As a link or a code.</h3><p>Send a flow to a friend. They read it first and add it only if they want it.</p></div></div>
<div class="d" data-reveal style="--i:1"><div><span class="k">Private</span><h3>Saved on your device.</h3><p>No account, no upload. A flow opens each tool in order; text carries between some tools, and reminders are optional. It never runs in the background. <a href="${up}eynop-flow/">See every flow</a></p></div></div>
</div></div></section>`;
}
function widgetsAlarmSections(up) {
  return `
<section id="widgets"><div class="wrap"><div class="sh" data-reveal><h2>Eynop Widgets.</h2><p>Your tools on the home screen, one tap away.</p></div>
<div class="ap-bento">
<div class="a dk-t" data-reveal><div><span class="k">Quick Tools</span><h3>Your tools, your choice.</h3><p>Choose the tools each widget shows from 18, such as Scan, Notes, Alarm, Light, Focus, Water, Habits, Video, Music and Calc. Tap a tile and the tool opens straight away.</p></div></div>
<div class="b" data-reveal style="--i:1"><div><span class="k">Six widgets</span><h3>Make them yours.</h3></div><span class="big">7</span><p style="margin:0">colours: Classic, Ocean, Orchid, Berry, Sunset, Forest and Graphite.</p></div>
<div class="c" data-reveal><div><span class="k">Flashlight and Next Alarm</span><h3>Act without opening the app.</h3><p>Turn the torch on or off with one tap, and see your next alarm at a glance.</p></div></div>
<div class="d" data-reveal style="--i:1"><div><span class="k">Private</span><h3>No data, no network.</h3><p>Widgets show only a clock, tool shortcuts and your next alarm time. Classic follows your phone’s light or dark mode, or pick Light, Dark or a colour.</p></div></div>
</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;margin-top:28px">${widgetFigs(up)}</div><p class="fine" style="text-align:center;margin-top:18px">Android app only. Choose colour and tools when you add a widget. Previews show the widget design. Touch and hold your home screen, choose Widgets, then Eynop.</p></div></section>
<section id="alarm-reminders"><div class="wrap"><div class="sh" data-reveal><h2>Eynop Alarm Reminders.</h2><p>One reminder system across your habits, water, breathing, to-dos and spending.</p></div>
<div class="ap-bento">
<div class="a dk-t" data-reveal><div><span class="k">Rings like an alarm</span><h3>A nudge you can’t miss.</h3><p>Set a reminder inside the tool you are using. Keep it as a quiet notification, or let it ring like an alarm with Snooze and Stop.</p></div><a class="btn pri" href="${up}eynop-alarm-reminders/">See how it compares</a></div>
<div class="b" data-reveal style="--i:1"><div><span class="k">Built in</span><h3>Inside the tools.</h3></div><span class="big">6</span><p style="margin:0">tools share the same reminders.</p></div>
<div class="c" data-reveal><div><span class="k">Every few minutes or hours</span><h3>Made for water and breaks.</h3><p>Repeat every 5, 10, 20 or 30 minutes, every hour, every day, or your own interval.</p></div></div>
<div class="d" data-reveal style="--i:1"><div><span class="k">Compared</span><h3>Keep and To Do?</h3><p>See what Google Keep and Microsoft To Do offer, side by side. <a href="${up}eynop-alarm-reminders/">Compare</a></p></div></div>
</div></div></section>`;
}
function home() {
  const offlineN = local.filter((t) => t.net === 'offline').length;
  const STEPS = [['video-player', 'Watch.', 'Every video on your phone, plus live TV.'], ['music-player', 'Listen.', 'A 3D player for the music on your phone.'], ['recorder', 'Record.', 'Voice, video or screen, saved on your device.'], ['document-scanner', 'Scan.', 'Pages straightened and saved as a PDF.'], ['notes-to-do-list', 'Write.', 'Pinned notes and daily tasks with reminders.'], ['focus-timer', 'Focus.', 'Work and break sessions with a chime.'], ['spin-wheel', 'Decide.', 'A fair wheel to pick a winner.'], ['world-clock', 'Time.', 'Times in 400+ zones and a lap stopwatch.']].map(([id, w, p]) => ({ id, w, p, n: (local.find((t) => t.id === id) || {}).name }));
  const REEL = [['video-player', 'Live TV and every video on your phone.'], ['music-player', 'A 3D vinyl for your own music.'], ['emulsion', 'Layers, text and a timeline.'], ['expense-tracker', 'Log spending, see it by category.'], ['internet-speed', 'Download, upload, ping and jitter.'], ['markdown-editor', 'Write Markdown with live preview.']].map(([id, d]) => ({ id, d, n: (local.find((t) => t.id === id) || {}).name }));
  const ldTools = local.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: `${BASE}/${t.id}/`, name: t.name }));
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': BASE + '/#org', name: 'Eynop', alternateName: ['Eynop app', 'Eynop.com', 'Eynop tools'], slogan: 'Everything you need in one place', email: 'info@eynop.com', contactPoint: { '@type': 'ContactPoint', email: 'info@eynop.com', contactType: 'customer support', availableLanguage: 'en' }, url: BASE + '/', logo: BASE + '/og/eynop.jpg', sameAs: ['https://github.com/Mithunsg08/eynop'] },
    { '@type': 'WebSite', '@id': BASE + '/#site', name: 'Eynop', alternateName: ['Eynop', 'Eynop app', 'Eynop.com'], url: BASE + '/', description: 'Free, private, local-first tools for your phone and browser.', publisher: { '@id': BASE + '/#org' }, inLanguage: 'en', potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: BASE + '/?q={search_term_string}' }, 'query-input': 'required name=search_term_string' } },
    { '@type': 'WebPage', '@id': BASE + '/#page', url: BASE + '/', name: `Eynop: free all-in-one tools app for Android and web`, dateModified: '2026-12-16', speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#what-is h2', '#what-is .ans'] }, isPartOf: { '@id': BASE + '/#site' }, about: { '@id': BASE + '/#org' }, breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Eynop', item: BASE + '/' }] } },
    { '@type': 'VideoObject', name: 'Eynop in 45 seconds', description: 'A 45-second look at Eynop: one app with 49 private tools, with real screens from the app.', thumbnailUrl: BASE + '/assets/video/eynop-first-marketing-poster.jpg', contentUrl: BASE + '/assets/video/eynop-first-marketing.mp4', uploadDate: '2026-12-18', duration: 'PT45S', inLanguage: 'en', publisher: { '@id': BASE + '/#org' } },
    { '@type': 'VideoObject', name: 'How Flow Studio works', description: 'Pick a ready-made flow, see every step, run it tool by tool, or build your own flow.', thumbnailUrl: BASE + '/assets/video/eynop-flow-how-it-works-poster.jpg', contentUrl: BASE + '/assets/video/eynop-flow-how-it-works.mp4', uploadDate: '2026-12-20', duration: 'PT42S', inLanguage: 'en', publisher: { '@id': BASE + '/#org' } },
    { '@type': 'HowTo', name: 'How to install Eynop', description: 'Install Eynop on Android, iPhone or a computer.', totalTime: 'PT2M', step: [{ '@type': 'HowToStep', name: 'Download', text: 'On Android, download Eynop.apk from the Get the app section. On iPhone or a computer, open the web app.', url: BASE + '/#get-app' }, { '@type': 'HowToStep', name: 'Install', text: 'Allow installs from your browser once and tap Install on Android, or choose Add to Home Screen (iPhone), or download the desktop app (Windows, Mac, Linux).' }, { '@type': 'HowToStep', name: 'Open a tool', text: 'Pick any tool. Most work offline. Private data in the Android app is encrypted on your device.' }] },
    { '@type': 'SoftwareApplication', name: 'Eynop', softwareVersion: '1.0', operatingSystem: 'Android', applicationCategory: 'UtilitiesApplication', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, downloadUrl: APK, image: BASE + '/og/eynop.jpg', description: `One free app with ${N} private tools: video and music player, recorder, alarm clock, notes, geo camera, converters, calculators and an Anti-Theft Guard.` },
    { '@type': 'ItemList', name: 'Eynop tools', numberOfItems: NW, itemListElement: ldTools },
    { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ] };
  const hero = ['video-player', 'music-player', 'geo-camera'].map((id) => local.find((t) => t.id === id)).filter(Boolean);
  const grid = local.map((t) => `<a class="tool" href="${t.id}/" data-id="${t.id}" data-cat="${t.cat}" data-q="${esc((t.name + ' ' + t.desc).toLowerCase())}"><div class="im">${shot(t, '')}</div><div class="tx"><h3>${esc(t.name)}</h3><p>${esc(t.desc)}</p>${badge(t)}</div></a>`).join('') + (guard ? `<a class="tool" href="features/#${guard.id}" data-id="${guard.id}" data-cat="${guard.cat}" data-q="${esc((guard.name + ' ' + guard.desc).toLowerCase())}"><div class="im" style="display:grid;place-items:center;font-size:3rem">${guard.icon}</div><div class="tx"><h3>${esc(guard.name)}</h3><p>${esc(guard.desc)}</p><span class="bd ok">Android app only</span></div></a>` : '');
  const chips = `<button class="chip" aria-pressed="true" data-f="all">All ${N}</button>` + CATS.filter((c) => local.some((t) => t.cat === c.id)).map((c) => `<button class="chip" aria-pressed="false" data-f="${c.id}">${esc(c.label)}</button>`).join('');
  return HEAD({ title: `Eynop: free all-in-one tools app for Android and web`, desc: `Eynop puts ${N} free, private tools in one app: players, recorder, scanner, notes, alarms and converters. Eynop Flow passes files between tools. No account, no ads.`, url: BASE + '/', up: '', ld }) + NAV('', '') + `
<main id="main">
<section id="quickstart"><div class="wrap">
<div class="qs-card">
<p class="qs-eyebrow" data-reveal>Start here</p>
<h2 data-reveal>Drop a file. Go straight to the right tool.</h2>
<p class="lead" data-reveal>Eynop figures out what it is and opens the right tool with it already loaded. Nothing is uploaded &mdash; it all stays on your device.</p>
<div id="qsDrop" class="qs-drop" tabindex="0" role="button" aria-label="Drop a file, or choose one, to find the right tool for it">
<div class="qs-ico" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M12 15.5V4m0 0 4 4m-4-4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 15.5v2.75A1.75 1.75 0 0 0 6.25 20h11.5a1.75 1.75 0 0 0 1.75-1.75V15.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
<p class="qs-t">Drop a file here, or <span class="qs-link">choose one</span></p>
<p class="qs-s">Photos, videos, audio, PDFs and text files</p>
<input id="qsFile" type="file" hidden></div>
<p id="qsMsg" class="qs-msg" role="status" aria-live="polite"></p>
</div></div></section>
<script src="eynop-flow.js"></script>
<script>(function(){
var drop=document.getElementById('qsDrop'),inp=document.getElementById('qsFile'),msg=document.getElementById('qsMsg');
if(!drop||!inp)return;
function go(f){
  if(!f)return;
  msg.textContent='';
  if(!window.EynopFlow){msg.textContent='Could not start just now \u2014 try again, or pick a tool from the list below.';return}
  var k=EynopFlow.kindOf(f.type,f.name);
  if(k==='other'){msg.textContent="We couldn't match that file to a tool yet \u2014 browse all tools below.";return}
  EynopFlow.choose([{blob:f,name:f.name}]);
}
drop.addEventListener('click',function(){inp.click()});
drop.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();inp.click()}});
inp.addEventListener('change',function(){go(inp.files&&inp.files[0]);inp.value=''});
['dragenter','dragover'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();e.stopPropagation();drop.classList.add('drag')})});
['dragleave','drop'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();e.stopPropagation();drop.classList.remove('drag')})});
drop.addEventListener('drop',function(e){var f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];go(f)});
})();</script>

<section class="stage ap-hero-stage dk" id="stage" data-steps="${esc(JSON.stringify(STEPS))}" aria-label="Eynop: a phone that walks through the tools">
<div class="pin"><div class="ap-glow" aria-hidden="true"></div>
<div class="ap-copy"><p class="eyebrow">Eynop</p><h1>Everything you need.<br><span>In one place.</span></h1><p class="lead">${N} private tools in one app. No account. No ads. Your data stays on your device.</p>
<div class="btns" id="hero-btns"><a class="btn pri" data-for="android" href="#get-app">Get the Android app</a><a class="btn ghost" data-for="desktop" href="#get-app">Get the desktop app</a><a class="btn ghost" data-for="web" href="app/">Open the web app</a></div></div>
<script>(function(){var ua=navigator.userAgent||'',k=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1)?'ios':/Android/i.test(ua)?'android':'desktop';var order={android:['android','desktop','web'],desktop:['desktop','android','web'],ios:['web','android','desktop']}[k];var box=document.getElementById('hero-btns');if(!box||!order)return;order.forEach(function(key,i){var el=box.querySelector('[data-for="'+key+'"]');if(!el)return;box.appendChild(el);el.classList.toggle('pri',i===0);el.classList.toggle('ghost',i!==0)})})()</script>
<div class="ap-say"><div class="ap-word"><b aria-live="polite">Watch.</b><p></p><a href="video-player/">Open Video Player ›</a></div><div class="ap-side" aria-hidden="true"><span>01 / ${String(STEPS.length).padStart(2, '0')}</span>${STEPS.map(() => '<i></i>').join('')}</div></div>
<figure class="ap-dev" aria-hidden="true"><div class="ap-frame"><span class="ap-isl"></span><div class="ap-scr">${STEPS.map((s, i) => `<img src="screenshots/${s.id}.webp" alt="" width="600" height="1077" decoding="async"${i ? '' : ' fetchpriority="high"'}>`).join('')}</div></div></figure>
</div></section>
<noscript><section class="dk" style="padding:40px 0"><div class="wrap"><p class="lead" style="margin:auto;text-align:center">${N} private tools in one app: ${STEPS.map((s) => `<a href="${s.id}/">${esc(s.n)}</a>`).join(', ')} and more.</p></div></section></noscript>

<section id="why-direct" class="dk" aria-labelledby="why-direct-h" style="background:radial-gradient(120% 60% at 50% 0,#0b3a75 0,#000 70%)" hidden><div class="wrap" style="max-width:760px"><div class="sh" style="margin-bottom:28px"><p style="margin:0 0 14px;font-weight:700;color:#ffd60a;letter-spacing:.08em;text-transform:uppercase;font-size:.85rem">Not on the Play Store, on purpose</p><h2 id="why-direct-h">The best of Eynop, on your phone.</h2><p>We stay off the Play Store so you get features its rules could limit.</p></div>
<div class="cols" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
<div class="card" style="padding:18px"><div style="font-size:1.6rem">&#128193;</div><h3 style="font-size:1.05rem;margin:8px 0 6px">Whole-phone scan</h3><p style="font-size:.9rem;line-height:1.4">Find big files anywhere. Play restricts this access.</p></div>
<div class="card" style="padding:18px"><div style="font-size:1.6rem">&#127916;</div><h3 style="font-size:1.05rem;margin:8px 0 6px">All your videos</h3><p style="font-size:.9rem;line-height:1.4">Found automatically. Play needs special approval.</p></div>
<div class="card" style="padding:18px"><div style="font-size:1.6rem">&#9200;</div><h3 style="font-size:1.05rem;margin:8px 0 6px">Full-screen alarms</h3><p style="font-size:.9rem;line-height:1.4">Play may not switch this on by default for an all-in-one app.</p></div>
<div class="card" style="padding:18px"><div style="font-size:1.6rem">&#128267;</div><h3 style="font-size:1.05rem;margin:8px 0 6px">Stays awake</h3><p style="font-size:.9rem;line-height:1.4">Ask to skip battery limits. Play restricts who can ask.</p></div>
<div class="card" style="padding:18px"><div style="font-size:1.6rem">&#128203;</div><h3 style="font-size:1.05rem;margin:8px 0 6px">Background helpers</h3><p style="font-size:.9rem;line-height:1.4">Clipboard save and Charge Guard. Play reviews each one.</p></div>
<div class="card" style="padding:18px"><div style="font-size:1.6rem">&#128640;</div><h3 style="font-size:1.05rem;margin:8px 0 6px">Faster updates</h3><p style="font-size:.9rem;line-height:1.4">Straight from us, with no store review wait.</p></div>
</div>
<h3 style="text-align:center;margin:32px 0 14px">Also packed into the app</h3>
<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px"><span class="chip" style="cursor:default;display:inline-flex;align-items:center">Home-screen widgets</span><span class="chip" style="cursor:default;display:inline-flex;align-items:center">Anti-Theft Guard</span><span class="chip" style="cursor:default;display:inline-flex;align-items:center">Encrypted private data</span><span class="chip" style="cursor:default;display:inline-flex;align-items:center">${N} tools in one</span><span class="chip" style="cursor:default;display:inline-flex;align-items:center">No ads</span><span class="chip" style="cursor:default;display:inline-flex;align-items:center">No account</span></div>
<p style="text-align:center;margin-top:28px"><a class="btn pri" data-apk data-where="why-direct" href="${APK}" download>Download Eynop for Android</a></p>
<p class="fine" style="text-align:center">Free &middot; ${APK_MB} MB. Android may warn you about apps from outside the Play Store. <a href="#get-app">See how to install</a>.</p></div></section>
<script>(function(){var s=document.getElementById('why-direct');if(s&&/Android/i.test(navigator.userAgent||'')&&!window.Capacitor)s.hidden=false})()</script>
<section id="watch" class="dk" aria-labelledby="watch-h"><div class="wrap"><div class="sh" data-reveal><h2 id="watch-h">See Eynop in 45 seconds.</h2><p>Real screens from the app. Starts muted: tap for sound.</p></div>
<div data-reveal>${vidBox({ file: 'eynop-first-marketing.mp4', small: 'eynop-first-marketing-720.mp4', poster: 'eynop-first-marketing-poster.jpg', label: 'Eynop in 45 seconds: one app with 49 private tools', caption: '45 seconds · captions on screen · music by Eynop' })}</div></div></section>

<section class="ap-stats dk"><div class="wrap"><div data-reveal><b data-count="${N}">${N}</b><span>tools in one app</span></div><div data-reveal style="--i:1"><b>0</b><span>accounts or ads</span></div><div data-reveal style="--i:2"><b data-count="${offlineN}">${offlineN}</b><span>tools that work fully offline</span></div><div data-reveal style="--i:3"><b class="sm">AES-256</b><span>encryption for private data in the app</span></div></div></section>

${flowSections('')}
<section id="desktop"><div class="wrap"><div class="sh" data-reveal><h2>Eynop for desktop.</h2><p>The same tools on Windows, macOS and Linux.</p></div>
<div class="ap-bento">
<div class="a dk-t" data-reveal><div><span class="k">Windows</span><h3>Installer or portable.</h3><p>Windows 10 and 11, 64-bit. Run the installer, or the portable file with no install. <a href="https://github.com/Mithunsg08/eynop/releases/tag/desktop-latest">Download from GitHub</a></p></div></div>
<div class="b" data-reveal style="--i:1"><div><span class="k">macOS</span><h3>Intel and Apple silicon.</h3></div><p style="margin:0">A .dmg or .zip. Right-click the app and choose Open the first time.</p></div>
<div class="c" data-reveal><div><span class="k">Linux</span><h3>AppImage or .deb.</h3><p>Make the AppImage executable and run it, or install the .deb on Debian and Ubuntu.</p></div></div>
<div class="d" data-reveal style="--i:1"><div><span class="k">Private</span><h3>Everything stays on your computer.</h3><p>No account, no ads. Android-only features (background alarms, widgets, Anti-Theft Guard) are not in the desktop app. The builds are not code-signed yet, so Windows and macOS may show a warning.</p></div></div>
</div></div></section>
<section id="desktop-works"><div class="wrap"><div class="sh" data-reveal><h2>What works on desktop.</h2><p>Plainly, tool by tool. Tools that need a phone are hidden in the desktop app.</p></div>
<details class="more" style="text-align:center"><summary>See the full list</summary><div style="text-align:left">${DESKTOP_LISTS}</div></details>
</div></section>
${widgetsAlarmSections('')}

<section id="what-is"><div class="wrap"><div class="sh" data-reveal><h2>What is Eynop?</h2></div>
<div class="what" data-reveal><div><p class="ans"><strong>Eynop is a free app and website that puts ${N} everyday tools in one place.</strong> It includes a video and music player, recorder, geo camera, document scanner, notes and to-dos, alarms, calculators, converters, trackers and games. There is no account and no advertising, and what you make stays on your device.</p>
<p>It is built for people who would otherwise install a different app for every small job, each with its own sign-up, ads and uploads. Eynop runs on Android as an app (${APK_MB} MB), and on iPhone and computers in the browser.</p></div>
<dl class="kv"><div><dt>Price</dt><dd>Free</dd></div><div><dt>Account</dt><dd>None</dd></div><div><dt>Tools</dt><dd>${N}</dd></div><div><dt>Offline</dt><dd>${offlineN} fully, most partly</dd></div><div><dt>Platforms</dt><dd>Android, iPhone, web</dd></div><div><dt>Data</dt><dd>On your device</dd></div></dl></div></div></section>

<section class="alt" id="private"><div class="wrap"><div class="sh" data-reveal><h2>Private. By design.</h2><p>No sign-up. No ads. No Eynop server that ever sees your files.</p></div>
<div class="ap-bento">
<div class="a dk-t" data-reveal><div><span class="k">On your device</span><h3>What you make stays with you.</h3><p>Notes, trackers, recordings, photos and settings are saved on your phone. Files you pick are processed in the app, never uploaded.</p></div><span class="big">0</span></div>
<div class="b" data-reveal style="--i:1"><div><span class="k">Offline</span><h3>No signal? No problem.</h3></div><span class="big" data-count="${offlineN}">${offlineN}</span><p style="margin:0">tools work fully offline.</p></div>
<div class="c" data-reveal><div><span class="k">Encrypted</span><h3>AES-256-GCM, with a key only you hold.</h3><p>Private data in the Android app is encrypted with a password you choose, or a device-only key. <a href="security/">How it is protected</a></p></div></div>
<div class="d dk-t" data-reveal style="--i:1"><div><span class="k">Honest</span><h3>Online tools say so.</h3><p>Streaming, weather and downloads use the internet, and are labelled. <a href="privacy/">See what is sent</a></p></div></div>
<div class="e" data-reveal><div><span class="k">Yours to keep</span><h3>Back up. Restore. Delete in one tap.</h3><p>Save everything to a password-protected file, move it to another phone, or wipe it all. A forgotten password cannot be recovered by anyone, by design.</p></div></div>
</div></div></section>

<section class="stage ap-reel dk" id="reel-stage" aria-labelledby="reel-h"><div class="pin">
<div class="reel__intro"><p class="eyebrow">Highlights</p><h2 id="reel-h">Small tools. Big range.</h2><p class="reel__count" aria-hidden="true"><span class="now">01</span> / ${String(REEL.length).padStart(2, '0')}<span class="rbar"><span></span></span></p></div>
<ol class="reel__track">${REEL.map((r) => `<li class="reel__card"><figure><div class="reel__frame"><img src="screenshots/${r.id}.webp" alt="${esc(r.n)}: ${esc(r.d)}" width="600" height="1077" loading="lazy" decoding="async"></div><figcaption><a href="${r.id}/" style="color:inherit">${esc(r.n)}</a><small>${esc(r.d)}</small></figcaption></figure></li>`).join('')}</ol>
</div></section>

<section id="finder" class="alt"><div class="wrap"><div class="sh"><h2>What do you want to do?</h2><p>Pick a job and go straight to the tool that does it.</p></div><div class="cols int-g"><a class="card int" href="video-player/"><span class="ico">▶️</span><b>Watch a video</b></a><a class="card int" href="music-player/"><span class="ico">🎵</span><b>Play my music</b></a><a class="card int" href="image-compress/"><span class="ico">🗜️</span><b>Compress a photo</b></a><a class="card int" href="document-scanner/"><span class="ico">📄</span><b>Scan a document</b></a><a class="card int" href="image-to-pdf-converter/"><span class="ico">📑</span><b>Make a PDF from photos</b></a><a class="card int" href="background-removal/"><span class="ico">✂️</span><b>Remove a background</b></a><a class="card int" href="alarm-clock/"><span class="ico">⏰</span><b>Set an alarm</b></a><a class="card int" href="notes-to-do-list/"><span class="ico">📝</span><b>Take notes</b></a><a class="card int" href="expense-tracker/"><span class="ico">💸</span><b>Track my spending</b></a><a class="card int" href="split-bills/"><span class="ico">🧾</span><b>Split a bill</b></a><a class="card int" href="password-generator/"><span class="ico">🔑</span><b>Make a strong password</b></a><a class="card int" href="unit-converter/"><span class="ico">📏</span><b>Convert units</b></a><a class="card int" href="qr-scanner/"><span class="ico">🔳</span><b>Scan a QR code</b></a><a class="card int" href="geo-camera/"><span class="ico">📍</span><b>Stamp photos with location</b></a><a class="card int" href="recorder/"><span class="ico">⏺️</span><b>Record my voice or screen</b></a><a class="card int" href="json-formatter/"><span class="ico">🧩</span><b>Format JSON</b></a><a class="card int" href="word-counter/"><span class="ico">🔤</span><b>Count words</b></a><a class="card int" href="focus-timer/"><span class="ico">🍅</span><b>Focus for 25 minutes</b></a></div><p class="fine center"><a href="tools/">Or browse all ${N} tools →</a></p></div></section>

<section id="tools"><div class="wrap"><div class="sh"><h2>All ${N} tools</h2><p>Tap a tool to see how it works, then open it. The label shows whether it works offline. <a href="features/">Read what each one can do →</a></p></div>
<div class="tools-bar" role="group" aria-label="Filter tools">${chips}<input class="search" id="q" type="search" placeholder="Search tools" aria-label="Search tools"></div>
<div class="grid" id="grid">${grid}</div><p id="none" class="fine" hidden>No tool matches that search.</p>
${ext.map((t) => `<p class="fine">Also from the maker: <a href="${t.external}" target="_blank" rel="noopener">${esc(t.name)}</a>, ${esc(t.desc.replace(/\.$/, ''))}. It has its own privacy policy.</p>`).join('')}
</div></section>

<section id="categories"><div class="wrap prose" style="max-width:860px"><div class="sh" style="text-align:left;margin-left:0"><h2>Free online tools for every day</h2><p>Eynop groups its ${N} tools into the jobs people do most. Each one opens instantly, with no sign-up.</p></div>
<details class="more"><summary>Read the tools by group</summary>${CATS.filter((c) => local.some((t) => t.cat === c.id)).map((c) => `<h3 style="margin:28px 0 6px;font-size:1.4rem">${esc(c.label)}</h3><p>${local.filter((t) => t.cat === c.id).map((t) => `<a href="${t.id}/"><strong>${esc(t.name)}</strong></a> (${esc(t.desc.replace(/\.$/, '').toLowerCase())})`).join(', ')}.</p>`).join('')}</details>
</div></section>

<section id="storage" class="alt"><div class="wrap"><div class="sh"><h2>Storage calculator: many apps or one?</h2><p>Enter how many single-purpose apps you would otherwise install and roughly how big each one is. The Eynop figure is measured; yours is your estimate.</p></div>
<div class="calc">
<div class="box">
<label for="nApps">Apps you would install <output id="nOut">50</output></label>
<input id="nApps" type="range" min="1" max="60" value="50" aria-describedby="calcNote">
<label for="sApp">Average size of one app <output id="sOut">30 MB</output></label>
<input id="sApp" type="range" min="2" max="200" value="30" aria-describedby="calcNote">
<div class="pre" role="group" aria-label="Quick sizes"><button type="button" data-mb="10" aria-pressed="false">10 MB</button><button type="button" data-mb="30" aria-pressed="true">30 MB</button><button type="button" data-mb="60" aria-pressed="false">60 MB</button><button type="button" data-mb="100" aria-pressed="false">100 MB</button></div>
<p class="fine" id="calcNote">The average size is an assumption, not a measurement: app sizes vary a lot. To use real numbers, open your phone’s Settings, then Apps, sort by size, and enter what your own apps take.</p>
</div>
<div class="box res" aria-live="polite">
<div class="row"><span>Your <b id="rN">50</b> separate apps</span><b id="rA">1.5 GB</b></div>
<div><div class="bar2"><i id="barA" style="width:100%"></i></div></div>
<div class="row"><span>Eynop, all ${N} tools</span><b id="rH">${APK_MB} MB</b></div>
<div><div class="bar2"><i id="barH" style="width:2%"></i></div></div>
<div class="row hi"><span id="rLbl">You would save about</span><b id="rS">1.5 GB</b></div>
<p class="fine" style="margin:0">Eynop is ${APK_MB} MB to download (version 1.0, measured ${CHECKED}). Installed size and each app’s saved data are larger for both. Eynop covers ${N} jobs; the apps you compare against may do more than the matching Eynop tool.</p>
</div></div></div></section>

<section id="compare"><div class="wrap"><div class="sh"><h2>Compare with popular apps</h2><p>Four short sheets. Where another app is better, the sheet says so. Facts about other apps were checked on ${CHECKED} and link to their sources; terms change, so check the app’s own page before you decide.</p></div>
<div class="tabs2" role="tablist" aria-label="Comparison sheets"><button role="tab" aria-selected="true" aria-controls="sh1" id="t1" type="button">Video and music</button><button role="tab" aria-selected="false" aria-controls="sh2" id="t2" type="button" tabindex="-1">Notes and tasks</button><button role="tab" aria-selected="false" aria-controls="sh4" id="t4" type="button" tabindex="-1">Alarm reminders</button><button role="tab" aria-selected="false" aria-controls="sh3" id="t3" type="button" tabindex="-1">What you give up</button></div>

<div class="sheet" role="tabpanel" tabindex="0" id="sh1" aria-labelledby="t1"><table><caption class="srcs" style="caption-side:bottom;text-align:left;padding:12px 16px">VLC is built by the VideoLAN project; Spotify Free limits are from a SoundGuys comparison (12 June 2025). Sources below.</caption>
<thead><tr><th scope="col">Video and music</th><th scope="col" class="us">Eynop (Video and Music Player)</th><th scope="col">VLC for Android</th><th scope="col">Spotify Free</th></tr></thead><tbody>
<tr><th scope="row">Price</th><td class="us y">Free</td><td class="y">Free</td><td class="y">Free plan with limits</td></tr>
<tr><th scope="row">Account needed</th><td class="us y">No</td><td class="y">No</td><td class="n">Yes, a Spotify account</td></tr>
<tr><th scope="row">Ads</th><td class="us y">None</td><td class="y">None</td><td class="n">Ads between songs</td></tr>
<tr><th scope="row">Your own files</th><td class="us y">Videos and music from your phone</td><td class="y">Yes, and it plays a very wide range of formats</td><td class="n">Streaming catalogue</td></tr>
<tr><th scope="row">Live TV and web links</th><td class="us y">Live TV list, stream search and pasted links (needs internet)</td><td class="y">Network streams you open yourself</td><td class="n">No</td></tr>
<tr><th scope="row">Offline downloads</th><td class="us y">Your own files play offline</td><td class="y">Your own files play offline</td><td class="n">Premium only</td></tr>
<tr><th scope="row">Formats</th><td class="us">Whatever your phone’s built-in decoders play (MKV may not work)</td><td>Built for broad format support: the better choice for unusual files</td><td>Not applicable</td></tr>
<tr><th scope="row">Source code</th><td class="us">Public to read, not open source</td><td>Open source</td><td>Closed</td></tr>
</tbody></table></div>

<div class="sheet" role="tabpanel" tabindex="0" id="sh2" aria-labelledby="t2" hidden><table><caption class="srcs" style="caption-side:bottom;text-align:left;padding:12px 16px">Account and sync facts for Google Keep are from TechRadar (1 April 2024); Microsoft To Do from Microsoft’s support page. Sources below.</caption>
<thead><tr><th scope="col">Notes and tasks</th><th scope="col" class="us">Eynop (Notes and To-do, Habits, Expenses)</th><th scope="col">Google Keep</th><th scope="col">Microsoft To Do</th></tr></thead><tbody>
<tr><th scope="row">Account needed</th><td class="us y">No</td><td class="n">Yes, a Google account</td><td class="n">Yes: free with a personal Microsoft account; work or school accounts need a supported licence</td></tr>
<tr><th scope="row">Sync across devices</th><td class="us n">No. Move data with an encrypted backup file</td><td class="y">Yes, while connected to the internet</td><td class="y">Yes, with your account</td></tr>
<tr><th scope="row">Where data lives</th><td class="us y">On your device only; encrypted in the Android app</td><td>In your Google account</td><td>In your Microsoft account</td></tr>
<tr><th scope="row">Habits and expenses</th><td class="us y">Built in, same app</td><td>Notes and lists only</td><td>Tasks and lists only</td></tr>
<tr><th scope="row">Sharing and teamwork</th><td class="us n">None</td><td class="y">Notes can be shared</td><td class="y">Lists can be shared</td></tr>
<tr><th scope="row">Reminders</th><td class="us y">Yes, in the Android app</td><td>Yes, at a date and time</td><td>Yes, at a date and time</td></tr>
<tr><th scope="row">Alarm reminders</th><td class="us y">Ring like an alarm with Snooze and Stop (optional), or repeat every few minutes or hours</td><td class="n">Notification only; no alarm, snooze or repeat every few minutes listed</td><td class="n">Notification only; no alarm, snooze or repeat every few minutes listed</td></tr>
</tbody></table></div>

<div class="sheet" role="tabpanel" tabindex="0" id="sh4" aria-labelledby="t4" hidden><table><caption class="srcs" style="caption-side:bottom;text-align:left;padding:12px 16px">Where it says “Not listed”, the app’s help page does not describe it; it may still exist. Sources below. <a href="eynop-alarm-reminders/">Full comparison</a></caption>
<thead><tr><th scope="col">Alarm reminders</th><th scope="col" class="us">Eynop (Habits, Water, Breathing, To-do, Expenses)</th><th scope="col">Google Keep</th><th scope="col">Microsoft To Do</th></tr></thead><tbody>
<tr><th scope="row">Reminder at a date and time</th><td class="us y">Yes</td><td class="y">Yes</td><td class="y">Yes</td></tr>
<tr><th scope="row">Every few minutes or hours (for example, water)</th><td class="us y">Yes: every 5, 10, 20 or 30 minutes, hourly or your own interval</td><td>Not listed</td><td>Not listed</td></tr>
<tr><th scope="row">Rings like an alarm, with Snooze and Stop</th><td class="us y">Yes, optional</td><td class="n">Notification (no alarm or snooze listed)</td><td class="n">Notification (no alarm or snooze listed)</td></tr>
<tr><th scope="row">Built into habit, water, breathing and expense tools</th><td class="us y">Yes, one shared control</td><td class="n">No: reminders are for notes</td><td class="n">No: reminders are for tasks</td></tr>
<tr><th scope="row">Account needed</th><td class="us y">No</td><td class="n">Google account</td><td class="n">Microsoft account</td></tr>
</tbody></table></div>

<div class="sheet" role="tabpanel" tabindex="0" id="sh3" aria-labelledby="t3" hidden><table><caption class="srcs" style="caption-side:bottom;text-align:left;padding:12px 16px">This sheet describes Eynop only, so you can judge the trade-off.</caption>
<thead><tr><th scope="col">If you need…</th><th scope="col" class="us">Eynop</th><th scope="col">Better to use</th></tr></thead><tbody>
<tr><th scope="row">Notes on your phone and laptop</th><td class="us n">No sync between devices</td><td>An account-based notes app</td></tr>
<tr><th scope="row">Playing every kind of video file</th><td class="us">Limited to what your phone can decode</td><td>A dedicated player such as VLC</td></tr>
<tr><th scope="row">Working with other people</th><td class="us n">No sharing or accounts</td><td>A cloud tool built for teams</td></tr>
<tr><th scope="row">A professional editor, scanner or recorder</th><td class="us">Everyday features only</td><td>A specialist app</td></tr>
<tr><th scope="row">No account, no ads, data on the device</th><td class="us y">Yes</td><td>That is the case Eynop is built for</td></tr>
<tr><th scope="row">One small install for many small jobs</th><td class="us y">${APK_MB} MB for ${N} tools</td><td>Separate apps add up: try the calculator above</td></tr>
</tbody></table></div>
<p class="srcs">Sources: <a href="https://www.soundguys.com/free-spotify-vs-premium-36632/" rel="noopener">SoundGuys, Spotify Free vs Premium</a> · <a href="https://www.techradar.com/computing/websites-apps/in-praise-of-google-keep-an-ode-to-the-digital-notebook-for-modern-minds" rel="noopener">TechRadar on Google Keep</a> · <a href="https://support.microsoft.com/en-us/Outlook/which-accounts-can-i-use-microsoft-to-do-with" rel="noopener">Microsoft: accounts for To Do</a> · <a href="https://support.google.com/keep/answer/3187168" rel="noopener">Google Keep: reminders</a> · <a href="https://support.microsoft.com/en-us/todo/add-due-dates-and-reminders-in-microsoft-to-do" rel="noopener">Microsoft: reminders in To Do</a> · <a href="https://www.videolan.org/vlc/" rel="noopener">VideoLAN: VLC</a>. Spotify and VLC account and ad details are as published on their own sites.</p>
</div></section>

<section id="get-app" class="alt"><div class="wrap"><div class="sh"><h2>Get Eynop</h2><p>One app with every tool. It finds the videos and music on your phone, keeps playback going with the screen off, and sends alarm and reminder notifications.</p></div>
<div class="getg">
<div class="card" data-for="android"><h3>Android phone or tablet</h3><p>Free download. Your phone may ask once to allow installs from your browser, and Google Play Protect may offer to scan the app: tap <b>Scan</b> or <b>Install anyway</b>. If your browser says the file "may be harmful", that is its standard warning for any app that is not from the Play Store and is not yet widely downloaded. Tap <b>Download anyway</b>. Updates keep the same signature, so they install over your current copy.</p><p style="margin-top:14px"><a class="btn pri" data-apk data-where="hub-section" href="${APK}" download>Download for Android</a></p></div>
<div class="card" data-for="ios"><h3>iPhone and iPad</h3><p>Open the web app, tap Share, then <b>Add to Home Screen</b>. Many tools run offline. App-only tools such as Anti-Theft Guard are Android only.</p><p style="margin-top:14px"><a class="btn ghost" href="app/">Open the web app</a></p></div>
<div class="card" data-for="desktop"><h3>Windows, Mac and Linux app</h3><p>The button downloads the file straight away, like the Android app. It picks Windows, macOS or Linux for the computer you are on (Windows if it can&rsquo;t tell), and every other file is listed below. Windows gets an installer (or a portable file that needs no install), macOS a .dmg, Linux an AppImage or .deb. It is not code-signed yet, so Windows or macOS may show a warning the first time: choose <b>More info &rarr; Run anyway</b> on Windows, or right-click &rarr; <b>Open</b> on macOS. Chromebook: open the web app and use your browser&rsquo;s install button.</p><p style="margin-top:14px"><a class="btn pri" id="dkMain" data-where="desktop" href="https://github.com/Mithunsg08/eynop/releases/download/desktop-latest/Eynop-Setup-1.0.0-win-x64.exe" download>Download for Windows</a> <a class="btn ghost" href="app/">Open the web app</a></p><p class="dk-all" style="margin-top:12px;font-size:.9rem;line-height:1.9"><b>All downloads:</b> <a data-dk="win-setup" data-where="desktop-all" href="https://github.com/Mithunsg08/eynop/releases/download/desktop-latest/Eynop-Setup-1.0.0-win-x64.exe" download>Windows installer</a> &middot; <a data-dk="win-portable" data-where="desktop-all" href="https://github.com/Mithunsg08/eynop/releases/download/desktop-latest/Eynop-Portable-1.0.0-win-x64.exe" download>Windows portable</a> &middot; <a data-dk="mac-arm" data-where="desktop-all" href="https://github.com/Mithunsg08/eynop/releases/download/desktop-latest/Eynop-1.0.0-mac-arm64.dmg" download>macOS Apple silicon</a> &middot; <a data-dk="mac-x64" data-where="desktop-all" href="https://github.com/Mithunsg08/eynop/releases/download/desktop-latest/Eynop-1.0.0-mac-x64.dmg" download>macOS Intel</a> &middot; <a data-dk="linux-appimage" data-where="desktop-all" href="https://github.com/Mithunsg08/eynop/releases/download/desktop-latest/Eynop-1.0.0-linux-x86_64.AppImage" download>Linux AppImage</a> &middot; <a data-dk="linux-deb" data-where="desktop-all" href="https://github.com/Mithunsg08/eynop/releases/download/desktop-latest/Eynop-1.0.0-linux-amd64.deb" download>Linux .deb</a></p></div>
</div></div></section>

<section id="faq"><div class="wrap faq" style="margin:auto"><div class="sh"><h2>Questions</h2></div>${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>

<section class="cta-band"><div class="wrap"><div class="cta-in"><h2>Everything you need, in one place.</h2><p>Get all ${N} tools in one free Android app, or open them in your browser right now. No account, no ads.</p><div class="btns"><a class="btn" href="#get-app">Download for Android</a><a class="btn ghost" href="app/">Open the web app</a></div></div></div></section>

<section id="contact" class="alt"><div class="wrap"><div class="contact"><h2>Say hello</h2><p>Questions, ideas for a tool, or a problem to report? Write to us. A real person reads it.</p><a class="mail" href="mailto:info@eynop.com">info@eynop.com</a><p class="fine">Please do not send passwords, recovery data or private files by email. Eynop cannot recover a forgotten password.</p></div></div></section>

<section id="support"><div class="wrap"><div class="sh" data-reveal><h2>Support Eynop.</h2><p>Eynop stays free, with no account and no ads. If it saves you a few other apps and you&rsquo;d like to help keep it that way, you can buy the developer a coffee &mdash; entirely optional, and nothing in the app changes either way.</p></div><p style="text-align:center"><a class="btn pri" href="https://buymeacoffee.com/mithunsg08n" target="_blank" rel="noopener">\u2615 Buy me a coffee</a></p></div></section>
</main>` + FOOT('') + `
<script>(function(){var n=document.getElementById('nApps'),a=document.getElementById('sApp');if(!n||!a)return;var H=${APK_MB},T=${N};function f(mb){return mb>=1024?(mb/1024).toFixed(mb>=10240?0:1)+' GB':Math.round(mb)+' MB'}
function run(){var c=+n.value,s=+a.value,tot=c*s,sv=tot-H;document.getElementById('nOut').textContent=c;document.getElementById('sOut').textContent=s+' MB';document.getElementById('rN').textContent=c;document.getElementById('rA').textContent=f(tot);document.getElementById('rH').textContent=H+' MB';
var m=Math.max(tot,H);document.getElementById('barA').style.width=Math.max(3,tot/m*100)+'%';document.getElementById('barH').style.width=Math.max(2,H/m*100)+'%';
document.getElementById('rLbl').textContent=sv>=0?'You would save about':'Eynop would take more by about';document.getElementById('rS').textContent=f(Math.abs(sv));
[].forEach.call(document.querySelectorAll('.calc .pre button'),function(b){b.setAttribute('aria-pressed',String(+b.dataset.mb===s))})}
n.oninput=a.oninput=run;[].forEach.call(document.querySelectorAll('.calc .pre button'),function(b){b.onclick=function(){a.value=b.dataset.mb;run()}});run();
var tabs=[].slice.call(document.querySelectorAll('.tabs2 [role=tab]'));function sel(t){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on});t.focus()}
tabs.forEach(function(t,i){t.onclick=function(){sel(t)};t.onkeydown=function(e){var k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(k){e.preventDefault();sel(tabs[(i+k+tabs.length)%tabs.length])}}})})();</script><script src="hey-search.js"></script><script src="track-config.js"></script><script src="heytrack.js"></script><script src="install-prompt.js" defer></script>
<script>(function(){var g=document.getElementById('grid'),cs=[].slice.call(g.children),q=document.getElementById('q'),bs=[].slice.call(document.querySelectorAll('.chip')),f='all',n=document.getElementById('none');
var T=window.HEY_TOOLS_LITE||{};function run(){var t=q.value.trim(),c=0,sc=[];cs.forEach(function(e,i){var s=1;if(t){var o=T[e.dataset.id]||{id:e.dataset.id,name:e.querySelector('h3').textContent,desc:e.querySelector('p').textContent,cat:e.dataset.cat};s=window.HeySearch?window.HeySearch.score(o,t):(e.dataset.q.indexOf(t.toLowerCase())>=0?1:0)}var ok=(f==='all'||e.dataset.cat===f)&&s>0;e.hidden=!ok;if(ok){c++;sc.push([e,s,i])}});if(t){sc.sort(function(a,b){return b[1]-a[1]||a[2]-b[2]});sc.forEach(function(x){g.appendChild(x[0])})}else{cs.forEach(function(e){g.appendChild(e)})}n.hidden=c>0}
bs.forEach(function(b){b.onclick=function(){f=b.dataset.f;bs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});run()}});q.oninput=run;try{var pq=new URLSearchParams(location.search).get('q');if(pq){q.value=pq;run()}}catch(e){}
var ua=navigator.userAgent||'',k=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1)?'ios':/Android/i.test(ua)?'android':'desktop',c=document.querySelector('.getg [data-for="'+k+'"]');if(c){c.classList.add('is-you');c.parentNode.insertBefore(c,c.parentNode.firstChild)}})();</script>
<script>(function(){var ua=navigator.userAgent||'',pf=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'',os=/Android|iPhone|iPad|iPod/i.test(ua)?'':/Win/i.test(pf+ua)?'win':/Mac/i.test(pf+ua)?'mac':/Linux|X11|CrOS/i.test(pf+ua)&&!/CrOS/.test(ua)?'linux':'';
var map={'win-setup':/Setup.*win.*\.exe$/i,'win-portable':/Portable.*win.*\.exe$/i,'mac-arm':/mac-arm64\.dmg$/i,'mac-x64':/mac-x64\.dmg$/i,'linux-appimage':/\.AppImage$/i,'linux-deb':/\.deb$/i};
var main=document.getElementById('dkMain'),kind={win:['win-setup','Windows'],mac:['mac-arm','macOS'],linux:['linux-appimage','Linux']}[os];
function apply(){if(!main||!kind)return;var a=document.querySelector('[data-dk="'+kind[0]+'"]');if(a){main.href=a.href;main.setAttribute('download','');main.textContent='Download for '+kind[1]+(os==='mac'?' (Apple silicon)':'')}}
apply();
try{fetch('https://api.github.com/repos/Mithunsg08/eynop/releases/tags/desktop-latest',{headers:{Accept:'application/vnd.github+json'}}).then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.assets)return;[].forEach.call(document.querySelectorAll('[data-dk]'),function(a){var re=map[a.getAttribute('data-dk')];for(var i=0;i<j.assets.length;i++)if(re&&re.test(j.assets[i].name)){a.href=j.assets[i].browser_download_url;break}});apply()}).catch(function(){})}catch(e){}})();</script>
</body></html>
`;
}


const CATINTRO = {
  media: 'Players and recorders that work with files on your own phone. Streaming and live TV need internet; your own files do not.',
  image: 'Resize, compress, convert and scan images and PDFs on your device. The files you pick are processed locally and are not uploaded.',
  daily: 'Notes, trackers, timers and reminders for the everyday. Data stays on your device and is encrypted inside the Android app.',
  utility: 'Small tools for quick jobs: calculators, converters, scanners, a flashlight, a compass and more. Most work with no connection.',
  dev: 'Formatters, encoders and pickers for people who build things. Everything runs in the page, so what you paste stays with you.',
  games: 'A few games for short breaks, built to run in the page without an account.',
  business: 'Money tools for bills, budgets and invoices that keep their figures on your device.'
};
const PERM_TXT = { video: 'Asks for access to your videos (a folder you choose).', audio: 'Asks for access to your music (a folder you choose).', camera: 'Asks for the camera.', mic: 'Asks for the microphone, and the camera or screen when you record video or screen.', motion: 'Uses the motion sensor.', geo: 'Asks for the camera and your location.', torch: 'Uses the camera light.' };
function dataLine(t) {
  const keys = SPOL.keys.filter((k) => k.tool === t.id);
  if (!keys.length) return 'Eynop keeps nothing for this tool beyond what is on screen. There is no saved history.';
  if (keys.some((k) => k.encrypted === 'app-only' || k.encrypted === true)) return 'Saved on this device only, never sent to Eynop. Encrypted in the Android app; on the website it sits in your browser’s local storage, unencrypted.';
  return 'Settings and history are saved on this device only and are not sent to Eynop.';
}
function detail(t) {
  const d = FDET[t.id]; if (!d) return '';
  const li = (a) => a.map((x) => `<li>${esc(x)}</li>`).join('');
  return `<div class="det"><div><h3>How to use it</h3><ol>${li(d.how)}</ol></div><div><h3>Good to know</h3><ul>${li(d.tips)}</ul></div><div><h3>Limits</h3><ul>${li(d.limits)}</ul></div></div>` +
    `<p class="data-line"><b>Your data:</b> ${esc(dataLine(t))}${t.perm && PERM_TXT[t.perm] ? ' <b>Permission:</b> ' + esc(PERM_TXT[t.perm]) : ''}</p>`;
}

/* ---------------- features page ---------------- */
function features() {
  const combined = [
    { id: 'flow-stage', name: 'Eynop Flow' },
    { id: 'flow-studio', name: 'Flow Studio' },
    { id: 'widgets', name: 'Eynop Widgets' },
    { id: 'alarm-reminders', name: 'Eynop Alarm Reminders' }
  ].concat(guard ? [{ id: guard.id, name: guard.name }] : []);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'ItemList', name: 'What connects Eynop\u2019s tools', numberOfItems: combined.length, itemListElement: combined.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: `${BASE}/features/#${c.id}` })) },
    { '@type': 'CollectionPage', name: 'Eynop features', dateModified: '2026-12-30', url: BASE + '/features/', description: `What connects Eynop's tools: Eynop Flow, Flow Studio, Widgets and Alarm Reminders.`, isPartOf: { '@id': BASE + '/#site' } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Eynop', item: BASE + '/' }, { '@type': 'ListItem', position: 2, name: 'Features', item: BASE + '/features/' }] }
  ] };
  const guardCard = guard ? `<section id="${guard.id}"><div class="wrap"><div class="sh" data-reveal><h2>${esc(guard.name)}.</h2><p>${esc(guard.desc)}</p></div>
<div class="ap-bento">
<div class="a dk-t" data-reveal><div><span class="k">Alerts</span><h3>A loud alarm if it senses trouble.</h3><p>Rings if the charger is unplugged while armed, or if it senses a snatch (carried away, not just picked up and put down); sensing is not perfect.</p></div></div>
<div class="b" data-reveal style="--i:1"><div><span class="k">Keeps going</span><h3>Until you unlock.</h3></div><p style="margin:0">Or until your own time limit.</p></div>
<div class="c" data-reveal><div><span class="k">Logged</span><h3>History on the device.</h3><p>A log of events, kept only on your phone.</p></div></div>
<div class="d" data-reveal style="--i:1"><div><span class="k">Honest</span><h3>Not a promise.</h3><p>Eynop alerts you when it senses theft or a snatch. It cannot stop a restart or power-off.</p></div></div>
</div><p style="text-align:center;margin-top:28px"><a class="btn pri" href="../#get-app">Get the Android app</a></p></div></section>` : '';
  return HEAD({ title: `Eynop features: Flow, Widgets and Alarm Reminders`, desc: `The features that connect Eynop's tools: Eynop Flow passes a file from one tool to the next, Flow Studio runs ready-made multi-tool flows, Widgets put tools on your home screen, and Alarm Reminders share one reminder system across six tools.`, url: BASE + '/features/', up: '../', ld }) + NAV('features', '../') + `
<main id="main"><div class="wrap"><div style="padding:clamp(28px,5vw,56px) 0 8px"><p class="crumb"><a href="../">Eynop</a> › Features</p><h1 style="font-size:clamp(2.1rem,5vw,3.6rem)">More than tools. <em>Connected.</em></h1><p class="lead">What these features do across tools, not inside just one. For what a single tool does on its own, see <a href="../tools/">all ${N} tools</a>.</p>
<div class="tools-bar" aria-label="Jump to a feature">${combined.map((c) => `<a class="chip" style="text-decoration:none;display:inline-flex;align-items:center" href="#${c.id}">${esc(c.name)}</a>`).join('')}</div></div>
${flowSections('../')}${widgetsAlarmSections('../')}${guardCard}</div></main>` + FOOT('../') + `<script src="../track-config.js"></script><script src="../heytrack.js"></script></body></html>
`;
}
fs.mkdirSync(path.join(root, 'features'), { recursive: true });
fs.writeFileSync(path.join(root, 'index.html'), withGuard(home(), 'index.html'));
fs.writeFileSync(path.join(root, 'features/index.html'), withGuard(features(), 'features/index.html'));
module.exports = { HEAD, NAV, FOOT, BASE, N, NW, esc, local, ALL, CATS, FD, FDET, NET, FAQ, CATINTRO, PERM_TXT, dataLine, badge, shot, crumbLd, APK, APK_MB, CHECKED, guard, root };
if (require.main === module) console.log('Built index.html and features/index.html for', N, 'tools');

/* ---------------- about page ---------------- */
function about() {
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'AboutPage', name: 'About Eynop', url: BASE + '/about/', isPartOf: { '@id': BASE + '/#site' }, about: { '@id': BASE + '/#org' } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Eynop', item: BASE + '/' }, { '@type': 'ListItem', position: 2, name: 'About', item: BASE + '/about/' }] }
  ] };
  return HEAD({ title: 'About Eynop: private, local-first tools with no account or ads', desc: 'Why Eynop exists: replace a pile of single-purpose apps with one free set of private tools. What we solve, how it works, what stays on your device and the honest limits.', url: BASE + '/about/', up: '../', ld }) + NAV('about', '../') + `
<main id="main"><div class="wrap prose" style="padding-top:clamp(28px,5vw,56px)"><p class="crumb"><a href="../">Eynop</a> › About</p>
<h1 style="font-size:clamp(2.1rem,5vw,3.4rem)">Small tools. <em>Big respect for your data.</em></h1>
<p class="lead">Eynop is a free collection of ${N} everyday tools for your phone and browser, built around three ideas: no account, no advertising, and your data stays on your device.</p>
<h2>What we are solving</h2>
<ul><li><strong>App clutter.</strong> Players, recorders, notes, timers, converters and calculators usually come from different apps with different designs. Eynop puts them in one place.</li>
<li><strong>Sign-ups and ads for simple jobs.</strong> Counting words or resizing an image should not need an account or an ad network.</li>
<li><strong>Uploads you cannot verify.</strong> Where possible the work happens on your device, so there is no upload step to trust.</li>
<li><strong>Private notes and trackers.</strong> Your notes, expenses, habits and recordings are yours. In the Android app they are encrypted on the device.</li></ul>
<h2>How it works</h2>
<p>Every tool is a self-contained page that runs in your browser. The Android app wraps the same tools, adds things a website cannot do (background playback, reliable alarms, notifications, Anti-Theft Guard) and encrypts private data. There is no Eynop server that receives your content.</p>
<h2>Local-first, with honest edges</h2>
<p>Some tools are useful because they go online: music and video streaming, live TV, weather and place lookups, the internet speed test, media downloads. Those services receive the requests needed to answer, only when you use that feature. The <a href="../privacy/">privacy page</a> separates what never leaves your device, what is sent when you use an online feature, and the optional anonymous download counts that are off by default.</p>
<h2>Security, without overclaiming</h2>
<p>Eynop uses a Content Security Policy, blocks cleartext network traffic on Android, disables Android backup, keeps encryption keys in the Android Keystore, encrypts backups, audits dependencies and checks its own source automatically. These are safeguards, <strong>not a security certification or an independent audit</strong>. <a href="https://github.com/Mithunsg08/eynop/blob/main/SECURITY.md" rel="noopener">SECURITY.md</a> explains what each one does and does not cover, including limits such as Anti-Theft Guard being unable to stop a hardware force-restart.</p>
<p>Our latest self-run security scan (what it checked, what we fixed, what it does not cover) is published in the repository as <a href="https://github.com/Mithunsg08/eynop/blob/main/SECURITY_SCAN.md" rel="noopener">SECURITY_SCAN.md</a>. It is not an independent audit.</p>
<h2>Who makes it</h2>
<p>Eynop is built and maintained by one developer, Mithun. The code is public on <a href="https://github.com/Mithunsg08/eynop" rel="noopener">GitHub</a>, where you can report a problem or suggest a tool.</p>
<p class="btns" style="margin-top:28px"><a class="btn pri" href="../#get-app">Get the app</a><a class="btn ghost" href="../features/">See every feature</a><a class="btn ghost" href="../privacy/">Read the privacy page</a></p>
<p style="margin-top:28px">Questions, ideas or a problem to report? Write to <a href="mailto:info@eynop.com">info@eynop.com</a>.</p></div></main>` + FOOT('../') + `<script src="../track-config.js"></script><script src="../heytrack.js"></script></body></html>
`;
}

/* ---------------- privacy + security pages ---------------- */
function crumbLd(name, url) { return { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', name, url, isPartOf: { '@id': BASE + '/#site' } }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Eynop', item: BASE + '/' }, { '@type': 'ListItem', position: 2, name, item: url }] }] }; }
function privacy() {
  const body = fs.readFileSync(path.join(__dirname, 'pages/privacy-main.html'), 'utf8').replace(/^<h1>/, '<h1 style="font-size:clamp(2.1rem,5vw,3.2rem)">');
  return HEAD({ title: 'Eynop privacy: no accounts, no ads, your data stays on your device', desc: 'Eynop privacy in plain words: no accounts, no ads. Your notes, photos and files stay on your device. See exactly which tools use the internet and why.', url: BASE + '/privacy/', up: '../', ld: crumbLd('Privacy', BASE + '/privacy/') }) + NAV('privacy', '../') + `
<main id="main"><div class="wrap prose wide pv" style="padding-top:clamp(28px,5vw,56px)"><p class="crumb"><a href="../">Eynop</a> › Privacy · <span>Last updated 28 November 2026</span></p>
${body}</div></main>` + FOOT('../') + '</body></html>';
}
function mdInline(t) {
  t = esc(t);
  return t.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*\s][^*]*)\*/g, '<i>$1</i>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>');
}
function mdToHtml(src) {
  const L = src.split('\n'); const out = []; let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (/^##\s/.test(l)) { out.push('<h2>' + mdInline(l.slice(3)) + '</h2>'); i++; continue; }
    if (/^\|/.test(l) && /^\|[\s:-]+\|/.test(L[i + 1] || '')) {
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(l); i += 2; const rows = [];
      while (i < L.length && /^\|/.test(L[i])) rows.push(cells(L[i++]));
      out.push('<div class="table-wrap" tabindex="0" role="region" aria-label="Safeguards table, scrollable"><table><thead><tr>' + head.map((c) => '<th scope="col">' + mdInline(c) + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c) => '<td>' + mdInline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>'); continue;
    }
    if (/^-\s/.test(l)) { const it = []; while (i < L.length && /^-\s/.test(L[i])) it.push('<li>' + mdInline(L[i++].slice(2)) + '</li>'); out.push('<ul>' + it.join('') + '</ul>'); continue; }
    if (!l.trim() || /^#\s/.test(l)) { i++; continue; }
    const par = []; while (i < L.length && L[i].trim() && !/^(#|\||-\s)/.test(L[i])) par.push(L[i++]); out.push('<p>' + mdInline(par.join(' ')) + '</p>');
  }
  return out.join('\n');
}
function security() {
  let md = fs.readFileSync(path.join(root, 'SECURITY.md'), 'utf8');
  md = md.replace(/\n## Signing key[\s\S]*?(?=\n## )/, '\n').replace(/\n## Storage classification[\s\S]*$/, '\n');
  const body = mdToHtml(md).replace(/<h2>Reporting a problem<\/h2>/, '<h2 id="report">Reporting a problem</h2>');
  return HEAD({ title: 'Eynop security: encryption, safeguards and honest limits', desc: 'How Eynop protects your data: AES-256-GCM encryption on the device, optional password and fingerprint, encrypted backups, signed updates, and what the safeguards do not cover.', url: BASE + '/security/', up: '../', ld: crumbLd('Security', BASE + '/security/') }) + NAV('security', '../') + `
<main id="main"><div class="wrap prose wide pv" style="padding-top:clamp(28px,5vw,56px)"><p class="crumb"><a href="../">Eynop</a> › Security</p>
<h1 style="font-size:clamp(2.1rem,5vw,3.2rem)">Security, <em>described plainly</em></h1>
<p class="lead">What Eynop does to protect what it stores, how we check it, and what none of it can promise. Contact: <a href="mailto:info@eynop.com">info@eynop.com</a>.</p>
${body}</div></main>` + FOOT('../') + '</body></html>';
}
function terms() {
  const body = mdToHtml(fs.readFileSync(path.join(root, 'TERMS.md'), 'utf8'));
  return HEAD({ title: 'Eynop terms of use in plain words', desc: 'Plain-language terms for using Eynop: free, no accounts or ads, how device detection works, no warranty, and where the software and name stand.', url: BASE + '/terms/', up: '../', ld: crumbLd('Terms of use', BASE + '/terms/') }) + NAV('security', '../') + `
<main id="main"><div class="wrap prose wide pv" style="padding-top:clamp(28px,5vw,56px)"><p class="crumb"><a href="../">Eynop</a> › Terms · <span>Last updated 19 December 2026</span></p>
<h1 style="font-size:clamp(2.1rem,5vw,3.2rem)">Terms, <em>in plain words</em></h1>
${body.replace('<h1>Terms of use</h1>','')}</div></main>` + FOOT('../') + '</body></html>';
}
fs.mkdirSync(path.join(root, 'terms'), { recursive: true });
fs.writeFileSync(path.join(root, 'terms/index.html'), withGuard(terms(), 'terms/index.html'));
fs.mkdirSync(path.join(root, 'privacy'), { recursive: true });
fs.writeFileSync(path.join(root, 'privacy/index.html'), withGuard(privacy(), 'privacy/index.html'));
fs.mkdirSync(path.join(root, 'security'), { recursive: true });
fs.writeFileSync(path.join(root, 'security/index.html'), withGuard(security(), 'security/index.html'));
fs.mkdirSync(path.join(root, 'about'), { recursive: true });
fs.writeFileSync(path.join(root, 'about/index.html'), withGuard(about(), 'about/index.html'));
