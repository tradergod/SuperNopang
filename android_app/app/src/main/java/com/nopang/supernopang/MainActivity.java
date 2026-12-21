package com.nopang.supernopang;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String VIRTUAL_HOST = "nopang.local";
    private WebView webView;
    private AppUpdaterBridge updaterBridge;
    private boolean isActivityResumed = false;
    private boolean webViewPaused = false;
    private boolean webViewDestroyed = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }

        webView = new WebView(this);
        webView.resumeTimers();
        webView.setBackgroundColor(Color.parseColor("#09060D"));
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setVerticalScrollBarEnabled(false);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);

        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && VIRTUAL_HOST.equals(uri.getHost())) {
                    String path = uri.getPath();
                    if (path == null || path.equals("/") || path.isEmpty()) {
                        path = "/index.html";
                    }
                    String assetPath = "game" + path;
                    try {
                        InputStream is = getAssets().open(assetPath);
                        Map<String, String> headers = new HashMap<>();
                        headers.put("Access-Control-Allow-Origin", "*");
                        headers.put("Cache-Control", "no-cache");
                        return new WebResourceResponse(
                                getMimeType(assetPath),
                                "UTF-8",
                                200,
                                "OK",
                                headers,
                                is
                        );
                    } catch (IOException e) {
                        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
                    }
                }
                return super.shouldInterceptRequest(view, request);
            }
        });

        updaterBridge = new AppUpdaterBridge(this, webView);
        webView.addJavascriptInterface(updaterBridge, "NopangUpdater");

        setContentView(webView);
        hideSystemUI();
        webView.loadUrl("https://" + VIRTUAL_HOST + "/index.html");
    }

    private String getMimeType(String path) {
        String lower = path.toLowerCase();
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".js")) return "application/javascript";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".wav")) return "audio/wav";
        if (lower.endsWith(".json")) return "application/json";
        return "application/octet-stream";
    }

    private void hideSystemUI() {
        View decor = getWindow().getDecorView();
        decor.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            hideSystemUI();
        }
    }

    private void pauseWebViewNow() {
        if (webView == null || webViewDestroyed || webViewPaused) return;
        webViewPaused = true;
        webView.onPause();
        webView.pauseTimers();
    }

    private void resumeWebViewNow() {
        if (webView == null || webViewDestroyed) return;
        webView.resumeTimers();
        webView.onResume();
        webViewPaused = false;
    }

    private void destroyWebViewNow() {
        if (webViewDestroyed) return;
        webViewDestroyed = true;
        if (updaterBridge != null) {
            updaterBridge.shutdown();
            updaterBridge = null;
        }
        if (webView != null) {
            WebView wv = webView;
            webView = null;
            try {
                wv.evaluateJavascript("if(window.game && window.game.onAppShutdown){window.game.onAppShutdown();}", null);
            } catch (Exception ignored) {
            }
            try {
                wv.stopLoading();
                wv.removeJavascriptInterface("NopangUpdater");
                wv.loadUrl("about:blank");
                wv.onPause();
                wv.pauseTimers();
                wv.clearHistory();
                ViewParent parent = wv.getParent();
                if (parent instanceof ViewGroup) {
                    ((ViewGroup) parent).removeView(wv);
                }
                wv.removeAllViews();
                wv.destroy();
            } catch (Exception ignored) {
            }
        }
    }

    @Override
    protected void onPause() {
        isActivityResumed = false;
        if (webView != null && !webViewDestroyed) {
            final String js = isFinishing()
                    ? "if(window.game && window.game.onAppShutdown){window.game.onAppShutdown();}"
                    : "if(window.game && window.game.onAppBackground){window.game.onAppBackground();}else if(window.game && window.game.state==='playing'){window.game.togglePause();}";
            try {
                webView.evaluateJavascript(js, value -> {
                    if (!isActivityResumed) {
                        pauseWebViewNow();
                    }
                });
                webView.postDelayed(() -> {
                    if (!isActivityResumed) {
                        pauseWebViewNow();
                    }
                }, 120);
            } catch (Exception ignored) {
                pauseWebViewNow();
            }
        }
        super.onPause();
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (!isActivityResumed) {
            if (webView != null && !webViewDestroyed) {
                try {
                    webView.evaluateJavascript(
                            isFinishing()
                                    ? "if(window.game && window.game.onAppShutdown){window.game.onAppShutdown();}"
                                    : "if(window.game && window.game.onAppBackground){window.game.onAppBackground();}",
                            null
                    );
                } catch (Exception ignored) {
                }
            }
            pauseWebViewNow();
            if (isFinishing()) {
                destroyWebViewNow();
            }
        }
    }

    @Override
    public void onTrimMemory(int level) {
        super.onTrimMemory(level);
        if (level >= TRIM_MEMORY_UI_HIDDEN && !isActivityResumed) {
            pauseWebViewNow();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        isActivityResumed = true;
        if (webView != null && !webViewDestroyed) {
            resumeWebViewNow();
            webView.evaluateJavascript("if(window.game && window.game.onAppForeground){window.game.onAppForeground();}", null);
        }
        if (updaterBridge != null) {
            updaterBridge.onActivityResumed();
        }
        hideSystemUI();
    }

    @Override
    protected void onDestroy() {
        destroyWebViewNow();
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && !webViewDestroyed) {
            webView.evaluateJavascript(
                    "(function(){if(!window.game)return 'exit';if(window.game.state==='overworld'){window.game.overworld.close();return 'ok';}if(window.game.state==='stage_intro'){window.game.skipStageIntro();return 'ok';}if(window.game.state==='cutscene'){window.game.skipCutscene();return 'ok';}if(window.game.state==='shop'){window.game.closeShop();return 'ok';}if(window.game.state==='playing'){window.game.togglePause();return 'ok';}return 'exit';})()",
                    result -> {
                        if ("\"exit\"".equals(result)) {
                            finish();
                        }
                    }
            );
        } else {
            super.onBackPressed();
        }
    }
}
