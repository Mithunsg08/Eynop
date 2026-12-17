package com.eynop.app;

import android.content.pm.ActivityInfo;
import android.view.Window;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Lets the Video Player go truly full screen: hides the system bars and picks landscape or portrait. */
@CapacitorPlugin(name = "ScreenMode")
public class ScreenModePlugin extends Plugin {
  @PluginMethod public void immersive(PluginCall call) {
    final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
    getActivity().runOnUiThread(() -> {
      try {
        Window w = getActivity().getWindow();
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
        if (on) { c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsetsCompat.Type.systemBars()); }
        else c.show(WindowInsetsCompat.Type.systemBars());
      } catch (Exception ignored) { }
      call.resolve();
    });
  }
  @PluginMethod public void orientation(PluginCall call) {
    String m = call.getString("mode", "auto");
    final int o = "landscape".equals(m) ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : "portrait".equals(m) ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
    getActivity().runOnUiThread(() -> { try { getActivity().setRequestedOrientation(o); } catch (Exception ignored) { } call.resolve(); });
  }
}
