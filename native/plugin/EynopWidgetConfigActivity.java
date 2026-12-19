package com.eynop.app;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.CheckBox;
import android.widget.CompoundButton;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import java.util.ArrayList;

/**
 * Lets the person style a widget: colour, light or dark appearance and which tools it shows.
 * Opens when a widget is added, and from the widget's reconfigure button on newer Android versions.
 */
public class EynopWidgetConfigActivity extends Activity {
  private static final int[][] GRADIENTS = {
    {0, 0}, {0xFF0A84FF, 0xFF5E5CE6}, {0xFFBF5AF2, 0xFF5E5CE6}, {0xFFFF2D55, 0xFFFF6482},
    {0xFFFF9F0A, 0xFFFF453A}, {0xFF30D158, 0xFF0A9F9F}, {0xFF3A3A3C, 0xFF1C1C1E}
  };
  private int id, pal, mode, alpha, n;
  private String kind;
  private final ArrayList<String> sel = new ArrayList<String>();
  private LinearLayout swatches, modes, levels;
  private TextView count, done;

  private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

  private TextView label(String t, int sp, boolean bold, int color) {
    TextView x = new TextView(this);
    x.setText(t); x.setTextSize(sp); x.setTextColor(color);
    if (bold) x.setTypeface(Typeface.DEFAULT_BOLD);
    return x;
  }

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    setResult(RESULT_CANCELED);
    id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
    if (id == AppWidgetManager.INVALID_APPWIDGET_ID) { finish(); return; }
    kind = EynopWidgetKit.kindOf(this, id);
    n = EynopWidgetKit.slots(kind);
    pal = EynopWidgetKit.pal(this, id);
    mode = EynopWidgetKit.mode(this, id);
    alpha = EynopWidgetKit.alpha(this, id);
    for (String t : EynopWidgetKit.tools(this, id, kind)) sel.add(t);

    ScrollView sv = new ScrollView(this);
    sv.setBackgroundColor(0xFFF5F5F7);
    LinearLayout root = new LinearLayout(this);
    root.setOrientation(LinearLayout.VERTICAL);
    root.setPadding(dp(22), dp(34), dp(22), dp(28));
    sv.addView(root);

    root.addView(label("Customise widget", 26, true, 0xFF1D1D1F));
    TextView sub = label("Pick a colour and what it shows. You can change this later.", 14, false, 0xFF6E6E73);
    sub.setPadding(0, dp(4), 0, dp(18));
    root.addView(sub);

    root.addView(section("Colour"));
    HorizontalScrollView hs = new HorizontalScrollView(this);
    hs.setHorizontalScrollBarEnabled(false);
    swatches = new LinearLayout(this);
    swatches.setOrientation(LinearLayout.HORIZONTAL);
    swatches.setPadding(0, dp(6), 0, dp(6));
    hs.addView(swatches);
    root.addView(hs);

    root.addView(section("Appearance (Classic colour)"));
    modes = new LinearLayout(this);
    modes.setOrientation(LinearLayout.HORIZONTAL);
    root.addView(modes);

    root.addView(section("Transparency"));
    levels = new LinearLayout(this);
    levels.setOrientation(LinearLayout.HORIZONTAL);
    root.addView(levels);
    TextView tip = label("Clear shows your wallpaper through the widget. On a clear widget pick Light (dark text) or Dark (white text) above, or a colour (white text), to match your wallpaper.", 12, false, 0xFF6E6E73);
    tip.setPadding(0, dp(6), 0, 0);
    root.addView(tip);

