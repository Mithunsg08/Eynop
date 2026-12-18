package com.eynop.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;

/** Quick Tools: a 4x2 grid of one-tap tool tiles. No private data, no network. */
public class EynopToolsWidget extends AppWidgetProvider {
  @Override public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) {
    for (int id : ids) {
      RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.hey_widget_tools);
      EynopWidget.bind(c, v, R.id.ht_scan, "document-scanner");
      EynopWidget.bind(c, v, R.id.ht_notes, "notes-to-do-list");
      EynopWidget.bind(c, v, R.id.ht_alarm, "alarm-clock");
      EynopWidget.bind(c, v, R.id.ht_torch, "flashlight");
      EynopWidget.bind(c, v, R.id.ht_timer, "focus-timer");
      EynopWidget.bind(c, v, R.id.ht_water, "water-tracker");
      EynopWidget.bind(c, v, R.id.ht_habits, "habit-tracker");
      EynopWidget.bind(c, v, R.id.ht_video, "video-player");
      mgr.updateAppWidget(id, v);
    }
  }
}
