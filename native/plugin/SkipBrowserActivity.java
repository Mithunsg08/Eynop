package com.eynop.app;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * Eynop Skip: opens a streaming site in a normal in-app browser and presses the site's own "Skip" button for you
 * the moment it appears. It does not block, hide or fast-forward ads, and it cannot skip ads that have no Skip button.
 */
public class SkipBrowserActivity extends Activity {
  private WebView web; private boolean auto = true; private Button toggle;
  private FrameLayout fullHolder; private View customView; private WebChromeClient.CustomViewCallback customCb;

  // Presses a visible Skip control. Looks at a short list of known controls, then at buttons whose text is exactly "Skip" / "Skip ad(s)".
  static final String JS = "(function(){if(window.__eynopSkip)return;window.__eynopSkip=1;window.__eynopSkipOn=true;" +
    "var sel=['.ytp-skip-ad-button','.ytp-ad-skip-button','.ytp-ad-skip-button-modern','.ytp-ad-skip-button-container button','button.ytp-ad-skip-button-modern','[data-testid=\"skip-ad\"]','[aria-label=\"Skip ad\"]','[aria-label=\"Skip Ad\"]','[aria-label=\"Skip ads\"]'];" +
    "function vis(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>4&&r.height>4&&s.visibility!=='hidden'&&s.display!=='none'&&s.opacity!=='0'}" +
    "function tick(){if(!window.__eynopSkipOn)return;try{for(var i=0;i<sel.length;i++){var e=document.querySelector(sel[i]);if(e&&vis(e)){e.click();return}}" +
    "var b=document.querySelectorAll('button,[role=button]');for(var j=0;j<b.length;j++){var t=(b[j].innerText||'').trim();if(/^skip( ad| ads| ad ›| ads ›)?$/i.test(t)&&vis(b[j])&&b[j].closest('[class*=ad],[id*=ad],[class*=Ad]')){b[j].click();return}}}catch(x){}}" +
    "setInterval(tick,500)})();";

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    auto = getIntent().getBooleanExtra("auto", true);
    LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setBackgroundColor(Color.BLACK);
    LinearLayout bar = new LinearLayout(this); bar.setOrientation(LinearLayout.HORIZONTAL); bar.setGravity(Gravity.CENTER_VERTICAL); bar.setBackgroundColor(Color.rgb(20, 20, 22)); bar.setPadding(16, 8, 16, 8);
    Button close = new Button(this); close.setText("Close"); close.setOnClickListener(v -> finish());
    TextView title = new TextView(this); title.setText("Eynop Skip"); title.setTextColor(Color.WHITE); title.setTextSize(16); title.setGravity(Gravity.CENTER);
    toggle = new Button(this); toggle.setOnClickListener(v -> { auto = !auto; paint(); });
    bar.addView(close); bar.addView(title, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1)); bar.addView(toggle);
    root.addView(bar);
    FrameLayout frame = new FrameLayout(this);
    web = new WebView(this); frame.addView(web, new FrameLayout.LayoutParams(-1, -1));
    fullHolder = new FrameLayout(this); fullHolder.setBackgroundColor(Color.BLACK); fullHolder.setVisibility(View.GONE); frame.addView(fullHolder, new FrameLayout.LayoutParams(-1, -1));
    root.addView(frame, new LinearLayout.LayoutParams(-1, 0, 1));
    setContentView(root);
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); s.setAllowFileAccess(false); s.setAllowContentAccess(false);
    CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
    web.setWebViewClient(new WebViewClient() {
      @Override public void onPageFinished(WebView v, String u) { v.evaluateJavascript(JS, null); push(); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, android.webkit.WebResourceRequest r) { return !"https".equals(r.getUrl().getScheme()); }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onShowCustomView(View v, CustomViewCallback cb) { customView = v; customCb = cb; fullHolder.addView(v); fullHolder.setVisibility(View.VISIBLE); }
      @Override public void onHideCustomView() { if (customView != null) { fullHolder.removeView(customView); fullHolder.setVisibility(View.GONE); if (customCb != null) customCb.onCustomViewHidden(); customView = null; } }
    });
    paint();
    String url = getIntent().getStringExtra("url");
    web.loadUrl(url != null && url.startsWith("https://") ? url : "https://m.youtube.com/");
  }

  private void paint() { toggle.setText(auto ? "Skip: ON" : "Skip: OFF"); push(); }
  private void push() { if (web != null) web.evaluateJavascript("window.__eynopSkipOn=" + auto, null); }

  @Override public void onBackPressed() { if (customView != null) { web.getWebChromeClient().onHideCustomView(); } else if (web.canGoBack()) web.goBack(); else finish(); }
  @Override protected void onDestroy() { if (web != null) { web.destroy(); web = null; } super.onDestroy(); }
}
