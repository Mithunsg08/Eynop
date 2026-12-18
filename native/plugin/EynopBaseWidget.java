package com.eynop.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/** Base for the widgets made of tool slots. Colour, appearance and tools come from EynopWidgetKit. */
abstract class EynopBaseWidget extends AppWidgetProvider {
  abstract String kind();

  @Override public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) {
    for (int id : ids) EynopWidgetKit.renderSlots(c, mgr, id, kind());
  }

  @Override public void onDeleted(Context c, int[] ids) { EynopWidgetKit.clear(c, ids); }
}
