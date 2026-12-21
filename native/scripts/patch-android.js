/* Run after "npx cap add android": adds the media plugin, permissions and the app icon. */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.resolve(__dirname, '../android');
const pkgDir = path.join(root, 'app/src/main/java/com/eynop/app');
fs.mkdirSync(pkgDir, { recursive: true });
for (const f of ['MediaLibraryPlugin.java', 'SaveJobs.java', 'SaveRetryReceiver.java', 'StorageAccessPlugin.java', 'ClipboardQueuePlugin.java', 'ClipCaptureActivity.java', 'SecureStoragePlugin.java', 'ChargeGuardService.java', 'ChargeGuardPlugin.java', 'ChargeGuardBootReceiver.java', 'AppLockPlugin.java', 'GuardAdminReceiver.java', 'EynopWidget.java', 'EynopToolsWidget.java', 'EynopNoteWidget.java', 'EynopTorchWidget.java', 'EynopAlarmWidget.java', 'EynopDailyWidget.java', 'EynopWidgetKit.java', 'EynopBaseWidget.java', 'EynopWidgetConfigActivity.java', 'PlaybackService.java', 'MainActivity.java', 'UpdateWorker.java', 'HeyAlarmPlugin.java', 'AlarmScheduler.java', 'AlarmReceiver.java', 'AlarmActionReceiver.java', 'AlarmBootReceiver.java', 'AlarmRingingService.java', 'AlarmRingActivity.java', 'ScreenRecordPlugin.java', 'ScreenRecordService.java', 'KeepAliveService.java', 'ClipWatchService.java', 'ClipRestartReceiver.java', 'FlashlightService.java', 'FlashlightPlugin.java', 'ScreenModePlugin.java', 'FlowShortcutPlugin.java'])
  fs.copyFileSync(path.resolve(__dirname, '../plugin', f), path.join(pkgDir, f));

const mp = path.join(root, 'app/src/main/AndroidManifest.xml');
let m = fs.readFileSync(mp, 'utf8');
/* Enforce HTTPS and trust only Android system CAs. */
const xmlDir = path.join(root, 'app/src/main/res/xml');
fs.mkdirSync(xmlDir, { recursive: true });
fs.writeFileSync(path.join(xmlDir, 'network_security_config.xml'),
  '<?xml version="1.0" encoding="utf-8"?>\n' +
  '<network-security-config>\n' +
  '  <base-config cleartextTrafficPermitted="false">\n' +
  '    <trust-anchors><certificates src="system" /></trust-anchors>\n' +
  '  </base-config>\n' +
  '</network-security-config>\n');

fs.writeFileSync(path.join(xmlDir, 'guard_admin.xml'),
  '<?xml version="1.0" encoding="utf-8"?>\n<device-admin xmlns:android="http://schemas.android.com/apk/res/android">\n  <uses-policies><force-lock /></uses-policies>\n</device-admin>\n');

const perms = [
  ['android.permission.ACCESS_NETWORK_STATE'],
  ['android.permission.READ_MEDIA_VIDEO'],
  ['android.permission.READ_MEDIA_AUDIO'],
  ['android.permission.READ_EXTERNAL_STORAGE', ' android:maxSdkVersion="32"'],
  ['android.permission.CAMERA'],
  ['android.permission.RECORD_AUDIO'],
  ['android.permission.MODIFY_AUDIO_SETTINGS'],
  ['android.permission.ACCESS_COARSE_LOCATION'],
  ['android.permission.ACCESS_FINE_LOCATION'],
  ['android.permission.VIBRATE'],
  ['android.permission.WAKE_LOCK'],
  ['android.permission.FOREGROUND_SERVICE_MEDIA_PROJECTION'],
  ['android.permission.FOREGROUND_SERVICE_DATA_SYNC'],
  ['android.permission.FOREGROUND_SERVICE'],
  ['android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK'],
  ['android.permission.POST_NOTIFICATIONS'],
  ['android.permission.SCHEDULE_EXACT_ALARM'],
  ['android.permission.RECEIVE_BOOT_COMPLETED'],
  ['android.permission.FOREGROUND_SERVICE_SPECIAL_USE'],
  ['android.permission.USE_FULL_SCREEN_INTENT'],
  ['android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS'],
  /* Optional, off until the person turns it on in Settings: the Storage Analyzer's "full access" scan. */
  ['android.permission.MANAGE_EXTERNAL_STORAGE']
];
const add = perms.filter(p => !m.includes('"' + p[0] + '"'))
  .map(p => `    <uses-permission android:name="${p[0]}"${p[1] || ''} />`).join('\n');