    if (n > 0) {
      root.addView(section("Tools"));
      count = label("", 13, false, 0xFF6E6E73);
      count.setPadding(0, 0, 0, dp(6));
      root.addView(count);
      for (final String[] t : EynopWidgetKit.TOOLS) {
        CheckBox cb = new CheckBox(this);
        cb.setText(t[2] + "  " + t[1]);
        cb.setTextSize(17);
        cb.setTextColor(0xFF1D1D1F);
        cb.setPadding(dp(6), dp(8), 0, dp(8));
        cb.setChecked(sel.contains(t[0]));
        cb.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener() {
          @Override public void onCheckedChanged(CompoundButton v, boolean on) {
            if (on) {
              if (sel.contains(t[0])) return;
              if (sel.size() >= n) { v.setChecked(false); Toast.makeText(EynopWidgetConfigActivity.this, "Pick " + n + " tools. Untick one first.", Toast.LENGTH_SHORT).show(); return; }
              sel.add(t[0]);
            } else sel.remove(t[0]);
            refresh();
          }
        });
        root.addView(cb);
      }
    }

    done = new TextView(this);
    done.setText("Done");
    done.setTextSize(17);
    done.setTypeface(Typeface.DEFAULT_BOLD);
    done.setTextColor(Color.WHITE);
    done.setGravity(Gravity.CENTER);
    done.setPadding(0, dp(15), 0, dp(15));
    LinearLayout.LayoutParams dl = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
    dl.topMargin = dp(22);
    done.setLayoutParams(dl);
    done.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { finishUp(); } });
    root.addView(done);
    setContentView(sv);
    refresh();
  }

  private TextView section(String t) {
    TextView x = label(t, 13, true, 0xFF6E6E73);
    x.setAllCaps(true);
    x.setPadding(0, dp(14), 0, dp(4));
    return x;
  }

  private void refresh() {
    swatches.removeAllViews();
    for (int i = 0; i < GRADIENTS.length; i++) {
      final int p = i;
      View s = new View(this);
      GradientDrawable g = new GradientDrawable(GradientDrawable.Orientation.TL_BR, i == 0 ? new int[]{0xFFFFFFFF, 0xFFE5E5EA} : GRADIENTS[i]);
      g.setShape(GradientDrawable.OVAL);
      g.setStroke(dp(i == pal ? 3 : 1), i == pal ? 0xFF1D1D1F : 0x33000000);
      s.setBackground(g);
      s.setContentDescription(EynopWidgetKit.PALETTES[i]);
      LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(46), dp(46));
      lp.rightMargin = dp(12);
      s.setLayoutParams(lp);
      s.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { pal = p; refresh(); } });
      swatches.addView(s);
    }
    modes.removeAllViews();
    String[] names = {"Auto", "Light", "Dark"};
    for (int i = 0; i < 3; i++) {
      final int m = i;
      TextView t = label(names[i], 15, true, i == mode ? Color.WHITE : 0xFF1D1D1F);
      t.setGravity(Gravity.CENTER);
      t.setPadding(dp(18), dp(10), dp(18), dp(10));
      GradientDrawable g = new GradientDrawable();
      g.setCornerRadius(dp(30));
      g.setColor(i == mode ? 0xFF0071E3 : 0xFFE5E5EA);
      t.setBackground(g);
      LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
      lp.rightMargin = dp(8);
      t.setLayoutParams(lp);
      t.setAlpha(pal == 0 ? 1f : 0.4f);
      t.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { mode = m; pal = 0; refresh(); } });
      modes.addView(t);
    }
    levels.removeAllViews();
    String[] lv = {"Solid", "Low", "Medium", "High", "Clear"};
    for (int i = 0; i < lv.length; i++) {
      final int a = i;
      TextView t = label(lv[i], 13, true, i == alpha ? Color.WHITE : 0xFF1D1D1F);
      t.setGravity(Gravity.CENTER);
      t.setPadding(dp(12), dp(10), dp(12), dp(10));
      GradientDrawable g = new GradientDrawable();
      g.setCornerRadius(dp(30));
      g.setColor(i == alpha ? 0xFF0071E3 : 0xFFE5E5EA);
      t.setBackground(g);
      LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
      lp.rightMargin = dp(6);
      t.setLayoutParams(lp);
      t.setContentDescription("Transparency " + lv[i]);
      t.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { alpha = a; refresh(); } });
      levels.addView(t);
    }
    boolean ok = n == 0 || sel.size() == n;
    if (count != null) count.setText("Selected " + sel.size() + " of " + n);
    GradientDrawable d = new GradientDrawable();
    d.setCornerRadius(dp(30));
    d.setColor(ok ? 0xFF0071E3 : 0xFFAEAEB2);
    done.setBackground(d);
    done.setEnabled(ok);
  }

  private void finishUp() {
    StringBuilder csv = new StringBuilder();
    for (String t : sel) { if (csv.length() > 0) csv.append(','); csv.append(t); }
    EynopWidgetKit.save(this, id, pal, mode, alpha, n > 0 ? csv.toString() : null);
    AppWidgetManager m = AppWidgetManager.getInstance(this);
    if (n > 0) EynopWidgetKit.renderSlots(this, m, id, kind);
    else if ("torch".equals(kind)) EynopTorchWidget.render(this, m, new int[]{id});
    else if ("alarm".equals(kind)) new EynopAlarmWidget().onUpdate(this, m, new int[]{id});
    Intent r = new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
    setResult(RESULT_OK, r);
    finish();
  }
}
