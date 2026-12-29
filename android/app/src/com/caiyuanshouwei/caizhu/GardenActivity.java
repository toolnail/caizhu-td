package com.caiyuanshouwei.caizhu;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.util.Base64;
import android.content.pm.ActivityInfo;
import android.graphics.Rect;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.io.OutputStream;
import org.json.JSONTokener;
import org.json.JSONException;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Built-in game page. WebRTC signaling is used only after a multiplayer action. */
@SuppressWarnings("deprecation")
public final class GardenActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net/caizhu/";
    private static final String PAGE = ORIGIN + "index.html";
    private static final String EXIT = ORIGIN + "save-and-exit";
    private static final String EXPORT = ORIGIN + "save-postcard";
    private static final int CREATE_POSTCARD = 81;
    private byte[] postcard;
    private static final int BASE_COLOR = 0xff322a20;
    private FrameLayout root;
    private WebView game;
    private NearbyGarden nearby;
    private boolean pageReady;
    private int reloads;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        fitDeviceOrientation();
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams attr = getWindow().getAttributes();
            attr.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                    ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(attr);
        }
        root = new FrameLayout(this);
        root.setBackgroundColor(BASE_COLOR);
        setContentView(root);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            int left = 0, top = 0, right = 0, bottom = 0;
            if (Build.VERSION.SDK_INT >= 28) {
                DisplayCutout cut = insets.getDisplayCutout();
                if (cut != null) {
                    left = cut.getSafeInsetLeft();
                    top = cut.getSafeInsetTop();
                    right = cut.getSafeInsetRight();
                    bottom = cut.getSafeInsetBottom();
                }
            }
            if (Build.VERSION.SDK_INT >= 30) {
                top = Math.max(top, insets.getInsets(WindowInsets.Type.captionBar()).top);
            }
            if (left != view.getPaddingLeft() || right != view.getPaddingRight() ||
                    top != view.getPaddingTop() || bottom != view.getPaddingBottom()) {
                view.setPadding(left, top, right, bottom);
            }
            return insets;
        });
        immersive();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::gameBack);
        }
        attachGame();
    }

    @android.annotation.SuppressLint("SetJavaScriptEnabled")
    private void attachGame() {
        pageReady = false;
        root.removeAllViews();
        final WebView web;
        try {
            web = new WebView(this);
        } catch (RuntimeException unavailable) {
            showProblem("需要可用的 Android 系统 WebView 才能打开菜园。\n请启用或更新系统 WebView 后重新打开。");
            return;
        }
        game = web;
        if (nearby != null) nearby.stop();
        nearby = new NearbyGarden(getAssets());
        web.addJavascriptInterface(nearby, "NearbyGarden");
        WebView.setWebContentsDebuggingEnabled(false);
        web.setBackgroundColor(BASE_COLOR);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHorizontalScrollBarEnabled(false);
        web.setVerticalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        web.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setTextZoom(100);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setLoadWithOverviewMode(false);
        settings.setUseWideViewPort(true);
        settings.setDefaultTextEncodingName("UTF-8");
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setBlockNetworkLoads(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setMediaPlaybackRequiresUserGesture(true);
        if (Build.VERSION.SDK_INT >= 29 && Build.VERSION.SDK_INT < 33) {
            settings.setForceDark(WebSettings.FORCE_DARK_OFF);
        }
        web.setWebViewClient(new LocalClient(getApplicationContext()));
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.requestFocus();
        web.loadUrl(PAGE);
    }

    private void showProblem(String text) {
        pageReady = false;
        TextView ui = new TextView(this);
        ui.setText(text);
        ui.setTextSize(18);
        ui.setTextColor(Color.WHITE);
        ui.setGravity(Gravity.CENTER);
        ui.setBackgroundColor(BASE_COLOR);
        root.addView(ui, new FrameLayout.LayoutParams(-1, -1));
    }

    private final class LocalClient extends WebViewClient {
        private final Context context;
        LocalClient(Context context) { this.context = context; }

        private WebResourceResponse missing() {
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null,
                    new ByteArrayInputStream(new byte[0]));
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            String url = request.getUrl().toString();
            if (!request.isForMainFrame() && "GET".equals(request.getMethod())
                    && "https".equals(request.getUrl().getScheme())
                    && "0.peerjs.com".equals(request.getUrl().getHost())) return null;
            if (!"GET".equals(request.getMethod()) || !url.startsWith(ORIGIN)) return missing();
            String name = url.substring(ORIGIN.length());
            boolean html = "index.html".equals(name);
            if (!html && !"baby0.webp".equals(name)) return missing();
            try {
                InputStream stream = context.getAssets().open("game/" + name);
                Map<String, String> headers = new HashMap<>();
                headers.put("Cache-Control", html ? "no-store" : "private, max-age=3600");
                headers.put("X-Content-Type-Options", "nosniff");
                if (html) {
                    headers.put("Content-Security-Policy",
                            "default-src 'none'; img-src 'self' data: blob:; style-src 'unsafe-inline'; " +
                            "script-src 'unsafe-inline'; connect-src wss://0.peerjs.com https://0.peerjs.com; " +
                            "base-uri 'none'; form-action 'none'");
                }
                return new WebResourceResponse(html ? "text/html" : "image/webp", html ? "UTF-8" : null,
                        200, "OK", headers, stream);
            } catch (IOException problem) {
                return missing();
            }
        }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            // Accept only the two actions of the built-in top-level page.
            if (request.isForMainFrame() && PAGE.equals(view.getUrl()) && view == game) {
                String url = request.getUrl().toString();
                if (EXIT.equals(url)) finish();
                else if (EXPORT.equals(url) && pageReady && postcard == null) savePostcard(view);
            }
            return true;
        }

        @Override public void onPageFinished(WebView view, String url) {
            if (view == game && PAGE.equals(url)) pageReady = true;
        }

        @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request.isForMainFrame() && view == game) {
                showProblem("菜园暂时打不开，请更新 Android 系统 WebView 后重试。");
            }
        }

        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            if (view != game) return true;
            if (nearby != null) nearby.stop();
            root.removeView(view);
            game = null;
            pageReady = false;
            view.destroy();
            if (!isFinishing() && !isDestroyed() && reloads++ == 0) {
                root.post(() -> { if (!isFinishing() && !isDestroyed()) attachGame(); });
            } else if (!isFinishing()) {
                showProblem("菜园没有成功加载，请重启游戏或更新 Android 系统 WebView。");
            }
            return true;
        }
    }

    // Pull a single rendered JPEG. The OS picker decides the destination,
    // so the game never needs storage permission or a page-supplied path.
    private void savePostcard(WebView web) {
        web.evaluateJavascript("window.gardenTakePostcard()", answer -> {
            if (web != game || isFinishing() || isDestroyed() || postcard != null) return;
            try {
                if (answer == null || answer.length() > 3500000) throw new IOException();
                Object result = new JSONTokener(answer).nextValue();
                if (!(result instanceof String)) throw new IOException();
                byte[] data = Base64.decode((String) result, Base64.NO_WRAP);
                BitmapFactory.Options info = new BitmapFactory.Options();
                info.inJustDecodeBounds = true;
                BitmapFactory.decodeByteArray(data, 0, data.length, info);
                if (!"image/jpeg".equals(info.outMimeType) || info.outWidth != 1600 || info.outHeight != 1000) {
                    throw new IOException();
                }
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("image/jpeg");
                intent.putExtra(Intent.EXTRA_TITLE, "双桥游记-" + System.currentTimeMillis() + ".jpg");
                postcard = data;
                startActivityForResult(intent, CREATE_POSTCARD);
            } catch (RuntimeException | IOException | JSONException error) {
                postcard = null;
                Toast.makeText(this, "无法保存合照，可截屏留念", Toast.LENGTH_SHORT).show();
            }
        });
    }

    @Override protected void onActivityResult(int request, int result, Intent choice) {
        super.onActivityResult(request, result, choice);
        if (request != CREATE_POSTCARD) return;
        final byte[] image = postcard;
        postcard = null;
        if (result != RESULT_OK || image == null || choice == null) return;
        final Uri dest = choice.getData();
        if (dest == null || !"content".equals(dest.getScheme())) return;
        new Thread(() -> {
            try (OutputStream stream = getContentResolver().openOutputStream(dest, "wt")) {
                if (stream == null) throw new IOException();
                stream.write(image);
            } catch (RuntimeException | IOException error) {
                runOnUiThread(() -> Toast.makeText(this, "未能保存，请换一个位置再试", Toast.LENGTH_SHORT).show());
                return;
            }
            runOnUiThread(() -> Toast.makeText(this, "合照已保存", Toast.LENGTH_SHORT).show());
        }, "garden-postcard").start();
    }

    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controller.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |
                    View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                    View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }
    }

    private void gameBack() {
        if (!pageReady || game == null) { finish(); return; }
        game.evaluateJavascript("window.gardenBack ? window.gardenBack() : false", answer -> {
            if (!"true".equals(answer) && !isFinishing()) finish();
        });
    }

    @Override public void onBackPressed() { gameBack(); }

    // Honor the whole window on tablets and unfolded screens. Android can otherwise
    // constrain a landscape-only game to part of a fixed portrait display.
    private void fitDeviceOrientation() {
        boolean wide = getResources().getConfiguration().smallestScreenWidthDp >= 600;
        if (Build.VERSION.SDK_INT >= 30) {
            Rect bounds = getWindowManager().getMaximumWindowMetrics().getBounds();
            float density = getResources().getDisplayMetrics().density;
            wide = Math.min(bounds.width(), bounds.height()) >= 600f * density;
        }
        int orientation = wide || isInMultiWindowMode()
                ? ActivityInfo.SCREEN_ORIENTATION_FULL_USER
                : ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE;
        if (getRequestedOrientation() != orientation) setRequestedOrientation(orientation);
    }

    @Override public void onConfigurationChanged(Configuration config) {
        super.onConfigurationChanged(config);
        fitDeviceOrientation();
        if (root == null) return;
        root.requestApplyInsets();
        immersive();
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }

    @Override protected void onPause() {
        if (game != null) {
            if (pageReady) game.evaluateJavascript("window.gardenSuspend && window.gardenSuspend()", null);
            game.onPause();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (game != null) {
            game.onResume();
            if (pageReady) game.evaluateJavascript("window.gardenResume && window.gardenResume()", null);
        }
        immersive();
    }

    @Override protected void onDestroy() {
        if (nearby != null) nearby.stop();
        if (game != null) {
            root.removeView(game);
            game.destroy();
            game = null;
        }
        super.onDestroy();
    }
}
