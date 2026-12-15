package com.eynop.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Keeps the Clipboard quick-save notification there: puts it back if swiped away, and restarts it after boot, an update or a kill. */
public class ClipRestartReceiver extends BroadcastReceiver {
  static final String ACTION_REPOST = "com.eynop.CLIP_REPOST";
  static final String ACTION_RESTART = "com.eynop.CLIP_RESTART";

  @Override public void onReceive(Context c, Intent intent) {
    if (intent == null || !ClipboardQueuePlugin.isOn(c)) return;
    String a = intent.getAction();
    if (ACTION_REPOST.equals(a)) {
      ClipWatchService.refresh(c, "Tap here after you copy something to save it");
      return;
    }
    if (ACTION_RESTART.equals(a) || Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)
        || Intent.ACTION_LOCKED_BOOT_COMPLETED.equals(a)) {
      ClipboardQueuePlugin.startWatch(c);
    }
  }
}
