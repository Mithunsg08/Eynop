package com.eynop.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.Context;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

/**
 * Shared look-and-feel and saved choices for every Eynop widget.
 * Each widget keeps its own colour, appearance and tools in a private preferences file (nothing leaves the device).
 */
final class EynopWidgetKit {
  /** id, label, emoji, chip colour index */
  static final String[][] TOOLS = {
    {"document-scanner", "Scan", "\uD83D\uDCC4", "0"}, {"notes-to-do-list", "Notes", "\uD83D\uDCDD", "3"},
    {"alarm-clock", "Alarm", "\u23F0", "6"}, {"flashlight", "Light", "\uD83D\uDD26", "7"},
    {"focus-timer", "Focus", "\u23F1", "1"}, {"water-tracker", "Water", "\uD83D\uDCA7", "5"},
    {"habit-tracker", "Habits", "\u2705", "4"}, {"video-player", "Video", "\uD83C\uDFAC", "2"},
    {"music-player", "Music", "\uD83C\uDFB5", "2"}, {"breathing", "Breathe", "\uD83C\uDF2C", "5"},
    {"qr-scanner", "QR", "\uD83D\uDCF7", "8"}, {"calculator", "Calc", "\uD83E\uDDEE", "8"},
    {"world-clock", "World", "\uD83C\uDF0D", "0"}, {"recorder", "Record", "\uD83C\uDF99", "6"},
    {"geo-camera", "Camera", "\uD83D\uDCCD", "4"}, {"clipboard-manager", "Clips", "\uD83D\uDCCB", "3"},
    {"compass", "Compass", "\uD83E\uDDED", "1"}, {"countdown-timers", "Timers", "\u23F3", "7"}
  };
  static final String[] PALETTES = {"Classic", "Ocean", "Orchid", "Berry", "Sunset", "Forest", "Graphite"};

  /** Everything a widget needs to paint itself. */
  static final class Look {
    int bg, tile, pill, ink, muted; boolean glass;
  }

  static SharedPreferences sp(Context c) { return c.getSharedPreferences("eynop_widgets", Context.MODE_PRIVATE); }
  static int pal(Context c, int id) { return sp(c).getInt("p" + id, 0); }
  static int mode(Context c, int id) { return sp(c).getInt("m" + id, 0); }
  /** 0 = solid, 1 = low, 2 = medium, 3 = high, 4 = clear (more transparent as the number grows). */
  static int alpha(Context c, int id) { int a = sp(c).getInt("a" + id, 0); return a < 0 || a > 4 ? 0 : a; }
  static String sfx(int a) { return a <= 0 ? "" : "_a" + a; }

  static int slots(String kind) {
    if ("tools".equals(kind)) return 8;
    if ("clock".equals(kind)) return 4;
    if ("daily".equals(kind)) return 3;
    if ("note".equals(kind)) return 2;
    return 0;
  }

  static String[] defaults(String kind) {
    if ("tools".equals(kind)) return new String[]{"document-scanner", "notes-to-do-list", "alarm-clock", "flashlight", "focus-timer", "water-tracker", "habit-tracker", "video-player"};
    if ("clock".equals(kind)) return new String[]{"notes-to-do-list", "focus-timer", "alarm-clock", "document-scanner"};
    if ("daily".equals(kind)) return new String[]{"water-tracker", "habit-tracker", "breathing"};
    return new String[]{"document-scanner", "alarm-clock"};
  }

  static String[] find(String toolId) {
    for (String[] t : TOOLS) if (t[0].equals(toolId)) return t;
    return null;
  }

  static String[] tools(Context c, int id, String kind) {
    int n = slots(kind);
    String[] out = defaults(kind);
    String s = sp(c).getString("t" + id, null);
    if (s != null) {
      String[] p = s.split(",");
      if (p.length == n) {
        boolean ok = true;
        for (String x : p) if (find(x) == null) ok = false;
        if (ok) out = p;
      }
    }
    return out;
  }

  static void save(Context c, int id, int pal, int mode, int alpha, String csv) {
    SharedPreferences.Editor e = sp(c).edit().putInt("p" + id, pal).putInt("m" + id, mode).putInt("a" + id, alpha);
    if (csv != null) e.putString("t" + id, csv);
    e.apply();
  }

  static void clear(Context c, int[] ids) {
    SharedPreferences.Editor e = sp(c).edit();
    for (int id : ids) e.remove("p" + id).remove("m" + id).remove("a" + id).remove("t" + id);
    e.apply();
  }

  static String kindOf(Context c, int id) {
    AppWidgetProviderInfo i = AppWidgetManager.getInstance(c).getAppWidgetInfo(id);
    String n = i == null || i.provider == null ? "" : i.provider.getClassName();
    if (n.endsWith("EynopToolsWidget")) return "tools";
    if (n.endsWith("EynopNoteWidget")) return "note";
    if (n.endsWith("EynopDailyWidget")) return "daily";
    if (n.endsWith("EynopTorchWidget")) return "torch";
    if (n.endsWith("EynopAlarmWidget")) return "alarm";
    return "clock";
  }

