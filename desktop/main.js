/* Eynop desktop app (Windows, Linux, macOS).
   The app and every tool are bundled in ./www and served from a private eynop:// address, so the tools run on this computer, work offline
   and keep their data in this app's own storage. Nothing here talks to an Eynop server. */
const { app, BrowserWindow, Menu, protocol, net, shell, session, dialog, desktopCapturer, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const WWW = path.join(__dirname, 'www');
const HOME = 'eynop://app/app/index.html';

protocol.registerSchemesAsPrivileged([{ scheme: 'eynop', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } }]);

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null;

function serve(request) {
  const url = new URL(request.url);
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(WWW, rel));
  if (file !== WWW && !file.startsWith(WWW + path.sep)) return new Response('Not found', { status: 404 });
  let target = file;
  try { if (fs.statSync(target).isDirectory()) target = path.join(target, 'index.html'); } catch (e) { return new Response('Not found', { status: 404 }); }
  return net.fetch(pathToFileURL(target).toString());
}

function isOwn(u) { try { return new URL(u).protocol === 'eynop:'; } catch (e) { return false; } }

function create() {
  win = new BrowserWindow({
    width: 1180, height: 820, minWidth: 420, minHeight: 560,
    title: 'Eynop', backgroundColor: '#F5F5F7', show: false,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true, backgroundThrottling: false }
  });
  win.once('ready-to-show', () => win.show());
  /* links to other websites open in the normal browser, never inside the app */
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!isOwn(url)) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); } });
  win.loadURL(HOME);
  /* automated check only: EYNOP_SELFTEST=<png path> saves a picture of the window and quits */
  if (process.env.EYNOP_SELFTEST) win.webContents.once('did-finish-load', () => setTimeout(async () => {
    const img = await win.webContents.capturePage(); fs.writeFileSync(process.env.EYNOP_SELFTEST, img.toPNG());
    const t = await win.webContents.executeJavaScript('document.title + " | frames=" + document.querySelectorAll("iframe").length + " | ls=" + (()=>{try{return typeof localStorage}catch(e){return "blocked"}})() + " | crypto=" + !!(window.crypto && crypto.subtle)');
    console.log('SELFTEST', t); app.quit();
  }, 3500));
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.whenReady().then(() => {
  protocol.handle('eynop', serve);
  /* only the app itself may use the camera, microphone, location, clipboard and notifications */
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => {
    const ok = ['media', 'geolocation', 'notifications', 'clipboard-read', 'clipboard-sanitized-write', 'fullscreen', 'display-capture', 'midi'].includes(permission);
    cb(ok && isOwn(wc.getURL()));
  });
  /* screen recording: let the tool capture a screen. Own pages only. Chooses the first screen (the system picker appears on Wayland). */
  session.defaultSession.setDisplayMediaRequestHandler((request, callback) => {
    if (!isOwn(request.frame && request.frame.url)) { callback({}); return; }
    desktopCapturer.getSources({ types: ['screen', 'window'] }).then((sources) => {
      const screen = sources.find((s) => /^screen:/.test(s.id)) || sources[0];
      if (!screen) { callback({}); return; }
      callback({ video: screen, audio: 'loopback' });
    }).catch(() => callback({}));
  });
  /* an alarm or timer went off: bring the window forward and flash it so it is noticed */
  ipcMain.on('eynop:attention', () => { if (!win) return; try { if (win.isMinimized()) win.restore(); win.show(); win.focus(); win.flashFrame(true); setTimeout(() => { try { win.flashFrame(false); } catch (e) { /* closed */ } }, 8000); } catch (e) { /* closed */ } });
  const tpl = [
    ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
    { label: 'File', submenu: [{ label: 'Home', accelerator: 'CmdOrCtrl+H', click: () => win && win.loadURL(HOME) }, { type: 'separator' }, process.platform === 'darwin' ? { role: 'close' } : { role: 'quit' }] },
    { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'reload' }, { role: 'togglefullscreen' }, { type: 'separator' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' }] },
    { role: 'windowMenu' },
    { label: 'Help', submenu: [
      { label: 'Eynop website', click: () => shell.openExternal('https://eynop.com/') },
      { label: 'Privacy', click: () => shell.openExternal('https://eynop.com/privacy/') },
      { label: 'Contact info@eynop.com', click: () => shell.openExternal('mailto:info@eynop.com') },
      { label: 'About Eynop', click: () => dialog.showMessageBox({ type: 'info', title: 'Eynop', message: 'Eynop ' + app.getVersion(), detail: 'Everything you need in one place. Your data stays on this computer.' }) }
    ] }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
  create();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) create(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
