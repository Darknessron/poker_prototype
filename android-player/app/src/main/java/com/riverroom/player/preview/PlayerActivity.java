package com.riverroom.player.preview;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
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
    private static final String HOME_HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOME_HOST + "/prototype.html";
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
        // The WebView only loads the bundled document. Tapped web links open outside it.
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
                + "const walletBack=document.querySelector('#player-wallet[open] [data-wallet-action=back]');"
                + "if(walletBack){walletBack.click();return true;}"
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
            Uri uri = request.getUrl();
            String url = uri.toString();
            if (url.equals(HOME) || url.startsWith(HOME + "#")) return false;
            String host = uri.getHost();
            String scheme = uri.getScheme();
            if (request.isForMainFrame() && request.hasGesture() && !request.isRedirect()
                    && "GET".equals(request.getMethod())
                    && ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme))
                    && host != null && !host.isEmpty() && !HOME_HOST.equalsIgnoreCase(host)
                    && uri.getUserInfo() == null) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE));
                } catch (ActivityNotFoundException ignored) {
                    // Keep the player open if the device has no handler for the link.
                }
            }
            return true;
        }
    }
}
