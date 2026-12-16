package com.eynop.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

/**
 * Keeps the torch (steady, strobe or SOS) running when the app is in the background or the phone is locked.
 * The notification has an Off button. Optional power-button shortcut: Android gives apps no direct power-button
 * event, so this counts screen on/off changes (each press that toggles the screen counts as one):
 * 2 quick presses while the light is on = off, 4 quick presses while it is off = on. It is best-effort.
 */
public class FlashlightService extends Service {
  static final String ACT_ON = "com.eynop.app.FLASH_ON", ACT_OFF = "com.eynop.app.FLASH_OFF", ACT_SHORTCUT = "com.eynop.app.FLASH_SHORTCUT";
  static final String CH = "eynop_flashlight";
  static volatile boolean lit = false, running = false;
  static volatile String mode = "torch";

  private final Handler h = new Handler(Looper.getMainLooper());
  private String cameraId; private boolean phase; private int step; private int strobeMs = 250;
  private boolean shortcut; private int presses; private long firstPress;
  private BroadcastReceiver screenRx;

  static SharedPreferences sp(Context c) { return c.getSharedPreferences("eynop_flashlight", MODE_PRIVATE); }

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public int onStartCommand(Intent in, int flags, int id) {
    String a = in == null ? ACT_SHORTCUT : in.getAction();
    shortcut = sp(this).getBoolean("shortcut", false);
    running = true;
    if (ACT_ON.equals(a)) {
      if (in.hasExtra("mode")) mode = in.getStringExtra("mode");
      strobeMs = in.getIntExtra("strobeMs", 250);
      startLight();
    } else if (ACT_OFF.equals(a)) {
      stopLight();
    } else if (ACT_SHORTCUT.equals(a) && !lit) {
      goForeground();
    }
    if (!lit && !shortcut) { stopSelf(); running = false; return START_NOT_STICKY; }
    goForeground();
    listen();
    return START_STICKY;
  }

  private void goForeground() {
    NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
    if (Build.VERSION.SDK_INT >= 26 && nm != null) {
      NotificationChannel c = new NotificationChannel(CH, "Flashlight", NotificationManager.IMPORTANCE_LOW);
      c.setShowBadge(false); nm.createNotificationChannel(c);
    }
    int fl = Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT;
    Intent open = getPackageManager().getLaunchIntentForPackage(getPackageName());
    PendingIntent po = open == null ? null : PendingIntent.getActivity(this, 1, open, fl);
    Intent off = new Intent(this, FlashlightService.class).setAction(ACT_OFF);
    PendingIntent pf = PendingIntent.getService(this, 2, off, fl);
    Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
    b.setSmallIcon(android.R.drawable.ic_menu_view).setOngoing(true).setContentIntent(po);
    if (lit) {
      b.setContentTitle("Eynop Flashlight is on").setContentText(mode.equals("sos") ? "SOS signal running" : mode.equals("strobe") ? "Strobe running" : "Tap Turn off to switch it off");
      b.addAction(new Notification.Action.Builder(null, "Turn off", pf).build());
    } else {
      b.setContentTitle("Eynop power-button shortcut is on").setContentText("Press the power button 4 times quickly to switch the flashlight on");
    }
    try {
      if (Build.VERSION.SDK_INT >= 34) startForeground(7410, b.build(), android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
      else startForeground(7410, b.build());
    } catch (Exception e) { stopSelf(); }
  }

  private void listen() {
    if (screenRx != null) return;
    screenRx = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent i) { onScreen(); } };
    IntentFilter f = new IntentFilter(Intent.ACTION_SCREEN_OFF); f.addAction(Intent.ACTION_SCREEN_ON);
    registerReceiver(screenRx, f);
  }

  private void onScreen() {
    if (!shortcut) return;
    long now = System.currentTimeMillis();
    if (now - firstPress > 3000) { presses = 0; firstPress = now; }
    presses++;
    if (lit && presses >= 2) { presses = 0; stopLight(); goForeground(); if (!shortcut) { stopSelf(); } }
    else if (!lit && presses >= 4) { presses = 0; mode = "torch"; startLight(); goForeground(); }
  }

  private void startLight() {
    lit = true; phase = true; step = 0; h.removeCallbacksAndMessages(null);
    if (mode.equals("strobe") || mode.equals("sos")) h.post(tick); else torch(true);
  }

  private void stopLight() {
    h.removeCallbacksAndMessages(null); torch(false); lit = false;
    if (!shortcut) { stopForeground(true); stopSelf(); running = false; }
    else goForeground();
  }

  private final Runnable tick = new Runnable() { @Override public void run() {
    if (!lit) return;
    if (mode.equals("strobe")) { phase = !phase; torch(phase); h.postDelayed(this, Math.max(40, strobeMs)); return; }
    int[] seq = {1,1,1,3,3,3,1,1,1}; int u = 200; int n = step % 19;
    if (n < 18) {
      int idx = n / 2;
      if (n % 2 == 0) { torch(true); h.postDelayed(this, seq[idx] * u); }
      else { torch(false); h.postDelayed(this, (idx % 3 == 2 ? 3 : 1) * u); }
    } else { torch(false); h.postDelayed(this, 7 * u); }
    step++;
  } };

  private void torch(boolean on) {
    try {
      CameraManager cm = (CameraManager) getSystemService(CAMERA_SERVICE); if (cm == null) return;
      if (cameraId == null) for (String id : cm.getCameraIdList()) {
        Boolean has = cm.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE);
        if (has != null && has) { cameraId = id; break; }
      }
      if (cameraId != null) cm.setTorchMode(cameraId, on);
    } catch (Exception ignored) { }
  }

  @Override public void onDestroy() {
    h.removeCallbacksAndMessages(null);
    if (lit) { torch(false); lit = false; }
    if (screenRx != null) { try { unregisterReceiver(screenRx); } catch (Exception ignored) { } screenRx = null; }
    running = false;
    super.onDestroy();
  }
}
