package com.eynop.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;

/** Quick Note: a search-bar style pill that opens Notes, plus Scan and Alarm shortcuts. */
public class EynopNoteWidget extends AppWidgetProvider {
  @Override public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) {
    for (int id : ids) {
      RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.hey_widget_note);
      EynopWidget.bind(c, v, R.id.hn_note, "notes-to-do-list");
      EynopWidget.bind(c, v, R.id.hn_scan, "document-scanner");
      EynopWidget.bind(c, v, R.id.hn_alarm, "alarm-clock");
      mgr.updateAppWidget(id, v);
    }
  }
}
