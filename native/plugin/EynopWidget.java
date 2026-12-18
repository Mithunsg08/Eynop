package com.eynop.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.widget.RemoteViews;

/**
 * Home-screen widget: a clock and date plus one-tap buttons that open a tool.
 * Sister widgets: EynopToolsWidget, EynopNoteWidget, EynopTorchWidget, EynopAlarmWidget, EynopDailyWidget.
 * It shows no private data and makes no network requests.
 */
public class EynopWidget extends AppWidgetProvider {
  public static final String ACTION_OPEN_TOOL = "com.eynop.OPEN_TOOL";
  public static final String EXTRA_TOOL = "tool";

  static void bind(Context c, RemoteViews v, int viewId, String tool) {
    Intent i = new Intent(c, MainActivity.class);
    i.setAction(ACTION_OPEN_TOOL);
    i.putExtra(EXTRA_TOOL, tool);
    i.setData(Uri.parse("eynop://tool/" + tool));           // unique data keeps each PendingIntent separate
    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
    v.setOnClickPendingIntent(viewId, PendingIntent.getActivity(c, tool.hashCode(), i, flags));
  }

  @Override
  public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) {
    for (int id : ids) EynopWidgetKit.renderSlots(c, mgr, id, "clock");
  }

  @Override
  public void onDeleted(Context c, int[] ids) { EynopWidgetKit.clear(c, ids); }
}
