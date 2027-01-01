# Changelog

Format: newest first. Each release lists what changed for users. Build number = GitHub Actions run number shown in Settings.

**Every bullet under the newest section is shown to people as "What's new"** in the app's update banner, the update notification and the GitHub release notes. Write each one in plain words about what changes for them, one short line each (the first six are shown).

## Unreleased (Android app)

- Redesigned the "A new version is ready" update card to match the rest of the app instead of standing out with its own loud colors, and made it always fit and scroll on screen no matter how long the release notes are. Each update highlight is now a single short line instead of a full paragraph.
- Fixed the real cause of "Use no password" and "Restore from a backup" appearing to do nothing on the "Protect your data" screen: the two soft glowing background blobs behind the card were sitting on top of those buttons and silently absorbing the tap. They're now purely decorative and never block a tap again. Also merged two more pairs of back-to-back confirmation popups (forgetting your password on that screen, and "Delete all my data" in Settings) into one each, for the same reason the "Use no password" popup was merged last time.
- Settings now has a "Support" section with an optional "Buy me a coffee" link, for anyone who wants to support the app. Nothing in the app changes if you don't use it.
- The "Protect your data" / unlock screen can now be scrolled if its content is taller than your screen (for example with the warning text and both backup/no-password options showing at once), instead of relying on it always fitting, so every button on it stays reachable. Also made "Restore from a backup" show an error message instead of doing nothing if the device's file picker fails to open.
- Fixed "Use no password" on the "Protect your data" screen appearing to do nothing when tapped in a browser tab: it asked two separate questions back-to-back, and the second one could get silently blocked by the browser's own dialog-spam protection. It's now one question.
- Web app: the "Can't open your data" screen (shown when the no-password device key can't be read, which can happen in a browser tab) now also offers "Restore from a backup" alongside "Try again" and "Erase data and start fresh". Also added a warning when choosing "Use no password" in a browser tab specifically, since that mode's key lives in storage the browser can clear, unlike the Android app or a password.
- Settings: the longer explanations under "Your data", "Privacy & data" and "Diagnostics" are now behind a small "i" you tap, instead of sitting on screen as a paragraph. Fixed a related bug where several Settings buttons ("Check for updates", "Back up my data" and others) had no visible boundary and could look like plain text.
- The home screen now opens with a tighter tile size and descriptions hidden by default, so it reads more like an app and less like a web page with this many tools on one screen. Both can be switched back in Settings > Look and layout.
- App updates now reuse unchanged fonts and tool libraries from the previous version instead of re-fetching them, so a routine update only has to download what actually changed.
- Video Player: a stream you paste or search for (a direct video/HLS link, not a YouTube/Twitch/Vimeo embed) now remembers and resumes your position, the same way local files already did. Reopening it from History picks up where you left off instead of starting over.
- Fixed a real, measured accessibility gap: borders and dividers (card edges, row lines) were barely visible against their background in every theme (as low as 1.15:1 contrast). All 14 themes now meet the 3:1 guideline for non-text contrast, without changing how the themes otherwise look.
- Image Resizer, Background Removal, Image to PDF and Barcode & QR Maker now have a Share button next to Download, so the result can go straight to another app without saving it first. Image Resizer also gained a file-name field, same as Document Scanner.
- Clearer, separated explanations of Eynop Flow (the automatic "Next step" hand-off) and Flow Studio (the planned multi-step runner) on the website: a video and schema entry that were mislabelled "Eynop Flow" while actually showing Flow Studio are now correctly labelled, and both the homepage and the dedicated page spell out, in one place, that they are two different features that work together rather than alternatives.
- Document Scanner: new pages are now auto-cropped to the page itself as soon as you take or add the photo (background left out), instead of needing a manual "Auto-detect" tap. You can still switch to "Full image" if it guesses wrong.
- Document Scanner: added a file name field and a "Share PDF" button, so you can name the file before exporting and send it straight to another app (Drive, WhatsApp, email, etc.) without saving it first.
- Flow Studio now carries the actual file (photo, scan, PDF...) from one step to the next when you tap Next, the same way Eynop Flow's own "Next step" button already did one tool at a time. Running "Geo Camera → Image Compress → Image to PDF" (or any flow like it) no longer leaves each step empty, needing the file re-uploaded by hand.
- Darkened the button colour in the Dark, Graphite and Sunset themes: the previous blue/orange was too light against white button text to read comfortably (an accessibility contrast fix).
- Fixed a real bug in Eynop Flow's "Next step" hand-off: the file it carries to the next tool (for example Document Scanner or Geo Camera to Image Compress) could silently go missing if that destination tool had already been open earlier in the session, so you had to upload it again by hand. The destination now always loads fresh when a file is waiting for it, and the storage connection that was being leaked (the actual cause) is now closed after every use.
- Redesigned the "Protect your data" / unlock screen: a softer animated background, a glowing lock icon and nicer-looking fields and buttons, with no change to how passwords, fingerprint unlock or "Use no password" work.
- Redesigned the in-app update notice: what's new is now shown as a short bulleted list in a card, instead of one dense paragraph.
- The web app and the password/no-password screen now ask the browser not to clear their storage under space pressure, which was the likely cause of "it keeps asking me to make a password again" on the website. Browsers can still decline this (private browsing, or a site that's never been installed or revisited); the Privacy Dashboard's "Persistent storage" permission card now actually does something when you tap Allow, which it did not before.
- Fixed a gap found in a self-run security scan: every page (each tool, the app, the website) now blocks being loaded inside another site's hidden iframe, which could otherwise have been used to trick a tap into landing on something like "Erase data and start fresh". See SECURITY_SCAN.md for the scan and SECURITY.md for the safeguard.
- Pin any flow to your Android home screen, and see your flows when you long-press the Eynop icon.
- Flow reminders now offer Start flow and Later buttons, and fire with Eynop closed.
- Flow Studio: choose which ready-made flows you want. Only those show on your home screen.
- Flows can carry your text from one tool to the next (for example Notes to Markdown Editor).
- Flow steps can depend on the time of day or weekday, and a flow can remind you at a time you pick.

- Website: a 45-second film on the home page and a "How Eynop Flow works" video (they start muted; tap for sound), animated flow cards on the Eynop Flow page, and long text lists folded away until you open them.
- Flow Studio: 31 ready-made flows (Daily Planning, Study Mode, Bill Splitting, Scan to PDF and more) and a builder for your own. Pick tools, reorder them, add a note to each step, then start the flow with one tap. Share a flow as a link or a code.
- Flow Studio: search flows, pin favourites, see every step before you start, and watch which steps are done. Duplicate a flow, and export or import your flows as a file.
- After you save a file, the next-step list puts the most likely tool first, marked "suggested".
- Video Player: the stream search now shows suggestions under the box as you type, like YouTube, plus your recent searches.
- Alarm Clock: alarms are now listed by time of day, 12:00 AM first. A button switches back to "next to ring".
- Widgets can now be see-through: pick Solid, Low, Medium, High or Clear transparency for any widget colour.
- Update notices now tell you what is new in the update, in the app banner and in the notification.
- Alarm Clock can test itself: "Test my alarm" rings in 2 minutes, with battery help for your phone brand.
- Share now always tells you what happened, and copies to the clipboard if sharing is not available.
- Habit Tracker has a new Share button.
- Spotify sign-in is no longer kept on your phone after you close the app.

## Website, docs and desktop notes (not shown in updates)

- Share now always tells you what happened, and Notes, To-Do, Expenses, Split Bills and the new Share button in Habit Tracker copy to the clipboard when no share sheet is available.
- Desktop: Screen recorder can capture your screen, alarms and timers ring even when you leave the tool, and the window comes to the front when one goes off.
- Desktop: a computer has no GPS, so Geo Camera now offers an approximate location (it asks first).
- Desktop: wording says "this device" instead of "my phone", tools are centred at a comfortable width, and tools that need a phone are hidden.
- Password Generator: long passwords wrap neatly instead of stacking letters.

- Update notices now say what is updating: the in-app banner and the update notification list "What's new", taken from the release notes.
- Alarm Clock recognises iQOO phones as the vivo family for battery help. First real-phone result recorded in DEVICE_TESTING.md (iQOO, test alarm rang).
- Optional manual workflow "Real-device lab" runs the APK on real Samsung, Motorola, Xiaomi, Google and OnePlus phones in Firebase Test Lab (free quota). Setup in DEVICE_TESTING.md.
- Widgets: transparency control (Solid, Low, Medium, High, Clear) in the widget settings, for every colour and appearance.
- Privacy page section 4 (device detection) and a new Terms page (TERMS.md) in plain words.
- Website: the desktop download button now detects Windows, macOS or Linux and downloads the right file directly; all other installers are listed under it.
- Security scan log (SECURITY_SCAN.md) published; jsPDF upgraded to 4.2.1; Music Player external link guard.
- Alarm Clock: "Test my alarm (2 minutes)", battery and autostart help per phone brand, and a warning until a test has rung on that phone. A running test now survives saving other alarms.
- Spotify tokens are kept in memory only. Privacy Dashboard shows what is and is not encrypted. Anti-Theft Guard text states it cannot stop a force-restart.
- DEVICE_TESTING.md has a dated results table (all Not tested so far). The website footer says Eynop is not independently audited.

- Eynop Flow leftovers now expire after 10 minutes (was 6 hours) and are swept when a tool opens.
- Earth ZIP code now ships its Tailwind styles locally (no CDN).
- SECURITY.md states the loose CSP and the signing-key risk plainly.
- README, privacy page and SECURITY.md now state that backups and Clipboard history are encrypted.
- Real-device "not yet verified" list added to the test report.

## Unreleased

### Release hold, repeat options, desktop apps (draft)
- Release hold: pushes to main no longer publish the `android-latest` release that installed apps update from. Run the Build Android app workflow by hand with `publish_latest` ticked to release. Website and GitHub content still publish normally.
- Alarm Clock: repeat days now show as selected (the skin was repainting selected days and radio chips). New quick repeat chips: Every day, Weekdays, Weekends, Every 2 days and Custom days (every N days, 2 to 365).
- Desktop apps for Windows, Linux and macOS (`desktop/`, Electron). Built by hand with the Build desktop apps workflow (`publish_release` puts them on the public `desktop-latest` release); not code-signed. The website has a Desktop section and FAQ answer.
- Wording: README no longer says "Eynop was called Eynop", states that not every value is encrypted, mentions the optional download count, and has a Status and limits section. The home page stat now says "accounts or ads".

### Widgets redesign and customisation
- Widgets redesigned: soft icon chips, larger rounded cards, glass tiles and colour gradients. Each widget now opens a settings screen when you add it (and from Reconfigure on Android 12 or later) to pick a colour (Classic, Ocean, Orchid, Berry, Sunset, Forest, Graphite), Auto, Light or Dark for Classic, and which tools it shows (from 18). Choices stay on the device.
- Website widget previews redrawn to match.

### 49 tools, widgets page, IndexNow, Up next
- Everywhere now says 49 tools (48 web tools plus Anti-Theft Guard, which is Android-only). OpsReveal stays an external link and is not counted. Anti-Theft Guard also appears on the home page grid.
- The website has a new Eynop Widgets section with preview images of all five widgets (`screenshots/widgets/`, light and dark; drawn from the widget design with `scripts/widgets/widgets.html`, not phone screenshots) and and FAQ answer, and `llms.txt` mentions the widgets.
- IndexNow: `scripts/indexnow.mjs` and `.github/workflows/indexnow.yml` tell Bing, Yandex and other IndexNow engines about changed pages after a push. The public key file is in the repository root.
- Video Player Up next: YouTube and Vimeo streams now move on to the next item when they finish (they did not before), and a video that cannot play is skipped while auto-advancing. Music Player skips an unplayable song while auto-advancing too.

### Widgets, Premium design, smaller APK
- Five new Apple-style home-screen widgets (light and dark follow the phone, no private data, no network): Quick Tools (4x2 grid), Quick Note, Flashlight toggle, Next Alarm and Daily (Water, Habits, Breathe). The Clock widget got the same look.
- New default look "Premium" (the website design: Inter, clean white or dark cards, blue accent) for the app and every tool. Settings > Design > Classic brings back the earlier warm Sand look; people who picked their own theme or font keep it.
- Video Player: Dailymotion removed (it did not play) from the app and the website. Leaving full screen now returns the app to portrait.
- Video Player and Music Player: newest first, refresh every 2 minutes, plus a Refresh button.
- The Android app bundle no longer includes the website-only files (marketing video and music, screenshots, tools and feature pages), so the APK is much smaller. Size to be confirmed from the CI build.

### Marketing video
- `assets/video/eynop-first-marketing.mp4`: rebuilt in an Apple-style with HyperFrames: 45 seconds, real recordings of the app on device mockups, big calm type, and the original soundtrack (`assets/music/eynop-theme.mp3`). The editable project is in `scripts/video/`.


### Video Player full screen
- Picking a video (after Import all or from the list) now opens it full screen on phones. In the Android app the whole screen is used (system bars hidden), starting in landscape or portrait to match the video, with a Rotate button to switch. Top bar with title and back, cleaner control row on phones.


### Home comparison
- New "Alarm reminders" sheet in the home page comparison (Eynop vs Google Keep and Microsoft To Do), with sources.


### Flow scene and brand search
- Flow scene on phones: first and last steps are always in view; site.css and site.js links carry a version so phones fetch the new files.
- Home title and structured data lead with the Eynop brand name (alternate names Eynop app, Eynop.com).



### Website alignment and Alarm Reminders on the home page
- Home hero: the headline now fades out before the phone rises, so they no longer overlap on phones.
- Eynop Flow scene on phones pans with the path; labels have a dark outline so the line never cuts through them.
- Home page has an Eynop Alarm Reminders section linking to the comparison page, which now compares Eynop with Google Keep and Microsoft To Do using their official help pages.


### Flashlight, Video Player, sharing, invites, feature pages
- Flashlight: screen-light colours now apply. In the Android app the torch, strobe and SOS run in a background service, so they stay on when you switch apps or lock the phone, with a "Turn off" button in the notification. Optional power-button shortcut (4 presses on, 2 off) counts screen on/off changes; best effort.
- Video Player: bigger stage, no box over the whole video on tap, tidier controls, Up next no longer traps page scrolling, Dailymotion links use the current player, unsupported containers are retried and offer "Open in another app".
- Share buttons in Split Bills, Expense Tracker and Notes & To Do. Invite friends and family in app settings.
- Anti-Theft Guard wording: it alerts you if it senses theft or a snatch and does not promise protection.
- New pages: Eynop Flow and Eynop Alarm Reminders.


- Website motion on every page: a soft moving colour glow behind each page header, headlines that rise in word by word, blocks that fade up as you scroll, a scroll-progress line, phones that drift and tilt toward the pointer, lifting cards, a shine on primary buttons, animated FAQ answers and link underlines, tools that pop in when you filter, and smooth page-to-page fades in supporting browsers. All of it is off with reduced motion, and content is visible without JavaScript.
- Website redesigned in an Apple style: black and light sections, SF type on Apple devices (Geist elsewhere), a translucent top bar, pill buttons and 28px cards. The homepage now has three scroll scenes: a phone that rises into the headline and walks through the tools, an Eynop Flow path that draws itself, and a sideways reel. Built from the Scrolltide AI Studio scroll patterns (one animation loop, Lenis smooth scrolling, reveals that never leave a blank page). Respects reduced motion. Every other page (tools, FAQ, features, about, privacy, security) uses the same design. The theme/font picker was removed from the website pages (the app keeps its own).
- Website screenshots were retaken so they show Eynop, without the old name or the site bar.
- Website for search and AI assistants: a landing page for each of the 48 tools (`/tools/<tool>/`) with a short answer, key facts, how-to steps, limits, privacy line, FAQ and related tools; a searchable tools hub, an FAQ page, a rebuilt sitemap page and sitemap.xml; `llms.txt` and `llms-full.txt`; robots.txt that welcomes search and AI crawlers; schema.org (SoftwareApplication, HowTo, FAQPage, BreadcrumbList) on every page. New homepage sections (What is Eynop, What do you want to do), a rotating headline, animated counters, a scroll bar and softly moving hero background (all off with reduced motion). `scripts/check-seo.js` checks titles, schema, links and the sitemap in CI.
- Geo Camera: new **Refresh** button (and tap the GPS chip) that takes a fresh high-accuracy fix, shows the accuracy (good / fair / weak) and reloads the address; tracking now always asks for a fresh position, and if the main address service is busy a second one fills in. The address PIN is checked against several sources.
- Earth Zipcode: PIN codes are now confirmed by several map sources (India PINs must be 6 digits) for both live location and search, and the page shows GPS accuracy and which sources agreed. The location button refreshes with the best of several GPS readings.

- Clipboard quick-save: one notification now stays while it is on, and tapping it after a copy saves the text straight away without opening the app; the notification stays for the next copy. It is put back if swiped away, restarted after the app is closed from recents, a reboot or an update, and when the app is opened.
- Readable text and colours: the Video Player toast and dark Settings panels, the Background Removal colour swatches (they were blank), Geo Camera messages, and shared empty-state and warning labels when the phone is in dark mode. The contrast check now covers dark mode and empty colour buttons.

- Every remaining HeyTools name is now Eynop: the Android package id (`com.eynop.app`), saved-data keys, service worker, widget and release file name (`Eynop.apk`). The signing key is unchanged. This installs as a new app next to any old HeyTools build.

- HeyFlow is now Eynop Flow everywhere (site, app, docs, code). Files the app saves now go into an Eynop folder instead of Eynop.
- Website: new look (glow hero, animated cards, tool ticker, call-to-action band), sitemap page linked from the footer, app manifest and touch icon on every page, image alt text for social cards.

- Video Player: dialog and Settings/Captions text is readable again in the app (it was dark on dark); on Android "Import all" lists every video on the phone without a folder picker.
- Music Player: the library button works on phones, typing in Search finds songs already in your library, the panel no longer closes while you type, and phone songs load straight from the app.
- Geo Camera section titles and Spin Wheel's result text are readable in the app. New contrast and Music Player panel checks run in CI.
- Renamed Eynop to **Eynop** (everything you need in one place). The website is now https://eynop.com/ and the repository is Mithunsg08/eynop. Contact: info@eynop.com. The Android package name and stored data keep their old identifiers so updates install over existing copies; the release publishes `Eynop.apk` plus a `Eynop.apk` copy for apps installed before the rename.
- New homepage: the meaning of the name, a features section, a Eynop Flow section with an example chain and the list of tools that use it, expanded privacy and security sections, install options, and a contact section. Sand and Lora stay the default, with all themes and fonts available from the paint button.
- Privacy page now uses the same Sand and Lora look and theme and font picker as the rest of the site. New Security page (from SECURITY.md) at /security/.
- Markdown Editor: the two columns now line up (long lines no longer squeeze the writing box). The formatted side is editable and writes Markdown back; pasting formatted text from a web page, Word or Google Docs becomes Markdown. New buttons: Copy Markdown, Copy rich text (to paste into Docs or email), Paste as Markdown, Open file (.md, .txt or .html). Tables and images now render.
- Website: every tool page has a slim bar at the top with Home, All tools, Features, Privacy, About and Open web app. It is not shown inside the Android app, the app shell or an installed web app.
- Emulsion on phones: the picture now stays on screen while you edit. Tools open in a panel under the picture (Edit and Taller buttons for settings and more room), video has Media / Timeline / Clip settings tabs, and tapping an item on the picture opens its settings. Fixed the font list disappearing after switching tools.
- Emulsion Add or Replace: Text, Shapes, Stickers, Photos and Backdrop have an "Add new" / "Replace" switch. After you add something, the next font, style, shape, sticker or photo replaces it; choose Add new to place another. Backdrop can be set or added as a layer.
- To Do: all fields sit inside the padded container.
- New default look: Sand with the Lora font (people still on the old defaults move over once; change it any time in Settings). Muted text is darker on every light theme so it is easier to read.
- Workflow "Next step" choice is now a large centred card with big buttons and icons, readable on any tool.
- Notes and To Do: date and label fields sit inside their pills, disabled reminder chips are readable, the tab count badge shows its number, and the stray empty button at the top right is gone.
- Check-in reminder labels and help text are darker and larger.
- Recorder has a new icon (a record button) because it records voice, video and the screen.
- Website homepage and README now explain Workflows.
- Workflows (Eynop Flow): a "Next step ›" button sits next to Download on the result screen of Document Scanner, Image Compress, Image Resizer, Universal Converter, Background Removal, Video Loop, Barcode Generate and Geo Camera (right after a photo and in its viewer), so you can choose the next tool before saving anything. It offers the tools that fit it (Compress, Resize or change format, Convert or make a PDF, Scan as a document, Remove background, Read a QR or barcode, Loop the video). The next tool opens with the file already loaded, so nothing is chosen or uploaded again, and the chain can continue. Works in the app and on the website; hand-offs stay on the device and are deleted once used.
- Document Scanner: keeps the photo exactly as taken by default (Original, whole frame), with brightness and contrast sliders, Reset edits, "Merge all into one image", and PDF pages sized to the photo instead of an A4 page with white bars.
- Downloads: saving a file now shows a notification (Saving, then Saved with a tap-to-open, or Could not save with a Try again button that works even after leaving the tool).
- Back button: Back first closes whatever is open inside a tool (a sheet, preview, dialog or earlier step) and only then leaves the tool.
- Storage Analyzer: every file has a Preview button (also inside the delete confirmation) for images, video and audio, and the Overview explains why the scan total is smaller than Android's own storage screen.
- Storage Analyzer: reopening the tool brings back your last results (including duplicates and your tab), so it no longer asks for a new analysis. Skipped items are listed with the reason.
- Storage Analyzer: each folder now has a 20-second limit and cache folders such as .thumbnails are skipped, so one stuck folder can no longer freeze a whole-phone scan.
- Storage Analyzer: shows elapsed time and the current folder every second, the button now says "Stop and show what was found", leaving the tool stops the scan and clears its notification, and the last finished scan can be reopened.
- Clipboard: the always-visible save button is replaced by one alert with a tone for each new copy while the app is closed. Tapping it saves the text and the alert disappears until the next copy.
- Settings: the section chips (Look, Tools, Lock, Alarms, Backup) stay frozen at the top while the sheet scrolls.
- Spin Wheel redesigned: studded rim, glossy slices, bold display-font labels and a gold hub and pointer.
- Dice Roller: the five colour swatches show their colours again.
- Storage Analyzer: scanning now runs natively in one pass and streams results, so huge folders such as WhatsApp media no longer stall at a file count.
- Clipboard Manager: reads the clipboard through a dedicated Android reader, and auto-capture no longer waits for a tap inside the tool.
- Geo Camera: the shutter uses the live frame instead of a separate still-photo cycle, so capture is near-instant on every phone (was 6-9 s on some Pixels).
- The tip on the home screen has a close button and stays closed once dismissed.
- Roomier app: a new Spacious tile size is the default, and Settings has a Display size (Default, Large, Larger) that enlarges the app and open tools. Compact is still available and no longer overflows on narrow phones.
- App home is more premium: time-of-day greeting, ambient glow, glass header and search, deeper cards and glossy category-coloured tool icons. All 14 themes keep their own colours.
- Reminders: one shared control in Habit Tracker, Water Tracker, Breathing and Notes and To Do. Pick Once, every 5, 10, 20 or 30 min, every hour, every 2 hours, every day, or a custom hours and minutes interval (for example 1 h 03 min). Start from now or at a set time, and set an optional stop time.
- "Ring like an alarm" is a switch in each of those tools and on each task in To Do. It is off by default; when on, the reminder rings like the Alarm Clock with Snooze and Stop. Alarms from different tools no longer replace each other.
- Alarm Clock: "Ring again every" with the same presets and a custom h:mm, starting from now or from the alarm time, with a stop time and repeat days.
- Geo Camera: the shape tag no longer wraps, the mode row scrolls and centres properly on narrow screens, and the coordinates line fits the stamp.
- Settings has a Font picker (10 fonts); font and theme now reach every open tool at once.
- Alignment fixes in shared tool styles (tables, form rows, notice buttons, empty states).
- Website: storage calculator, "why Eynop", three comparison sheets with sources, and a detailed features page (how to use, good to know, limits, where your data lives). Screenshots retaken inside the app.
- Smarter search (app and website): finds tools by what you mean, not only the exact name — "bg remove", "compres photo", "mp3", "wake up", typos, synonyms and initials. Tested with 130+ queries (`scripts/test-search.js`).
- Fixed: the APK did not bundle hey-skin.css and hey-ui.css (stylesheets at the repo root were skipped), so tools inside the app were unstyled compared with the website. Now bundled, and a validation check guards it.
- Geo Camera rebuilt: viewfinder with icon row, map + address stamp card, zoom chips, Photo/Video/Reports/Share modes, Preview, Locations, Default fields, Templates, baked-in stamps, CSV reports.
- App: one uniform in-app layer (true black/white, Geist, same buttons, tabs, inputs and 16px gutters) applied over every tool including their saved themes; duplicate headers and guide blocks hidden. Video/Music Player: sticky bars solid, rows aligned, library no longer cut off.
- Premium design: Geist font everywhere; website has two themes (black or white, toggle); one uniform tool bar in the app; Video/Music Player alignment and input visibility fixes (keyboard-aware, adjustResize).
- Uniform design: one shared skin (`hey-skin.css`, Inter font, Apple-style palette) across the website, app and all tools; tools open full screen with a floating back/menu; page text hidden unless you choose "About this tool".
- Design pass across tools (hey-ui states, 44px targets, reduced motion). Music Player: playlists, queue, equaliser, sleep timer. Recorder: library, live waveform, trim. Notes: folders, search, recurring tasks. Password Generator: strength meter, clipboard auto-clear. Spin Wheel saved wheels, Calculator history, Geo Camera controls, Background Removal batch and edge refinement.
- Design polish and new features: Notes folders/labels/search/recurring tasks; Alarm Clock, Expense, Habit, Focus polish; Password Generator, Spin Wheel, Calculator, Geo Camera, Background Removal updates (in progress); shared shell styles.
- Fixed "Could not encrypt this record": the Keystore plugin now lets Android choose the nonce (fingerprint unlock and device-key encryption work).
- Restore: device-key and fingerprint entries (hs2*) are never written to or restored from a backup; failure message now includes the cause.
- Reinstall: "Restore from a backup" on the first screen restores data and reuses the backup password.
- Settings: "Turn on encryption" when none is on. Onboarding asks two questions and arranges tools; Anti-Theft Guard no longer pinned; NEW labels and music log removed; default theme follows the system.
- Privacy Dashboard: Allow / Open phone settings buttons. Download page explains the browser "may be harmful" warning.
- "Use no password": warns first, and if the phone Keystore refuses the key it falls back to the app's WebCrypto key instead of stopping with an error.
- Accessibility pass (axe-core): contrast, labels, focus outlines, landmarks; see ACCESSIBILITY.md.
- Design system `hey-ui.css` (shared dialog, empty, error and loading states), used first in Focus Timer and Password Generator.
- First-run welcome moved to `app/onboarding.js`.
- Offline test and benchmark scripts (`test-offline.mjs`, `benchmark.mjs`, BENCHMARKS.md).
- Backups: integrity check, version/manifest, restore preview, merge or replace, rollback if a restore fails, selective backup groups, progress, forgotten-password guidance.
- Video Player: lock-screen controls now hand local files to the native player; Video/Music Player no longer scroll sideways on phones.
- Storage classification and an automated storage audit (`STORAGE_CLASSIFICATION.md`, `storage-policy.json`).
- Tests: every tool is opened at phone and desktop width in CI; backup tests; documentation counts are checked against the tool registry.

## Release checklist
1. `node scripts/validate-repo.js`, `security-check.js`, `audit-storage.js`, `test-heysecure.js`, `test-backup.js`, `test-notifications.js`, `sync-counts.js --check`, `test-all-tools.mjs` all pass.
2. CI build is signed with the stored key (fingerprint check passes).
3. Install the APK over the previous build on a real phone; check data is kept.
4. Run the real-device list in `DEVICE_TESTING.md`.
5. Move "Unreleased" entries under a dated heading and publish.