m = m.replace('<application', add + '\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n    <uses-feature android:name="android.hardware.sensor.compass" android:required="false" />\n\n    <application');
/* Do not opt into legacy shared-storage access. Android's scoped-storage model
   limits the app to media selected or explicitly granted by the user. Also strip
   the attribute if an older generated manifest already contains it. */
m = m.replace(/\s+android:requestLegacyExternalStorage="true"/g, '');
/* Privacy and security: keep app data out of cloud / adb backups (notes, expenses and Spotify tokens live in it) and refuse plain-http traffic. */
m = m.replace(/android:allowBackup="true"/, 'android:allowBackup="false"');
if (!m.includes('android:allowBackup')) m = m.replace('<application', '<application android:allowBackup="false"');
m = m.replace(/android:usesCleartextTraffic="true"/, 'android:usesCleartextTraffic="false"');
if (!m.includes('usesCleartextTraffic')) m = m.replace('<application', '<application android:usesCleartextTraffic="false"');
if (!m.includes('android:networkSecurityConfig=')) m = m.replace('<application', '<application android:networkSecurityConfig="@xml/network_security_config"');
if (!m.includes('KeepAliveService')) m = m.replace('</application>', '    <service android:name=".KeepAliveService" android:exported="false" android:foregroundServiceType="dataSync" />\n    </application>');
if (!m.includes('ClipWatchService')) m = m.replace('</application>', '    <service android:name=".ClipWatchService" android:exported="false" android:foregroundServiceType="specialUse"><property android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE" android:value="clipboard_quick_save" /></service>\n    </application>');
if (!m.includes('ScreenRecordService')) m = m.replace('</application>', '    <service android:name=".ScreenRecordService" android:exported="false" android:foregroundServiceType="mediaProjection" />\n    </application>');
if (!m.includes('PlaybackService')) m = m.replace('</application>', '    <service android:name=".PlaybackService" android:exported="false" android:foregroundServiceType="mediaPlayback" />\n    </application>');
/* Keyboard: resize the WebView so focused inputs stay visible above the on-screen keyboard. */
m = m.replace(/(<activity\b[^>]*android:name="(?:\.|com\.eynop\.app\.)?MainActivity"[^>]*?)(\s*>)/, (all, head, tail) => head.includes('windowSoftInputMode') ? all : head + ' android:windowSoftInputMode="adjustResize"' + tail);
/* Home-screen widgets (Apple-style): colours, shapes, layouts and provider info. Light and dark follow the phone unless the person picks a colour in the widget's settings. */
(function () {
  const r = path.join(root, 'app/src/main/res');
  for (const d of ['layout', 'xml', 'drawable', 'values', 'values-night']) fs.mkdirSync(path.join(r, d), { recursive: true });
  const H = '<?xml version="1.0" encoding="utf-8"?>\n';
  const NS = 'xmlns:android="http://schemas.android.com/apk/res/android"';
  const colors = (c) => H + '<resources>\n' + Object.keys(c).map((k) => '  <color name="' + k + '">' + c[k] + '</color>').join('\n') + '\n</resources>\n';
  /* transparency levels 1..4 (Low, Medium, High, Clear): background and tile alpha as hex */
  const BGA = ['FF', 'CC', '8C', '4D', '00'], TLA = ['FF', 'E6', 'B3', '80', '40'];
  const argb = (hex, aa) => '#' + aa + hex.replace('#', '');
  const alphaColors = (card, tile) => { const o = {}; for (let k = 1; k <= 4; k++) { o['hw_card_a' + k] = argb(card, BGA[k]); o['hw_tile_a' + k] = argb(tile, TLA[k]); } return o; };
  fs.writeFileSync(path.join(r, 'values/hey_widget_colors.xml'), colors({ hw_card: '#FFFFFF', hw_tile: '#F2F2F7', hw_ink: '#1D1D1F', hw_muted: '#6E6E73', hw_accent: '#0071E3', hw_on: '#0071E3', hw_on_ink: '#FFFFFF', ...alphaColors('#FFFFFF', '#F2F2F7') }));
  fs.writeFileSync(path.join(r, 'values-night/hey_widget_colors.xml'), colors({ hw_card: '#1C1C1E', hw_tile: '#2C2C2E', hw_ink: '#F5F5F7', hw_muted: '#98989D', hw_accent: '#0A84FF', hw_on: '#0A84FF', hw_on_ink: '#FFFFFF', ...alphaColors('#1C1C1E', '#2C2C2E') }));
  const shape = (fill, radius) => H + '<shape ' + NS + '><solid android:color="' + fill + '" /><corners android:radius="' + radius + 'dp" /></shape>\n';
  const W = (n, x) => fs.writeFileSync(path.join(r, 'drawable/' + n + '.xml'), x);
  /* automatic (follows the phone) */
  W('hey_widget_bg', shape('@color/hw_card', 28)); W('hey_widget_on', shape('@color/hw_on', 28));
  W('hey_widget_btn', shape('@color/hw_tile', 20)); W('hey_widget_pill', shape('@color/hw_tile', 40));
  /* fixed light and dark */
  W('hey_wg_light', shape('#FFFFFF', 28)); W('hey_wg_dark', shape('#1C1C1E', 28));
  W('hey_tile_light', shape('#F2F2F7', 20)); W('hey_tile_dark', shape('#2C2C2E', 20));
  W('hey_pill_light', shape('#F2F2F7', 40)); W('hey_pill_dark', shape('#2C2C2E', 40));
  /* glass tiles on top of a colour */
  W('hey_tile_glass', shape('#33FFFFFF', 20)); W('hey_pill_glass', shape('#33FFFFFF', 40)); W('hey_chip_glass', shape('#40FFFFFF', 17));
  /* colour backgrounds: Ocean, Orchid, Berry, Sunset, Forest, Graphite */
  [['#0A84FF', '#5E5CE6'], ['#BF5AF2', '#5E5CE6'], ['#FF2D55', '#FF6482'], ['#FF9F0A', '#FF453A'], ['#30D158', '#0A9F9F'], ['#3A3A3C', '#1C1C1E']].forEach((g, i) =>
    W('hey_wg_g' + (i + 1), H + '<shape ' + NS + '><gradient android:startColor="' + g[0] + '" android:endColor="' + g[1] + '" android:angle="315" android:type="linear" /><corners android:radius="28dp" /></shape>\n'));
  /* transparent variants of every background, tile and pill: name_a1 .. name_a4 */
  for (let k = 1; k <= 4; k++) {
    W('hey_widget_bg_a' + k, shape('@color/hw_card_a' + k, 28)); W('hey_widget_btn_a' + k, shape('@color/hw_tile_a' + k, 20)); W('hey_widget_pill_a' + k, shape('@color/hw_tile_a' + k, 40));
    W('hey_wg_light_a' + k, shape(argb('#FFFFFF', BGA[k]), 28)); W('hey_wg_dark_a' + k, shape(argb('#1C1C1E', BGA[k]), 28));
    W('hey_tile_light_a' + k, shape(argb('#F2F2F7', TLA[k]), 20)); W('hey_tile_dark_a' + k, shape(argb('#2C2C2E', TLA[k]), 20));
    W('hey_pill_light_a' + k, shape(argb('#F2F2F7', TLA[k]), 40)); W('hey_pill_dark_a' + k, shape(argb('#2C2C2E', TLA[k]), 40));
    [['#0A84FF', '#5E5CE6'], ['#BF5AF2', '#5E5CE6'], ['#FF2D55', '#FF6482'], ['#FF9F0A', '#FF453A'], ['#30D158', '#0A9F9F'], ['#3A3A3C', '#1C1C1E']].forEach((g, i) =>
      W('hey_wg_g' + (i + 1) + '_a' + k, H + '<shape ' + NS + '><gradient android:startColor="' + argb(g[0], BGA[k]) + '" android:endColor="' + argb(g[1], BGA[k]) + '" android:angle="315" android:type="linear" /><corners android:radius="28dp" /></shape>\n'));
  }
  /* soft tinted icon chips, one per tool colour */
  ['#0A84FF', '#BF5AF2', '#FF375F', '#FF9F0A', '#30D158', '#64D2FF', '#FF453A', '#FFD60A', '#8E8E93'].forEach((c, i) => W('hey_chip_' + i, shape('#38' + c.slice(1), 17)));
  const root0 = (id, extra) => H + '<LinearLayout ' + NS + ' android:id="@+id/' + id + '" android:layout_width="match_parent" android:layout_height="match_parent" ' + extra;
  const tv = (txt, size, color, style, extra) => '<TextView android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="' + txt + '" android:textSize="' + size + 'sp" android:textColor="' + color + '"' + (style ? ' android:textStyle="' + style + '"' : '') + ' android:includeFontPadding="false"' + (extra || '') + ' />';
  /* a slot = soft icon chip over a small label; the whole slot is the tap target. Ids: <p>_<i>, <p>_<i>c (chip), <p>_<i>l (label) */
  const slot = (p, i, chip, label) => '    <LinearLayout android:id="@+id/' + p + '_' + i + '" android:layout_width="0dp" android:layout_height="match_parent" android:layout_weight="1" android:layout_margin="3dp" android:orientation="vertical" android:gravity="center" android:background="@drawable/hey_widget_btn">\n' +
    '      <TextView android:id="@+id/' + p + '_' + i + 'c" android:layout_width="' + chip + 'dp" android:layout_height="' + chip + 'dp" android:gravity="center" android:textSize="' + Math.round(chip * 0.52) + 'sp" android:text="\u2022" android:includeFontPadding="false" android:background="@drawable/hey_chip_0" />\n' +
    '      <TextView android:id="@+id/' + p + '_' + i + 'l" android:layout_width="wrap_content" android:layout_height="wrap_content" android:layout_marginTop="' + (label ? 5 : 0) + 'dp" android:textSize="11sp" android:textStyle="bold" android:includeFontPadding="false" android:text=""' + (label ? '' : ' android:visibility="gone"') + ' />\n    </LinearLayout>\n';
  const slots = (p, from, to, chip, label) => { let o = ''; for (let i = from; i <= to; i++) o += slot(p, i, chip, label); return o; };
  const row = (inner) => '  <LinearLayout android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1" android:orientation="horizontal">\n' + inner + '  </LinearLayout>\n';
  /* Clock + 4 shortcuts */
  fs.writeFileSync(path.join(r, 'layout/hey_widget.xml'),
    root0('hw_root', 'android:orientation="vertical" android:padding="14dp" android:background="@drawable/hey_widget_bg">\n') +
    '  <LinearLayout android:id="@+id/hw_clock" android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical">\n' +
    '    <TextClock android:id="@+id/hw_time" android:layout_width="wrap_content" android:layout_height="wrap_content" android:format12Hour="h:mm" android:format24Hour="HH:mm" android:textColor="@color/hw_ink" android:textSize="40sp" android:textStyle="bold" android:includeFontPadding="false" />\n' +
    '    <TextClock android:id="@+id/hw_date" android:layout_width="wrap_content" android:layout_height="wrap_content" android:format12Hour="EEEE, d MMMM" android:format24Hour="EEEE, d MMMM" android:textColor="@color/hw_muted" android:textSize="14sp" android:layout_marginTop="2dp" />\n' +
    '  </LinearLayout>\n  <LinearLayout android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1" android:orientation="horizontal" android:layout_marginTop="8dp">\n' + slots('hw', 1, 4, 32, true) + '  </LinearLayout>\n</LinearLayout>\n');
  /* Quick Tools 4x2 */
  fs.writeFileSync(path.join(r, 'layout/hey_widget_tools.xml'),
    root0('ht_root', 'android:orientation="vertical" android:padding="10dp" android:background="@drawable/hey_widget_bg">\n') + row(slots('ht', 1, 4, 34, true)) + row(slots('ht', 5, 8, 34, true)) + '</LinearLayout>\n');
  /* Quick Note: pill plus two shortcuts */
  fs.writeFileSync(path.join(r, 'layout/hey_widget_note.xml'),
    root0('hn_root', 'android:orientation="horizontal" android:gravity="center_vertical" android:padding="8dp" android:background="@drawable/hey_widget_bg">\n') +
    '  <LinearLayout android:id="@+id/hn_note" android:layout_width="0dp" android:layout_height="match_parent" android:layout_weight="1" android:layout_margin="3dp" android:gravity="center_vertical" android:paddingStart="16dp" android:background="@drawable/hey_widget_pill">\n    ' +
    tv('\uD83D\uDCDD', 18, '#000000', null, ' android:id="@+id/hn_icon"') + '\n    ' + tv('Write a note\u2026', 16, '@color/hw_muted', null, ' android:id="@+id/hn_hint" android:layout_marginStart="10dp"') + '\n  </LinearLayout>\n' +
    slots('hn', 1, 2, 40, false).replace(/android:layout_width="0dp" android:layout_height="match_parent" android:layout_weight="1" android:layout_margin="3dp"/g, 'android:layout_width="52dp" android:layout_height="match_parent" android:layout_margin="3dp"') + '</LinearLayout>\n');
  /* Daily check-in */
  fs.writeFileSync(path.join(r, 'layout/hey_widget_daily.xml'),
    root0('hd_root', 'android:orientation="horizontal" android:padding="8dp" android:background="@drawable/hey_widget_bg">\n') + slots('hd', 1, 3, 34, true) + '</LinearLayout>\n');
  /* Flashlight toggle */
  fs.writeFileSync(path.join(r, 'layout/hey_widget_torch.xml'),
    root0('hf_root', 'android:orientation="vertical" android:gravity="center_vertical" android:padding="16dp" android:background="@drawable/hey_widget_bg">\n') +
    '  <TextView android:id="@+id/hf_icon" android:layout_width="44dp" android:layout_height="44dp" android:gravity="center" android:text="\uD83D\uDD26" android:textSize="24sp" android:includeFontPadding="false" android:background="@drawable/hey_chip_7" />\n  ' +
    tv('Off', 20, '@color/hw_ink', 'bold', ' android:id="@+id/hf_state" android:layout_marginTop="10dp"') + '\n  ' + tv('Flashlight', 12, '@color/hw_muted', 'bold', ' android:id="@+id/hf_label"') + '\n</LinearLayout>\n');
  /* Next alarm */
  fs.writeFileSync(path.join(r, 'layout/hey_widget_alarm.xml'),
    root0('ha_root', 'android:orientation="vertical" android:gravity="center_vertical" android:padding="16dp" android:background="@drawable/hey_widget_bg">\n') +
    '  ' + tv('\u23F0 Next alarm', 12, '@color/hw_muted', 'bold', ' android:id="@+id/ha_title"') + '\n  ' + tv('\u2014', 34, '@color/hw_ink', 'bold', ' android:id="@+id/ha_time" android:layout_marginTop="6dp"') + '\n  ' + tv('', 14, '@color/hw_accent', 'bold', ' android:id="@+id/ha_sub" android:layout_marginTop="2dp"') + '\n</LinearLayout>\n');
  const info = (name, w, h, cw, ch, layout, resize, period) => fs.writeFileSync(path.join(r, 'xml/' + name + '.xml'),
    H + '<appwidget-provider ' + NS + ' android:minWidth="' + w + 'dp" android:minHeight="' + h + 'dp" android:targetCellWidth="' + cw + '" android:targetCellHeight="' + ch + '" android:updatePeriodMillis="' + (period || 0) + '" android:resizeMode="' + resize + '" android:widgetCategory="home_screen" android:initialLayout="@layout/' + layout + '" android:previewLayout="@layout/' + layout + '" android:configure="com.eynop.app.EynopWidgetConfigActivity" android:widgetFeatures="reconfigurable" />\n');
  info('hey_widget_info', 250, 110, 4, 2, 'hey_widget', 'horizontal|vertical');
  info('hey_widget_tools_info', 250, 110, 4, 2, 'hey_widget_tools', 'horizontal|vertical');
  info('hey_widget_note_info', 250, 40, 4, 1, 'hey_widget_note', 'horizontal');
  info('hey_widget_daily_info', 250, 40, 4, 1, 'hey_widget_daily', 'horizontal');
  info('hey_widget_torch_info', 110, 40, 2, 1, 'hey_widget_torch', 'horizontal|vertical');
  info('hey_widget_alarm_info', 110, 110, 2, 2, 'hey_widget_alarm', 'horizontal|vertical', 1800000);
})();
const alarmComponents = [
  '<activity android:name=".ClipCaptureActivity" android:exported="false" android:excludeFromRecents="true" android:noHistory="true" android:launchMode="singleInstance" android:taskAffinity="" android:theme="@android:style/Theme.Translucent.NoTitleBar" />',
  '<receiver android:name=".EynopWidget" android:label="Eynop Clock" android:exported="false"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/hey_widget_info" /></receiver>',
  '<receiver android:name=".EynopToolsWidget" android:label="Eynop Quick Tools" android:exported="false"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/hey_widget_tools_info" /></receiver>',
  '<receiver android:name=".EynopNoteWidget" android:label="Eynop Quick Note" android:exported="false"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/hey_widget_note_info" /></receiver>',
  '<receiver android:name=".EynopDailyWidget" android:label="Eynop Daily" android:exported="false"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/hey_widget_daily_info" /></receiver>',
  '<receiver android:name=".EynopTorchWidget" android:label="Eynop Flashlight" android:exported="false"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/hey_widget_torch_info" /></receiver>',
  '<receiver android:name=".EynopAlarmWidget" android:label="Eynop Next Alarm" android:exported="false"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /><action android:name="android.app.action.NEXT_ALARM_CLOCK_CHANGED" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/hey_widget_alarm_info" /></receiver>',
  '<activity android:name=".EynopWidgetConfigActivity" android:exported="true" android:excludeFromRecents="true" android:theme="@android:style/Theme.DeviceDefault.Light.NoActionBar"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_CONFIGURE" /></intent-filter></activity>',
  '<receiver android:name=".GuardAdminReceiver" android:exported="true" android:permission="android.permission.BIND_DEVICE_ADMIN"><meta-data android:name="android.app.device_admin" android:resource="@xml/guard_admin" /><intent-filter><action android:name="android.app.action.DEVICE_ADMIN_ENABLED" /></intent-filter></receiver>',
  '<service android:name=".FlashlightService" android:exported="false" android:foregroundServiceType="specialUse"><property android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE" android:value="Keeps the flashlight on with an Off button" /></service>',
  '<service android:name=".ChargeGuardService" android:exported="false" android:directBootAware="true" android:foregroundServiceType="specialUse"><property android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE" android:value="Watches the charger and sounds an alarm if it is unplugged" /></service>',
  '<receiver android:name=".ChargeGuardBootReceiver" android:enabled="true" android:exported="false" android:directBootAware="true"><intent-filter><action android:name="android.intent.action.LOCKED_BOOT_COMPLETED" /><action android:name="android.intent.action.BOOT_COMPLETED" /></intent-filter></receiver>',
  '<activity android:name=".AlarmRingActivity" android:exported="false" android:launchMode="singleInstance" android:excludeFromRecents="true" android:showWhenLocked="true" android:turnScreenOn="true" android:theme="@android:style/Theme.DeviceDefault.NoActionBar" />',
  '<service android:name=".AlarmRingingService" android:exported="false" android:directBootAware="true" android:foregroundServiceType="mediaPlayback" />',
  '<receiver android:name=".AlarmReceiver" android:exported="false" android:directBootAware="true" />',
  '<receiver android:name=".SaveRetryReceiver" android:exported="false" />',
  '<receiver android:name=".ClipRestartReceiver" android:enabled="true" android:exported="false"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED" /><action android:name="android.intent.action.MY_PACKAGE_REPLACED" /></intent-filter></receiver>',
  '<receiver android:name=".AlarmActionReceiver" android:exported="false" android:directBootAware="true" />',
  '<receiver android:name=".AlarmBootReceiver" android:enabled="true" android:exported="false" android:directBootAware="true"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED" /><action android:name="android.intent.action.LOCKED_BOOT_COMPLETED" /><action android:name="android.intent.action.TIME_SET" /><action android:name="android.intent.action.TIMEZONE_CHANGED" /><action android:name="android.intent.action.TIMEZONE_OFFSET_CHANGED" /><action android:name="android.intent.action.MY_PACKAGE_REPLACED" /><action android:name="android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED" /></intent-filter></receiver>'
];
for (const component of alarmComponents) {
  const match = component.match(/(?:service|receiver|activity) android:name="([^"]+)/);
  if (match && !m.includes('android:name="' + match[1] + '"')) {
    m = m.replace('</application>', '    ' + component + '\n    </application>');
  }
}
const testSource = path.resolve(__dirname, '../tests/AlarmSchedulerTest.java');
const testTargetDir = path.join(root, 'app/src/androidTest/java/com/eynop/app');
fs.mkdirSync(testTargetDir, { recursive: true });
fs.copyFileSync(testSource, path.join(testTargetDir, 'AlarmSchedulerTest.java'));
const playbackTestSource = path.resolve(__dirname, '../tests/PlaybackServiceTest.java');
fs.copyFileSync(playbackTestSource, path.join(testTargetDir, 'PlaybackServiceTest.java'));
fs.writeFileSync(mp, m);

