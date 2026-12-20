/* Eynop registry. To add a tool: add a line to HEY_TOOLS (and the folder to ../eynop-sw.js).
   net:  'offline' | 'partial' | 'online'
   perm: 'video' | 'audio' | 'camera' | 'torch' | 'mic' | 'motion' | 'geo'  -> permission screen before the tool opens
   hide: CSS that hides the page text / SEO sections when the tool runs inside the app. */
window.HEY_CATS = [
  { id: 'media',    label: 'Media' },
  { id: 'image',    label: 'Image & PDF' },
  { id: 'daily',    label: 'Daily life' },
  { id: 'utility',  label: 'Utilities' },
  { id: 'dev',      label: 'Developer & Design' },
  { id: 'games',    label: 'Games' },
  { id: 'business', label: 'Business' }
];
window.HEY_TOOLS = [
  { id: 'charge-guard', desktop: 'no', desktopNote: "Needs an Android phone (charger and motion sensors).", name: 'Anti-Theft Guard', cat: 'utility', icon: '🛡️', net: 'offline', appOnly: true, desc: 'Alerts you with a loud alarm if it senses your phone being snatched or unplugged. It is an alert only: it cannot stop a force-restart or the power menu, and it does not promise to protect or recover your phone. Android app only.', hide: 'footer' },
  { id: 'video-player', desktop: 'limited', desktopNote: "Desktop: plays while Eynop is open. No lock-screen or background service.", name: 'Video Player', cat: 'media', media: true, icon: '▶️', net: 'partial', perm: 'video', netNote: 'Videos on your phone work offline. Live TV and streaming need internet.', desc: 'Plays every video on your phone, live TV and streaming links.', hide: '.seo,footer' },
  { id: 'music-player', desktop: 'limited', desktopNote: "Desktop: plays while Eynop is open. No lock-screen or background service.", name: 'Music Player', cat: 'media', media: true, icon: '🎵', net: 'partial', perm: 'audio', netNote: 'Music on your phone works offline. Streaming needs internet.', desc: '3D player for all the music on your phone, plus streaming.', hide: '#about,footer' },
  { id: 'recorder', desktop: 'limited', desktopNote: "Desktop: uses your microphone, webcam and screen. No background recording service.", name: 'Recorder', cat: 'media', icon: '⏺️', net: 'offline', perm: 'mic', desc: 'Record voice, video or your screen. Saved on your device.', hide: 'article.seo,footer' },
  { id: 'geo-camera', desktop: 'limited', desktopNote: "Desktop: a computer has no GPS, so location is approximate (it asks first) and a webcam is needed.", name: 'Geo Camera', cat: 'media', icon: '📍', net: 'partial', perm: 'geo', netNote: 'The camera works offline. Address, weather and map need internet.', desc: 'Photos stamped with place, time, weather and a map.', hide: 'header h1,footer' },
  { id: 'emulsion', name: 'Emulsion', cat: 'media', icon: '🎞️', net: 'offline', desc: 'Image and video editor with layers and a timeline.', hide: '.hero,#features,#compare,#guides,#shortcuts,#faq,footer' },
  { id: 'video-loop', name: 'Video Loop', cat: 'media', icon: '🔁', net: 'offline', desc: 'Turn short clips into seamless long loops.', hide: 'footer' },
  { id: 'media-downloads', name: 'Media Downloads', cat: 'media', icon: '⬇️', net: 'online', desc: 'Download public media from a link.', hide: '#features,#faq,footer' },

  { id: 'image-compress', keep: true, name: 'Image Compressor', cat: 'image', icon: '🗜️', net: 'offline', desc: 'Shrink images to a size you choose.', hide: '.hero,main>section.c,.cta,footer' },
  { id: 'image-to-pdf-converter', keep: true, name: 'Image to PDF', cat: 'image', icon: '📄', net: 'partial', netNote: 'Images to PDF and ZIP work offline. Word, Excel, PowerPoint and video conversions download a helper the first time.', desc: 'Combine images into one PDF.', hide: '.feat,#formats,.seo,footer' },
  { id: 'background-removal', keep: true, name: 'Background Removal', cat: 'image', icon: '✂️', net: 'offline', desc: 'Remove photo backgrounds without uploading.', hide: '.hero,#how,main>section.c,footer' },
  { id: 'barcode-generate', name: 'Barcode & QR Maker', cat: 'image', icon: '🏷️', net: 'offline', desc: 'Make barcodes and QR codes as PNG or SVG.', hide: '#formats,#how,#faq,footer' },

  { id: 'expense-tracker', name: 'Expense Tracker', cat: 'daily', icon: '💸', net: 'offline', desc: 'Log spending, see it by category, track a monthly budget.', themed: true, hide: '.seo,footer,.lead' },
  { id: 'habit-tracker', desktop: 'limited', desktopNote: "Desktop: reminders appear only while Eynop is running.", name: 'Habit Tracker', cat: 'daily', icon: '✅', net: 'offline', desc: 'One-tap daily check-ins with streaks.', themed: true, hide: '.seo,footer,.lead' },
  { id: 'focus-timer', desktop: 'limited', desktopNote: "Desktop: the timer rings only while Eynop is running. Minimise it instead of closing it.", name: 'Focus Timer', cat: 'daily', icon: '⏱️', net: 'offline', desc: 'Pomodoro work and break sessions with a chime.', themed: true, hide: '.seo,footer,.lead' },
  { id: 'alarm-clock', desktop: 'limited', desktopNote: "Desktop: alarms ring only while Eynop is running. Minimise it instead of closing it.", name: 'Alarm Clock', cat: 'daily', icon: '⏰', net: 'offline', desc: '14 alarm tones or your own sound, repeat days and snooze. Rings even when the app is closed.', hide: '.seo,footer' },
  { id: 'notes-to-do-list', desktop: 'limited', desktopNote: "Desktop: reminders appear only while Eynop is running.", name: 'Notes & To Do', cat: 'daily', icon: '📝', net: 'offline', desc: 'Pinned notes and daily tasks with reminders.', hide: '.about' },
  { id: 'world-clock', name: 'World Clock & Stopwatch', cat: 'daily', icon: '🌐', net: 'offline', desc: 'Times in 400+ zones and a lap stopwatch.', hide: 'main>section:not(#pw):not(#ps),footer' },

  { id: 'calculator', name: 'Calculator Suite', cat: 'utility', icon: '🧮', net: 'offline', desc: 'EMI, GST, tip, fuel, BMI, age and more.', hide: '.hero,.seo,footer' },
  { id: 'scientific-calculator', name: 'Scientific Calculator', cat: 'utility', icon: '📐', net: 'offline', desc: 'Trigonometry, logs and complex numbers.', hide: 'main>article,footer' },
  { id: 'unit-converter', name: 'Unit Converter', cat: 'utility', icon: '⚖️', net: 'offline', desc: 'Length, weight, temperature, volume, data and more.', themed: true, hide: '.seo,footer,.lead' },
  { id: 'word-counter', name: 'Word Counter', cat: 'utility', icon: '🔠', net: 'offline', desc: 'Words, characters, reading time as you type.', hide: '.hero,section.info,footer' },
  { id: 'password-generator', name: 'Password Generator', cat: 'utility', icon: '🔐', net: 'offline', desc: 'Strong passwords, passphrases and PINs.', hide: 'main>section:nth-of-type(n+2),main>footer' },
  { id: 'qr-scanner', desktop: 'limited', desktopNote: "Desktop: needs a webcam.", name: 'QR & Barcode Scanner', cat: 'utility', icon: '📷', net: 'offline', perm: 'camera', desc: 'Scan codes with your camera. Nothing is uploaded.', themed: true, hide: '.seo,footer,.lead' },
  { id: 'document-scanner', desktop: 'limited', desktopNote: "Desktop: needs a webcam, or use images from your files.", name: 'Document Scanner', cat: 'image', icon: '📄', net: 'offline', desc: 'Scan pages with your camera, straighten them and save a PDF.', hide: 'footer,.c.about' },
  { id: 'clipboard-manager', desktop: 'limited', desktopNote: "Desktop: the Android quick-save notification and background capture are not available. It works while Eynop is open.", name: 'Clipboard Manager', cat: 'utility', icon: '📋', net: 'offline', desc: 'A private clipboard history. Keep your last 1000 copies, merge several into one, or paste only what you choose.', hide: 'footer' },
  { id: 'storage-analyzer', desktop: 'limited', desktopNote: "Desktop: the Android all-files scan is not available. Choose a folder to analyse.", name: 'Storage Analyzer', cat: 'utility', icon: '🗂️', net: 'offline', desc: 'Find big, old and duplicate files in a folder you pick, or scan the whole phone with optional full access.', hide: '.hero,footer' },
  { id: 'privacy-dashboard', name: 'Privacy Dashboard', cat: 'utility', icon: '🔍', net: 'offline', desc: 'See permissions, where each tool sends data, and what is stored.', hide: 'footer' },
  { id: 'compass', desktop: 'no', desktopNote: "Needs a phone with a compass sensor.", name: 'Compass', cat: 'utility', icon: '🧭', net: 'offline', perm: 'motion', desc: 'Heading, cardinal points and bearing to a place.', hide: 'section.info,footer' },
  { id: 'spirit-level', desktop: 'no', desktopNote: "Needs a phone with motion sensors.", name: 'Spirit Level', cat: 'utility', icon: '📏', net: 'offline', perm: 'motion', desc: 'Bubble level and angle meter.', themed: true, hide: '.seo,footer,.lead' },
  { id: 'internet-speed', name: 'Internet Speed', cat: 'utility', icon: '⚡', net: 'online', desc: 'Download, upload, ping and jitter.', hide: '.hero,#features,#guide,#faq,footer' },
  { id: 'earth-zipcode', desktop: 'limited', desktopNote: "Desktop: My location is approximate on a computer.", name: "Earth's Zipcode", cat: 'utility', icon: '🌍', net: 'online', desc: '3D postal and PIN code finder.', hide: 'footer' },

  { id: 'json-formatter', name: 'JSON Formatter', cat: 'dev', icon: '🧾', net: 'offline', desc: 'Format, validate and minify JSON.', themed: true, hide: '.seo,footer,.lead' },
  { id: 'color-picker', name: 'Color Picker', cat: 'dev', icon: '🎨', net: 'offline', desc: 'HEX, RGB, HSL, palettes and contrast.', themed: true, hide: '.seo,footer,.lead' },

  { id: 'flashlight', desktop: 'no', desktopNote: "Needs a phone with a camera flash.", name: 'Flashlight', cat: 'utility', icon: '🔦', net: 'offline', perm: 'torch', themed: true, desc: 'Camera torch, screen light, SOS and strobe.', hide: '.seo,footer,.lead' },
  { id: 'countdown-timers', desktop: 'limited', desktopNote: "Desktop: timers ring only while Eynop is running. Minimise it instead of closing it.", name: 'Timers', cat: 'daily', icon: '⏲️', net: 'offline', themed: true, desc: 'Several countdown timers with alerts.', hide: '.seo,footer,.lead' },
  { id: 'water-tracker', desktop: 'limited', desktopNote: "Desktop: reminders appear only while Eynop is running.", name: 'Water Tracker', cat: 'daily', icon: '💧', net: 'offline', themed: true, desc: 'Log water, reach your goal, get reminders.', hide: '.seo,footer,.lead' },
  { id: 'sleep-calculator', name: 'Sleep Calculator', cat: 'daily', icon: '😴', net: 'offline', themed: true, desc: 'Best bedtime and wake-up time by sleep cycles.', hide: '.seo,footer,.lead' },
  { id: 'breathing', name: 'Breathe', cat: 'daily', icon: '🌬️', net: 'offline', themed: true, desc: 'Guided box, 4-7-8 and calm breathing.', hide: '.seo,footer,.lead' },
  { id: 'tally-counter', name: 'Tally Counter', cat: 'daily', icon: '🔢', net: 'offline', themed: true, desc: 'Big tap counter with targets like 33, 99, 108.', hide: '.seo,footer,.lead' },
  { id: 'split-bills', name: 'Split Bills', cat: 'daily', icon: '🧾', net: 'offline', themed: true, desc: 'Share group expenses and see who pays whom.', hide: '.seo,footer,.lead' },
  { id: 'date-calculator', name: 'Date Calculator', cat: 'utility', icon: '📅', net: 'offline', themed: true, desc: 'Days between dates, add time, exact age.', hide: '.seo,footer,.lead' },
  { id: 'encoder-hash', name: 'Encode & Hash', cat: 'dev', icon: '🔐', net: 'offline', themed: true, desc: 'Base64, URL encoding, SHA hashes, UUIDs.', hide: '.seo,footer,.lead' },
  { id: 'markdown-editor', name: 'Markdown Editor', cat: 'dev', icon: '📝', net: 'offline', themed: true, desc: 'Write Markdown with live preview.', hide: '.seo,footer,.lead' },
  { id: 'image-resizer', name: 'Image Resizer', cat: 'image', icon: '🖼️', net: 'offline', themed: true, desc: 'Resize, rotate, flip and convert images.', hide: '.seo,footer,.lead' },
  { id: 'spin-wheel', name: 'Spin Wheel', cat: 'games', icon: '🎡', net: 'offline', themed: true, desc: 'A fair wheel to pick a winner.', hide: '.seo,footer,.lead' },
  { id: 'typing-test', name: 'Typing Test', cat: 'games', icon: '⌨️', net: 'offline', themed: true, desc: 'Check your typing speed and accuracy.', hide: '.seo,footer,.lead' },

  { id: 'cyber-rush', name: 'Cyber Rush', cat: 'games', icon: '🎮', net: 'offline', desc: '3D cyberpunk endless runner.', hide: '#about,footer' },
  { id: 'dice-roller', name: 'Dice Roller', cat: 'games', icon: '🎲', net: 'offline', desc: 'Realistic 3D dice with five game modes.', hide: 'section.info,.sub,footer' },

  { id: 'opsreveal', name: 'OpsReveal', cat: 'business', icon: '🔍', net: 'online', external: 'https://opsreveal.preventloss.org/', desc: 'Retail loss prevention audits. Opens its own site.' }
];
