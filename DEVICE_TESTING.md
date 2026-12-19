# Real-device test checklist

Automated tests check logic only. They cannot prove an alarm rings on every phone. Run this on at least one Xiaomi/POCO, one Samsung, one Motorola and Android 13, 14, 15 and 16 where possible. Mark each line Pass / Fail / Not tested. The easiest way is the interactive page at `device-test/` (open it on the phone, ideally inside the app): it records your answers, then copies a report or opens a prefilled GitHub issue. It is generated from this table by `scripts/build-device-test.mjs`, so edit the table here.

| Area | Test |
|---|---|
| Alarm | Rings with app closed; with phone locked; after restart; after changing time zone; one-time date alarm; snooze; stop |
| Notifications | Reminders arrive after app restart; permission denied is handled |
| Music | Keeps playing after app closed; lock-screen controls work |
| Video | Background audio and lock-screen controls work; resume position |
| Recorder | Recording survives backgrounding; file is saved |
| Screen recorder | File saved correctly after stop |
| Anti-Theft | Each configured trigger fires |
| Lock | Password, fingerprint, no-password mode; app restart |
| Backup | Back up, uninstall, reinstall, restore: notes, expenses, habits, recordings come back; try a backup from an older build |
| Updates | Update notification appears; new APK installs over the old one |
| Battery | Battery optimisation/"autostart" settings on Xiaomi/Samsung do not stop alarms |
| Widget | Buttons open the right tool |
| Geo Camera | Photo appears in the app instantly after the shutter; Share opens the Android share sheet with the picture; Delete asks once and Undo works |
| Storage Analyzer | Choose a folder works; All files access (Android Settings) lets it scan the whole phone; duplicate check finishes on a 14 GB+ library without stalling |
| Clipboard | Allow all access captures copies while the tool is open; turning on the quick-save notification keeps one notification on screen; tapping it after a copy saves the text with the app closed or locked, and the notification stays (also after swiping it away, closing the app from recents and rebooting); merge joins items with a blank line |
| Alarm tones | A custom tone you add rings with the app closed and after a restart; removing it falls back to Classic |
| Theme and font | Choosing a theme and a font in Settings changes every tool, including one already open; both survive a restart |
| Install | `sha256sum -c Eynop.apk.sha256` matches the downloaded APK; the update installs over the old build |
| TalkBack | Home, Settings, a calculator, a player and the clipboard merge flow can be used without looking |

## Results (dated)

This table is only filled in by a person holding the phone. Nothing here is claimed from emulators or CI. A row says "Not tested" until someone has run the checklist above and reported it.

| Date | Phone | Android | Eynop version | Alarm (closed / locked / restart) | Battery and autostart | Result | Tester |
|---|---|---|---|---|---|---|---|
| not yet | Xiaomi / Redmi / POCO | n/a | n/a | Not tested | Not tested | Not tested | n/a |
| not yet | Samsung | n/a | n/a | Not tested | Not tested | Not tested | n/a |
| not yet | Motorola | n/a | n/a | Not tested | Not tested | Not tested | n/a |

How to add a row: run **Test my alarm (2 minutes)** inside the Alarm Clock tool, lock the phone, then fill `device-test/` and open the prefilled issue. A passing in-app test is stored on the phone and removes the warning in the Alarm tool for that phone only.

## What the app does about this

- The Alarm tool shows "Alarms not confirmed on this phone yet" until a 2-minute test alarm has rung there.
- It reads Android's battery-optimisation state, shows step-by-step guides for Xiaomi, Samsung, Motorola, OnePlus/Oppo and vivo, and has one-tap buttons for the battery and autostart settings pages.
- If the test alarm does not ring within about 2 minutes, it says so and shows the guide.
