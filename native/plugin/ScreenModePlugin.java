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
  /** Modes: landscape, portrait (locked), reset (back to portrait now, then follow the phone's auto-rotate), auto. */
  @PluginMethod public void orientation(PluginCall call) {
    final String m = call.getString("mode", "auto");
    getActivity().runOnUiThread(() -> {
      try {
        if ("reset".equals(m)) {
          getActivity().setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT);
          /* A short moment in portrait, then let the phone's rotation setting decide again. */
          new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
            try { getActivity().setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED); } catch (Exception ignored) { }
          }, 900);
        } else {
          int o = "landscape".equals(m) ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : "portrait".equals(m) ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
          getActivity().setRequestedOrientation(o);
        }
      } catch (Exception ignored) { }
      call.resolve();
    });
  }
}
