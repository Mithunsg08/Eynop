package com.eynop.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;

/**
 * Runs while the Clipboard quick-save is on. Android hides WHAT was copied from background apps, so the person taps this
 * one notification after copying: a see-through screen reads the clipboard and saves it straight into Eynop Clipboard.
 * The notification stays until the person turns quick-save off. If it is swiped away or the service is stopped by the phone,
 * it is put back (delete intent, sticky restart, restart after boot or update, and whenever the app is opened).
 */
public class ClipWatchService extends Service {
  static final String ALERT_CHANNEL = "eynop_clip_alert";
  static final String QUIET_CHANNEL = "eynop_clip_watch2";
  static final int QUIET_ID = 4208, ALERT_ID = 4209;
  private ClipboardManager cm;
  private ClipboardManager.OnPrimaryClipChangedListener listener;
  private long lastAlert = 0;

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public int onStartCommand(Intent intent, int flags, int startId) {
    Notification n = build(this, "Tap here after you copy something to save it");
    try {
      if (Build.VERSION.SDK_INT >= 34) startForeground(QUIET_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
      else startForeground(QUIET_ID, n);
    } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }
    if (listener == null) {
      cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
      listener = new ClipboardManager.OnPrimaryClipChangedListener() {
        @Override public void onPrimaryClipChanged() { onCopied(); }
      };
      try { cm.addPrimaryClipChangedListener(listener); } catch (Exception ignored) {}
    }
    return START_STICKY;
  }

  /** The phone swiped Eynop away from recents: ask to be started again so the notification stays. */
  @Override public void onTaskRemoved(Intent rootIntent) {
    try {
      if (!ClipboardQueuePlugin.isOn(this)) return;
      Intent i = new Intent(this, ClipRestartReceiver.class).setAction(ClipRestartReceiver.ACTION_RESTART);
      PendingIntent pi = PendingIntent.getBroadcast(this, 1, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
      android.app.AlarmManager am = (android.app.AlarmManager) getSystemService(ALARM_SERVICE);
      if (am != null) am.set(android.app.AlarmManager.RTC, System.currentTimeMillis() + 1500, pi);
    } catch (Exception ignored) {}
    super.onTaskRemoved(rootIntent);
  }

  private void onCopied() {
    if (ClipboardQueuePlugin.appVisible) return;           // the Clipboard tool already captures while the app is open
    long now = System.currentTimeMillis();
    if (now - lastAlert < 1500) return;                    // some apps set the clip twice
    lastAlert = now;
    refresh(this, "You copied something. Tap here to save it");
  }

  static int icon(Context c) {
    int i = c.getResources().getIdentifier("ic_stat_hey", "drawable", c.getPackageName());
    return i == 0 ? android.R.drawable.ic_menu_edit : i;
  }

  static void ensureChannel(Context c) {
    NotificationManager nm = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
    if (Build.VERSION.SDK_INT >= 26 && nm != null) {
      NotificationChannel q = new NotificationChannel(QUIET_CHANNEL, "Clipboard quick save", NotificationManager.IMPORTANCE_LOW);
      q.setDescription("Stays while quick-save is on. Tap it after you copy something to save it.");
      q.setShowBadge(false);
      nm.createNotificationChannel(q);
    }
  }

  /** The one notification: always there while quick-save is on; tapping it saves the clipboard right away. */
  static Notification build(Context c, String text) {
    ensureChannel(c);
    Intent i = new Intent(c, ClipCaptureActivity.class);
    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION | Intent.FLAG_ACTIVITY_EXCLUDE_FROM_RECENTS);
    PendingIntent pi = PendingIntent.getActivity(c, ALERT_ID, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    Intent d = new Intent(c, ClipRestartReceiver.class).setAction(ClipRestartReceiver.ACTION_REPOST);
    PendingIntent del = PendingIntent.getBroadcast(c, 2, d, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    return new NotificationCompat.Builder(c, QUIET_CHANNEL)
      .setSmallIcon(icon(c)).setContentTitle("Eynop Clipboard quick-save").setContentText(text)
      .setContentIntent(pi).setDeleteIntent(del).setOngoing(true).setAutoCancel(false).setOnlyAlertOnce(true).setShowWhen(false)
      .setPriority(NotificationCompat.PRIORITY_LOW).setCategory(NotificationCompat.CATEGORY_SERVICE)
      .setVisibility(NotificationCompat.VISIBILITY_PRIVATE).build();
  }

  /** Changes the words on the notification without starting anything (also puts it back if it was swiped away). */
  static void refresh(Context c, String text) {
    try {
      NotificationManager nm = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
      if (nm != null) nm.notify(QUIET_ID, build(c, text));
    } catch (Exception ignored) {}
  }

  static void clearAlert(Context c) { refresh(c, "Tap here after you copy something to save it"); }

  @Override public void onDestroy() {
    try { if (cm != null && listener != null) cm.removePrimaryClipChangedListener(listener); } catch (Exception ignored) {}
    listener = null;
    super.onDestroy();
  }
}
