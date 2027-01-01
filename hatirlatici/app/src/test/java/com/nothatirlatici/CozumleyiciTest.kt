package com.nothatirlatici

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.LocalDateTime

class CozumleyiciTest {
    // Cuma
    private val simdi = LocalDateTime.of(2027, 1, 1, 15, 0)
    private fun coz(s: String) = Cozumleyici.coz(s, simdi, 30)
    private fun tek(s: String) = coz(s).olaylar.also { assertEquals("$s -> $it", 1, it.size) }[0]
    private fun an(s: String, beklenen: String) = assertEquals(s, LocalDateTime.parse(beklenen), tek(s).zaman)

    @Test fun `kullanicinin ornegi`() {
        val o = tek("yarın saat 2 de müvekkil Ali ile  toplantım var 15 bin lira ödeme yapması gerekiyo")
        assertEquals(LocalDateTime.parse("2027-01-02T14:00"), o.zaman)
        assertEquals(LocalDateTime.parse("2027-01-02T13:30"), o.hatirlat)
        assertEquals("Müvekkil Ali ile toplantım var", o.baslik)
        assertEquals("15 bin lira ödeme yapması gerekiyo", o.detay)
    }

    @Test fun `hatirlatma saati notta soylenirse o kullanilir`() {
        val o = tek("yarın saat 2 de müvekkil Ali ile toplantım var 15 bin lira ödeme yapması gerekiyo yarın saat birde bana bildirim gönderip hatırlatması lazım")
        assertEquals(LocalDateTime.parse("2027-01-02T14:00"), o.zaman)
        assertEquals(LocalDateTime.parse("2027-01-02T13:00"), o.hatirlat)
        val p = tek("Yarın saat 2'de duruşma var, bir saat önce hatırlat")
        assertEquals(LocalDateTime.parse("2027-01-02T13:00"), p.hatirlat)
        val r = tek("yarın 5'te bana ilacı hatırlat")
        assertEquals(LocalDateTime.parse("2027-01-02T17:00"), r.hatirlat)
    }

    @Test fun saatler() {
        an("yarın saat bir buçukta görüşme", "2027-01-02T13:30")
        an("yarın iki buçukta görüşme", "2027-01-02T14:30")
        an("yarın on birde görüşme", "2027-01-02T11:00")
        an("yarın 14:30'da görüşme", "2027-01-02T14:30")
        an("yarın saat 14.30 görüşme", "2027-01-02T14:30")
        an("yarın üçü çeyrek geçe görüşme", "2027-01-02T15:15")
        an("yarın 5'e 10 kala görüşme", "2027-01-02T16:50")
        an("yarın dörde çeyrek kala görüşme", "2027-01-02T15:45")
        an("yarın sabah 7'de yola çık", "2027-01-02T07:00")
        an("yarın akşam sekizde yemek", "2027-01-02T20:00")
        an("yarın sabah dilekçe ver", "2027-01-02T09:00")
        an("bu akşam Ali'yi ara", "2027-01-01T19:00")
        an("saat 5'te Ali'yi ara", "2027-01-01T17:00")
        an("saat 9'da Ali'yi ara", "2027-01-01T21:00")
        an("saat 10:00'da duruşma cumartesi", "2027-01-02T10:00")
        an("yarım saat sonra Ali'yi ara", "2027-01-01T15:30")
        an("bir buçuk saat sonra Ali'yi ara", "2027-01-01T16:30")
        an("Yarın müvekkil Ayşe ile saat 3'te buluşacağız", "2027-01-02T15:00")
        an("yarın saat ikide müvekkil Ali ile toplantım var", "2027-01-02T14:00")
        an("yarın saat 2'deki toplantı", "2027-01-02T14:00")
        an("yarın saat 2 15 bin lira ödeme", "2027-01-02T14:00")
        an("yarın öğleden sonra 3'te görüşme", "2027-01-02T15:00")
        an("yarın gece 11'de otobüs", "2027-01-02T23:00")
        an("Saat 14 30'da yarın görüşme", "2027-01-02T14:30")
        an("Yarın duruşma var saat 10'da", "2027-01-02T10:00")
    }

    @Test fun tarihler() {
        an("15 Ocak saat 10'da duruşma", "2027-01-15T10:00")
        an("15 Ocak'ta saat 10'da duruşma", "2027-01-15T10:00")
        an("on beş ocakta duruşma", "2027-01-15T09:00")
        an("15.03.2027 saat 09:30 duruşma", "2027-03-15T09:30")
        an("20 Ağustos 2027'de keşif", "2027-08-20T09:00")
        an("salı günü saat 11'de keşif", "2027-01-05T11:00")
        an("haftaya cuma 11'de keşif", "2027-01-08T11:00")
        an("cuma günü 11'de keşif", "2027-01-08T11:00")
        an("cuma günü akşam 8'de yemek", "2027-01-01T20:00")
        an("önümüzdeki çarşamba saat 9.30'da keşif", "2027-01-06T09:30")
        an("5 Şubat Cuma günü saat 10'da keşif", "2027-02-05T10:00")
        an("haftaya saat 10'da keşif", "2027-01-08T10:00")
        an("öbür gün saat 4'te keşif", "2027-01-03T16:00")
        an("3 gün sonra saat 4'te keşif", "2027-01-04T16:00")
        an("İtiraz dilekçesi pazartesiye kadar verilmeli", "2027-01-04T09:00")
    }

    @Test fun `noktalamasiz birden cok olay`() {
        val o = coz("yarın saat 2 de Ali ile toplantım var 15 bin lira ödeyecek pazartesi günü saat 10 da duruşma var").olaylar
        assertEquals(2, o.size)
        assertEquals("15 bin lira ödeyecek", o[0].detay)
        assertEquals("Duruşma var", o[1].baslik)
        assertEquals(LocalDateTime.parse("2027-01-04T10:00"), o[1].zaman)
        val p = coz("Yarın 2'de toplantı, 5'te Veli ile görüşme").olaylar
        assertEquals(listOf("2027-01-02T14:00", "2027-01-02T17:00"), p.map { it.zaman.toString() })
        assertEquals("Veli ile görüşme", p[1].baslik)
    }

    @Test fun `zaman olmayanlar alarm uretmez`() {
        for (s in listOf(
            "15 bin lira ödeme alındı", "15.000 TL kapora", "iki buçuk milyon lira", "Ali 3 kişi getirdi",
            "dün saat 3'te Ali ile konuştum", "geçen salı duruşma oldu", "onda kaldı", "", "   ", "2 saat önce konuştuk",
            "bugün Ali ile görüştüm", "saat 3'te dün Ali geldi", "dosya no 2026/154", "madde 15.2 uyarınca", "toplantı 2 saat sürdü",
        )) assertTrue("$s -> ${coz(s)}", coz(s).olaylar.isEmpty())
    }

    @Test fun `tarihsiz onemli cumleler secilir`() {
        val c = coz("Hava güzeldi. Ali 15 bin lira borçlu. Kahve içtik.")
        assertEquals(listOf("Ali 15 bin lira borçlu"), c.onemli)
    }

    @Test fun `yaklasan olayda gecmise alarm kurulmaz`() {
        val o = tek("10 dakika sonra toplantı")
        assertEquals(o.zaman, o.hatirlat)
        val p = tek("bugün 15:20'de toplantı var")
        assertEquals(p.zaman, p.hatirlat)
    }
}
