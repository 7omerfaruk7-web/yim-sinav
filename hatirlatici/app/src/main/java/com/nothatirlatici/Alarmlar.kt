package com.nothatirlatici

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import java.time.LocalDateTime
import java.time.ZoneId

object Alarmlar {
    private const val CAL = "com.nothatirlatici.CAL"
    private const val ERTELE = "com.nothatirlatici.ERTELE"
    private const val TAMAM = "com.nothatirlatici.TAMAM"
    private const val ERTELEME_DK = 10L
    private const val SABIT = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE

    private fun yayin(c: Context, eylem: String, id: Int) = PendingIntent.getBroadcast(
        c, id, Intent(c, AlarmReceiver::class.java).setAction(eylem).putExtra("id", id), SABIT,
    )

    private fun ekran(c: Context) = PendingIntent.getActivity(c, 0, Intent(c, MainActivity::class.java), SABIT)

    fun izinVar(c: Context) = Build.VERSION.SDK_INT < 31 || c.getSystemService(AlarmManager::class.java).canScheduleExactAlarms()

    fun kur(c: Context, h: Hatirlatma) {
        if (!h.acik || h.calindi) return
        val am = c.getSystemService(AlarmManager::class.java)
        val ms = h.hatirlat.atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
        // setAlarmClock uyku modunda da tam vaktinde çalar.
        if (izinVar(c)) am.setAlarmClock(AlarmManager.AlarmClockInfo(ms, ekran(c)), yayin(c, CAL, h.id))
        else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ms, yayin(c, CAL, h.id))
    }

    fun iptal(c: Context, id: Int) {
        c.getSystemService(AlarmManager::class.java).cancel(yayin(c, CAL, id))
        c.getSystemService(NotificationManager::class.java).cancel(id)
    }

    /** Telefon kapanınca alarmlar silinir; kapalıyken kaçanlar geçmiş saatle kurulduğu için hemen çalar. */
    fun hepsiniKur(c: Context) = Depo.hatirlatmalar.forEach { kur(c, it) }

    fun isle(c: Context, i: Intent) {
        val h = Depo.hatirlatma(i.getIntExtra("id", -1)) ?: return
        when (i.action) {
            CAL -> if (h.acik && !h.calindi) {
                Depo.guncelle(c, h.copy(calindi = true))
                goster(c, h.id, h.baslik, metin(h), h)
            }
            ERTELE -> Depo.guncelle(c, h.copy(hatirlat = LocalDateTime.now().plusMinutes(ERTELEME_DK), calindi = false))
            TAMAM -> c.getSystemService(NotificationManager::class.java).cancel(h.id)
        }
    }

    private fun metin(h: Hatirlatma) = listOf(Bicim.an(h.zaman), h.detay).filter { it.isNotBlank() }.joinToString("\n")

    fun dene(c: Context) = goster(c, 0, "Deneme bildirimi", "Hatırlatmalar bu sesle gelecek.", null)

    private fun goster(c: Context, id: Int, baslik: String, metin: String, h: Hatirlatma?) {
        val b = Notification.Builder(c, kanal(c))
            .setSmallIcon(R.drawable.ic_bildirim)
            .setColor(0xFF0F4C5C.toInt())
            .setContentTitle(baslik)
            .setContentText(metin.replace("\n", " · "))
            .setStyle(Notification.BigTextStyle().bigText(metin))
            .setCategory(Notification.CATEGORY_REMINDER)
            .setVisibility(Notification.VISIBILITY_PRIVATE)
            .setContentIntent(ekran(c))
            .setAutoCancel(true)
        if (h != null) {
            b.addAction(Notification.Action.Builder(null, "$ERTELEME_DK dk ertele", yayin(c, ERTELE, id)).build())
            b.addAction(Notification.Action.Builder(null, "Tamam", yayin(c, TAMAM, id)).build())
        }
        val n = b.build()
        if (Depo.ayarlar.israrli && h != null) n.flags = n.flags or Notification.FLAG_INSISTENT
        c.getSystemService(NotificationManager::class.java).notify(id, n)
    }

    fun sesUri(): Uri? = when (val s = Depo.ayarlar.ses) {
        null -> RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
        "" -> null
        else -> Uri.parse(s)
    }

    /** Android kanalın sesini sonradan değiştirtmez; her ses seçimi için ayrı kanal açılır. */
    private fun kanal(c: Context): String {
        val nm = c.getSystemService(NotificationManager::class.java)
        val a = Depo.ayarlar
        val id = "hatirlatma-" + Integer.toHexString("${a.ses}|${a.israrli}".hashCode())
        nm.notificationChannels.filter { it.id != id }.forEach { nm.deleteNotificationChannel(it.id) }
        nm.createNotificationChannel(NotificationChannel(id, "Hatırlatmalar", NotificationManager.IMPORTANCE_HIGH).apply {
            enableVibration(true)
            setSound(
                sesUri(),
                AudioAttributes.Builder()
                    .setUsage(if (a.israrli) AudioAttributes.USAGE_ALARM else AudioAttributes.USAGE_NOTIFICATION_EVENT)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build(),
            )
        })
        return id
    }
}

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) = Alarmlar.isle(c, i)
}

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent) = Alarmlar.hepsiniKur(c)
}
