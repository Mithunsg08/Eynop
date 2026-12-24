#!/usr/bin/env node
/* Search and AI-search layer for the website. Generates, from the same tool registry as build-site.js:
   tools/index.html          hub of every tool, with search and category filter
   tools/<id>/index.html     one landing page per tool (answer-first summary, facts, how-to, FAQ, related tools, schema.org)
   faq/index.html            every question in one place (FAQPage schema)
   sitemap/index.html        human sitemap
   sitemap.xml, robots.txt, llms.txt, llms-full.txt
   Run: node scripts/build-site.js && node scripts/build-seo.js   (build-site.js also loads this file's exports) */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const S = require('./build-site.js');
const { HEAD, NAV, FOOT, BASE, N, NW, esc, local, CATS, FD, FDET, NET, FAQ, CATINTRO, PERM_TXT, dataLine, badge, shot, APK, APK_MB, guard, root } = S;
const MODIFIED = '2026-12-16';
const { withGuard } = require('./head-guard.js');
const write = (rel, txt) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, withGuard(txt, rel)); };
const catOf = (t) => CATS.find((c) => c.id === t.cat) || { label: 'Tools' };
const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const netText = (t) => t.net === 'offline' ? 'works fully offline' : t.net === 'partial' ? 'works offline for the core job and uses the internet for the online parts' : 'needs an internet connection';
const stripDot = (s) => s.replace(/\.$/, '');

