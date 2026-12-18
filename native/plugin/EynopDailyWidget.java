package com.eynop.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;

/** Daily check-in: Water, Habits and Breathe in one row. */
public class EynopDailyWidget extends AppWidgetProvider {
  @Override public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) {
    for (int id : ids) {
      RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.hey_widget_daily);
      EynopWidget.bind(c, v, R.id.hd_water, "water-tracker");
      EynopWidget.bind(c, v, R.id.hd_habits, "habit-tracker");
      EynopWidget.bind(c, v, R.id.hd_breathe, "breathing");
      mgr.updateAppWidget(id, v);
    }
  }
}
