/* Ready-made Eynop Flows. A flow is an ordered list of Eynop tools with one short instruction per step.
   Every tool id must exist in app/tools.js (scripts/validate-repo.js checks this). Used by the app (Flow Studio) and the website. */
window.EYNOP_FLOW_CATS = [
  { id: 'productivity', label: 'Productivity', icon: '🗓️' },
  { id: 'routine', label: 'Health & routine', icon: '🌤️' },
  { id: 'money', label: 'Money', icon: '💸' },
  { id: 'privacy', label: 'Security & privacy', icon: '🔐' },
  { id: 'utility', label: 'Smart utilities', icon: '🧰' },
  { id: 'files', label: 'Photos & files', icon: '🖼️' }
];
window.EYNOP_FLOWS = [
  /* productivity */
  { id: 'daily-planning', cat: 'productivity', icon: '🗓️', name: 'Daily Planning', blurb: 'Plan the day, then work on it.', steps: [
    ['notes-to-do-list', 'Write what matters today and add each job as a task.'], ['focus-timer', 'Start a focus session on your first task.'], ['habit-tracker', 'Tick today’s habit when you finish.']] },
  { id: 'study-mode', cat: 'productivity', icon: '📚', name: 'Study Mode', blurb: 'Notes into a study sheet, then focused sessions.', steps: [
    ['notes-to-do-list', 'Collect what you need to learn.'], ['markdown-editor', 'Tidy it into a clean study sheet.'], ['focus-timer', 'Study in short focused sessions.'], ['breathing', 'Take a calm break between sessions.']] },
  { id: 'meeting-flow', cat: 'productivity', icon: '🎙️', name: 'Meeting Flow', blurb: 'Record, listen back, write the action points.', steps: [
    ['recorder', 'Record the meeting.'], ['music-player', 'Play the recording back.'], ['notes-to-do-list', 'Write the action points as tasks.']] },
  { id: 'habit-builder', cat: 'productivity', icon: '✅', name: 'Habit Builder', blurb: 'Start a habit and remind yourself every day.', steps: [
    ['habit-tracker', 'Add the habit you want to build.'], ['alarm-clock', 'Set a daily alarm as your reminder.']] },
  { id: 'quick-reminder', cat: 'productivity', icon: '⏰', name: 'Quick Reminder', blurb: 'Write it down and get alerted.', steps: [
    ['notes-to-do-list', 'Write the reminder.'], ['alarm-clock', 'Set the alarm for when you need it.']] },
  { id: 'time-management', cat: 'productivity', icon: '⏳', name: 'Time Management', blurb: 'Work out your time, time-box it, track it.', steps: [
    ['calculator', 'Work out how much time each job needs.'], ['countdown-timers', 'Start a timer for each job.'], ['habit-tracker', 'Check off the day when you finish.']] },
  { id: 'deep-work', cat: 'productivity', icon: '🎯', name: 'Deep Work', blurb: 'Calm down, focus, capture the result.', steps: [
    ['breathing', 'Breathe for a minute to settle.'], ['focus-timer', 'Work without distractions.'], ['notes-to-do-list', 'Note what you finished and what is next.']] },
  /* routine */
  { id: 'morning-routine', cat: 'routine', icon: '🌅', name: 'Morning Routine', blurb: 'Wake on time and start the day well.', steps: [
    ['sleep-calculator', 'Pick the wake-up time that suits your sleep cycles.'], ['alarm-clock', 'Set that alarm.'], ['water-tracker', 'Log your first glass of water.'], ['habit-tracker', 'Tick your morning habits.']] },
  { id: 'bedtime', cat: 'routine', icon: '🌙', name: 'Bedtime Wind-down', blurb: 'Plan sleep, calm down, set the alarm.', steps: [
    ['sleep-calculator', 'Find the best bedtime for tomorrow’s wake-up.'], ['breathing', 'Do a calming breathing session.'], ['alarm-clock', 'Set tomorrow’s alarm.']] },
  { id: 'workout', cat: 'routine', icon: '💪', name: 'Workout Session', blurb: 'Time your sets, count reps, log it.', steps: [
    ['countdown-timers', 'Set timers for your sets and rests.'], ['tally-counter', 'Count your reps.'], ['habit-tracker', 'Tick today’s workout.']] },
  /* money */
  { id: 'expense-management', cat: 'money', icon: '🧾', name: 'Expense Management', blurb: 'Log spending and check the maths.', steps: [
    ['expense-tracker', 'Log what you spent.'], ['calculator', 'Check totals, tax or a tip.']] },
  { id: 'budget-planning', cat: 'money', icon: '📊', name: 'Budget Planning', blurb: 'Work out a budget and track it.', steps: [
    ['calculator', 'Work out what you can spend each month.'], ['expense-tracker', 'Set that as your monthly budget and log spending.']] },
  { id: 'bill-splitting', cat: 'money', icon: '🍽️', name: 'Bill Splitting', blurb: 'Split a group bill fairly.', steps: [
    ['split-bills', 'Add people and what each paid.'], ['calculator', 'Add tax or a tip, then share the result.']] },
  { id: 'savings-planning', cat: 'money', icon: '🏦', name: 'Savings Planning', blurb: 'Set a goal, track it, make it a habit.', steps: [
    ['calculator', 'Work out how much to save each month.'], ['expense-tracker', 'Track spending against it.'], ['habit-tracker', 'Add a “saved today” habit.']] },
  { id: 'trip-money', cat: 'money', icon: '✈️', name: 'Trip Money', blurb: 'Convert, split and record trip costs.', steps: [
    ['unit-converter', 'Convert prices and distances.'], ['split-bills', 'Split shared costs with your group.'], ['expense-tracker', 'Record your own share.']] },
  { id: 'loan-check', cat: 'money', icon: '🏠', name: 'Loan Check', blurb: 'Check an EMI, then plan for it.', steps: [
    ['calculator', 'Open the EMI calculator and try amounts.'], ['expense-tracker', 'Add the monthly payment to your budget.']] },
  /* privacy */
  { id: 'privacy-checkup', cat: 'privacy', icon: '🛡️', name: 'Privacy Check-up', blurb: 'See what is stored, then tidy up.', steps: [
    ['privacy-dashboard', 'Review permissions and what each tool stores.'], ['clipboard-manager', 'Clear copied items you do not need.'], ['storage-analyzer', 'Find big or old files to delete.']] },
  { id: 'verify-file', cat: 'privacy', icon: '🔎', name: 'Verify a File', blurb: 'Make a fingerprint to prove a file is unchanged.', steps: [
    ['encoder-hash', 'Pick the file and copy its SHA-256 hash.'], ['barcode-generate', 'Turn the hash into a QR code to share.']] },
  { id: 'wifi-share', cat: 'privacy', icon: '📶', name: 'Share a Wi-Fi Password', blurb: 'Strong password, then a QR guests can scan.', steps: [
    ['password-generator', 'Make a long, strong password.'], ['barcode-generate', 'Make a QR code so guests do not need to type it.']] },
  { id: 'phone-safety', cat: 'privacy', icon: '📱', name: 'Phone Safety', blurb: 'Guard the phone and test your SOS light.', steps: [
    ['charge-guard', 'Turn on Anti-Theft Guard.'], ['flashlight', 'Test the SOS light.']] },
  /* utility */
  { id: 'travel-prep', cat: 'utility', icon: '🧳', name: 'Travel Preparation', blurb: 'Time, units and place for your trip.', steps: [
    ['world-clock', 'Check the time at your destination.'], ['unit-converter', 'Convert temperature, distance and weight.'], ['earth-zipcode', 'Look up the postal code of where you are going.'], ['compass', 'Find your heading on the move.']] },
  { id: 'photo-proof', cat: 'utility', icon: '📍', name: 'Photo with Proof', blurb: 'Stamped photo, smaller, as a PDF.', steps: [
    ['geo-camera', 'Take a photo stamped with place and time.'], ['image-compress', 'Shrink it to a size you can send.'], ['image-to-pdf-converter', 'Turn it into a PDF.']] },
  { id: 'text-processing', cat: 'utility', icon: '📝', name: 'Text Processing', blurb: 'Count, then format your writing.', steps: [
    ['word-counter', 'Check words and reading time.'], ['markdown-editor', 'Format it with headings and lists.']] },
  { id: 'developer-flow', cat: 'utility', icon: '🧑‍💻', name: 'Developer Flow', blurb: 'Clean JSON, then fingerprint it.', steps: [
    ['json-formatter', 'Paste, format and validate your JSON.'], ['encoder-hash', 'Hash or encode the result.']] },
  { id: 'colour-design', cat: 'utility', icon: '🎨', name: 'Colour Design', blurb: 'Pick a colour and use it in a design.', steps: [
    ['color-picker', 'Pick a colour and build a palette.'], ['emulsion', 'Use it in an image or video.']] },
  { id: 'date-planning', cat: 'utility', icon: '📅', name: 'Date Planning', blurb: 'Count days, count down, get alerted.', steps: [
    ['date-calculator', 'Work out the days until your date.'], ['countdown-timers', 'Start a countdown to it.'], ['alarm-clock', 'Set an alarm for the day.']] },
  /* files */
  { id: 'scan-to-pdf', cat: 'files', icon: '📄', name: 'Scan to PDF', blurb: 'Scan, shrink, save as PDF.', steps: [
    ['document-scanner', 'Scan the pages.'], ['image-compress', 'Shrink them.'], ['image-to-pdf-converter', 'Combine into one PDF.']] },
  { id: 'clean-photo', cat: 'files', icon: '✂️', name: 'Clean Product Photo', blurb: 'Remove the background, resize, compress.', steps: [
    ['background-removal', 'Remove the background.'], ['image-resizer', 'Resize or change the format.'], ['image-compress', 'Make it light enough to upload.']] },
  { id: 'record-watch', cat: 'files', icon: '🎬', name: 'Record & Watch Back', blurb: 'Record, then review the video.', steps: [
    ['recorder', 'Record your screen or camera.'], ['video-player', 'Play it back.']] },
  { id: 'make-loop', cat: 'files', icon: '🔂', name: 'Make a Loop', blurb: 'Loop a clip, then trim the size.', steps: [
    ['video-loop', 'Turn the clip into a seamless loop.'], ['image-compress', 'Reduce its size.']] },
  { id: 'scan-and-keep', cat: 'files', icon: '🔳', name: 'Scan a Code and Keep It', blurb: 'Read a QR code, write it down.', steps: [
    ['qr-scanner', 'Scan the code.'], ['notes-to-do-list', 'Save what it says in a note.']] }
];

/* Tools that can hand text on (automatically carried to the next step when the next tool is empty and the setting is on). */
window.EYNOP_FLOW_TEXT = {
  from: ['notes-to-do-list', 'markdown-editor', 'word-counter', 'json-formatter', 'barcode-generate', 'password-generator'],
  to: ['markdown-editor', 'word-counter', 'json-formatter', 'encoder-hash', 'barcode-generate']
};
/* "If" rules for a step: the step is skipped when the rule does not match when you start the flow. */
window.EYNOP_FLOW_WHEN = [['any', 'Always'], ['weekdays', 'Weekdays only (Mon to Fri)'], ['weekends', 'Weekends only'], ['morning', 'Morning only (before 12)'], ['afternoon', 'Afternoon only (12 to 5 pm)'], ['evening', 'Evening only (after 5 pm)']];
