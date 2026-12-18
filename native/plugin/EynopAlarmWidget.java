package com.eynop.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.app.AlarmManager;
import android.content.Context;
import android.widget.RemoteViews;
import java.text.DateFormat;
import java.util.Date;

/** Next Alarm: shows the next alarm the phone has set (including Eynop alarms). Tap to open Alarm Clock. */
public class EynopAlarmWidget extends AppWidgetProvider {
  @Override public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) {
    String time = null, day = null;
    try {
      AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
      AlarmManager.AlarmClockInfo info = am == null ? null : am.getNextAlarmClock();
      if (info != null) {
        Date d = new Date(info.getTriggerTime());
        time = DateFormat.getTimeInstance(DateFormat.SHORT).format(d);
        day = android.text.format.DateUtils.formatDateTime(c, info.getTriggerTime(),
          android.text.format.DateUtils.FORMAT_SHOW_WEEKDAY | android.text.format.DateUtils.FORMAT_ABBREV_WEEKDAY);
      }
    } catch (Exception ignored) { }
    for (int id : ids) {
      RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.hey_widget_alarm);
      EynopWidgetKit.Look l = EynopWidgetKit.look(c, id);
      v.setInt(R.id.ha_root, "setBackgroundResource", l.bg);
      v.setTextColor(R.id.ha_title, l.muted);
      v.setTextColor(R.id.ha_time, l.ink);
      v.setTextColor(R.id.ha_sub, l.glass ? 0xFFFFFFFF : c.getResources().getColor(R.color.hw_accent));
      v.setTextViewText(R.id.ha_time, time == null ? "\u2014" : time);
      v.setTextViewText(R.id.ha_sub, time == null ? "No alarm set" : day);
      EynopWidget.bind(c, v, R.id.ha_root, "alarm-clock");
      mgr.updateAppWidget(id, v);
    }
  }

  @Override public void onDeleted(Context c, int[] ids) { EynopWidgetKit.clear(c, ids); }

  @Override public void onReceive(Context c, android.content.Intent i) {
    super.onReceive(c, i);
    if (i != null && AlarmManager.ACTION_NEXT_ALARM_CLOCK_CHANGED.equals(i.getAction())) {
      AppWidgetManager m = AppWidgetManager.getInstance(c);
      onUpdate(c, m, m.getAppWidgetIds(new android.content.ComponentName(c, EynopAlarmWidget.class)));
    }
  }
}