/* App icon: the Eynop logo from app/icons. Resized with ImageMagick when available, otherwise copied as is. */
(function () {
  const icon = path.resolve(__dirname, '../../app/icons/icon-512.png');
  const res = path.join(root, 'app/src/main/res');
  fs.rmSync(path.join(res, 'mipmap-anydpi-v26'), { recursive: true, force: true });
  const sizes = { 'mipmap-mdpi': 48, 'mipmap-hdpi': 72, 'mipmap-xhdpi': 96, 'mipmap-xxhdpi': 144, 'mipmap-xxxhdpi': 192 };
  let tool = null;
  for (const t of ['magick', 'convert']) { try { cp.execSync(t + ' -version', { stdio: 'ignore' }); tool = t; break; } catch (e) { /* try next */ } }
  for (const [dir, px] of Object.entries(sizes)) {
    const d = path.join(res, dir); fs.mkdirSync(d, { recursive: true });
    for (const n of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
      const out = path.join(d, n);
      try { if (!tool) throw new Error('no ImageMagick'); cp.execSync(`${tool} "${icon}" -resize ${px}x${px} "${out}"`); }
      catch (e) { fs.copyFileSync(icon, out); }
    }
  }
})();

/* Launch screen: replace the default Capacitor logo with the Eynop logo on a plain background. */
(function () {
  const icon = path.resolve(__dirname, '../../app/icons/icon-512.png');
  const res = path.join(root, 'app/src/main/res');
  let tool = null;
  for (const t of ['magick', 'convert']) { try { cp.execSync(t + ' -version', { stdio: 'ignore' }); tool = t; break; } catch (e) { /* try next */ } }
  if (!tool) { console.log('Launch screen step skipped: no ImageMagick'); return; }
  const files = [];
  (function walk(d) { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (fs.statSync(p).isDirectory()) walk(p); else if (n === 'splash.png') files.push(p); } })(res);
  for (const f of files) {
    try {
      const size = cp.execSync(`${tool === 'magick' ? 'magick identify' : 'identify'} -format "%wx%h" "${f}"`).toString().trim();
      const [w, h] = size.split('x').map(Number), logo = Math.round(Math.min(w, h) * 0.32);
      cp.execSync(`${tool} -size ${w}x${h} xc:"#F5F5F7" \\( "${icon}" -resize ${logo}x${logo} \\) -gravity center -composite "${f}"`);
    } catch (e) { console.log('Splash skipped for', f, e.message.split('\n')[0]); }
  }
  console.log('Launch screen updated:', files.length, 'image(s)');
})();

