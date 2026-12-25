package com.dsh.xbgd;

import android.app.Activity;
import android.app.DownloadManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

public class MainActivity extends Activity {
    private WebView wv;
    private SharedPreferences prefs;
    private boolean autoStarted = false;
    private volatile long appDlId = -1;
    private volatile boolean appDlCancel = false;
    private String[] dataUrls = new String[0];
    private String[] appUpdateUrls = new String[0];

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        prefs = getSharedPreferences("xbgd", MODE_PRIVATE);
        loadUpdateConfig();
        cleanOldApks();
        prefs.edit().remove("url").apply();
        pruneOldUpdate();

        Window win = getWindow();
        win.setStatusBarColor(Color.parseColor("#e9f8ef"));
        int uiFlags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (Build.VERSION.SDK_INT >= 26) uiFlags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        win.getDecorView().setSystemUiVisibility(uiFlags);
        win.setNavigationBarColor(Color.parseColor("#ffffff"));

        wv = new WebView(this);
        wv.setBackgroundColor(Color.parseColor("#f6f3ea"));
        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setTextZoom(100);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);

        wv.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                return intercept(req.getUrl());
            }
            @Override
            public void onPageFinished(WebView v, String url) {
                if (!autoStarted) {
                    autoStarted = true;
                    wv.postDelayed(new Runnable() {
                        public void run() {
                            if (prefs.getBoolean("auto", true)) {
                                doCheck(false);
                                checkAppUpdate(false);
                            }
                        }
                    }, 800);
                }
            }
        });
        wv.addJavascriptInterface(new Bridge(), "Android");
        wv.loadUrl("https://appassets/index.html");
        setContentView(wv);
    }

    private InputStream openFile(String path) throws IOException {
        File base = new File(getFilesDir(), "update");
        File f = new File(base, path);
        if (f.isFile()) {
            String bp = base.getCanonicalPath();
            if (f.getCanonicalPath().startsWith(bp + File.separator)) {
                return new FileInputStream(f);
            }
        }
        try { return getAssets().open(path); } catch (IOException e) { return null; }
    }

    private static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }

    private WebResourceResponse intercept(Uri uri) {
        if (uri == null || !"appassets".equals(uri.getHost())) return null;
        String path = uri.getPath();
        if (path == null || path.equals("/") || path.isEmpty()) path = "/index.html";
        if (path.startsWith("/")) path = path.substring(1);
        try {
            InputStream in = openFile(path);
            if (in == null) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                        new ByteArrayInputStream("Not Found".getBytes("utf-8")));
            }
            String m = mime(path);
            return new WebResourceResponse(m, m.startsWith("image/") ? null : "utf-8", in);
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "utf-8", 500, "Error", null,
                    new ByteArrayInputStream("Error".getBytes()));
        }
    }

    private void deleteTree(File f) {
        if (f == null || !f.exists()) return;
        if (f.isDirectory()) {
            File[] cs = f.listFiles();
            if (cs != null) for (File c : cs) deleteTree(c);
        }
        f.delete();
    }

    private void installZip(File zip) throws Exception {
        File base = new File(getFilesDir(), "update");
        File tmp = new File(getFilesDir(), "update_new");
        deleteTree(tmp);
        tmp.mkdirs();
        ZipInputStream z = new ZipInputStream(new FileInputStream(zip));
        ZipEntry e;
        String basePath = tmp.getCanonicalPath();
        byte[] buf = new byte[8192];
        int count = 0;
        while ((e = z.getNextEntry()) != null) {
            String name = e.getName();
            if (e.isDirectory() || name.startsWith("__MACOSX") || name.endsWith("/")) continue;
            File f = new File(tmp, name);
            if (!f.getCanonicalPath().startsWith(basePath + File.separator)) continue;
            f.getParentFile().mkdirs();
            FileOutputStream fo = new FileOutputStream(f);
            int n;
            while ((n = z.read(buf)) > 0) fo.write(buf, 0, n);
            fo.close();
            count++;
        }
        z.close();
        if (!new File(tmp, "data.json").isFile() || count < 1) {
            deleteTree(tmp);
            throw new IOException("包里没有 data.json");
        }
        deleteTree(base);
        if (!tmp.renameTo(base)) {
            copyTree(tmp, base);
            deleteTree(tmp);
        }
    }

    private void copyTree(File src, File dst) throws IOException {
        dst.mkdirs();
        File[] cs = src.listFiles();
        if (cs == null) return;
        for (File c : cs) {
            File t = new File(dst, c.getName());
            if (c.isDirectory()) copyTree(c, t);
            else {
                FileInputStream in = new FileInputStream(c);
                FileOutputStream out = new FileOutputStream(t);
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                in.close();
                out.close();
            }
        }
    }

    private String assetVer() {
        try {
            InputStream in = getAssets().open("data.json");
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
            in.close();
            JSONObject j = new JSONObject(new String(b.toByteArray(), "UTF-8"));
            return j.optString("ver", "");
        } catch (Exception e) { return ""; }
    }

    private String updateVer() {
        try {
            File f = new File(new File(getFilesDir(), "update"), "data.json");
            if (!f.isFile()) return "";
            FileInputStream in = new FileInputStream(f);
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
            in.close();
            JSONObject j = new JSONObject(new String(b.toByteArray(), "UTF-8"));
            return j.optString("ver", "");
        } catch (Exception e) { return ""; }
    }

    private void pruneOldUpdate() {
        try {
            String asset = assetVer();
            String upd = updateVer();
            if (!upd.isEmpty() && !asset.isEmpty() && upd.compareTo(asset) < 0) {
                deleteTree(new File(getFilesDir(), "update"));
            }
        } catch (Exception e) { }
    }

    private String localVer() {
        try {
            InputStream in = openFile("data.json");
            if (in == null) return "";
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
            in.close();
            JSONObject j = new JSONObject(new String(b.toByteArray(), "UTF-8"));
            return j.optString("ver", "");
        } catch (Exception e) { return ""; }
    }

    private String fetchText(String urlStr) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(urlStr).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setInstanceFollowRedirects(true);
        c.setRequestProperty("User-Agent", "curl/8.5.0");
        int code = c.getResponseCode();
        if (code != 200) throw new IOException("HTTP " + code);
        InputStream in = c.getInputStream();
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        int n;
        while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
        in.close();
        c.disconnect();
        return new String(b.toByteArray(), "UTF-8");
    }

    private File downloadFile(String urlStr) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(urlStr).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(30000);
        c.setInstanceFollowRedirects(true);
        c.setRequestProperty("User-Agent", "curl/8.5.0");
        int code = c.getResponseCode();
        if (code != 200) throw new IOException("HTTP " + code);
        File tmp = new File(getCacheDir(), "upd.zip");
        InputStream in = c.getInputStream();
        FileOutputStream out = new FileOutputStream(tmp);
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        out.close();
        in.close();
        c.disconnect();
        return tmp;
    }

    private String zipVer(File zip) {
        try {
            ZipInputStream z = new ZipInputStream(new FileInputStream(zip));
            ZipEntry e;
            int n;
            while ((e = z.getNextEntry()) != null) {
                String nm = e.getName();
                if (nm.equals("data.json") || nm.endsWith("/data.json")) {
                    ByteArrayOutputStream b = new ByteArrayOutputStream();
                    byte[] buf = new byte[4096];
                    while ((n = z.read(buf)) > 0) b.write(buf, 0, n);
                    z.close();
                    JSONObject j = new JSONObject(new String(b.toByteArray(), "UTF-8"));
                    return j.optString("ver", "");
                }
            }
            z.close();
        } catch (Exception ex) { }
        return null;
    }

    private static String jsStr(String s) {
        try { return JSONObject.quote(s == null ? "" : s); } catch (Exception e) { return "\"\""; }
    }

    private void emit(final String type, final String msg) {
        runOnUiThread(new Runnable() {
            public void run() {
                wv.evaluateJavascript("window.__onUpdate && window.__onUpdate("
                        + jsStr(type) + "," + jsStr(msg) + ")", null);
            }
        });
    }

    private void loadUpdateConfig() {
        try {
            InputStream in = getAssets().open("app_config.json");
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
            in.close();
            JSONObject j = new JSONObject(new String(b.toByteArray(), "UTF-8"));
            JSONArray arr = j.optJSONArray("data_urls");
            if (arr != null) {
                java.util.List<String> list = new java.util.ArrayList<String>();
                for (int i = 0; i < arr.length(); i++) {
                    String s2 = arr.optString(i, "");
                    if (!s2.isEmpty()) list.add(s2);
                }
                dataUrls = list.toArray(new String[0]);
            }
            JSONArray au = j.optJSONArray("app_update_urls");
            if (au != null) {
                java.util.List<String> al = new java.util.ArrayList<String>();
                for (int i = 0; i < au.length(); i++) {
                    String s3 = au.optString(i, "");
                    if (!s3.isEmpty()) al.add(s3);
                }
                appUpdateUrls = al.toArray(new String[0]);
            } else {
                String single = j.optString("app_update_url", "");
                if (!single.isEmpty()) appUpdateUrls = new String[]{single};
            }
        } catch (Exception e) { }
    }

    private void doCheck(final boolean manual) {
        if (dataUrls.length == 0) {
            if (manual) emit("error", "没有配置图鉴更新地址");
            return;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < dataUrls.length; i++) {
            if (i > 0) sb.append('\n');
            sb.append(dataUrls[i]);
        }
        final String[] urls = sb.toString().split("[\\s,]+");
        new Thread(new Runnable() {
            public void run() {
                String lastErr = null;
                for (int i = 0; i < urls.length; i++) {
                    String u = urls[i].trim();
                    if (u.isEmpty()) continue;
                    try {
                        String local = localVer();
                        String zipUrl = u;
                        String remoteVer = "";
                        if (u.endsWith(".json")) {
                            String body = fetchText(u);
                            JSONObject j = new JSONObject(body);
                            remoteVer = j.optString("ver", "");
                            zipUrl = j.optString("zip", "");
                            if (zipUrl.isEmpty()) throw new IOException("更新文件里没有 zip 地址");
                            if (!remoteVer.isEmpty() && remoteVer.equals(local)) {
                                emit("uptodate", "已是最新版本 v" + local);
                                return;
                            }
                        }
                        File tmp = downloadFile(zipUrl);
                        String zver = zipVer(tmp);
                        if (zver == null) { tmp.delete(); throw new IOException("更新包不对（不是 zip）"); }
                        if (zver.equals(local)) {
                            tmp.delete();
                            emit("uptodate", "已是最新版本 v" + local);
                            return;
                        }
                        installZip(tmp);
                        tmp.delete();
                        String now = localVer();
                        emit("updated", "已更新到 v" + (now.isEmpty() ? (zver != null ? zver : remoteVer) : now));
                        return;
                    } catch (Exception e) {
                        lastErr = e.getMessage();
                    }
                }
                if (manual) emit("error", lastErr == null ? "没有可用地址" : lastErr);
            }
        }).start();
    }

    private String appVerName() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; }
        catch (Exception e) { return ""; }
    }

    private int appVerCode() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; }
        catch (Exception e) { return 0; }
    }

    private void saveShareImage(String dataUrl, String name) {
        try {
            String b64 = dataUrl;
            int c = b64.indexOf(",");
            if (c >= 0) b64 = b64.substring(c + 1);
            byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Images.Media.DISPLAY_NAME, "xbgd_" + System.currentTimeMillis() + ".jpg");
                cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                cv.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/星布谷Wiki");
                Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                if (uri == null) { toastJs("保存失败"); return; }
                OutputStream os = getContentResolver().openOutputStream(uri);
                os.write(bytes);
                os.close();
                toastJs("已保存到相册");
            } else {
                File dir = getExternalFilesDir(Environment.DIRECTORY_PICTURES);
                File f = new File(dir, "xbgd_" + System.currentTimeMillis() + ".jpg");
                FileOutputStream fo = new FileOutputStream(f);
                fo.write(bytes);
                fo.close();
                toastJs("已保存：" + f.getAbsolutePath());
            }
        } catch (Exception e) { toastJs("保存失败：" + e.getMessage()); }
    }

    private void toastJs(final String msg) {
        runOnUiThread(new Runnable() {
            public void run() {
                wv.evaluateJavascript("window.toast&&window.toast(" + jsStr(msg) + ")", null);
            }
        });
    }

    private void appCheckResult(final String js) {
        runOnUiThread(new Runnable() {
            public void run() { wv.evaluateJavascript(js, null); }
        });
    }

    private void checkAppUpdate(final boolean manual) {
        if (appUpdateUrls.length == 0) {
            if (manual) appCheckResult("window.__onAppUpdate&&window.__onAppUpdate('error','没有配置软件更新地址')");
            return;
        }
        final String[] urls = appUpdateUrls;
        new Thread(new Runnable() {
            public void run() {
                int bestCode = -1;
                String bestVer = "", bestUrlsJson = "", bestNote = "";
                String lastErr = null;
                for (int i = 0; i < urls.length; i++) {
                    String u = urls[i];
                    if (u == null || u.isEmpty()) continue;
                    try {
                        String body = fetchText(u);
                        JSONObject j = new JSONObject(body);
                        int code = j.optInt("code", 0);
                        if (code > bestCode) {
                            bestCode = code;
                            bestVer = j.optString("ver", "");
                            bestNote = j.optString("note", "");
                            JSONArray ua = j.optJSONArray("urls");
                            if (ua != null) {
                                JSONArray clean = new JSONArray();
                                for (int k = 0; k < ua.length(); k++) {
                                    String vv = ua.optString(k, "");
                                    if (!vv.isEmpty()) clean.put(vv);
                                }
                                bestUrlsJson = clean.toString();
                            } else {
                                String one = j.optString("url", "");
                                if (!one.isEmpty()) {
                                    JSONArray oneArr = new JSONArray();
                                    oneArr.put(one);
                                    bestUrlsJson = oneArr.toString();
                                } else {
                                    bestUrlsJson = "[]";
                                }
                            }
                        }
                    } catch (Exception e) {
                        lastErr = e.getMessage();
                    }
                }
                if (bestCode < 0) {
                    if (manual) appCheckResult("window.__onAppUpdate&&window.__onAppUpdate('error'," + jsStr(lastErr == null ? "无法连接" : lastErr) + ")");
                    return;
                }
                if (bestCode <= appVerCode()) {
                    if (manual) appCheckResult("window.__onAppUpdate&&window.__onAppUpdate('latest'," + jsStr(bestVer) + ")");
                    return;
                }
                if (!manual && bestVer.equals(prefs.getString("app_prompt", ""))) return;
                appCheckResult("window.__onAppUpdate&&window.__onAppUpdate('found'," + jsStr(bestVer) + "," + jsStr(bestUrlsJson) + "," + jsStr(bestNote) + ")");
            }
        }).start();
    }

    private void cleanOldApks() {
        try {
            File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            if (dir != null) {
                File[] fs = dir.listFiles();
                if (fs != null) {
                    for (File f : fs) {
                        String nm = f.getName();
                        if (nm.startsWith("xbgd-update-") && nm.endsWith(".apk")) f.delete();
                    }
                }
            }
        } catch (Exception e) { }
    }

    private boolean looksLikeApk(Uri uri) {
        try {
            InputStream in = getContentResolver().openInputStream(uri);
            if (in == null) return false;
            int a = in.read();
            int b = in.read();
            in.close();
            return a == 'P' && b == 'K';
        } catch (Exception e) { return false; }
    }

    private void appProgress(final int pct, final long got, final long total) {
        runOnUiThread(new Runnable() {
            public void run() {
                wv.evaluateJavascript("window.__onAppDownloadProgress&&window.__onAppDownloadProgress(" + pct + "," + got + "," + total + ")", null);
            }
        });
    }

    private void appDlDone(final boolean ok, final String msg) {
        runOnUiThread(new Runnable() {
            public void run() {
                wv.evaluateJavascript("window.__onAppDownloadDone&&window.__onAppDownloadDone(" + ok + "," + jsStr(msg) + ")", null);
            }
        });
    }

    private void installApkUri(Uri uri) {
        Intent i = new Intent(Intent.ACTION_VIEW);
        i.setDataAndType(uri, "application/vnd.android.package-archive");
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        try { startActivity(i); } catch (Exception e) { toastJs("无法打开安装界面"); }
    }

    private String[] parseUrlList(String s) {
        if (s == null) return new String[0];
        String t = s.trim();
        if (t.startsWith("[")) {
            try {
                JSONArray a = new JSONArray(t);
                java.util.List<String> l = new java.util.ArrayList<String>();
                for (int i = 0; i < a.length(); i++) {
                    String v = a.optString(i, "");
                    if (!v.isEmpty()) l.add(v);
                }
                return l.toArray(new String[0]);
            } catch (Exception e) { }
        }
        if (t.isEmpty()) return new String[0];
        return new String[]{t};
    }

    private void startAppDownload(final String urlsJson, final String ver) {
        try {
            if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
                toastJs("请先允许安装未知来源的应用，然后再点一次更新");
                Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()));
                try { startActivity(i); } catch (Exception e) {}
                return;
            }
            final String[] urls = parseUrlList(urlsJson);
            if (urls.length == 0) { appDlDone(false, "没有可用的下载地址"); return; }
            if (urls.length > 1) toastJs("共有 " + urls.length + " 个下载源，失败会自动换");
            tryDownload(urls, 0, ver);
        } catch (Exception e) {
            toastJs("下载失败：" + e.getMessage());
        }
    }

    private void tryDownload(final String[] urls, final int idx, final String ver) {
        if (appDlCancel) return;
        if (idx >= urls.length) { appDlDone(false, "所有下载地址都失败了"); return; }
        try {
            cleanOldApks();
            final DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            if (dm == null) { toastJs("下载管理器不可用"); return; }
            DownloadManager.Request req = new DownloadManager.Request(Uri.parse(urls[idx]));
            req.addRequestHeader("User-Agent", "curl/8.5.0");
            req.setTitle("星布谷Wiki 更新");
            req.setDescription("v" + ver);
            req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            req.setDestinationInExternalFilesDir(this, Environment.DIRECTORY_DOWNLOADS, "xbgd-update-v" + ver + ".apk");
            req.setMimeType("application/vnd.android.package-archive");
            final long id = dm.enqueue(req);
            appDlId = id;
            appDlCancel = false;
            toastJs(idx == 0 ? "开始下载新版本…" : "换一个下载源重试…");
            new Thread(new Runnable() {
                public void run() {
                    long start = System.currentTimeMillis();
                    while (System.currentTimeMillis() - start < 15 * 60 * 1000 && !appDlCancel) {
                        DownloadManager.Query q = new DownloadManager.Query();
                        q.setFilterById(id);
                        Cursor c = dm.query(q);
                        if (c != null && c.moveToFirst()) {
                            int st = c.getInt(c.getColumnIndex(DownloadManager.COLUMN_STATUS));
                            long got = c.getLong(c.getColumnIndex(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR));
                            long tot = c.getLong(c.getColumnIndex(DownloadManager.COLUMN_TOTAL_SIZE_BYTES));
                            c.close();
                            if (st == DownloadManager.STATUS_SUCCESSFUL) {
                                appProgress(100, got, tot);
                                Uri uri = dm.getUriForDownloadedFile(id);
                                if (uri != null && looksLikeApk(uri)) {
                                    appDlDone(true, "下载完成，正在打开安装界面");
                                    installApkUri(uri);
                                } else {
                                    try { dm.remove(id); } catch (Exception ex) {}
                                    cleanOldApks();
                                    tryDownload(urls, idx + 1, ver);
                                }
                                return;
                            }
                            if (st == DownloadManager.STATUS_FAILED) {
                                try { dm.remove(id); } catch (Exception ex) {}
                                cleanOldApks();
                                tryDownload(urls, idx + 1, ver);
                                return;
                            }
                            int pct = tot > 0 ? (int)(got * 100 / tot) : 0;
                            appProgress(pct, got, tot);
                        } else if (c != null) c.close();
                        try { Thread.sleep(1000); } catch (Exception e) {}
                    }
                }
            }).start();
        } catch (Exception e) {
            tryDownload(urls, idx + 1, ver);
        }
    }

    private class Bridge {
        @JavascriptInterface
        public String getUrl() {
            String u = prefs.getString("url", "");
            if (u == null || u.isEmpty()) {
                StringBuilder b = new StringBuilder();
                for (int i = 0; i < dataUrls.length; i++) {
                    if (i > 0) b.append('\n');
                    b.append(dataUrls[i]);
                }
                return b.toString();
            }
            return u;
        }

        @JavascriptInterface
        public void setUrl(String u) { prefs.edit().putString("url", u == null ? "" : u.trim()).apply(); }

        @JavascriptInterface
        public boolean getAuto() { return prefs.getBoolean("auto", true); }

        @JavascriptInterface
        public void setAuto(boolean b) { prefs.edit().putBoolean("auto", b).apply(); }

        @JavascriptInterface
        public void checkUpdate() { doCheck(true); }

        @JavascriptInterface
        public String getAppVersion() { return appVerName(); }

        @JavascriptInterface
        public void checkAppUpdate() { MainActivity.this.checkAppUpdate(true); }

        @JavascriptInterface
        public void appPrompted(String ver) { prefs.edit().putString("app_prompt", ver == null ? "" : ver).apply(); }

        @JavascriptInterface
        public void cancelAppDownload() {
            appDlCancel = true;
            long id = appDlId;
            if (id >= 0) {
                try { ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).remove(id); } catch (Exception e) { }
            }
            appDlDone(false, "已取消下载");
        }

        @JavascriptInterface
        public void downloadAppUpdate(String url, String ver) {
            final String u = url, v = ver;
            runOnUiThread(new Runnable() { public void run() { startAppDownload(u, v); } });
        }

        @JavascriptInterface
        public void copyText(String s) {
            try {
                ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                cm.setPrimaryClip(ClipData.newPlainText("xbgd", s == null ? "" : s));
                toastJs("已复制到剪贴板");
            } catch (Exception e) { toastJs("复制失败"); }
        }

        @JavascriptInterface
        public void setTextZoom(final int v) {
            runOnUiThread(new Runnable() { public void run() { wv.getSettings().setTextZoom(v); } });
        }

        @JavascriptInterface
        public void saveImage(final String dataUrl, final String name) {
            final String d = dataUrl;
            runOnUiThread(new Runnable() { public void run() { saveShareImage(d, name); } });
        }

        @JavascriptInterface
        public void openUrl(final String url) {
            runOnUiThread(new Runnable() {
                public void run() {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); }
                    catch (Exception e) { toastJs("打不开链接"); }
                }
            });
        }

        @JavascriptInterface
        public void finish() {
            runOnUiThread(new Runnable() {
                public void run() { MainActivity.this.finish(); }
            });
        }

    }

    @Override
    public void onBackPressed() {
        if (wv != null) wv.evaluateJavascript("window.__appBack && window.__appBack()", null);
        else super.onBackPressed();
    }
}
