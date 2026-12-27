package com.professor.girfan;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.*;
import android.content.*;
import android.graphics.*;
import android.graphics.pdf.PdfDocument;
import android.hardware.biometrics.*;
import android.net.Uri;
import android.os.*;
import android.print.*;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.text.SimpleDateFormat;
import java.util.*;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import org.json.*;

public class MainActivity extends Activity {
    private static final int PICK = 1, SAVE = 2, DEVICE = 3;
    private WebView web;
    private ValueCallback<Uri[]> pick;
    private Uri shot;
    private File shotFile, saving;
    private volatile boolean unlocked = false;
    private boolean ready = false;
    private String go = "";
    private final Object lock = new Object();

    @SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(0xFF123C2D);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            @Override public void onPageFinished(WebView v, String u) { ready = true; v.requestApplyInsets(); intent(); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) { return choose(cb, p); }
        });
        web.setOnApplyWindowInsetsListener((v, in) -> { insets(in); return in; });
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        if (Build.VERSION.SDK_INT >= 29) getWindow().setNavigationBarContrastEnforced(false);
        setContentView(web);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
            setRecentsScreenshotEnabled(!sp().contains("h"));
        }
        take(getIntent());
        web.loadUrl("file:///android_asset/www/index.html");
    }

    private void insets(WindowInsets in) {
        int top, bot, ime = 0;
        if (Build.VERSION.SDK_INT >= 30) {
            Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            top = i.top; bot = i.bottom; ime = in.getInsets(WindowInsets.Type.ime()).bottom;
        } else { top = in.getSystemWindowInsetTop(); bot = in.getStableInsetBottom(); int x = in.getSystemWindowInsetBottom(); if (x > bot) ime = x; }
        ViewGroup.MarginLayoutParams lp = (ViewGroup.MarginLayoutParams) web.getLayoutParams();
        if (lp != null && lp.bottomMargin != ime) { lp.bottomMargin = ime; web.setLayoutParams(lp); }
        float d = getResources().getDisplayMetrics().density;
        js("window.onInsets&&onInsets(" + (top / d) + "," + (ime > 0 ? 0 : bot / d) + ")");
    }

    private void js(String s) { runOnUiThread(() -> web.evaluateJavascript(s, null)); }
    private SharedPreferences sp() { return getSharedPreferences("lock", 0); }
    private void back() { js("onBack()"); }
    @SuppressLint("GestureBackNavigation") @Override public void onBackPressed() { back(); }

    private void take(Intent i) { String g = i == null ? null : i.getStringExtra("go"); if (g != null && g.matches("[a-z]+")) { go = g; i.removeExtra("go"); } }
    private void intent() { if (ready && !go.isEmpty()) { js("onIntent('" + go + "')"); go = ""; } }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); take(i); intent(); }
    @Override protected void onPause() { super.onPause(); if (ready) js("onPauseApp()"); }
    @Override protected void onResume() { super.onResume(); if (ready) js("onResumeApp()"); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    /* ---------- هەڵبژاردنی فایل و کامێرا ---------- */
    private boolean choose(ValueCallback<Uri[]> cb, WebChromeClient.FileChooserParams p) {
        if (pick != null) pick.onReceiveValue(null);
        pick = cb; shot = null;
        boolean img = p.getAcceptTypes().length > 0 && p.getAcceptTypes()[0].startsWith("image");
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(img ? "image/*" : "*/*");
        Intent ch = Intent.createChooser(i, img ? "وێنەی پسوولە" : "فایلی باکئەپ");
        if (img) {
            shotFile = new File(Files.dir(this), "shot.jpg"); shotFile.delete();
            shot = Files.uri(shotFile);
            Intent c = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, shot).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            c.setClipData(ClipData.newRawUri("", shot));
            ch.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{c});
        }
        try { startActivityForResult(ch, PICK); } catch (ActivityNotFoundException e) { pick = null; return false; }
        return true;
    }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        super.onActivityResult(q, r, d);
        if (q == PICK && pick != null) {
            Uri u = r == RESULT_OK && d != null ? d.getData() : null;
            if (u == null && r == RESULT_OK && shot != null && shotFile.length() > 0) u = shot;
            pick.onReceiveValue(u == null ? null : new Uri[]{u}); pick = null;
        } else if (q == SAVE && r == RESULT_OK && d != null && d.getData() != null && saving != null) {
            final File f = saving; final Uri u = d.getData();
            new Thread(() -> {
                boolean ok;
                try (InputStream in = new FileInputStream(f); OutputStream out = getContentResolver().openOutputStream(u, "wt")) { copy(in, out); ok = true; } catch (Exception e) { ok = false; }
                say(ok ? "پاشەکەوت کرا" : "پاشەکەوت نەکرا، دووبارە هەوڵ بدەوە");
            }).start();
        } else if (q == DEVICE && r == RESULT_OK) { unlocked = true; js("onUnlock()"); }
    }

    private void say(String t) { runOnUiThread(() -> Toast.makeText(this, t, Toast.LENGTH_SHORT).show()); }
    private static void copy(InputStream in, OutputStream out) throws IOException { byte[] b = new byte[16384]; int n; while ((n = in.read(b)) > 0) out.write(b, 0, n); out.flush(); }
    private static byte[] read(File f) throws IOException { try (InputStream in = new FileInputStream(f)) { ByteArrayOutputStream o = new ByteArrayOutputStream(); copy(in, o); return o.toByteArray(); } }
    private static void write(File f, byte[] d) throws IOException { // نووسینی پارێزراو: یان هەمووی دەنووسرێت یان هیچ
        File t = new File(f.getPath() + ".tmp");
        try (FileOutputStream o = new FileOutputStream(t)) { o.write(d); o.getFD().sync(); }
        if (!t.renameTo(f)) throw new IOException("rename");
    }

    private void deliver(String how, File f, String mime) {
        runOnUiThread(() -> {
            try {
                if (how.equals("share")) {
                    Uri u = Files.uri(f);
                    Intent i = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    i.setClipData(ClipData.newRawUri("", u));
                    startActivity(Intent.createChooser(i, "ناردن"));
                } else if (how.equals("print")) {
                    ((PrintManager) getSystemService(PRINT_SERVICE)).print(f.getName(), new PrintDocumentAdapter() {
                        @Override public void onLayout(PrintAttributes o, PrintAttributes n, CancellationSignal c, LayoutResultCallback cb, Bundle x) { if (c.isCanceled()) cb.onLayoutCancelled(); else cb.onLayoutFinished(new PrintDocumentInfo.Builder(f.getName()).setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).build(), !n.equals(o)); }
                        @Override public void onWrite(PageRange[] p, ParcelFileDescriptor fd, CancellationSignal c, WriteResultCallback cb) { try (InputStream in = new FileInputStream(f); OutputStream out = new FileOutputStream(fd.getFileDescriptor())) { copy(in, out); cb.onWriteFinished(new PageRange[]{PageRange.ALL_PAGES}); } catch (IOException e) { cb.onWriteFailed(null); } }
                    }, null);
                } else { saving = f; startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE, f.getName()), SAVE); }
            } catch (RuntimeException e) { say("ئەم کارە لەسەر ئەم مۆبایلە نەکرا"); }
        });
    }

    private static byte[] hash(String pin, byte[] salt) throws GeneralSecurityException { return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA1").generateSecret(new PBEKeySpec(pin.toCharArray(), salt, 60000, 256)).getEncoded(); }
    private static String safe(String n) { String s = n.replaceAll("[^A-Za-z0-9._-]", ""); return s.isEmpty() || s.startsWith(".") ? "file" + s : s; }

    /* ---------- پردی نێوان ڕووکار و ئەندرۆید ---------- */
    class Bridge {
        private File data() { return new File(getFilesDir(), "data.json"); }
        private File sub(String n) { File d = new File(getFilesDir(), n); d.mkdirs(); return d; }
        private boolean locked() { return sp().contains("h") && !unlocked; }

        @JavascriptInterface public String load() {
            if (locked()) return "LOCKED";
            synchronized (lock) { try { return data().exists() ? new String(read(data()), StandardCharsets.UTF_8) : null; } catch (IOException e) { return ""; } }
        }
        @JavascriptInterface public void save(String s) {
            if (locked()) return;
            synchronized (lock) {
                try {
                    byte[] b = s.getBytes(StandardCharsets.UTF_8);
                    write(data(), b);
                    write(new File(sub("auto"), new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()) + ".json"), b);
                    String[] l = sub("auto").list((d, n) -> n.endsWith(".json"));
                    if (l != null && l.length > 8) { Arrays.sort(l); for (int i = 0; i < l.length - 8; i++) new File(sub("auto"), l[i]).delete(); }
                } catch (IOException e) { say("داتاکە پاشەکەوت نەکرا! شوێنی بەتاڵی مۆبایلەکەت بپشکنە"); }
            }
        }
        @JavascriptInterface public String autos() {
            JSONArray a = new JSONArray();
            if (locked()) return "[]";
            String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
            String[] l = sub("auto").list((d, n) -> n.endsWith(".json") && !n.startsWith(today));
            if (l != null) { Arrays.sort(l, Collections.reverseOrder()); for (String n : l) try { a.put(new JSONObject().put("n", n)); } catch (JSONException ignored) { } }
            return a.toString();
        }
        @JavascriptInterface public String loadAuto(String n) { if (locked()) return null; try { return new String(read(new File(sub("auto"), safe(n))), StandardCharsets.UTF_8); } catch (IOException e) { return null; } }

        @JavascriptInterface public void savePhoto(String id, String b64) { if (locked()) return; try { write(new File(sub("photos"), safe(id) + ".jpg"), Base64.decode(b64, Base64.DEFAULT)); } catch (Exception e) { say("وێنەکە پاشەکەوت نەکرا"); } }
        @JavascriptInterface public String getPhoto(String id) { if (locked()) return ""; try { return Base64.encodeToString(read(new File(sub("photos"), safe(id) + ".jpg")), Base64.NO_WRAP); } catch (IOException e) { return ""; } }
        @JavascriptInterface public void cleanPhotos(String keep) {
            if (locked()) return;
            try {
                Set<String> k = new HashSet<>(); JSONArray a = new JSONArray(keep); for (int i = 0; i < a.length(); i++) k.add(safe(a.getString(i)) + ".jpg");
                File[] l = sub("photos").listFiles(); long old = System.currentTimeMillis() - 9 * 86400000L; // تا ٩ ڕۆژ دەمێننەوە بۆ گەڕاندنەوەی خۆکار
                if (l != null) for (File f : l) if (!k.contains(f.getName()) && f.lastModified() < old) f.delete();
            } catch (JSONException ignored) { }
        }

        @JavascriptInterface public void out(String how, String name, String mime, String b64) { try { File f = new File(Files.dir(MainActivity.this), safe(name)); write(f, Base64.decode(b64, Base64.DEFAULT)); deliver(how, f, mime); } catch (Exception e) { say("فایلەکە دروست نەکرا"); } }
        @JavascriptInterface public void pdf(String how, String name, String pages, boolean a4) {
            PdfDocument doc = new PdfDocument();
            try {
                JSONArray a = new JSONArray(pages);
                for (int i = 0; i < a.length(); i++) {
                    byte[] d = Base64.decode(a.getString(i), Base64.DEFAULT); Bitmap m = BitmapFactory.decodeByteArray(d, 0, d.length);
                    int w = a4 ? 595 : 420, hh = a4 ? 842 : Math.round(420f * m.getHeight() / m.getWidth());
                    PdfDocument.Page p = doc.startPage(new PdfDocument.PageInfo.Builder(w, hh, i + 1).create());
                    p.getCanvas().drawBitmap(m, null, new Rect(0, 0, w, hh), new Paint(Paint.FILTER_BITMAP_FLAG)); doc.finishPage(p); m.recycle();
                }
                File f = new File(Files.dir(MainActivity.this), safe(name)); try (FileOutputStream o = new FileOutputStream(f)) { doc.writeTo(o); } deliver(how, f, "application/pdf");
            } catch (Exception | OutOfMemoryError e) { say("PDF دروست نەکرا"); } finally { doc.close(); }
        }

        @JavascriptInterface public boolean hasPin() { return sp().contains("h"); }
        @JavascriptInterface public void setPin(String p) {
            if (locked()) return;
            try { byte[] s = new byte[16]; new SecureRandom().nextBytes(s); sp().edit().putString("s", Base64.encodeToString(s, Base64.NO_WRAP)).putString("h", Base64.encodeToString(hash(p, s), Base64.NO_WRAP)).putInt("n", 0).commit(); unlocked = true; recents(false); } catch (GeneralSecurityException e) { say("قوفڵ دانەنرا"); }
        }
        @JavascriptInterface public void clearPin() { if (!locked()) { sp().edit().clear().commit(); recents(true); } }
        private void recents(boolean on) { if (Build.VERSION.SDK_INT >= 33) runOnUiThread(() -> setRecentsScreenshotEnabled(on)); }
        @JavascriptInterface public synchronized String checkPin(String p) {
            SharedPreferences s = sp(); long wait = s.getLong("w", 0) - System.currentTimeMillis();
            if (wait > 0 && wait < 3600000L) return "{\"ok\":false,\"wait\":" + (wait / 1000 + 1) + "}";
            try {
                if (MessageDigest.isEqual(hash(p, Base64.decode(s.getString("s", ""), Base64.NO_WRAP)), Base64.decode(s.getString("h", ""), Base64.NO_WRAP))) { s.edit().putInt("n", 0).commit(); unlocked = true; return "{\"ok\":true}"; }
            } catch (GeneralSecurityException ignored) { }
            int n = s.getInt("n", 0) + 1; SharedPreferences.Editor e = s.edit().putInt("n", n);
            if (n >= 5) e.putLong("w", System.currentTimeMillis() + Math.min(30, 1 << Math.min(5, n - 5)) * 30000L);
            e.commit(); return "{\"ok\":false}";
        }
        @JavascriptInterface public void relock() { unlocked = false; }
        @JavascriptInterface public boolean canBio() {
            if (Build.VERSION.SDK_INT >= 30) return getSystemService(BiometricManager.class).canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK) == BiometricManager.BIOMETRIC_SUCCESS;
            if (Build.VERSION.SDK_INT == 29) return getSystemService(BiometricManager.class).canAuthenticate() == BiometricManager.BIOMETRIC_SUCCESS;
            return false;
        }
        @JavascriptInterface public void bio() {
            if (Build.VERSION.SDK_INT < 29) return;
            runOnUiThread(() -> new BiometricPrompt.Builder(MainActivity.this).setTitle("کردنەوەی گیرفان").setNegativeButton("PIN", getMainExecutor(), (d, w) -> { }).build().authenticate(new CancellationSignal(), getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) { unlocked = true; js("onUnlock()"); }
            }));
        }
        @JavascriptInterface public void device() {
            runOnUiThread(() -> { Intent i = ((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).createConfirmDeviceCredentialIntent("کردنەوەی گیرفان", "بە قوفڵی مۆبایلەکەت بیکەرەوە، پاشان PINـەکەت بگۆڕە"); if (i == null) say("مۆبایلەکەت قوفڵی شاشەی نییە"); else startActivityForResult(i, DEVICE); });
        }

        @JavascriptInterface public void remind(String l) { Reminder.set(getApplicationContext(), l); }
        @JavascriptInterface public void askNotif() { if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 9)); }
        @JavascriptInterface public void widget(String o) { Widget.set(getApplicationContext(), o); }
        @JavascriptInterface public void bars(boolean light, boolean dark) {
            runOnUiThread(() -> {
                View v = getWindow().getDecorView();
                if (Build.VERSION.SDK_INT >= 30) { int s = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS, n = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS; WindowInsetsController c = v.getWindowInsetsController(); if (c != null) c.setSystemBarsAppearance((light ? 0 : s) | (dark ? 0 : n), s | n); }
                else { int f = v.getSystemUiVisibility() & ~(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR); if (!light) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR; if (!dark && Build.VERSION.SDK_INT >= 26) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR; v.setSystemUiVisibility(f); }
            });
        }
        @JavascriptInterface public void url(String u) { if (u.startsWith("https://t.me/")) try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (ActivityNotFoundException e) { say("هیچ وێبگەڕێک نییە"); } }
        @JavascriptInterface public void buzz() { runOnUiThread(() -> web.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY)); }
        @JavascriptInterface public void exit() { runOnUiThread(() -> moveTaskToBack(true)); }
        @JavascriptInterface public String version() { try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (android.content.pm.PackageManager.NameNotFoundException e) { return ""; } }
    }
}
