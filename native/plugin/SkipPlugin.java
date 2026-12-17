package com.eynop.app;

import android.content.Intent;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Opens the Eynop Skip browser for a streaming site. */
@CapacitorPlugin(name = "EynopSkip")
public class SkipPlugin extends Plugin {
  @PluginMethod public void open(PluginCall call) {
    String url = call.getString("url", "https://m.youtube.com/");
    if (url == null || !url.startsWith("https://")) { call.reject("Only https links can be opened."); return; }
    Intent i = new Intent(getContext(), SkipBrowserActivity.class).putExtra("url", url).putExtra("auto", Boolean.TRUE.equals(call.getBoolean("auto", true)));
    getActivity().startActivity(i); call.resolve();
  }
}
