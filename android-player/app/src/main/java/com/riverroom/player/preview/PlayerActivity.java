package com.riverroom.player.preview;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class PlayerActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/prototype.html";
    private WebView web;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout frame = new FrameLayout(this);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets i = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        web = new WebView(this);
        web.setBackgroundColor(0xff0e1727);
        frame.addView(web, -1, -1);
        setContentView(frame);
        WebSettings settings = web.getSettings();
        // Scripts only run in the bundled document. OfflineClient blocks external navigation.
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new OfflineClient());
        settings.setBlockNetworkLoads(true);
        settings.setGeolocationEnabled(false);
        web.setImportantForAutofill(WebView.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        web.setOnLongClickListener(view -> true);
        web.setDownloadListener((url, userAgent, disposition, type, length) -> {});
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        if (saved == null || web.restoreState(saved) == null) web.loadUrl(HOME + "#lobby");
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        web.saveState(state);
        super.onSaveInstanceState(state);
    }

    private void back() {
        web.evaluateJavascript("(()=>{const menu=document.querySelector('.shortcut-toggle[aria-expanded=true]');"
                + "if(menu){menu.click();return true;}"
                + "const inboxBack=document.querySelector('#notification-center[open] [data-inbox-back]');"
                + "if(inboxBack){inboxBack.click();return true;}"
                + "const sheet=document.querySelector('dialog[open]');"
                + "if(!sheet)return false;"
                + "if(sheet.id==='service-chat')history.back();else sheet.close();return true;})()", handled -> {
            if ("true".equals(handled) || isFinishing() || isDestroyed()) return;
            if (web.canGoBack()) web.goBack(); else finish();
        });
    }

    // Android 13+ uses OnBackInvokedDispatcher above. Older devices still need this callback.
    @SuppressLint("GestureBackNavigation")
    @Override public void onBackPressed() {
        if (Build.VERSION.SDK_INT < 33) back();
        else super.onBackPressed();
    }
    @Override protected void onDestroy() {
        ((FrameLayout) web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }

    private final class OfflineClient extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest request) {
            String url = request.getUrl().toString();
            if (request.isForMainFrame() && (url.equals(HOME) || url.startsWith(HOME + "#"))) {
                try {
                    return new WebResourceResponse("text/html", "UTF-8", 200, "OK",
                            Collections.singletonMap("Cache-Control", "no-store"),
                            getAssets().open("prototype.html"));
                } catch (IOException missing) {
                    throw new IllegalStateException(missing);
                }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
            String url = request.getUrl().toString();
            return !(url.equals(HOME) || url.startsWith(HOME + "#"));
        }
    }
}
