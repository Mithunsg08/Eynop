package com.eynop.app;

import android.content.Context;
import android.content.Intent;
import androidx.core.content.pm.ShortcutInfoCompat;
import androidx.core.content.pm.ShortcutManagerCompat;
import androidx.core.graphics.drawable.IconCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;

/** Pins a Flow to the Android home screen, and keeps up to four flows in the launcher icon's long-press menu. */
@CapacitorPlugin(name = "FlowShortcut")
public class FlowShortcutPlugin extends Plugin {
  public static final String ACTION = "com.eynop.FLOW_OPEN";
  public static final String EXTRA_FLOW = "flow";

  private static boolean okId(String s) { return s != null && s.matches("[A-Za-z0-9_-]{1,40}"); }

  private ShortcutInfoCompat build(Context c, String id, String label) {
    Intent i = new Intent(c, MainActivity.class).setAction(ACTION).putExtra(EXTRA_FLOW, id);
    String l = label == null || label.trim().isEmpty() ? "Eynop flow" : label.trim();
    if (l.length() > 25) l = l.substring(0, 25);
    return new ShortcutInfoCompat.Builder(c, "flow-" + id)
      .setShortLabel(l).setLongLabel(l)
      .setIcon(IconCompat.createWithResource(c, c.getApplicationInfo().icon))
      .setIntent(i).build();
  }

  /** Asks the launcher to pin one flow. The phone shows its own confirmation. */
  @PluginMethod public void pin(PluginCall call) {
    String id = call.getString("id"), label = call.getString("label");
    if (!okId(id)) { call.reject("bad id"); return; }
    try {
      Context c = getContext();
      if (!ShortcutManagerCompat.isRequestPinShortcutSupported(c)) { JSObject r = new JSObject(); r.put("supported", false); call.resolve(r); return; }
      boolean sent = ShortcutManagerCompat.requestPinShortcut(c, build(c, id, label), null);
      JSObject r = new JSObject(); r.put("supported", true); r.put("requested", sent); call.resolve(r);
    } catch (Throwable t) { call.reject("could not pin: " + t.getMessage()); }
  }

  /** items: [{id,label}] (first four are kept as launcher shortcuts). */
  @PluginMethod public void sync(PluginCall call) {
    try {
      JSArray items = call.getArray("items");
      List<ShortcutInfoCompat> list = new ArrayList<>();
      if (items != null) for (int k = 0; k < items.length() && list.size() < 4; k++) {
        org.json.JSONObject o = items.getJSONObject(k);
        String id = o.optString("id"); if (okId(id)) list.add(build(getContext(), id, o.optString("label")));
      }
      ShortcutManagerCompat.setDynamicShortcuts(getContext(), list);
      call.resolve();
    } catch (Throwable t) { call.reject("could not sync: " + t.getMessage()); }
  }
}
