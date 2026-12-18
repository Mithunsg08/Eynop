package com.eynop.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.widget.RemoteViews;
import androidx.core.content.ContextCompat;

/** Flashlight toggle: one tap turns the torch on or off through FlashlightService. */
public class EynopTorchWidget extends AppWidgetProvider {
  static final String ACTION_TOGGLE = "com.eynop.app.WIDGET_TORCH";

  static void render(Context c, AppWidgetManager mgr, int[] ids) {
    boolean on = FlashlightService.lit;
    int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
    Intent t = new Intent(c, EynopTorchWidget.class).setAction(ACTION_TOGGLE);
    PendingIntent pi = PendingIntent.getBroadcast(c, 91, t, fl);
    for (int id : ids) {
      RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.hey_widget_torch);
      v.setInt(R.id.hf_root, "setBackgroundResource", on ? R.drawable.hey_widget_on : R.drawable.hey_widget_bg);
      v.setTextViewText(R.id.hf_icon, on ? "\uD83D\uDD26" : "\uD83D\uDD26");
      v.setTextViewText(R.id.hf_state, on ? "On" : "Off");
      v.setTextColor(R.id.hf_state, c.getResources().getColor(on ? R.color.hw_on_ink : R.color.hw_ink));
      v.setTextColor(R.id.hf_label, c.getResources().getColor(on ? R.color.hw_on_ink : R.color.hw_muted));
      v.setOnClickPendingIntent(R.id.hf_root, pi);
      mgr.updateAppWidget(id, v);
    }
  }

  @Override public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) { render(c, mgr, ids); }

  @Override public void onReceive(final Context c, Intent i) {
    super.onReceive(c, i);
    if (i == null || !ACTION_TOGGLE.equals(i.getAction())) return;
    Intent s = new Intent(c, FlashlightService.class).setAction(FlashlightService.lit ? FlashlightService.ACT_OFF : FlashlightService.ACT_ON);
    try { ContextCompat.startForegroundService(c, s); } catch (Exception e) { return; }
    final PendingResult pr = goAsync();
    new Thread(new Runnable() { @Override public void run() {
      try { Thread.sleep(450); } catch (InterruptedException ignored) { }
      try {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        render(c, m, m.getAppWidgetIds(new ComponentName(c, EynopTorchWidget.class)));
      } finally { pr.finish(); }
    } }).start();
  }
}
