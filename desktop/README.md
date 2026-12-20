# Eynop for desktop (Windows, Linux, macOS)

The same app and tools as the Android app, in a desktop window. Everything runs on the computer, works offline and keeps its data in the app's own storage. No Eynop server receives it.

## Build
```
cd desktop
npm install
npm run start     # run it
npm run dist      # make installers for the system you are on (output in dist/)
```
`prepare-www` copies the app and tools (the same files the Android app bundles, saved offline) into `desktop/www` first.

## Build all three systems
Run the **Build desktop apps** workflow by hand (Actions tab). It makes Windows (`.exe` installer and portable), Linux (`.AppImage` and `.deb`) and macOS (`.dmg` and `.zip`, Intel and Apple silicon) and keeps them as workflow artifacts. Tick *publish_release* to also put them on the public `desktop-latest` release. Nothing is published automatically.

## Status
- **Not code-signed yet.** Windows may show a SmartScreen warning and macOS may say the app cannot be checked until it is signed (a Windows certificate and an Apple Developer account are needed for that).
- Android-only features are not in the desktop app: reliable background alarms, Anti-Theft Guard, widgets, background media notifications. Tools use their web versions. Notifications and alarms only work while the app is open.
- **iPhone and iPad** are not covered: an iOS app needs a Mac with Xcode and an Apple Developer account.
- Tested here: the app starts from the packaged Linux build, loads the app screen, and local storage and encryption (Web Crypto) work. Windows and macOS builds have not been run yet.

## What works on desktop

Tools that need a phone (Anti-Theft Guard, Compass, Spirit Level, Flashlight) are hidden. Tools that behave differently show a short note when opened (for example: alarms and timers ring only while Eynop is running, so minimise it instead of closing it; a computer has no GPS, so Geo Camera offers an approximate location after asking you). The list is generated from `app/tools.js` and shown on the website. Screen recording uses your system's screen capture; on Linux with Wayland, the system asks which screen to share.

Fixes in this version need a new desktop build: run the **Build desktop apps** workflow again (with `publish_release` ticked) to refresh the downloads.
