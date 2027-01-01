package com.nothatirlatici

import android.content.Context
import android.util.AtomicFile
import android.util.Log
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.time.LocalDateTime

data class Not(val id: Long, val metin: String, val olusturma: LocalDateTime, val onemli: List<String>)

data class Hatirlatma(
    val id: Int,
    val notId: Long,
    val baslik: String,
    val detay: String,
    val zaman: LocalDateTime,
    val hatirlat: LocalDateTime,
    val acik: Boolean = true,
    /** Bildirim gönderildi. */
    val calindi: Boolean = false,
)

data class Ayarlar(
    val onceDk: Int = 30,
    /** null: telefonun varsayılan bildirim sesi, boş: sessiz. */
    val ses: String? = null,
    val israrli: Boolean = false,
)

/** Notlar tek bir JSON dosyasında, uygulamanın özel alanında durur. */
object Depo {
    private lateinit var dosya: AtomicFile
    private val kilit = Any()

    var notlar by mutableStateOf(listOf<Not>()); private set
    var hatirlatmalar by mutableStateOf(listOf<Hatirlatma>()); private set
    var ayarlar by mutableStateOf(Ayarlar()); private set
    private var sonrakiId = 1

    fun baslat(c: Context) = synchronized(kilit) {
        val f = File(c.filesDir, "notlar.json")
        dosya = AtomicFile(f)
        val ham = runCatching { dosya.readFully().decodeToString() }.getOrNull() ?: return@synchronized
        try {
            oku(JSONObject(ham))
        } catch (e: Exception) {
            // Bozuk dosyanın üstüne yazma; elle kurtarılabilsin.
            Log.e("Depo", "notlar.json okunamadı", e)
            f.copyTo(File(c.filesDir, "notlar-bozuk-${System.currentTimeMillis()}.json"))
        }
    }

    private fun oku(j: JSONObject) {
        val n = j.getJSONArray("notlar").nesneler().map {
            Not(it.getLong("id"), it.getString("metin"), LocalDateTime.parse(it.getString("olusturma")),
                it.getJSONArray("onemli").let { a -> List(a.length()) { i -> a.getString(i) } })
        }
        val h = j.getJSONArray("hatirlatmalar").nesneler().map {
            Hatirlatma(it.getInt("id"), it.getLong("notId"), it.getString("baslik"), it.getString("detay"),
                LocalDateTime.parse(it.getString("zaman")), LocalDateTime.parse(it.getString("hatirlat")),
                it.getBoolean("acik"), it.getBoolean("calindi"))
        }
        val a = j.getJSONObject("ayarlar")
        sonrakiId = j.getInt("sonrakiId")
        ayarlar = Ayarlar(a.getInt("onceDk"), if (a.has("ses")) a.getString("ses") else null, a.getBoolean("israrli"))
        notlar = n
        hatirlatmalar = h
    }

    private fun yaz() {
        val j = JSONObject()
            .put("sonrakiId", sonrakiId)
            .put("ayarlar", JSONObject().put("onceDk", ayarlar.onceDk).putOpt("ses", ayarlar.ses).put("israrli", ayarlar.israrli))
            .put("notlar", JSONArray(notlar.map {
                JSONObject().put("id", it.id).put("metin", it.metin).put("olusturma", it.olusturma.toString())
                    .put("onemli", JSONArray(it.onemli))
            }))
            .put("hatirlatmalar", JSONArray(hatirlatmalar.map {
                JSONObject().put("id", it.id).put("notId", it.notId).put("baslik", it.baslik).put("detay", it.detay)
                    .put("zaman", it.zaman.toString()).put("hatirlat", it.hatirlat.toString())
                    .put("acik", it.acik).put("calindi", it.calindi)
            }))
        val s = dosya.startWrite()
        try {
            s.write(j.toString().toByteArray())
            dosya.finishWrite(s)
        } catch (e: Exception) {
            dosya.failWrite(s)
            throw e
        }
    }

    fun hatirlatma(id: Int) = hatirlatmalar.firstOrNull { it.id == id }

    /** Notu ve hatırlatmalarını kaydeder; aynı notun eski hatırlatmalarının yerine geçer. */
    fun kaydet(c: Context, not: Not, yeniler: List<Hatirlatma>) = synchronized(kilit) {
        hatirlatmalar.filter { it.notId == not.id }.forEach { Alarmlar.iptal(c, it.id) }
        val numarali = yeniler.map { it.copy(id = sonrakiId++, notId = not.id) }
        notlar = (notlar.filter { it.id != not.id } + not).sortedByDescending { it.olusturma }
        hatirlatmalar = hatirlatmalar.filter { it.notId != not.id } + numarali
        yaz()
        numarali.forEach { Alarmlar.kur(c, it) }
    }

    fun sil(c: Context, notId: Long) = synchronized(kilit) {
        hatirlatmalar.filter { it.notId == notId }.forEach { Alarmlar.iptal(c, it.id) }
        hatirlatmalar = hatirlatmalar.filter { it.notId != notId }
        notlar = notlar.filter { it.id != notId }
        yaz()
    }

    fun guncelle(c: Context, h: Hatirlatma) = synchronized(kilit) {
        if (hatirlatma(h.id) == null) return@synchronized
        hatirlatmalar = hatirlatmalar.map { if (it.id == h.id) h else it }
        yaz()
        Alarmlar.iptal(c, h.id)
        Alarmlar.kur(c, h)
    }

    fun ayarla(a: Ayarlar) = synchronized(kilit) { ayarlar = a; yaz() }

    private fun JSONArray.nesneler() = List(length()) { getJSONObject(it) }
}