const EXTRA = `
.ph{padding:clamp(28px,5vw,56px) 0 8px}
.ph-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,270px);gap:clamp(24px,6vw,72px);align-items:center}
@media(max-width:820px){.ph-g{grid-template-columns:1fr}.ph-g .phone{margin:0 auto}}
.ph h1{font-size:clamp(2.2rem,6vw,4rem)}.ph .lead{max-width:52ch}
.ph .phone{width:100%;max-width:250px;flex:none;justify-self:center}
@keyframes fl{0%,100%{transform:translateY(0) rotate(-1.2deg)}50%{transform:translateY(-10px) rotate(1.2deg)}}
.qa{margin:26px 0 0;padding:20px 22px;border-radius:var(--r);border:1px solid var(--hair);background:var(--panel);border-left:5px solid var(--blue)}
.qa b.k{display:block;font-size:.78rem;letter-spacing:.09em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}.qa p{margin:0}
.kf{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:0}
.kf>div{padding:16px 18px;border-radius:14px;border:1px solid var(--hair);background:var(--panel)}
.kf dt{font-size:.74rem;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600}.kf dd{margin:4px 0 0;font-weight:600}
.pg{padding:clamp(30px,5vw,60px) 0;border-top:1px solid var(--hair)}.pg h2{font-size:clamp(1.5rem,3vw,2.1rem);letter-spacing:-.03em;margin-bottom:14px}
.pg ol,.pg ul{margin:0;padding-left:1.2em;color:var(--muted)}.pg li{margin:6px 0}.pg li::marker{color:var(--blue);font-weight:700}
.two{display:grid;gap:clamp(18px,4vw,48px);grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.faqs details{border:1px solid var(--hair);border-radius:14px;background:var(--panel);margin:0 0 10px;overflow:hidden;transition:border-color .2s,box-shadow .2s}
.faqs details[open]{border-color:color-mix(in srgb,var(--blue) 40%,var(--hair));box-shadow:0 14px 30px -22px rgba(0,0,0,.45)}
.faqs summary{cursor:pointer;padding:16px 20px;font-weight:600;list-style:none;display:flex;justify-content:space-between;gap:14px;align-items:center}.faqs summary::-webkit-details-marker{display:none}
.faqs summary::after{content:"+";font-size:1.4rem;line-height:1;color:var(--blue);transition:transform .25s}.faqs details[open] summary::after{transform:rotate(45deg)}
.faqs .a{padding:0 20px 18px;color:var(--muted)}.faqs .a p{margin:0}
.rel{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}.rel a.card{display:block;color:var(--ink);padding:20px}.rel a.card:hover{text-decoration:none}.rel h3{font-size:1.05rem}.rel p{font-size:.9rem}
.cta{margin:clamp(30px,5vw,60px) 0 0;padding:clamp(28px,5vw,52px);border-radius:26px;text-align:center;color:#fff;background:radial-gradient(900px 300px at 20% 0%,rgba(255,255,255,.18),transparent 60%),linear-gradient(120deg,#14213D,#2B4EFF);position:relative;overflow:hidden}
.cta h2{color:#fff;-webkit-text-fill-color:#fff;background:none;font-size:clamp(1.6rem,4vw,2.4rem)}.cta p{color:rgba(255,255,255,.85);max-width:52ch;margin:10px auto 22px}.cta .btn{margin:4px}
.cta::after{content:"";position:absolute;width:340px;height:340px;right:-90px;bottom:-140px;border-radius:50%;background:rgba(255,201,60,.35);filter:blur(60px);animation:dr 9s ease-in-out infinite alternate}
@keyframes dr{to{transform:translate(-60px,-30px) scale(1.25)}}
.fbar{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 6px}.fbar input{flex:1 1 260px;min-height:48px;padding:0 18px;border-radius:99px;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:500 1rem var(--sf)}
.grid3{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));margin:18px 0 8px}
.grid3 .tool[hidden]{display:none}
.scrollbar{position:fixed;left:0;top:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,var(--blue),#E8590C);z-index:60}
@media (prefers-reduced-motion:reduce){.ph .phone,.cta::after{animation:none}}
`;
const PROGRESS = `<div class="scrollbar" id="sb" aria-hidden="true"></div><script>(function(){var b=document.getElementById('sb');if(!b||matchMedia('(prefers-reduced-motion:reduce)').matches)return;function u(){var h=document.documentElement,m=h.scrollHeight-h.clientHeight;b.style.transform='scaleX('+(m>0?h.scrollTop/m:0)+')'}addEventListener('scroll',u,{passive:true});u()})()</script>`;
const page = (o, body, up) => HEAD({ ...o, up }).replace(new RegExp('<link rel="stylesheet" href="' + up.replace(/\./g, '\\.') + 'site\\.css[^"]*">'), (m) => '<style>' + EXTRA + '</style>' + m) + NAV('tools', up) + body + FOOT(up) + `<script src="${up}track-config.js"></script><script src="${up}heytrack.js"></script></body></html>\n`;
const ldBreadcrumb = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url })) });
const faqBlock = (qs) => `<div class="faqs">${qs.map(([q, a]) => `<details><summary>${esc(q)}</summary><div class="a"><p>${esc(a)}</p></div></details>`).join('')}</div>`;
const ldFaq = (qs) => ({ '@type': 'FAQPage', mainEntity: qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

/* ---------- per-tool content ---------- */
function toolFaq(t) {
  const d = FDET[t.id] || { how: [], tips: [], limits: [] };
  const qs = [
    [`What is ${t.name}?`, `${t.name} is a free tool inside the Eynop app. ${t.desc} It is one of ${N} tools that run on your own device, with no account and no ads.`],
    [`Is ${t.name} free? Do I need an account?`, `${t.name} is free. There is no account, no sign-up and no advertising: open it and use it.`],
    [`Does ${t.name} work offline?`, t.net === 'offline' ? `Yes. ${t.name} works fully offline once Eynop is installed or the page has loaded once.` : (t.netNote || `${t.name} needs the internet for part of its job.`)],
    [`Is my data private in ${t.name}?`, dataLine(t) + ' Eynop has no server that receives your content.']
  ];
  if (d.how.length) qs.push([`How do I use ${t.name}?`, d.how.join(' ')]);
  if (d.limits.length) qs.push([`What are the limits of ${t.name}?`, d.limits.join(' ')]);
  if (t.perm && PERM_TXT[t.perm]) qs.push([`What permission does ${t.name} need?`, `${PERM_TXT[t.perm]} The permission is only asked for when you use the tool, and you can refuse it.`]);
  qs.push([`Does ${t.name} work on iPhone and on a computer?`, `Yes. Open ${t.name} in your browser on any phone or computer. On iPhone use Add to Home Screen. On Windows, Mac and Linux you can install the Eynop desktop app, and on Android the Eynop app (${APK_MB} MB for all ${N} tools).`]);
  return qs;
}
function related(t) {
  const same = local.filter((x) => x.cat === t.cat && x.id !== t.id), other = local.filter((x) => x.cat !== t.cat && x.id !== t.id);
  const i = local.findIndex((x) => x.id === t.id);
  return same.concat(other.slice(i % 7, i % 7 + 8)).slice(0, 6);
}
function toolPage(t) {
  const d = FDET[t.id] || { how: [], tips: [], limits: [] }, cat = catOf(t), url = `${BASE}/tools/${t.id}/`;
  const qs = toolFaq(t), li = (a) => a.map((x) => `<li>${esc(x)}</li>`).join('');
  const title = `${t.name}: free, private, ${t.net === 'offline' ? 'works offline' : 'no account'} | Eynop`;
  const desc = `${stripDot(t.desc)}. Free ${cat.label.toLowerCase()} tool from Eynop: no account, no ads, your data stays on your device. ${t.net === 'offline' ? 'Works offline.' : 'Open it in your browser or the Android app.'}`.slice(0, 300);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': url + '#page', url, name: title, description: desc, dateModified: MODIFIED, isPartOf: { '@id': BASE + '/#site' }, primaryImageOfPage: BASE + '/screenshots/' + t.id + '.webp', about: { '@id': url + '#app' } },
    { '@type': 'SoftwareApplication', '@id': url + '#app', name: t.name, url, description: t.desc, applicationCategory: 'UtilitiesApplication', applicationSubCategory: cat.label, operatingSystem: 'Android, iOS, Windows, macOS, Linux (web browser)', isAccessibleForFree: true, image: BASE + '/screenshots/' + t.id + '.webp', featureList: FD[t.id], offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@id': BASE + '/#org' }, isPartOf: { '@type': 'SoftwareApplication', name: 'Eynop', url: BASE + '/' }, downloadUrl: APK },
    ...(d.how.length ? [{ '@type': 'HowTo', name: `How to use ${t.name}`, step: d.how.map((x, i) => ({ '@type': 'HowToStep', position: i + 1, text: x })) }] : []),
    ldFaq(qs),
    ldBreadcrumb([['Eynop', BASE + '/'], ['Tools', BASE + '/tools/'], [t.name, url]])
  ] };
  const [nl] = NET[t.net] || NET.offline;
  const facts = [['Price', 'Free'], ['Account', 'None needed'], ['Offline', nl], ['Category', cat.label], ['Works on', 'Android, iPhone, computer (web)'], ['Your data', t.net === 'online' ? 'Not stored by Eynop' : 'Stays on your device']];
  const rel = related(t).map((x) => `<a class="card" href="../${x.id}/"><h3>${esc(x.icon)} ${esc(x.name)}</h3><p>${esc(x.desc)}</p></a>`).join('');
  const body = `<main id="main"><div class="wrap"><div class="ph"><div class="ph-g"><div>
<p class="crumb"><a href="../../">Eynop</a> › <a href="../">Tools</a> › ${esc(t.name)}</p>
<h1>${esc(t.icon)} ${esc(t.name)}</h1><p class="lead">${esc(t.desc)}</p>
<div class="btns"><a class="btn pri" href="../../${t.id}/">Open ${esc(t.name)}</a><a class="btn ghost" href="../../#get-app">Get the Android app</a></div>
<div class="qa"><b class="k">The short answer</b><p><b>${esc(t.name)}</b> is a free ${esc(cat.label.toLowerCase())} tool in the Eynop app. ${esc(t.desc)} It ${netText(t)}, needs no account and keeps your data on your device. Use it in any browser or install the Eynop app on Android.</p></div>
</div><div class="phone">${shot(t, '../../').replace('loading="lazy"', 'fetchpriority="high"')}</div></div></div>
<section class="pg" aria-labelledby="kf-h"><h2 id="kf-h">${esc(t.name)} at a glance</h2><dl class="kf">${facts.map(([k, v]) => `<div class="card"><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${t.netNote ? `<p class="fine">${esc(t.netNote)}</p>` : ''}</section>
<section class="pg" aria-labelledby="f-h"><h2 id="f-h">What ${esc(t.name)} can do</h2><ul>${li(FD[t.id])}</ul></section>
${d.how.length ? `<section class="pg" aria-labelledby="h-h"><h2 id="h-h">How to use ${esc(t.name)}</h2><div class="two"><div><ol>${li(d.how)}</ol></div><div>${d.tips.length ? `<h3 style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:0 0 6px">Good to know</h3><ul>${li(d.tips)}</ul>` : ''}${d.limits.length ? `<h3 style="font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:16px 0 6px">Limits</h3><ul>${li(d.limits)}</ul>` : ''}</div></div></section>` : ''}
<section class="pg" aria-labelledby="p-h"><h2 id="p-h">Privacy and data</h2><p style="max-width:70ch;color:var(--muted)">${esc(dataLine(t))}${t.perm && PERM_TXT[t.perm] ? ' ' + esc(PERM_TXT[t.perm]) : ''} Eynop has no account system and no server that receives what you make. <a href="../../privacy/">Read exactly what is sent and stored</a>.</p></section>
<section class="pg" aria-labelledby="q-h"><h2 id="q-h">Questions about ${esc(t.name)}</h2>${faqBlock(qs)}</section>
<section class="pg" aria-labelledby="r-h"><h2 id="r-h">More Eynop tools you may like</h2><div class="rel">${rel}</div><p style="margin-top:16px"><a href="../">See all ${N} tools</a> · <a href="../../features/#${t.id}">${esc(t.name)} on the features page</a></p></section>
<div class="cta"><h2>Everything you need, in one place</h2><p>${N} free tools, no account, no ads. Open ${esc(t.name)} now or take all of them with you.</p><a class="btn pri" href="../../${t.id}/" style="background:#FFC93C;color:#14213D">Open ${esc(t.name)}</a><a class="btn" href="../../#get-app">Download for Android</a></div>
<p class="fine" style="margin:22px 0 40px">Last updated ${MODIFIED.split('-').reverse().join('/')}. Written from what the tool does today; limits are listed honestly above.</p>
</div></main>`;
  return page({ title, desc, url, ld, og: 'og/eynop.jpg' }, body, '../../');
}

/* ---------- tools hub ---------- */
function hub() {
  const url = BASE + '/tools/';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', url, name: `All ${N} Eynop tools`, description: `Every Eynop tool: free, private and offline-friendly.`, dateModified: MODIFIED, isPartOf: { '@id': BASE + '/#site' } },
    { '@type': 'ItemList', numberOfItems: N, itemListElement: local.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: `${BASE}/tools/${t.id}/`, name: t.name })) },
    ldBreadcrumb([['Eynop', BASE + '/'], ['Tools', url]])
  ] };
  const cards = (ts) => ts.map((t) => `<a class="tool" href="${t.id}/" data-cat="${t.cat}" data-q="${esc((t.name + ' ' + t.desc).toLowerCase())}"><div class="im">${shot(t, '../')}</div><div class="tx"><h3>${esc(t.icon)} ${esc(t.name)}</h3><p>${esc(t.desc)}</p>${badge(t)}</div></a>`).join('');
  const secs = CATS.filter((c) => local.some((t) => t.cat === c.id)).map((c) => `<section id="c-${c.id}" class="cat" data-sec><h2 style="margin-top:34px">${esc(c.label)}</h2><p class="fine" style="max-width:70ch">${esc(CATINTRO[c.id] || '')}</p><div class="grid3">${cards(local.filter((t) => t.cat === c.id))}</div></section>`).join('');
  const body = `<main id="main"><div class="wrap"><div class="ph"><p class="crumb"><a href="../">Eynop</a> › Tools</p><h1>${N} free tools. <em>One app.</em></h1><p class="lead">Every Eynop tool is free, needs no account and keeps your data on your device. Search, filter by job, then open a tool or read how it works.</p>
<div class="qa"><b class="k">In short</b><p>Eynop is a free app and website with ${N} small tools: video and music players, recorder, geo camera, scanner, notes, alarms, calculators, converters, trackers and games. ${local.filter((t) => t.net === 'offline').length} of them work fully offline.</p></div>
<div class="fbar"><input id="q" type="search" placeholder="Search tools: e.g. compress, alarm, QR, notes" aria-label="Search tools"></div>
<div class="tools-bar" role="group" aria-label="Filter by category"><button class="chip" aria-pressed="true" data-f="all">All ${N}</button>${CATS.filter((c) => local.some((t) => t.cat === c.id)).map((c) => `<button class="chip" aria-pressed="false" data-f="${c.id}">${esc(c.label)}</button>`).join('')}</div>
<p class="fine" id="cnt" aria-live="polite"></p></div>${secs}
${guard ? `<section class="cat" data-sec><h2 style="margin-top:34px">Android app only</h2><div class="grid3"><a class="tool" href="../features/#${guard.id}" data-id="${guard.id}" data-cat="${guard.cat}" data-q="${esc((guard.name + ' ' + guard.desc).toLowerCase())}"><div class="tx"><h3>${esc(guard.icon)} ${esc(guard.name)}</h3><p>${esc(guard.desc)}</p><span class="bd ok">Android app only</span></div></a></div></section>` : ''}
<div class="cta"><h2>Prefer to carry them all?</h2><p>The Android app is ${APK_MB} MB for all ${N} tools.</p><a class="btn pri" href="../#get-app" style="background:#FFC93C;color:#14213D">Download for Android</a><a class="btn" href="../app/">Open the web app</a></div>
<div style="height:40px"></div></div></main>
<script>(function(){var q=document.getElementById('q'),cnt=document.getElementById('cnt'),f='all',cards=[].slice.call(document.querySelectorAll('.tool[data-q]')),secs=[].slice.call(document.querySelectorAll('[data-sec]'));
function run(){var v=q.value.trim().toLowerCase(),n=0;cards.forEach(function(c){var ok=(f==='all'||c.dataset.cat===f)&&(!v||c.dataset.q.indexOf(v)>-1);c.hidden=!ok;if(ok)n++});secs.forEach(function(s){s.hidden=!s.querySelector('.tool:not([hidden])')});cnt.textContent=n+' of ${N} tools shown'}
q.addEventListener('input',run);[].forEach.call(document.querySelectorAll('[data-f]'),function(b){b.addEventListener('click',function(){f=b.dataset.f;[].forEach.call(document.querySelectorAll('[data-f]'),function(x){x.setAttribute('aria-pressed',x===b)});run()})});run()})()</script>`;
  return page({ title: `All ${N} Eynop tools: free, private, no account`, desc: `Browse all ${N} Eynop tools: video and music player, recorder, geo camera, document scanner, notes, alarms, calculators, converters and more. Free, no ads, works offline.`, url, ld }, body, '../');
}

/* ---------- FAQ page ---------- */
const MORE_FAQ = [
  ['What is Eynop?', `Eynop (everything you need in one place) is a free app and website with ${N} small tools, such as video and music players, a recorder, geo camera, document scanner, notes, alarms, calculators and converters. It needs no account, shows no ads and keeps your data on your device.`],
  [`How many tools does Eynop have?`, `${N} tools today: ${NW} web tools listed on the tools page, plus Anti-Theft Guard, which is in the Android app only. Each web tool has its own page with screenshots, how-to steps and limits.`],
  ['Does Eynop work on iPhone and computers?', 'Yes. On iPhone, open the web app and use Add to Home Screen. On computers, download the Eynop desktop app for Windows, macOS or Linux (or use the web app in the browser). The downloadable Android app adds extras such as alarms, notifications, encrypted storage and Anti-Theft Guard.'],
  ['What is Eynop Flow?', 'Eynop Flow lets compatible tools pass your file straight to the next one, for example scan a page, compress it, change its format and make a PDF, without saving or choosing the file again. The hand-over stays on your device.'],
  ['What is the difference between Eynop Flow and Flow Studio?', 'Eynop Flow is the automatic “Next step” hand-off above, one tool at a time. Flow Studio is the separate feature for picking or building a multi-step flow (an ordered list of tools) with its own progress bar, Back and Next. A Flow Studio flow uses Eynop Flow’s hand-off between its steps, so running one still carries files automatically; the two are not alternatives to choose between.'],
  ['How can I contact Eynop?', 'Email info@eynop.com. Source code is public to read on GitHub (Mithunsg08/eynop).']
];
function faqPage() {
  const url = BASE + '/faq/', all = MORE_FAQ.concat(FAQ);
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'FAQPage', '@id': url + '#faq', url, name: 'Eynop frequently asked questions', dateModified: MODIFIED, isPartOf: { '@id': BASE + '/#site' }, mainEntity: all.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }, ldBreadcrumb([['Eynop', BASE + '/'], ['FAQ', url]])] };
  const body = `<main id="main"><div class="wrap"><div class="ph"><p class="crumb"><a href="../">Eynop</a> › FAQ</p><h1>Questions, <em>answered.</em></h1><p class="lead">Straight answers about price, privacy, offline use, permissions and limits. If something is missing, write to <a href="mailto:info@eynop.com">info@eynop.com</a>.</p></div>
<section class="pg faqs-wrap">${faqBlock(all)}</section>
<section class="pg"><h2>Questions about a specific tool</h2><p style="color:var(--muted)">Each of the ${NW} web tools has its own page with how-to steps, limits and FAQ. <a href="../tools/">Browse all tools</a>.</p></section>
<div class="cta"><h2>Still curious?</h2><p>Try it: nothing to sign up for.</p><a class="btn pri" href="../app/" style="background:#FFC93C;color:#14213D">Open the web app</a><a class="btn" href="../#get-app">Download for Android</a></div><div style="height:40px"></div></div></main>`;
  return page({ title: 'Eynop FAQ: price, privacy, offline use and permissions', desc: 'Answers about Eynop: is it free, where your data is stored, which tools work offline, permissions, security, accessibility and installing on Android, iPhone and computers.', url, ld }, body, '../');
}

/* ---------- HTML sitemap ---------- */
function sitemapPage() {
  const url = BASE + '/sitemap/';
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', url, name: 'Eynop sitemap', dateModified: MODIFIED, isPartOf: { '@id': BASE + '/#site' } }, ldBreadcrumb([['Eynop', BASE + '/'], ['Sitemap', url]])] };
  const main = [['Home', ''], ['All tools', 'tools/'], ['Features with screenshots', 'features/'], ['FAQ', 'faq/'], ['Eynop Flow', 'eynop-flow/'], ['Eynop Alarm Reminders', 'eynop-alarm-reminders/'], ['About', 'about/'], ['Privacy', 'privacy/'], ['Security', 'security/'], ['Terms', 'terms/'], ['Open the web app', 'app/'], ['Licenses', 'licenses/']];
  const body = `<main id="main"><div class="wrap"><div class="ph"><p class="crumb"><a href="../">Eynop</a> › Sitemap</p><h1>Sitemap</h1><p class="lead">Every page on eynop.com. Machine-readable versions: <a href="../sitemap.xml">sitemap.xml</a>, <a href="../llms.txt">llms.txt</a>.</p></div>
<section class="pg"><h2>Main pages</h2><ul>${main.map(([n, h]) => `<li><a href="../${h}">${n}</a></li>`).join('')}</ul></section>
${CATS.filter((c) => local.some((t) => t.cat === c.id)).map((c) => `<section class="pg"><h2>${esc(c.label)}</h2><ul>${local.filter((t) => t.cat === c.id).map((t) => `<li><a href="../tools/${t.id}/">${esc(t.name)}</a>: ${esc(stripDot(t.desc))}. <a href="../${t.id}/">Open</a></li>`).join('')}</ul></section>`).join('')}
<div style="height:40px"></div></div></main>`;
  return page({ title: 'Eynop sitemap: every page and tool', desc: `A list of every Eynop page and all ${N} tools, with links to open each one.`, url, ld }, body, '../');
}

/* ---------- machine files ---------- */
function llms() {
  const L = [`# Eynop`, '', `> Eynop (everything you need in one place) is a free app and website with ${N} small, private tools: video and music players, recorder, geo camera, document scanner, notes, alarms, calculators, converters, trackers and games. No account, no ads, data stays on the device. Android app (${APK_MB} MB) plus a web app that works on iPhone and computers.`, '',
    '## Key facts', '', `- Price: free. No account, no sign-up, no advertising.`, `- Privacy: processing happens on the device; Eynop has no server that receives user content. Private data in the Android app is encrypted (AES-256-GCM).`,
    `- Offline: ${local.filter((t) => t.net === 'offline').length} of ${N} tools work fully offline; others (streaming, weather, speed test, downloads) use the internet for those parts.`, `- Eynop Flow: compatible tools pass a file straight to the next tool on the device.`, `- Desktop apps: Windows, macOS and Linux builds of the same tools, from https://github.com/Mithunsg08/eynop/releases/tag/desktop-latest . Not code-signed yet.`, `- Widgets (Android): Quick Tools, Quick Note, Flashlight, Next Alarm, Daily and Clock home-screen widgets. Customise the colour, light or dark, and the tools each shows. No private data, no network.`, `- Contact: info@eynop.com. Source is public to read (all rights reserved): https://github.com/Mithunsg08/eynop`, '', '## Main pages', '',
    `- [Home](${BASE}/): overview, Eynop Flow, storage calculator, comparisons`, `- [All tools](${BASE}/tools/): searchable list of every tool`, `- [Features](${BASE}/features/): screenshots and details`, `- [Eynop Flow](${BASE}/eynop-flow/): pass a file between tools`, `- [Eynop Alarm Reminders](${BASE}/eynop-alarm-reminders/): one reminder system across tools`, `- [FAQ](${BASE}/faq/): price, privacy, offline, permissions`, `- [Privacy](${BASE}/privacy/): what is stored and what is sent`, `- [Security](${BASE}/security/): safeguards and their limits`, `- [About](${BASE}/about/)`, '', '## Tools', ''];
  for (const c of CATS) { const ts = local.filter((t) => t.cat === c.id); if (!ts.length) continue; L.push(`### ${c.label}`, ''); ts.forEach((t) => L.push(`- [${t.name}](${BASE}/tools/${t.id}/): ${stripDot(t.desc)}. ${NET[t.net][0]}.`)); L.push(''); }
  L.push('## Optional', '', `- [Sitemap](${BASE}/sitemap.xml)`, `- [Full text for AI assistants](${BASE}/llms-full.txt)`, '');
  return L.join('\n');
}
function llmsFull() {
  const L = [`# Eynop: full reference`, '', `Updated ${MODIFIED}. Eynop is a free app and website with ${N} private tools. No account, no ads. Site: ${BASE}/`, ''];
  for (const t of local) {
    const d = FDET[t.id] || { how: [], tips: [], limits: [] };
    L.push(`## ${t.name}`, '', `URL: ${BASE}/tools/${t.id}/`, `Category: ${catOf(t).label}. ${NET[t.net][0]}.${t.netNote ? ' ' + t.netNote : ''}`, '', t.desc, '', 'Features:', ...FD[t.id].map((x) => `- ${x}`));
    if (d.how.length) L.push('', 'How to use:', ...d.how.map((x, i) => `${i + 1}. ${x}`));
    if (d.tips.length) L.push('', 'Good to know:', ...d.tips.map((x) => `- ${x}`));
    if (d.limits.length) L.push('', 'Limits:', ...d.limits.map((x) => `- ${x}`));
    L.push('', `Data: ${dataLine(t)}`, '');
  }
  L.push('## Frequently asked questions', '', ...MORE_FAQ.concat(FAQ).flatMap(([q, a]) => [`**${q}**`, a, '']));
  return L.join('\n');
}
const AI = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'DuckAssistBot', 'Meta-ExternalAgent', 'Amazonbot', 'CCBot'];
const robots = () => ['# Eynop welcomes search engines and AI assistants to read its public pages.', 'User-agent: *', 'Allow: /', 'Disallow: /dashboard/', 'Disallow: /test-results/', '', ...AI.flatMap((b) => [`User-agent: ${b}`, 'Allow: /', 'Disallow: /dashboard/', '']), `Sitemap: ${BASE}/sitemap.xml`, `# AI summary of the site: ${BASE}/llms.txt`, ''].join('\n');
function sitemapXml() {
  const exists = (r) => fs.existsSync(path.join(root, r, 'index.html'));
  const u = [['', 1.0, MODIFIED], ['tools/', 0.9, MODIFIED], ['features/', 0.8, MODIFIED], ['faq/', 0.7, MODIFIED], ['eynop-flow/', 0.7, MODIFIED], ['eynop-alarm-reminders/', 0.7, MODIFIED], ['about/', 0.5], ['privacy/', 0.6], ['security/', 0.6], ['terms/', 0.4], ['app/', 0.7], ['sitemap/', 0.3], ['licenses/', 0.2]];
  local.forEach((t) => u.push([`tools/${t.id}/`, 0.8, MODIFIED]));
  local.forEach((t) => { if (exists(t.id)) u.push([`${t.id}/`, 0.6]); });
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + u.map(([p, pr, d]) => `  <url><loc>${BASE}/${p}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}<changefreq>${p.startsWith('tools') || p === '' ? 'weekly' : 'monthly'}</changefreq><priority>${pr.toFixed(1)}</priority></url>`).join('\n') + '\n</urlset>\n';
}


