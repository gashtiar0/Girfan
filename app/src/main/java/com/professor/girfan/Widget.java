package com.professor.girfan;

import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.*;
import org.json.*;

public class Widget extends AppWidgetProvider {
    static void set(Context c, String json) { c.getSharedPreferences("widget", 0).edit().putString("d", json).apply(); all(c); }

    static void all(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, Widget.class));
        if (ids.length > 0) m.updateAppWidget(ids, view(c));
    }

    static PendingIntent go(Context c, String a, int n) {
        Intent i = new Intent(c, MainActivity.class).setAction("com.professor.girfan.w." + a).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        if (!a.isEmpty()) i.putExtra("go", a);
        return PendingIntent.getActivity(c, n, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static RemoteViews view(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        v.setOnClickPendingIntent(R.id.root, go(c, "", 10));
        v.setOnClickPendingIntent(R.id.add, go(c, "add", 11));
        v.setOnClickPendingIntent(R.id.inc, go(c, "inc", 12));
        try {
            JSONObject o = new JSONObject(c.getSharedPreferences("widget", 0).getString("d", ""));
            String t = o.optString("theme");
            v.setInt(R.id.root, "setBackgroundResource", t.equals("lime") ? R.drawable.w_lime : t.equals("blue") ? R.drawable.w_blue : R.drawable.w_green);
            boolean hide = o.optBoolean("hide");
            String day = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()), s = c.getString(R.string.w_wait);
            JSONArray a = o.getJSONArray("days");
            for (int i = 0; i < a.length(); i++) { JSONObject d = a.getJSONObject(i); if (d.getString("d").equals(day)) s = (d.optBoolean("n") ? "\u2212" : "") + d.getString("v"); }
            v.setTextViewText(R.id.today, hide ? "••••" : s);
            v.setTextViewText(R.id.bal, hide ? "••••" : (o.optBoolean("neg") ? "\u2212" : "") + o.optString("bal"));
        } catch (JSONException ignored) { }
        return v;
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { m.updateAppWidget(ids, view(c)); }
}
