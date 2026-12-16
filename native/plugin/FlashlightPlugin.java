package com.eynop.app;

import android.content.Context;
import android.content.Intent;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Page-facing controls for the background flashlight service. */
@CapacitorPlugin(name = "Flashlight")
public class FlashlightPlugin extends Plugin {
  private void send(Intent i) { ContextCompat.startForegroundService(getContext(), i); }

  @PluginMethod public void on(PluginCall call) {
    Intent i = new Intent(getContext(), FlashlightService.class).setAction(FlashlightService.ACT_ON);
    i.putExtra("mode", call.getString("mode", "torch")); i.putExtra("strobeMs", call.getInt("strobeMs", 250));
    send(i); call.resolve();
  }
  @PluginMethod public void off(PluginCall call) {
    send(new Intent(getContext(), FlashlightService.class).setAction(FlashlightService.ACT_OFF)); call.resolve();
  }
  @PluginMethod public void setShortcut(PluginCall call) {
    boolean v = Boolean.TRUE.equals(call.getBoolean("enabled", false));
    FlashlightService.sp(getContext()).edit().putBoolean("shortcut", v).apply();
    if (v) send(new Intent(getContext(), FlashlightService.class).setAction(FlashlightService.ACT_SHORTCUT));
    else if (!FlashlightService.lit) getContext().stopService(new Intent(getContext(), FlashlightService.class));
    call.resolve();
  }
  @PluginMethod public void status(PluginCall call) {
    JSObject r = new JSObject();
    r.put("lit", FlashlightService.lit); r.put("mode", FlashlightService.mode);
    r.put("shortcut", FlashlightService.sp(getContext()).getBoolean("shortcut", false));
    call.resolve(r);
  }
}
