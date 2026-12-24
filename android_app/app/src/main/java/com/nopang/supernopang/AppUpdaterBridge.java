package com.nopang.supernopang;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * JavaScript <-> Android native auto-updater bridge exposed as window.NopangUpdater.
 * Checks GitHub Releases (tradergod/SuperNopang), streams APK to disk with live progress,
 * and invokes native Android PackageInstaller via ApkInstaller + ApkFileProvider.
 */
public class AppUpdaterBridge {
    private static final String REPO_OWNER = "tradergod";
    private static final String REPO_NAME = "SuperNopang";
    private static final String LATEST_RELEASE_API =
            "https://api.github.com/repos/" + REPO_OWNER + "/" + REPO_NAME + "/releases/latest";

    private final Activity activity;
    private final WebView webView;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private volatile boolean isChecking = false;
    private volatile boolean isDownloading = false;
    private volatile String pendingApkFileName = null;
    private volatile boolean waitingForInstallPermission = false;
    private volatile boolean destroyed = false;

    public AppUpdaterBridge(Activity activity, WebView webView) {
        this.activity = activity;
        this.webView = webView;
    }

    @JavascriptInterface
    public String getAppVersion() {
        try {
            PackageInfo pi = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0);
            if (pi != null && pi.versionName != null && !pi.versionName.isEmpty()) {
                return pi.versionName;
            }
        } catch (Exception ignored) {
        }
        return "1.2.0";
    }

    @JavascriptInterface
    public boolean isNativeAndroid() {
        return true;
    }

    @JavascriptInterface
    public void checkForUpdate(final boolean silent) {
        if (isChecking) return;
        isChecking = true;
        executor.execute(() -> {
            JSONObject ev = new JSONObject();
            try {
                ev.put("type", "check_result");
                ev.put("silent", silent);
                String currentVer = getAppVersion();
                ev.put("currentVersion", currentVer);

                HttpURLConnection conn = openConnectionWithRedirects(LATEST_RELEASE_API, 12000, true);
                int code = conn.getResponseCode();
                if (code < 200 || code >= 300) {
                    ev.put("success", false);
                    ev.put("error", "GitHub API HTTP " + code);
                    emitToJs(ev);
                    return;
                }

                StringBuilder sb = new StringBuilder();
                try (BufferedReader br = new BufferedReader(
                        new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = br.readLine()) != null) {
                        sb.append(line);
                    }
                }
                conn.disconnect();

                JSONObject rel = new JSONObject(sb.toString());
                String tagName = rel.optString("tag_name", "");
                String releaseName = rel.optString("name", tagName);
                String body = rel.optString("body", "최신 버전 업데이트가 출시되었습니다.");
                String htmlUrl = rel.optString("html_url", "https://github.com/" + REPO_OWNER + "/" + REPO_NAME + "/releases");

                String apkName = "";
                String apkUrl = "";
                long apkSize = 0;
                JSONArray assets = rel.optJSONArray("assets");
                if (assets != null) {
                    for (int i = 0; i < assets.length(); i++) {
                        JSONObject a = assets.optJSONObject(i);
                        if (a == null) continue;
                        String n = a.optString("name", "");
                        if (n.toLowerCase().endsWith(".apk")) {
                            apkName = n;
                            apkUrl = a.optString("browser_download_url", "");
                            apkSize = a.optLong("size", 0);
                            break;
                        }
                    }
                }

                boolean updateAvailable = !tagName.isEmpty() && !apkUrl.isEmpty()
                        && compareSemVer(currentVer, tagName) < 0;

                ev.put("success", true);
                ev.put("updateAvailable", updateAvailable);
                ev.put("tagName", tagName);
                ev.put("releaseName", releaseName);
                ev.put("releaseNotes", body.length() > 420 ? body.substring(0, 420) + "..." : body);
                ev.put("htmlUrl", htmlUrl);
                ev.put("apkFileName", apkName);
                ev.put("apkDownloadUrl", apkUrl);
                ev.put("apkSizeBytes", apkSize);
                emitToJs(ev);
            } catch (Exception e) {
                try {
                    ev.put("success", false);
                    ev.put("error", "네트워크 오류: " + e.getMessage());
                    emitToJs(ev);
                } catch (Exception ignored) {
                }
            } finally {
                isChecking = false;
            }
        });
    }

    @JavascriptInterface
    public void downloadAndInstall(final String downloadUrl, final String rawFileName, final long expectedSize) {
        if (isDownloading || downloadUrl == null || downloadUrl.isEmpty()) return;
        isDownloading = true;
        executor.execute(() -> {
            try {
                String safeName = sanitizeApkFileName(rawFileName);
                File dir = ApkInstaller.getUpdateDirectory(activity);
                File target = new File(dir, safeName);
                if (target.exists()) {
                    target.delete();
                }

                HttpURLConnection conn = openConnectionWithRedirects(downloadUrl, 20000, false);
                int code = conn.getResponseCode();
                if (code < 200 || code >= 300) {
                    isDownloading = false;
                    emitInstallStatus(false, "다운로드 실패 (HTTP " + code + ")", false);
                    return;
                }

                long total = conn.getContentLengthLong();
                if (total <= 0) total = expectedSize;

                long downloaded = 0;
                long lastEmitMs = 0;
                byte[] buf = new byte[16384];
                try (InputStream in = new BufferedInputStream(conn.getInputStream());
                     FileOutputStream out = new FileOutputStream(target)) {
                    int read;
                    while ((read = in.read(buf)) != -1) {
                        out.write(buf, 0, read);
                        downloaded += read;
                        long now = System.currentTimeMillis();
                        if (now - lastEmitMs >= 50) {
                            lastEmitMs = now;
                            emitProgress(downloaded, total, false);
                        }
                    }
                    out.flush();
                }
                conn.disconnect();

                pendingApkFileName = safeName;
                final long finalBytes = downloaded;
                // Wait for WebView to execute 100% progress update AND finish CSS bar animation before opening installer popup!
                emitDownloadCompleteAndInstall(finalBytes, safeName);
            } catch (Exception e) {
                isDownloading = false;
                emitInstallStatus(false, "다운로드/설치 오류: " + e.getMessage(), false);
            }
        });
    }

    private void emitDownloadCompleteAndInstall(final long totalBytes, final String safeName) {
        if (destroyed || activity.isFinishing() || activity.isDestroyed()) {
            isDownloading = false;
            return;
        }
        try {
            JSONObject ev = new JSONObject();
            ev.put("type", "download_progress");
            ev.put("downloadedBytes", totalBytes);
            ev.put("totalBytes", totalBytes);
            ev.put("progress", 1.0);
            ev.put("completed", true);
            final String js = "if(window.onNopangUpdateEvent){window.onNopangUpdateEvent(" + ev.toString() + ");}";
            activity.runOnUiThread(() -> {
                if (destroyed || activity.isFinishing() || activity.isDestroyed()) {
                    isDownloading = false;
                    return;
                }
                try {
                    webView.evaluateJavascript(js, ignored -> {
                        if (destroyed || activity.isFinishing() || activity.isDestroyed()) {
                            isDownloading = false;
                            return;
                        }
                        // Allow CSS width transition (120ms) + paint frames to reach 100% visually before launching system popup
                        webView.postDelayed(() -> launchPendingInstall(safeName), 280);
                    });
                } catch (Exception e) {
                    webView.postDelayed(() -> launchPendingInstall(safeName), 280);
                }
            });
        } catch (Exception e) {
            isDownloading = false;
            emitInstallStatus(false, "다운로드 완료 처리 오류: " + e.getMessage(), false);
        }
    }

    private void launchPendingInstall(final String safeName) {
        try {
            if (destroyed || activity.isFinishing() || activity.isDestroyed()) return;
            String res = ApkInstaller.installApk(activity, safeName);
            if ("OK".equals(res)) {
                waitingForInstallPermission = false;
                emitInstallStatus(true, "Android 설치 화면이 열렸습니다. '업데이트'를 눌러 완료하세요!", false);
            } else if ("NEED_PERMISSION".equals(res)) {
                waitingForInstallPermission = true;
                emitInstallStatus(false, "이 앱의 '출처를 알 수 없는 앱 설치' 권한을 허용한 뒤 돌아오면 설치가 진행됩니다.", true);
            } else {
                emitInstallStatus(false, "설치 실행 오류: " + res, false);
            }
        } catch (Exception e) {
            emitInstallStatus(false, "설치 실행 오류: " + e.getMessage(), false);
        } finally {
            isDownloading = false;
        }
    }

    @JavascriptInterface
    public void retryInstall() {
        if (pendingApkFileName == null || pendingApkFileName.isEmpty()) {
            emitInstallStatus(false, "다운로드된 APK가 없습니다. 다시 다운로드를 눌러주세요.", false);
            return;
        }
        String res = ApkInstaller.installApk(activity, pendingApkFileName);
        if ("OK".equals(res)) {
            waitingForInstallPermission = false;
            emitInstallStatus(true, "Android 설치 화면이 열렸습니다. '업데이트'를 눌러 완료하세요!", false);
        } else if ("NEED_PERMISSION".equals(res)) {
            waitingForInstallPermission = true;
            emitInstallStatus(false, "설정에서 '이 출처 허용'을 켜고 다시 시도해 주세요.", true);
        } else {
            emitInstallStatus(false, "설치 실행 오류: " + res, false);
        }
    }

    @JavascriptInterface
    public void openExternalUrl(final String url) {
        if (url == null || url.isEmpty()) return;
        activity.runOnUiThread(() -> {
            try {
                Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(i);
            } catch (Exception ignored) {
            }
        });
    }

    public void onActivityResumed() {
        if (destroyed) return;
        if (waitingForInstallPermission && pendingApkFileName != null && ApkInstaller.canInstallPackages(activity)) {
            waitingForInstallPermission = false;
            retryInstall();
        }
    }

    public void shutdown() {
        destroyed = true;
        executor.shutdownNow();
    }

    private HttpURLConnection openConnectionWithRedirects(String urlStr, int timeoutMs, boolean isApi) throws Exception {
        String current = urlStr;
        for (int hops = 0; hops < 8; hops++) {
            HttpURLConnection conn = (HttpURLConnection) new URL(current).openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(timeoutMs);
            conn.setReadTimeout(timeoutMs);
            conn.setRequestProperty("User-Agent", "SuperNopang-Android-Updater");
            if (isApi) {
                conn.setRequestProperty("Accept", "application/vnd.github+json");
            } else {
                conn.setRequestProperty("Accept-Encoding", "identity");
            }
            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_MOVED_PERM
                    || code == HttpURLConnection.HTTP_MOVED_TEMP
                    || code == HttpURLConnection.HTTP_SEE_OTHER
                    || code == 307 || code == 308) {
                String loc = conn.getHeaderField("Location");
                conn.disconnect();
                if (loc == null || loc.isEmpty()) throw new Exception("Empty redirect Location");
                current = new URL(new URL(current), loc).toString();
                continue;
            }
            return conn;
        }
        throw new Exception("Too many HTTP redirects");
    }

    private String sanitizeApkFileName(String name) {
        if (name == null || name.trim().isEmpty()) return "SuperNopang-update.apk";
        String cleaned = name.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (!cleaned.toLowerCase().endsWith(".apk")) cleaned += ".apk";
        return cleaned;
    }

    public static int compareSemVer(String a, String b) {
        int[] va = parseSemVer(a);
        int[] vb = parseSemVer(b);
        for (int i = 0; i < 3; i++) {
            if (va[i] != vb[i]) return Integer.compare(va[i], vb[i]);
        }
        return 0;
    }

    private static int[] parseSemVer(String v) {
        int[] res = new int[]{0, 0, 0};
        if (v == null) return res;
        String s = v.trim();
        if (s.startsWith("v") || s.startsWith("V")) s = s.substring(1);
        int dash = s.indexOf('-');
        if (dash >= 0) s = s.substring(0, dash);
        int plus = s.indexOf('+');
        if (plus >= 0) s = s.substring(0, plus);
        String[] parts = s.split("\\.");
        for (int i = 0; i < Math.min(3, parts.length); i++) {
            try {
                res[i] = Integer.parseInt(parts[i]);
            } catch (NumberFormatException ignored) {
            }
        }
        return res;
    }

    private void emitProgress(long downloaded, long total, boolean completed) {
        try {
            JSONObject ev = new JSONObject();
            ev.put("type", "download_progress");
            ev.put("downloadedBytes", downloaded);
            ev.put("totalBytes", total);
            double ratio = completed ? 1.0 : (total > 0 ? Math.min(0.99, (double) downloaded / (double) total) : 0.0);
            ev.put("progress", ratio);
            ev.put("completed", completed);
            emitToJs(ev);
        } catch (Exception ignored) {
        }
    }

    private void emitInstallStatus(boolean ok, String message, boolean needPermission) {
        try {
            JSONObject ev = new JSONObject();
            ev.put("type", "install_status");
            ev.put("ok", ok);
            ev.put("message", message);
            ev.put("needPermission", needPermission);
            emitToJs(ev);
        } catch (Exception ignored) {
        }
    }

    private void emitToJs(final JSONObject payload) {
        if (destroyed || activity.isFinishing() || activity.isDestroyed()) return;
        final String js = "if(window.onNopangUpdateEvent){window.onNopangUpdateEvent(" + payload.toString() + ");}";
        activity.runOnUiThread(() -> {
            if (destroyed || activity.isFinishing() || activity.isDestroyed()) return;
            try {
                webView.evaluateJavascript(js, null);
            } catch (Exception ignored) {
            }
        });
    }
}
