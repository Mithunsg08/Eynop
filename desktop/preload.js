/* Marks the page as the desktop app. The Android-only bridge (window.HeyNative) is not provided here, so every tool uses its web version. */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('EynopDesktop', { platform: process.platform, version: process.env.npm_package_version || '', attention: () => ipcRenderer.send('eynop:attention') });
