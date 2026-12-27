package com.professor.girfan;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

/** ناردنی فایلەکانی cache/out بۆ ئەپی تر، بەبێ هیچ کتێبخانەیەک */
public class Files extends ContentProvider {
    static File dir(Context c) { File d = new File(c.getCacheDir(), "out"); d.mkdirs(); return d; }
    static Uri uri(File f) { return new Uri.Builder().scheme("content").authority("com.professor.girfan.files").appendPath(f.getName()).build(); }
    private File file(Uri u) throws FileNotFoundException {
        String n = u.getLastPathSegment();
        if (n == null || n.contains("/") || n.contains("..")) throw new FileNotFoundException();
        return new File(dir(getContext()), n);
    }
    @Override public boolean onCreate() { return true; }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { return ParcelFileDescriptor.open(file(u), ParcelFileDescriptor.parseMode(mode)); }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        try { File f = file(u); c.addRow(new Object[]{f.getName(), f.length()}); } catch (FileNotFoundException ignored) { }
        return c;
    }
    @Override public String getType(Uri u) {
        String n = String.valueOf(u.getLastPathSegment());
        return n.endsWith(".png") ? "image/png" : n.endsWith(".jpg") ? "image/jpeg" : n.endsWith(".pdf") ? "application/pdf" : n.endsWith(".json") ? "application/json" : "application/octet-stream";
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
