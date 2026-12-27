package com.professor.girfan;

import android.app.*;
import android.content.*;
import org.json.*;

/** بیرخستنەوەکان: لیستەکە لە ڕووکارەوە دێت، لێرە یەک بە یەک نیشان دەدرێن */
public class Reminder extends BroadcastReceiver {
    static SharedPreferences sp(Context c) { return c.getSharedPreferences("remind", 0); }

    static synchronized void set(Context c, String json) { sp(c).edit().putString("l", json).apply(); next(c); }

    static PendingIntent pi(Context c) { return PendingIntent.getBroadcast(c, 1, new Intent(c, Reminder.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }

    static void next(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        am.cancel(pi(c));
        try {
            JSONArray l = new JSONArray(sp(c).getString("l", "[]"));
            if (l.length() > 0) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, l.getJSONObject(0).getLong("at"), pi(c));
        } catch (JSONException ignored) { }
    }

    @Override public void onReceive(Context c, Intent i) { fire(c); }

    static synchronized void fire(Context c) {
        try {
            JSONArray l = new JSONArray(sp(c).getString("l", "[]")), rest = new JSONArray();
            long now = System.currentTimeMillis();
            for (int j = 0; j < l.length(); j++) {
                JSONObject o = l.getJSONObject(j);
                if (o.getLong("at") > now + 30000) rest.put(o);
                else if (now - o.getLong("at") < 36 * 3600000L) show(c, o);
            }
            sp(c).edit().putString("l", rest.toString()).apply();
        } catch (JSONException ignored) { }
        next(c);
    }

    static void show(Context c, JSONObject o) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (android.os.Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel("r", "بیرخستنەوە", NotificationManager.IMPORTANCE_DEFAULT));
            b = new Notification.Builder(c, "r");
        } else b = new Notification.Builder(c);
        PendingIntent p = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String t = o.optString("t");
        nm.notify(t.hashCode(), b.setSmallIcon(R.drawable.ic_note).setContentTitle(t).setContentText(o.optString("x")).setColor(0xFF123C2D).setAutoCancel(true).setContentIntent(p).build());
    }
}