/* Alarm tones: render every HeyTones recipe to a WAV in res/raw so each tone can be a notification channel sound. */
(function () {
  const T = require('../../tones.js');
  const raw = path.join(root, 'app/src/main/res/raw');
  fs.mkdirSync(raw, { recursive: true });
  for (const t of T.list) fs.writeFileSync(path.join(raw, 'tone_' + t.id + '.wav'), T.wav(t.id, 22050));
  console.log('Alarm tones written:', T.list.length);
})();

/* Small white notification icon (Android shows notification icons as a silhouette). */
(function () {
  const res = path.join(root, 'app/src/main/res/drawable');
  fs.mkdirSync(res, { recursive: true });
  const out = path.join(res, 'ic_stat_hey.png');
  let tool = null;
  for (const t of ['magick', 'convert']) { try { cp.execSync(t + ' -version', { stdio: 'ignore' }); tool = t; break; } catch (e) { /* next */ } }
  try {
    if (!tool) throw new Error('no ImageMagick');
    cp.execSync(`${tool} -size 96x96 xc:none -fill white -draw "roundrectangle 14,14 82,82 22,22" -fill black -draw "roundrectangle 30,30 50,50 6,6" "${out}"`);
  } catch (e) { fs.copyFileSync(path.resolve(__dirname, '../../app/icons/icon-192.png'), out); }
})();