/* ---------- feature pages: Eynop Flow, Eynop Alarm Reminders ---------- */
function featurePage(o) {
  const url = BASE + '/' + o.slug + '/';
  const faq = o.faq;
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'WebPage', '@id': url, url, name: o.title, description: o.desc, dateModified: MODIFIED, isPartOf: { '@id': BASE + '/#site' } }, ldBreadcrumb([['Eynop', BASE + '/'], [o.name, url]]), ldFaq(faq)] };
  const body = `<main id="main"><div class="wrap"><div class="ph"><p class="crumb"><a href="../">Eynop</a> › ${esc(o.name)}</p><h1>${o.h1}</h1><p class="lead">${o.lead}</p></div>
${o.sections}
<section class="pg"><h2>Questions</h2>${faqBlock(faq)}</section>
<div class="cta"><h2>${esc(o.cta)}</h2><p>Free, no account, no ads.</p><a class="btn pri" href="../#get-app" style="background:#FFC93C;color:#14213D">Get the Android app</a><a class="btn" href="../app/">Open the web app</a></div><div style="height:40px"></div></div></main>`;
  return page({ title: o.title, desc: o.desc, url, ld }, body, '../');
}
const vidBox = require('./video-box.js');
const toolLink = (id) => { const t = local.find((x) => x.id === id); return t ? `<a href="../tools/${id}/">${esc(t.name)}</a>` : esc(id); };
const FLOWDATA = (() => { const ctx = { window: {} }; require('vm').runInNewContext(fs.readFileSync(path.join(root, 'app/flows-data.js'), 'utf8'), ctx); return ctx.window; })();
const flowCatalog = () => FLOWDATA.EYNOP_FLOW_CATS.map((c) => {
  const fl = FLOWDATA.EYNOP_FLOWS.filter((f) => f.cat === c.id);
  return `<h3 style="margin:26px 0 0">${c.icon} ${esc(c.label)}</h3><div class="fcards">${fl.map((f, k) => `<article class="fcard"><h4>${f.icon} ${esc(f.name)}</h4><p>${esc(f.blurb)}</p><div class="fchain" data-n="${f.steps.length}" data-o="${k % 3}" aria-label="Steps: ${esc(f.steps.map((st) => (local.find((x) => x.id === st[0]) || { name: st[0] }).name).join(', then '))}">${f.steps.map((st, i) => `${i ? '<span class="fa" aria-hidden="true">›</span>' : ''}${toolLink(st[0]).replace('<a ', '<a class="fstep" ')}`).join('')}</div></article>`).join('')}</div>`;
}).join('');
const flowPage = () => featurePage({
  slug: 'eynop-flow', name: 'Eynop Flow', title: 'Eynop Flow: connect tools into flows and pass files on, on your device',
  desc: 'Eynop Flow connects Eynop tools into ready-made or custom flows, and hands files from one tool to the next on your own device. Nothing is uploaded.',
  h1: 'Eynop Flow. <em>Pass it on.</em>', lead: 'Two separate things live on this page: Flow Studio, where you pick or build a flow (an ordered list of tools) and run it step by step, and Eynop Flow, the simpler, automatic “Next step” hand-off that carries a file you just saved straight into the next tool, with or without a Flow Studio flow running. Neither uploads anything; both stay on your device.', cta: 'Try a flow today',
  sections: `<section class="pg"><h2>Flow Studio: connect tools into your own flows</h2><p>A flow is a short list of Eynop tools in the order you use them. Start one and a bar over each tool says what to do and takes you to the next. Choose which of the ${FLOWDATA.EYNOP_FLOWS.length} ready-made flows you want, and only those show up on your home screen. Or build your own: add tools, reorder them, add a note to each step, rename it and start it with one tap. Your flows are saved on your device, and you can share one as a link or a code.</p>${vidBox({ up: '../', file: 'eynop-flow-how-it-works.mp4', poster: 'eynop-flow-how-it-works-poster.jpg', label: 'How Flow Studio works: pick a ready-made flow, see the steps, run it tool by tool, or build your own', caption: 'How Flow Studio works · real screens from the app · 42 seconds · starts muted' })}${flowCatalog()}<p class="fine" style="color:var(--muted);font-size:.9rem">What a flow can do: carry text and files between its steps, the same way Eynop Flow does below, skip steps by time of day or weekday, remind you at a time you pick, and start from a link you can bookmark. Honest limits: a flow never runs by itself in the background (reminders are sent by Android, you start the flow), and the Android home-screen shortcuts and reminders have not been tested on every phone. Phone-only tools are skipped on computers.</p></section>\n<section class="pg"><h2>Eynop Flow: passing a file to the next tool</h2><p>This is the simpler, automatic hand-off, one tool at a time, and it works whether or not a Flow Studio flow is running. After you save a result in a tool, a “Next step” button offers only the tools that can use that kind of file next.</p><ol><li><b>Finish in one tool.</b> For example, scan a page or save a photo.</li><li><b>Pick “Next step”.</b> Flow offers only tools that can take that kind of file.</li><li><b>Keep going.</b> The next tool opens with the file already loaded. Save once at the end.</li></ol><p>A Flow Studio flow uses this same hand-off between its own steps, so a file from one step is already waiting when the next step's tool opens.</p></section>
<section class="pg"><h2>What it can hand on</h2><ul><li>Images: ${toolLink('image-compress')}, ${toolLink('image-resizer')}, ${toolLink('document-scanner')}, ${toolLink('background-removal')}, ${toolLink('qr-scanner')}</li><li>Images, PDFs, video and audio: ${toolLink('image-to-pdf-converter')}</li><li>Video: ${toolLink('video-loop')}</li></ul></section>
<section class="pg"><h2>Private by design</h2><p>The file travels through this device’s browser storage and is kept only while it waits for the next tool: it is deleted as soon as that tool takes it, and a leftover copy (for example after a crash) is deleted the next time an Eynop tool opens once it is 10 minutes old. It is not encrypted while it waits. Nothing is sent to any server. Very large files (over 250 MB) are not handed on.</p></section>`,
  faq: [['What is the difference between Flow Studio and Eynop Flow?', 'Flow Studio is the planned, multi-step runner: you pick or build a flow and a progress bar guides you through it, Back and Next. Eynop Flow is the simpler, automatic “Next step” button that appears after you save a result in any tool, one hop at a time, with or without a Flow Studio flow running. A Flow Studio flow uses Eynop Flow’s hand-off between its own steps, so the two work together rather than being alternatives.'], ['Is my file uploaded?', 'No. Flow keeps the file in your device’s own storage for a short time, and the next tool reads it from there.'], ['Which files work?', 'Images, PDFs, video and audio, depending on what the next tool accepts. Flow only offers tools that can take the file you have.'], ['Does it work offline?', 'Yes. Flow runs entirely on your device.'], ['Can I build my own flow?', 'Yes. In the app, open Flow Studio, tap My flows, then New flow. Add tools, reorder them, add a note to each step and save. You can share a flow as a link or a code.'], ['Do flows pass my data between tools?', 'Sometimes. Text can be carried between some tools, such as Notes to Markdown Editor, and files can be handed on by Eynop Flow. It stays on your device and only fills an empty field. Other data stays inside its own tool.'], ['Can flows run by themselves?', 'No. You can set a reminder and a time-of-day or weekday rule for a step, but a flow starts only when you open it.']]
});
const REM = ['alarm-clock', 'habit-tracker', 'water-tracker', 'breathing', 'notes-to-do-list', 'expense-tracker'];
const REMHOW = { 'alarm-clock': 'Alarms that ring like a real alarm with Snooze and Stop, with your own tone.', 'habit-tracker': 'Remind me to do a habit: once, every few minutes or hours, or every day, with a start and stop time.', 'water-tracker': 'Repeating sips-of-water reminders between the hours you choose.', breathing: 'Gentle reminders to take a breathing break.', 'notes-to-do-list': 'A reminder per task: on the day, 1 or 2 days before, and optionally ring like an alarm.', 'expense-tracker': 'A daily nudge at a time you pick to log your spending, plus budget alerts.' };
const alarmPage = () => featurePage({
  slug: 'eynop-alarm-reminders', name: 'Eynop Alarm Reminders', title: 'Eynop Alarm Reminders: one reminder system across your tools',
  desc: 'Eynop Alarm Reminders gives habits, water, breathing, to-dos and expenses the same reminders, and can ring like a real alarm. Free, private, on your device.',
  h1: 'Eynop Alarm Reminders. <em>One system, every tool.</em>', lead: 'Set a reminder inside the tool you are using. It can be a quiet notification, or ring like an alarm with Snooze and Stop. The same control works everywhere, so you learn it once.', cta: 'Set your first reminder',
  sections: `<section class="pg"><h2>Reminders in these Eynop tools</h2><div class="faqs">${REM.map((id) => `<details open><summary>${toolLink(id)}</summary><div class="a"><p>${esc(REMHOW[id])}</p></div></details>`).join('')}</div></section>
<section class="pg"><h2>What you can set</h2><ul><li>Once, every 5, 10, 20 or 30 minutes, every hour, every 2 hours, every day, or a custom hours and minutes interval</li><li>Start now or at a set time, with an optional stop time</li><li>“Ring like an alarm”: off by default; when on, it rings with Snooze and Stop, even from the lock screen on Android</li><li>Reminders from different tools never replace each other</li></ul></section>
<section class="pg"><h2>How it compares</h2><p style="color:var(--muted)">Google Keep and Microsoft To Do are two of the most used apps for reminders. Here is what their own help pages describe, next to Eynop. Checked December 2026; their features may change.</p>
<div style="overflow-x:auto"><table class="cmp"><thead><tr><th>Feature</th><th>Eynop</th><th>Google Keep</th><th>Microsoft To Do</th></tr></thead><tbody>
<tr><th scope="row">Reminder at a date and time</th><td>Yes</td><td>Yes</td><td>Yes</td></tr>
<tr><th scope="row">Repeats</th><td>Every 5, 10, 20 or 30 minutes, hourly, daily or your own interval</td><td>Recurrence (options not listed on its help page)</td><td>Daily, weekdays, weekly, monthly, yearly or custom</td></tr>
<tr><th scope="row">Every few minutes or hours (for example, water)</th><td>Yes</td><td>Not listed</td><td>Not listed</td></tr>
<tr><th scope="row">Rings like an alarm, with Snooze and Stop</th><td>Yes, optional</td><td>Notification (no alarm or snooze listed)</td><td>Notification (no alarm or snooze listed)</td></tr>
<tr><th scope="row">Reminders inside habit, water, breathing and expense tools</th><td>Yes, one shared control</td><td>No: reminders are for notes</td><td>No: reminders are for tasks</td></tr>
<tr><th scope="row">Account needed</th><td>None</td><td>Google account</td><td>Microsoft account</td></tr>
</tbody></table></div>
<p class="fine" style="color:var(--muted);font-size:.86rem">Where we write “not listed”, the app’s help page does not describe it. It may still exist in a form we did not see. Sources: <a href="https://support.google.com/keep/answer/3187168" rel="noopener">Google Keep: set up reminders</a>, <a href="https://blog.google/products-and-platforms/products/workspace/google-keep-reminders-tasks-update/" rel="noopener">Google: Keep reminders move to Tasks</a>, <a href="https://support.microsoft.com/en-us/todo/add-due-dates-and-reminders-in-microsoft-to-do" rel="noopener">Microsoft: due dates and reminders in To Do</a>. Dedicated habit, water and breathing apps are usually separate apps, each with its own reminders; Eynop puts them in one place. Honest limits: on the website a closed page cannot send reminders. Phone alerts need the Android app, and some phones need battery-saver exceptions.</p></section>`,
  faq: [['Do reminders work when the app is closed?', 'In the Android app, yes: reminders are scheduled with Android. On the website, a closed page cannot send reminders.'], ['Can a reminder ring like an alarm?', 'Yes. Turn on “Ring like an alarm” in the tool or on a task. It is off by default.'], ['Are my reminders sent to a server?', 'No. They are stored on your device.'], ['Why did my phone miss a reminder?', 'Some phones stop background apps to save battery. Allow Eynop to run in the background and allow exact alarms in Android settings.']]
});

write('eynop-flow/index.html', flowPage());
write('eynop-alarm-reminders/index.html', alarmPage());

local.forEach((t) => write(`tools/${t.id}/index.html`, toolPage(t)));
write('tools/index.html', hub());
write('faq/index.html', faqPage());
write('sitemap/index.html', sitemapPage());
write('llms.txt', llms());
write('llms-full.txt', llmsFull());
write('robots.txt', robots());
write('sitemap.xml', sitemapXml());
console.log(`build-seo: ${local.length} tool pages, tools hub, FAQ, sitemap page, sitemap.xml, robots.txt, llms.txt, llms-full.txt`);