  private static int res(Context c, String name, String type) { return c.getResources().getIdentifier(name, type, c.getPackageName()); }

  static Look look(Context c, int id) {
    Look l = new Look();
    int p = pal(c, id), m = mode(c, id), a = alpha(c, id);
    String x = sfx(a);
    if (p > 0 && p < PALETTES.length) {
      l.bg = res(c, "hey_wg_g" + p + x, "drawable"); l.tile = R.drawable.hey_tile_glass; l.pill = R.drawable.hey_pill_glass;
      l.ink = 0xFFFFFFFF; l.muted = 0xCCFFFFFF; l.glass = true;
    } else if (m == 1) {
      l.bg = res(c, "hey_wg_light" + x, "drawable"); l.tile = res(c, "hey_tile_light" + x, "drawable"); l.pill = res(c, "hey_pill_light" + x, "drawable"); l.ink = 0xFF1D1D1F; l.muted = 0xFF6E6E73;
    } else if (m == 2) {
      l.bg = res(c, "hey_wg_dark" + x, "drawable"); l.tile = res(c, "hey_tile_dark" + x, "drawable"); l.pill = res(c, "hey_pill_dark" + x, "drawable"); l.ink = 0xFFF5F5F7; l.muted = 0xFF98989D;
    } else {
      l.bg = res(c, "hey_widget_bg" + x, "drawable"); l.tile = res(c, "hey_widget_btn" + x, "drawable"); l.pill = res(c, "hey_widget_pill" + x, "drawable");
      l.ink = c.getResources().getColor(R.color.hw_ink); l.muted = c.getResources().getColor(R.color.hw_muted);
    }
    if (l.bg == 0) l.bg = R.drawable.hey_widget_bg;
    if (l.tile == 0) l.tile = R.drawable.hey_widget_btn;
    if (l.pill == 0) l.pill = R.drawable.hey_widget_pill;
    return l;
  }

  /** Paints a widget made of tool slots (Quick Tools, Clock, Daily, Quick Note). */
  static void renderSlots(Context c, AppWidgetManager mgr, int id, String kind) {
    String pre, root; int layout;
    if ("tools".equals(kind)) { pre = "ht"; root = "ht_root"; layout = R.layout.hey_widget_tools; }
    else if ("daily".equals(kind)) { pre = "hd"; root = "hd_root"; layout = R.layout.hey_widget_daily; }
    else if ("note".equals(kind)) { pre = "hn"; root = "hn_root"; layout = R.layout.hey_widget_note; }
    else { pre = "hw"; root = "hw_root"; layout = R.layout.hey_widget; }
    RemoteViews v = new RemoteViews(c.getPackageName(), layout);
    Look l = look(c, id);
    v.setInt(res(c, root, "id"), "setBackgroundResource", l.bg);
    String[] sel = tools(c, id, kind);
    for (int i = 0; i < sel.length; i++) {
      String[] t = find(sel[i]);
      if (t == null) continue;
      int tile = res(c, pre + "_" + (i + 1), "id"), chip = res(c, pre + "_" + (i + 1) + "c", "id"), lab = res(c, pre + "_" + (i + 1) + "l", "id");
      v.setInt(tile, "setBackgroundResource", "note".equals(kind) ? 0 : l.tile);
      v.setTextViewText(chip, t[2]);
      v.setInt(chip, "setBackgroundResource", l.glass ? R.drawable.hey_chip_glass : res(c, "hey_chip_" + t[3], "drawable"));
      v.setTextViewText(lab, t[1]);
      v.setTextColor(lab, l.muted);
      EynopWidget.bind(c, v, tile, t[0]);
    }
    if ("clock".equals(kind)) {
      v.setTextColor(R.id.hw_time, l.ink);
      v.setTextColor(R.id.hw_date, l.muted);
      android.content.Intent open = new android.content.Intent(c, MainActivity.class);
      open.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK);
      v.setOnClickPendingIntent(R.id.hw_clock, android.app.PendingIntent.getActivity(c, 7, open,
        android.app.PendingIntent.FLAG_UPDATE_CURRENT | (android.os.Build.VERSION.SDK_INT >= 23 ? android.app.PendingIntent.FLAG_IMMUTABLE : 0)));
    }
    if ("note".equals(kind)) {
      v.setInt(R.id.hn_note, "setBackgroundResource", l.pill);
      v.setTextColor(R.id.hn_hint, l.muted);
      EynopWidget.bind(c, v, R.id.hn_note, "notes-to-do-list");
    }
    mgr.updateAppWidget(id, v);
  }
}
