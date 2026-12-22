# Eynop: everything you need in one place

*Eynop means everything you need, in one place.* Free, private tools for your phone and browser.

[![Repository quality checks](https://github.com/Mithunsg08/eynop/actions/workflows/quality.yml/badge.svg)](https://github.com/Mithunsg08/eynop/actions/workflows/quality.yml)
[![Android build](https://github.com/Mithunsg08/eynop/actions/workflows/android.yml/badge.svg)](https://github.com/Mithunsg08/eynop/actions/workflows/android.yml)

49 free, private tools in one app. **No accounts, no ads. Your notes, photos and files stay on your device.**

Eynop is a free Android app, installable web app and website that replaces a pile of single-purpose apps: video and music player, voice, video and screen recorder, alarm clock, notes and to-do list, geo camera, image compressor and PDF maker, calculators, unit converter, clipboard manager, storage analyzer, QR scanner, password generator, trackers and games. Most tools work offline, and none needs a sign-up.

- **Home-screen widgets (Android):** Quick Tools, Quick Note, Flashlight, Next Alarm, Daily and Clock. Choose a colour, light or dark, a transparency level (Solid, Low, Medium, High or Clear) and the tools each shows (long-press the widget, then Reconfigure, on Android 12 or later). No private data, no network.
- **IndexNow:** `scripts/indexnow.mjs` and the IndexNow workflow tell search engines about changed pages. The public key file is `e8ee74c58b63300c882feeb3fbb9a9f8.txt` in the repository root.
- **Website and installable web app:** https://eynop.com/
- **Android app:** download the latest APK from the [Releases](https://github.com/Mithunsg08/eynop/releases) page (the website has an install guide)
- **iPhone and iPad:** open the web app and use *Add to Home Screen* (no native iOS app yet).
- **Windows, macOS and Linux:** download the desktop app from the [desktop-latest release](https://github.com/Mithunsg08/eynop/releases/tag/desktop-latest) (not code-signed yet), or use the web app in the browser
- **Privacy in plain words:** https://eynop.com/privacy/
- **Security, described plainly:** https://eynop.com/security/
- **Contact:** info@eynop.com

> Eynop was called HeyTools until December 2026. Some internal names keep the old spelling on purpose so nothing breaks: the Android package `com.eynop.app` (changing it would stop updates installing over existing copies), storage keys such as `eynop.prefs.v2`, the service worker file `eynop-sw.js`, and the `Eynop.apk` update file that older installs still look for. The website and app use the new name.

## What makes it different

- **Private by design.** Data lives in on-device storage. No Eynop server receives your tool data, and there is no account and there are no ads. Two things can reach the internet only if you choose them: an anonymous download count (off by default, sent to a Google Apps Script) and the outside services a tool names on the privacy page. In the Android app, private tool data (notes, clipboard, recordings and similar) is encrypted on the device (AES-256-GCM, with a key in the Android Keystore or one derived from your password). Not everything is encrypted: video and music library lists, alarm times and general preferences are stored in plain form (the privacy page lists them). The [privacy page](https://eynop.com/privacy/) lists every outside service a tool can contact and every permission the app may ask for.
- **Offline where it says so.** Fonts and libraries ship with the app (`fonts/`, `vendor/`). Tools labelled *Works offline* make no outside requests, and a test (`scripts/validate-repo.js`, `scripts/test-offline.mjs`) enforces it.
- **Media that keeps playing.** Music and video keep playing when you leave the tool or lock the screen, with media controls in the Android notification.
- **Alarms and reminders** with a master switch, quiet hours, a test notification and an *alarm reliability* check (notification permission, exact alarms, battery limits).
- **Recording.** Voice, video and screen recording, saved on your device.
- **Clipboard Manager.** Choose *Allow all access* to keep your last 1000 copies automatically while the tool is open, add copies from a notification button even when the app is closed, merge several copies into one, or choose *Only paste manually*.
- **Clipboard history is encrypted.** The saved copies (up to 1000) are stored encrypted like other private tool data. Copies that look like passwords, codes, card numbers or keys are masked and removed after 5 minutes, and *Don't save sensitive items* stops them being saved at all. The detection is a best guess, so turn Allow all access off if you copy secrets often.
- **Storage Analyzer.** Finds big, old and duplicate files. In the Android app you can turn on optional full access in Android settings to scan the whole phone.
- **Workflows.** After a tool makes a file, a **Next step** button next to Download asks what to do next (compress, resize or change format, convert or make a PDF, remove background, read a QR code) and opens that tool with the file already loaded, so you never save, pick or upload it again. See [Workflows](#workflows-how-tools-pass-files-on).
- **Flow Studio.** Connect tools into flows: 31 ready-made ones (Daily Planning, Study Mode, Bill Splitting, Scan to PDF and more) or your own. Add tools, reorder them, add a note to each step, start with one tap, and share a flow as a link or code. See [Flow Studio](#flow-studio-connect-tools-into-flows).
- **Video Player search suggestions.** The stream search shows suggestions as you type, plus your recent searches (saved only while Save history is on).
- **Alarm Clock order.** Alarms are listed by time of day (12:00 AM first); a button switches to next-to-ring.
- **Long jobs keep going.** Compressing, converting and background removal continue if you switch apps.
- **Search, pinned tools, categories and recent tools** on the home screen.
- **Back up and restore** your data to a file (versioned, validated, no login tokens), and **Delete all my data** in one place.

## Video

[Watch how Eynop Flow works](assets/video/eynop-flow-how-it-works.mp4) (42 seconds). [Watch the 45-second Eynop video](assets/video/eynop-first-marketing.mp4) ([download or share](https://eynop.com/assets/video/eynop-first-marketing.mp4)). The music is original and made for Eynop; see [assets/video/README.md](assets/video/README.md).

## Tools

| Tool | Category | Network | What it does |
| --- | --- | --- | --- |
| 🛡️ Anti-Theft Guard (Android app only) | Utilities | Works offline | Locks the screen and sounds a loud alarm if your phone is snatched or unplugged. Android app only. |
| ▶️ [Video Player](https://eynop.com/video-player/) | Media | Partly offline | Plays every video on your phone, live TV and streaming links. |
| 🎵 [Music Player](https://eynop.com/music-player/) | Media | Partly offline | 3D player for all the music on your phone, plus streaming. |
| ⏺️ [Recorder](https://eynop.com/recorder/) | Media | Works offline | Record voice, video or your screen. Saved on your device. |
| 📍 [Geo Camera](https://eynop.com/geo-camera/) | Media | Partly offline | Photos stamped with place, time, weather and a map. |
| 🎞️ [Emulsion](https://eynop.com/emulsion/) | Media | Works offline | Image and video editor with layers and a timeline. |
| 🔁 [Video Loop](https://eynop.com/video-loop/) | Media | Works offline | Turn short clips into seamless long loops. |
| ⬇️ [Media Downloads](https://eynop.com/media-downloads/) | Media | Needs internet | Download public media from a link. |
| 🗜️ [Image Compressor](https://eynop.com/image-compress/) | Image & PDF | Works offline | Shrink images to a size you choose. |
| 📄 [Image to PDF](https://eynop.com/image-to-pdf-converter/) | Image & PDF | Partly offline | Combine images into one PDF. |
| ✂️ [Background Removal](https://eynop.com/background-removal/) | Image & PDF | Works offline | Remove photo backgrounds without uploading. |
| 🏷️ [Barcode & QR Maker](https://eynop.com/barcode-generate/) | Image & PDF | Works offline | Make barcodes and QR codes as PNG or SVG. |
| 💸 [Expense Tracker](https://eynop.com/expense-tracker/) | Daily life | Works offline | Log spending, see it by category, track a monthly budget. |
| ✅ [Habit Tracker](https://eynop.com/habit-tracker/) | Daily life | Works offline | One-tap daily check-ins with streaks. |
| ⏱️ [Focus Timer](https://eynop.com/focus-timer/) | Daily life | Works offline | Pomodoro work and break sessions with a chime. |
| ⏰ [Alarm Clock](https://eynop.com/alarm-clock/) | Daily life | Works offline | 14 alarm tones or your own sound, repeat days and snooze. Rings even when the app is closed. |
| 📝 [Notes & To Do](https://eynop.com/notes-to-do-list/) | Daily life | Works offline | Pinned notes and daily tasks with reminders. |
| 🌐 [World Clock & Stopwatch](https://eynop.com/world-clock/) | Daily life | Works offline | Times in 400+ zones and a lap stopwatch. |
| 🧮 [Calculator Suite](https://eynop.com/calculator/) | Utilities | Works offline | EMI, GST, tip, fuel, BMI, age and more. |
| 📐 [Scientific Calculator](https://eynop.com/scientific-calculator/) | Utilities | Works offline | Trigonometry, logs and complex numbers. |
| ⚖️ [Unit Converter](https://eynop.com/unit-converter/) | Utilities | Works offline | Length, weight, temperature, volume, data and more. |
| 🔠 [Word Counter](https://eynop.com/word-counter/) | Utilities | Works offline | Words, characters, reading time as you type. |
| 🔐 [Password Generator](https://eynop.com/password-generator/) | Utilities | Works offline | Strong passwords, passphrases and PINs. |
| 📷 [QR & Barcode Scanner](https://eynop.com/qr-scanner/) | Utilities | Works offline | Scan codes with your camera. Nothing is uploaded. |
| 📄 [Document Scanner](https://eynop.com/document-scanner/) | Image & PDF | Works offline | Scan pages with your camera, straighten them and save a PDF. |
| 📋 [Clipboard Manager](https://eynop.com/clipboard-manager/) | Utilities | Works offline | A private clipboard history. Keep your last 1000 copies, merge several into one, or paste only what you choose. |
| 🗂️ [Storage Analyzer](https://eynop.com/storage-analyzer/) | Utilities | Works offline | Find big, old and duplicate files in a folder you pick, or scan the whole phone with optional full access. |
| 🔍 [Privacy Dashboard](https://eynop.com/privacy-dashboard/) | Utilities | Works offline | See permissions, where each tool sends data, and what is stored. |
| 🧭 [Compass](https://eynop.com/compass/) | Utilities | Works offline | Heading, cardinal points and bearing to a place. |
| 📏 [Spirit Level](https://eynop.com/spirit-level/) | Utilities | Works offline | Bubble level and angle meter. |
| ⚡ [Internet Speed](https://eynop.com/internet-speed/) | Utilities | Needs internet | Download, upload, ping and jitter. |
| 🌍 [Earth's Zipcode](https://eynop.com/earth-zipcode/) | Utilities | Needs internet | 3D postal and PIN code finder. |
| 🧾 [JSON Formatter](https://eynop.com/json-formatter/) | Developer & Design | Works offline | Format, validate and minify JSON. |
| 🎨 [Color Picker](https://eynop.com/color-picker/) | Developer & Design | Works offline | HEX, RGB, HSL, palettes and contrast. |
| 🔦 [Flashlight](https://eynop.com/flashlight/) | Utilities | Works offline | Camera torch, screen light, SOS and strobe. |
| ⏲️ [Timers](https://eynop.com/countdown-timers/) | Daily life | Works offline | Several countdown timers with alerts. |
| 💧 [Water Tracker](https://eynop.com/water-tracker/) | Daily life | Works offline | Log water, reach your goal, get reminders. |
| 😴 [Sleep Calculator](https://eynop.com/sleep-calculator/) | Daily life | Works offline | Best bedtime and wake-up time by sleep cycles. |
| 🌬️ [Breathe](https://eynop.com/breathing/) | Daily life | Works offline | Guided box, 4-7-8 and calm breathing. |
| 🔢 [Tally Counter](https://eynop.com/tally-counter/) | Daily life | Works offline | Big tap counter with targets like 33, 99, 108. |
| 🧾 [Split Bills](https://eynop.com/split-bills/) | Daily life | Works offline | Share group expenses and see who pays whom. |
| 📅 [Date Calculator](https://eynop.com/date-calculator/) | Utilities | Works offline | Days between dates, add time, exact age. |
| 🔐 [Encode & Hash](https://eynop.com/encoder-hash/) | Developer & Design | Works offline | Base64, URL encoding, SHA hashes, UUIDs. |
| 📝 [Markdown Editor](https://eynop.com/markdown-editor/) | Developer & Design | Works offline | Write Markdown with live preview. |
| 🖼️ [Image Resizer](https://eynop.com/image-resizer/) | Image & PDF | Works offline | Resize, rotate, flip and convert images. |
| 🎡 [Spin Wheel](https://eynop.com/spin-wheel/) | Games | Works offline | A fair wheel to pick a winner. |
| ⌨️ [Typing Test](https://eynop.com/typing-test/) | Games | Works offline | Check your typing speed and accuracy. |
| 🎮 [Cyber Rush](https://eynop.com/cyber-rush/) | Games | Works offline | 3D cyberpunk endless runner. |
| 🎲 [Dice Roller](https://eynop.com/dice-roller/) | Games | Works offline | Realistic 3D dice with five game modes. |
| 🔍 [OpsReveal](https://opsreveal.preventloss.org/) | Business | Needs internet | Retail loss prevention audits. Opens its own site. |

## Flow Studio: connect tools into flows

`app/flows-data.js` holds the ready-made flows (a list of tool ids with one instruction per step); `app/flows.js` is Flow Studio and the progress bar that runs over each tool.

- **Ready-made:** 31 flows in six groups: Productivity, Health and routine, Money, Security and privacy, Smart utilities, Photos and files. Flows that need a tool missing on the device (for example phone-only tools on a computer) are hidden.
- **Your own:** add tools, reorder, add a note per step (up to 12 steps, 40 flows), rename, save, duplicate, start with one tap. History lists the last 20 runs.
- **Find and pin:** search flows by name, group or tool; pin favourites (they go first and show on the home screen).
- **Preview and progress:** every flow shows all its steps before it starts; the bar and the home screen show which steps are done and which remain.
- **Files:** export your flows to `eynop-flows.json` and import them back (plain text: tool names and step notes only).
- **Share:** a flow is encoded as a link or code. Importing validates it, shows it first and adds it only on confirmation; it never runs anything by itself.
- **Storage:** `eynop.flows.mine.v1`, `eynop.flows.fav.v1`, `eynop.flows.history.v1` and `eynop.flows.active.v1` (on this device only, listed in `storage-policy.json`).
- **Choose your flows:** Browse the ready-made flows and add only the ones you want; the rest stay hidden.
- **Text hand-off:** text moves between some tools (Notes, Markdown Editor, Word Counter, JSON Formatter, Encoder/Hash, Barcode, Password Generator). It only fills an empty field, stays in memory and is used once; switch it off in Studio.
- **Rules and reminders:** a step can run always, weekdays, weekends, mornings, afternoons or evenings, and a flow can remind you at a time you pick. A start link (`/app/#/flows/start/<id>`) can be bookmarked. On Android, **Add to home screen** pins a flow, and the Eynop icon's long-press menu lists up to four flows. Reminders are scheduled by Android itself, so they fire with Eynop closed and offer **Start flow** / **Later**.
- **Limits:** nothing runs in the background, a flow can only be pinned to the Android home screen from the app (not from the website), and pinned shortcuts, launcher long-press shortcuts and reminders are untested on real phones (see `ROADMAP.md`).
- **Adding a flow:** add an entry to `app/flows-data.js`; every tool id must exist in `app/tools.js`.

## Workflows: how tools pass files on

`eynop-flow.js` is a small shared script that moves a file from one tool to the next without saving it.

- **What you see:** a **Next step** button beside Download on the result screen of Document Scanner, Image Compress, Image Resizer, Universal Converter, Background Removal, Video Loop, Barcode Generate and Geo Camera (right after a photo and in its viewer). It opens a "What do you want to do next?" card listing only the tools that fit that file.
- **How it works:** the file is copied into this browser's own storage (IndexedDB database `eynop-flow`), the next tool opens, finds it and puts it into its normal file picker, then deletes it. The copy is not encrypted while it waits. It is deleted as soon as the next tool takes it, and anything left behind (for example after a crash) is deleted the next time an Eynop tool opens once it is more than 10 minutes old. Nothing is uploaded.
- **Adding it to a tool:** load `../eynop-flow.js` in `<head>`, then call `EynopFlow.attach(buttonBesideDownload, () => [{ blob, name }])` (or an array of `{ label, get }` when there are several versions). To make a tool *receive* files, load the script and make sure it has a normal `<input type="file">` with the right `accept`; nothing else is needed.
- **Which tools are offered for which file type:** the `NEXT` list at the top of `eynop-flow.js`. **Smart suggestions:** the `AFTER` table puts the usual next step first, marked "(suggested)", based on the tool the file came from.
- **Checked by:** `scripts/test-flow.mjs`.

## Honest limits

This list says what is and is not proven, so you do not have to guess.

- **Clipboard Manager cannot run in the background.** Android 10+ and browsers only let a tool read the clipboard while it is open on screen. With *Allow all access* it saves your copies whenever the tool is open or you return to it. If you copy several things elsewhere first, only the latest is picked up.
- **Storage Analyzer full access is optional.** It uses Android's *All files access*, which is off until you switch it on in Android settings. Without it you can still pick files, or pick a folder in a browser that supports it.
- **Real-device testing is limited.** Automated tests cover the web side, and the Android project builds in CI. Alarms after a restart, background playback, screen recording, Anti-Theft Guard, share sheets and the new full-access scan still need confirmation on a range of real phones. If something misbehaves on yours, please [open an issue](https://github.com/Mithunsg08/eynop/issues).
- **Not every stored value is encrypted.** Media libraries, alarm times and some preferences are not. [SECURITY.md](SECURITY.md) lists the exceptions.
- **Accessibility:** the web tools are checked automatically against WCAG 2.2 AA rules on every change (axe-core, keyboard, focus, contrast, large text). That is not a conformance claim and has not been tested with TalkBack or VoiceOver yet. Details and gaps are in [ACCESSIBILITY.md](ACCESSIBILITY.md).
- **Not security-certified.** The safeguards are checked automatically but are not an independent audit.

## Project layout

| Path | What is in it |
| --- | --- |
| `app/` | The app shell: home screen, settings, onboarding, tool registry (`tools.js`), native bridge |
| `<tool>/index.html` | One self-contained page per tool |
| `eynop-sw.js` | Service worker: small shell first, then every tool, font and library in the background |
| `heynotify.js` | Notifications and alarms (Android native plugin, browser fallback) |
| `heyremind.js` | Shared reminder settings (every 5 minutes, hourly, at a set time, ring like an alarm) |
| `app/flows.js`, `app/flows-data.js` | Flow Studio: ready-made and custom flows, progress bar, sharing |
| `eynop-flow.js` | Workflows: passes a result from one tool to the next (Compress, Resize, PDF...) |
| `fonts/`, `vendor/` | Self-hosted fonts and libraries (versions and licences in `vendor/README.md`) |
| `privacy/` | The privacy page |
| `licenses/` | Open-source licenses page (generated by `scripts/build-notices.js`) |
| `native/` | Capacitor Android project scripts and Java plugins |
| `og/` | Share images (made by `scripts/make-og.py`) |
| `THIRD_PARTY_NOTICES.md`, `fonts/LICENSES.md` | License texts for bundled libraries and fonts |
| `scripts/` | Validation, SEO normalizer, notification tests, browser smoke test |

## Working on it

```bash
node scripts/validate-repo.js     # privacy, security, offline and SEO guards + syntax checks
node scripts/test-notifications.js
node scripts/seo-normalize.js     # canonical URLs, share tags, structured data, related links, sitemap
python3 scripts/make-og.py        # share images (needs Pillow)
node scripts/build-notices.js <dir with node_modules>   # license files (see vendor/README.md for the packages)
python3 -m http.server 8000       # then open http://localhost:8000/app/
```

**Add a tool:** create `<id>/index.html`, add a line to `app/tools.js`, add the id to `TOOLS` in `eynop-sw.js`, then run `seo-normalize.js`, `make-og.py` and `validate-repo.js`. Use `../fonts/fonts.css` for fonts and put any library in `vendor/` with an exact version. Never link Google Fonts or a CDN from a tool that is marked *Works offline*.

**Release:** bump `VERSION` in `eynop-sw.js` whenever the app shell or a tool changes. Android builds run from GitHub Actions. Keep the signing key safe (see [SECURITY.md](SECURITY.md)).

## Android app notes

The Android app is a [Capacitor](https://capacitorjs.com) shell built by GitHub Actions (`.github/workflows/android.yml`) and signed with a key kept in repository secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`). Native code lives in `native/plugin/` and is copied in by `native/scripts/patch-android.js`.

| Native piece | What it does |
| --- | --- |
| `PlaybackService` | Foreground media service: notification controls, lock-screen session, wake lock, background audio |
| `HeyAlarmPlugin`, `AlarmScheduler`, `AlarmReceiver`, `AlarmRingingService` | Exact alarms that ring when the app is closed, over the lock screen, with snooze and stop |
| `ScreenRecordPlugin`, `ScreenRecordService` | Screen recording with MediaProjection (microphone optional), saved to Movies/Eynop |
| `KeepAliveService` | Quiet foreground service while a long job runs |
| `MediaLibraryPlugin` | Paged scan of the phone's videos and music |
| `UpdateWorker` | Optional update check against the latest GitHub release |

Hardening: `allowBackup=false`, no cleartext traffic, private boot receiver, WebView debugging off. Permissions are listed on the privacy page. `USE_EXACT_ALARM` is deliberately not requested (Google Play policy); alarms use the user-granted *Alarms & reminders* permission, which onboarding asks for.

Test on a real phone before releasing: a locked-screen alarm, screen recording, music with the screen off, and a reminder after swiping the app away.

## License

Copyright (c) 2026 Mithunsg08 (Eynop). **All rights reserved.** You may use the official website and app for personal use and read the source. Copying, forking, hosting, modifying, redistributing, selling or rebranding Eynop is not allowed without written permission. See [LICENSE](LICENSE).

Open-source libraries and fonts included in or used by Eynop keep their own licenses: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), [fonts/LICENSES.md](fonts/LICENSES.md) and the [licenses page](https://eynop.com/licenses/).

> **Background Removal** uses the Apache-2.0 U-2-Net model and the MIT ONNX Runtime Web, both shipped inside the tool, so it needs no commercial licence and works offline.

## Security and privacy

See [SECURITY.md](SECURITY.md) to report a problem and for how the app is hardened, and [SECURITY_SCAN.md](SECURITY_SCAN.md) for the self-run scans, including the clickjacking gap found and fixed on 22 December 2026 (every page now refuses to display inside another site's iframe, since the static website cannot send the HTTP header that would normally stop that).

## Testing

Every tool is tested automatically: it loads without errors, the layout holds at 320 px with 200% text, colours are readable in light and dark mode, and the tools with scenarios are checked doing a real task. The latest per-tool results are in [TEST_REPORT.md](TEST_REPORT.md); refresh it with `node scripts/make-test-report.mjs`. Checks on a real phone are listed in [DEVICE_TESTING.md](DEVICE_TESTING.md).

## Desktop apps
Windows, Linux and macOS builds live in `desktop/` (see `desktop/README.md`). Download them from the [releases page](https://github.com/Mithunsg08/eynop/releases/tag/desktop-latest). They are built by hand with the Build desktop apps workflow (tick `publish_release`) and are not code-signed yet.

### What works in the desktop app
Every tool listed in `app/tools.js` has a `desktop` marker: tools that need a phone (Anti-Theft Guard, Compass, Spirit Level, Flashlight) are hidden in the desktop app; tools marked `limited` open with a short note on what differs (for example, alarms and timers ring only while Eynop is running, and a computer has no GPS so Geo Camera uses an approximate location that it asks about first). The full list is on the website, in the Desktop section, and is generated from the same file. Android-only: background alarms, home-screen widgets, the update notification, Anti-Theft Guard.

## Status and limits
- **New.** Eynop is version 1.0 and has had this name since December 2026. Expect rough edges.
- **One maker.** It is built and maintained by one person, and the licence is all rights reserved (see License below).
- **Tested in browsers, not on every phone.** Automated checks cover every web tool (see `TEST_REPORT.md`). Behaviour on real phones is still being confirmed for: alarms after a restart, background playback, screen recording, widgets and Anti-Theft Guard.
- **Device detection, in plain words.** The website reads your browser's system (Windows, Mac, Linux, Android, iPhone) on your device only, to show the right download; it is not stored or sent by that code. The desktop button asks GitHub for file names, so GitHub sees your IP like any site. Only if you opt in to the anonymous counter is a device type stored by the maintainer. The Alarm tool guesses your phone brand on the device to show battery steps and stores your choice only on the device. Full detail: privacy page section 4 (`scripts/pages/privacy-main.html`). Terms: [TERMS.md](TERMS.md).
- **Security scans are published.** See [SECURITY_SCAN.md](SECURITY_SCAN.md) for what was scanned, what was fixed and what is not covered. It is a self-run scan, not an audit.
- **Backups are always encrypted.** The backup file is encrypted (AES-256-GCM) with its own password, and there is no option to export an unencrypted backup. Older unencrypted backup files can still be restored, never created. Keep the password: it cannot be recovered.
- **Open pull requests are automatic dependency updates** (Dependabot), not unfinished features. They are reviewed before merging because they change the build tools.
- **Encryption.** Private tool data is encrypted on the device as described above. Some stored values are not (listed on the privacy page), so "encrypted" does not mean every value.