/* Version numbers and signing.
   versionCode goes up with every build so Android accepts the new APK as an update.
   When the workflow provides a signing key (HEY_KEYSTORE), every build is signed with the SAME key, which is what lets
   a new version install over the old one without uninstalling. */
(function () {
  const gp = path.join(root, 'app/build.gradle');
  let g = fs.readFileSync(gp, 'utf8');
  const run = Number(process.env.GITHUB_RUN_NUMBER || 1);
  const VERSION = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../version.json'), 'utf8')).version;   /* single source: version.json */
  g = g.replace(/versionCode \d+/, 'versionCode ' + run).replace(/versionName "[^"]*"/, 'versionName "' + VERSION + '"');
  if (process.env.HEY_KEYSTORE && !g.includes('signingConfigs')) {
    g = g.replace('    buildTypes {', [
      '    signingConfigs {',
      '        eynop {',
      '            storeFile file(System.getenv("HEY_KEYSTORE"))',
      '            storePassword System.getenv("HEY_KEYSTORE_PASSWORD")',
      '            keyAlias System.getenv("HEY_KEY_ALIAS")',
      '            keyPassword System.getenv("HEY_KEYSTORE_PASSWORD")',
      '        }',
      '    }',
      '    buildTypes {',
      '        debug {',
      '            signingConfig signingConfigs.eynop',
      '        }'
    ].join('\n'));
    g = g.replace(/release \{\n(\s+)minifyEnabled false/, 'release {\n$1signingConfig signingConfigs.eynop\n$1minifyEnabled false');
  }
  if (!g.includes('androidx.media:media')) g = g.replace('dependencies {', "dependencies {\n    implementation 'androidx.media:media:1.7.0'");
  if (!g.includes('androidx.work:work-runtime')) g = g.replace("implementation project(':capacitor-android')", "implementation project(':capacitor-android')\n    implementation 'androidx.work:work-runtime:2.9.0'");
  if (!g.includes('testInstrumentationRunner')) g = g.replace('defaultConfig {', 'defaultConfig {\n        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"');
  if (!g.includes('androidx.test:runner')) g = g.replace('dependencies {', "dependencies {\n    androidTestImplementation 'androidx.test:runner:1.6.2'\n    androidTestImplementation 'androidx.test.ext:junit:1.2.1'");
  if (!g.includes('checkReleaseBuilds')) g = g.replace('android {\n    namespace', 'android {\n    lint {\n        checkReleaseBuilds false\n        abortOnError false\n    }\n    namespace');
  fs.writeFileSync(gp, g);
  console.log('Version', run, process.env.HEY_KEYSTORE ? '(signed with the Eynop key)' : '(default debug signing)');
})();
console.log('Android project patched.');
