package com.nothatirlatici

import java.time.DayOfWeek
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.temporal.ChronoUnit
import java.time.temporal.TemporalAdjusters
import java.util.Locale

/** Nottan çıkarılan tek bir olay. [hatirlat] bildirimin gideceği an. */
data class Olay(
    val baslik: String,
    val detay: String,
    val zaman: LocalDateTime,
    val hatirlat: LocalDateTime,
)

data class Cozum(val olaylar: List<Olay>, val onemli: List<String>)

/**
 * Türkçe serbest metinden tarih, saat, tutar ve önemli cümleleri çıkarır. Tamamen telefonda çalışır.
 *
 * Sesle yazılan metinde noktalama olmadığı için cümleler yüklemlerden ("var", "gerekiyor", "gelecek") de bölünür.
 */
object Cozumleyici {
    private val TR = Locale("tr", "TR")
    private const val B = "(?<![\\p{L}\\d])"
    private const val S = "(?![\\p{L}\\d])"

    private val sayilar = mapOf(
        "bir" to 1, "iki" to 2, "üç" to 3, "dört" to 4, "dörd" to 4, "beş" to 5, "altı" to 6, "yedi" to 7,
        "sekiz" to 8, "dokuz" to 9, "on" to 10, "yirmi" to 20, "otuz" to 30, "kırk" to 40, "elli" to 50,
    )
    private const val BIRLER = "bir|iki|üç|dört|dörd|beş|altı|yedi|sekiz|dokuz"
    private const val N = "(?:\\d{1,2}|(?:on|yirmi|otuz|kırk|elli)(?:\\s?(?:$BIRLER))?|$BIRLER)"
    private const val DE = "(?:\\s?['’]?\\s?(?:de|da|te|ta)(?:ki\\p{L}*)?)"
    private const val DILIM =
        "(?:(sabah|öğleden önce|öğleden sonra|öğlen|öğle|akşamüstü|akşam|gece)(?:leyin|ları|a|ı|i|si)?\\s+)"

    private val aylar = listOf(
        "ocak", "şubat", "mart", "nisan", "mayıs", "haziran",
        "temmuz", "ağustos", "eylül", "ekim", "kasım", "aralık",
    )
    private val gunler = listOf("pazartesi", "salı", "çarşamba", "perşembe", "cuma", "cumartesi", "pazar")

    private val tutar = Regex(
        "$B(?:\\d[\\d.,]*|yarım|yüz|bin|altmış|yetmiş|seksen|doksan|$N)(?:\\s*(?:$BIRLER|on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan|yüz|bin|milyon|milyar|buçuk))*\\s*(?:tl|₺|lira|dolar|euro|avro)\\p{L}*",
    )
    private val onemliSozcuk = Regex(
        "$B(?:önemli|mutlaka|unutma|acil|dikkat|şart|son gün|ödeme|ödeye|borç|borc|alacak|taksit|kapora|gerek|lazım|" +
            "imza|teslim|randevu|duruşma|toplantı|dilekçe|itiraz|süre|vekalet|fatura)\\p{L}*",
    )
    private val hatirlatSozu = Regex(
        "$B(?:hatırlat|haber ver|uyar(?!la)|alarm|bildirim (?:gönder|at|ver|gel|yap|kur))\\p{L}*",
    )
    private val bulusma = Regex("$B(?:var|toplantı|duruşma|randevu|görüşme|buluşma)\\p{L}*")
    private val yuklem = Regex(
        "$B(?!(?:alacak|gelecek|yiyecek|içecek|giyecek)$S)(?:var|yok|lazım|gerek|gerekli|" +
            "\\p{L}+[ıiuü]yo(?:r\\p{L}{0,5})?|\\p{L}+(?:acak|ecek|acağ|eceğ|malı|meli)(?:\\p{L}{0,5}))$S",
    )
    // "gelecek" ancak ardından zaman adı gelmiyorsa yüklemdir: "Ali gelecek", "gelecek hafta"
    private val gelecekYuklem = Regex("$B(?:gelecek|alacak)(?=\\s*(?:[.,;!?\\n]|$))")
    private val cumleSonu = Regex("[!?;\\n]+|\\.+(?!\\d)")
    private val basBaglac = Regex(
        "^(?:[\\s,.;:!?'’-]+|(?:ve|ama|ayrıca|sonra|bir de|de|da|te|ta|ki|için|günü)(?=\\s|$))+",
        RegexOption.IGNORE_CASE,
    )

    private class Parca(
        val bas: Int,
        val son: Int,
        val tarih: LocalDate? = null,
        val saat: LocalTime? = null,
        val saatKesin: Boolean = true,
        val dilimSaati: LocalTime? = null,
        val an: LocalDateTime? = null,
        val gecmis: Boolean = false,
        val gunAdi: Boolean = false,
    )

    private class Grup(var tarihli: Parca?, var saatli: Parca?, val cumle: Int, var miras: LocalDate? = null) {
        val ilk get() = listOfNotNull(tarihli, saatli).minOf { it.bas }
    }

    fun coz(metin: String, simdi: LocalDateTime, onceDk: Int, gunlukSaat: LocalTime = LocalTime.of(9, 0)): Cozum {
        val t = metin.map { it.toString().lowercase(TR).first() }.joinToString("")
        val dolu = BooleanArray(t.length)
        val parcalar = mutableListOf<Parca>()
        val bugun = simdi.toLocalDate()

        fun tara(desen: String, isle: (MatchResult) -> Parca?) {
            for (m in Regex(desen).findAll(t)) {
                if (m.range.any { dolu[it] }) continue
                val p = isle(m) ?: continue
                m.range.forEach { dolu[it] = true }
                parcalar += p
            }
        }
        fun MatchResult.g(i: Int) = groupValues[i]
        fun parca(m: MatchResult, d: LocalDate?) = d?.let { Parca(m.range.first, m.range.last + 1, tarih = it) }

        // --- "yarım saat önce hatırlat" ---
        class Once(val yer: Int, val dk: Long)
        val onceler = mutableListOf<Once>()
        for (m in Regex("$B(yarım|çeyrek|$N(?:\\s+buçuk)?)\\s+(dakika|dk|saat|gün)\\s+(?:önce\\p{L}*|evvel|kala)").findAll(t)) {
            val dk = sureDk(m.g(1), m.g(2)) ?: continue
            m.range.forEach { dolu[it] = true }
            val devam = t.substring(m.range.last + 1, minOf(t.length, m.range.last + 45))
            if (hatirlatSozu.containsMatchIn(devam)) onceler += Once(m.range.first, dk)
        }

        // --- Göreli an: "2 saat sonra" ---
        tara("$B(yarım|çeyrek|$N(?:\\s+buçuk)?)\\s+(dakika|dk|saat)\\s+sonra\\p{L}*") { m ->
            sureDk(m.g(1), m.g(2))?.let {
                Parca(m.range.first, m.range.last + 1, an = simdi.plusMinutes(it).truncatedTo(ChronoUnit.MINUTES))
            }
        }

        // --- Tarihler ---
        val kadar = "(?:\\s+kadar)?"
        tara("$B(?:dün|evvelsi gün|geçen (?:hafta |ay |yıl )?(?:${gunler.joinToString("|")}|hafta|ay|yıl)|geçen)\\p{L}*") { m ->
            Parca(m.range.first, m.range.last + 1, gecmis = true)
        }
        tara("$B(\\d{1,2})[./-](\\d{1,2})[./-](\\d{4}|\\d{2})(?!\\d)(?:['’]?\\p{L}{1,4})?(?:\\s+günü\\p{L}*)?$kadar") { m ->
            val y = m.g(3).toInt().let { if (it < 100) 2000 + it else it }
            parca(m, tarihYap(y, m.g(2).toInt(), m.g(1).toInt()))
        }
        tara("$B(\\d{1,2})/(\\d{1,2})(?![/\\d])") { m -> parca(m, yilsiz(m.g(2).toInt(), m.g(1).toInt(), bugun)) }
        tara("$B($N)\\s+(${aylar.joinToString("|")})(?:\\s+(20\\d{2}))?(?:['’]\\p{L}+|(?:t|d|n|y)?[ae]|ın|in|un|ün|ta\\p{L}*|da\\p{L}*|te\\p{L}*|de\\p{L}*|ı)?(?:\\s+(?:${gunler.joinToString("|")}))?(?:\\s+günü\\p{L}*)?$kadar$S") { m ->
            val ay = aylar.indexOf(m.g(2)) + 1
            val g = sayi(m.g(1))
            parca(m, if (m.g(3).isEmpty()) yilsiz(ay, g, bugun) else tarihYap(m.g(3).toInt(), ay, g))
        }
        tara("$B($N)\\s+(gün|hafta|ay)\\s+sonra\\p{L}*") { m ->
            val n = sayi(m.g(1)).toLong()
            parca(m, when (m.g(2)) { "gün" -> bugun.plusDays(n); "hafta" -> bugun.plusWeeks(n); else -> bugun.plusMonths(n) })
        }
        tara("$B(haftaya|(?:gelecek|önümüzdeki) hafta|önümüzdeki|gelecek|bu)?\\s*(${gunler.sortedByDescending { it.length }.joinToString("|")})(?:['’]?(?:y[ae]|[ae]|si|s[ıi]))?(?:\\s+günü\\p{L}*)?$kadar$S") { m ->
            val gun = DayOfWeek.of(gunler.indexOf(m.g(2)) + 1)
            val on = m.g(1)
            val d = when {
                on.contains("hafta") -> bugun.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).plusWeeks(1).plusDays(gun.value - 1L)
                on == "önümüzdeki" || on == "gelecek" -> bugun.with(TemporalAdjusters.next(gun))
                else -> bugun.with(TemporalAdjusters.nextOrSame(gun))
            }
            Parca(m.range.first + m.value.length - m.value.trimStart().length, m.range.last + 1, tarih = d, gunAdi = on.isEmpty() || on == "bu")
        }
        tara("$B(?:yarın değil )?(?:öbür|öbürsü) gün(?:e|kü)?$kadar$S") { parca(it, bugun.plusDays(2)) }
        tara("$B(?:yarın(?:ki|a|dan)?|ertesi gün)$kadar$S") { parca(it, bugun.plusDays(1)) }
        tara("${B}bugün(?:kü|e)?$kadar$S") { parca(it, bugun) }
        tara("$B(?:haftaya(?: bugün)?|(?:gelecek|önümüzdeki) hafta)$S") { parca(it, bugun.plusWeeks(1)) }
        tara("$B(?:bu )?hafta sonu\\p{L}*$kadar") { parca(it, bugun.with(TemporalAdjusters.nextOrSame(DayOfWeek.SATURDAY))) }
        tara("$B(?:bu )?ay sonu\\p{L}*$kadar") { parca(it, bugun.with(TemporalAdjusters.lastDayOfMonth())) }

        // --- Tutarlar saatle karışmasın ---
        for (m in tutar.findAll(t)) m.range.forEach { dolu[it] = true }
        val sonraOlmaz = "(?!\\s*(?:bin|yüz|milyon|lira|tl|₺|dolar|euro|dakika|dk|saat|gün|hafta|ay|yıl|kişi|adet|%)$S)"

        // --- Saatler ---
        fun saatli(m: MatchResult, dilim: String, s: Int, d: Int, sifirli: Boolean = false): Parca? {
            if (s > 24 || d > 59) return null
            val (saat, kesin) = saatYorumla(s % 24, d, dilim, sifirli || s > 12)
            return Parca(m.range.first, m.range.last + 1, saat = saat, saatKesin = kesin)
        }
        tara("$B$DILIM?(saat\\s+)?(\\d{1,2})([:.])(\\d{2})(?![\\d])(?!\\.\\d)($DE$S)?$sonraOlmaz") { m ->
            if (m.g(4) == "." && m.g(2).isEmpty() && m.g(6).isEmpty() && m.g(1).isEmpty()) null
            else saatli(m, m.g(1), m.g(3).toInt(), m.g(5).toInt(), m.g(3).startsWith("0"))
        }
        tara("$B$DILIM?(?:saat\\s+)?($N)['’]?(?:y?[ıiuü])\\s+(çeyrek|$N)\\s+geç\\p{L}*") { m ->
            saatli(m, m.g(1), sayi(m.g(2)), if (m.g(3) == "çeyrek") 15 else sayi(m.g(3)))
        }
        tara("$B$DILIM?(saat\\s+)?($N)['’]?(?:y?[ae])\\s+(çeyrek|$N)\\s+(kala|var)$S") { m ->
            val s = sayi(m.g(3))
            if (m.g(5) == "var" && m.g(2).isEmpty()) null
            else saatli(m, m.g(1), if (s == 1) 12 else s - 1, 60 - if (m.g(4) == "çeyrek") 15 else sayi(m.g(4)))
        }
        // Dilim, "saat" ya da hemen öncesinde tarih yoksa çıplak sayı saat sayılmaz.
        fun tarihtenSonra(i: Int) = parcalar.any { it.tarih != null && it.son <= i && t.substring(it.son, i).isBlank() }
        tara("$B$DILIM?(saat\\s+)?($N)\\s+buçuk(?:lu|a|($DE))?$S$sonraOlmaz") { m ->
            if (m.g(1).isEmpty() && m.g(2).isEmpty() && m.g(4).isEmpty() && !tarihtenSonra(m.range.first)) null
            else saatli(m, m.g(1), sayi(m.g(3)), 30)
        }
        tara("$B$DILIM?saat\\s+yarım$DE?$S") { m -> saatli(m, m.g(1), 12, 30) }
        tara("$B$DILIM?saat\\s+(\\d{1,2})\\s+(\\d{2})$DE?$S$sonraOlmaz") { m -> saatli(m, m.g(1), m.g(2).toInt(), m.g(3).toInt()) }
        tara("$B$DILIM?saat\\s+($N)(?:$DE|['’]?y?[ae])?$S") { m -> saatli(m, m.g(1), sayi(m.g(2)), 0) }
        tara("$B$DILIM?($N)($DE)$S") { m ->
            val kesme = m.g(2)[0].isDigit() && m.g(3).contains(Regex("['’]"))
            if (m.g(1).isEmpty() && !kesme && !tarihtenSonra(m.range.first)) null else saatli(m, m.g(1), sayi(m.g(2)), 0)
        }
        // "yarın sabah", "bu akşam": yalnız gün dilimi
        tara("$B(bu\\s+)?(sabah|öğleden önce|öğleden sonra|öğlen|öğle|akşamüstü|akşam|gece)(?:leyin|a|ı|i|si)?$S") { m ->
            val bu = m.g(1).isNotEmpty()
            val s = dilimSaati(m.g(2))
            if (!bu && !tarihtenSonra(m.range.first)) null
            else if (bu) Parca(m.range.first, m.range.last + 1, tarih = bugun, dilimSaati = s)
            else Parca(m.range.first, m.range.last + 1, dilimSaati = s)
        }
        parcalar.sortBy { it.bas }

        // --- Cümlelere böl ---
        val sinir = sortedSetOf(0, t.length)
        for (m in cumleSonu.findAll(t)) if (!dolu[m.range.first]) sinir += m.range.last + 1
        for (m in yuklem.findAll(t) + gelecekYuklem.findAll(t)) if (!dolu[m.range.first]) sinir += m.range.last + 1
        fun cumleNo(i: Int) = sinir.headSet(i + 1).size - 1
        fun temiz(a: Int, b: Int): String {
            val sb = StringBuilder()
            var i = a
            while (i < b) {
                val p = parcalar.firstOrNull { i >= it.bas && i < it.son }
                if (p != null && !p.gecmis) { sb.append(' '); i = p.son } else sb.append(metin[i++])
            }
            return duzelt(sb.toString())
        }

        // --- Tarih ve saatleri eşleştir ---
        val gruplar = mutableListOf<Grup>()
        for (p in parcalar) {
            val c = cumleNo(p.bas)
            val son = gruplar.lastOrNull()
            val sinirlar = sinir.toList()
            val cumleBos = temiz(sinirlar[c], sinirlar[c + 1]).length < 3
            val yakin = son != null && (son.cumle == c || cumleBos)
            val saatVar = p.saat != null || p.dilimSaati != null
            when {
                p.gecmis && son != null && son.cumle == c && son.tarihli == null -> son.tarihli = p
                p.gecmis || p.an != null -> gruplar += Grup(p, null, c)
                p.tarih != null ->
                    if (son != null && yakin && son.tarihli == null) son.tarihli = p else gruplar += Grup(p, null, c)
                saatVar -> {
                    val birlesir = son != null && yakin && son.tarihli != null && son.tarihli?.an == null &&
                        (son.saatli == null || son.saatli?.saat == null)
                    if (birlesir) son!!.saatli = p
                    else gruplar += Grup(null, p, c, miras = gruplar.lastOrNull { it.tarihli?.tarih != null || it.miras != null }
                        ?.let { it.tarihli?.tarih ?: it.miras })
                }
            }
        }

        // --- Metni gruplara dağıt ---
        class Bolum(val a: Int, val b: Int, val grup: Grup?)
        val bolumler = mutableListOf<Bolum>()
        sinir.toList().zipWithNext().forEachIndexed { no, (a, b) ->
            val gs = gruplar.filter { it.cumle == no }.sortedBy { it.ilk }
            if (gs.isEmpty()) { bolumler += Bolum(a, b, null); return@forEachIndexed }
            var bas = a
            gs.forEachIndexed { i, g ->
                val bitis = gs.getOrNull(i + 1)?.let { s ->
                    val oncekiSon = listOfNotNull(g.tarihli, g.saatli).filter { it.bas < s.ilk }.maxOf { it.son }
                    t.substring(oncekiSon, s.ilk).lastIndexOf(',').let { v -> if (v >= 0) oncekiSon + v + 1 else s.ilk }
                } ?: b
                bolumler += Bolum(bas, bitis, g)
                bas = bitis
            }
        }

        class Taslak(var baslik: String, val detay: MutableList<String>, val zaman: LocalDateTime, var hatirlat: LocalDateTime, val yer: Int)
        val taslaklar = mutableListOf<Taslak>()
        val onemli = mutableListOf<String>()
        var acik: Taslak? = null
        var bekleyen: String? = null
        for (bl in bolumler) {
            val ham = metin.substring(bl.a, bl.b)
            val kucuk = t.substring(bl.a, bl.b)
            val yazi = temiz(bl.a, bl.b)
            val hatirlatma = hatirlatSozu.containsMatchIn(kucuk)
            val degerli = tutar.containsMatchIn(kucuk) || onemliSozcuk.containsMatchIn(kucuk)
            val zaman = bl.grup?.let { zamanBul(it, simdi, gunlukSaat) }
            if (zaman == null) {
                if (yazi.length < 3) continue
                val a = acik
                if (bl.grup == null && a != null) {
                    if (!hatirlatma) a.detay += yazi
                } else {
                    if (bl.grup != null) acik = null
                    if (degerli && !hatirlatma) onemli += duzelt(ham)
                    bekleyen = duzelt(ham)
                }
                continue
            }
            val (an, tumGun) = zaman
            val onceki = taslaklar.lastOrNull()
            if (hatirlatma && onceki != null && !an.isAfter(onceki.zaman) && !bulusma.containsMatchIn(kucuk)) {
                onceki.hatirlat = an
                continue
            }
            var baslik = yazi
            if (baslik.length < 3) {
                val d = acik?.detay?.removeLastOrNull()
                baslik = d ?: bekleyen ?: "Hatırlatma"
                if (d == null && bekleyen != null) onemli.remove(bekleyen!!)
            }
            val dogrudan = tumGun || bl.grup.tarihli?.an != null || (hatirlatma && !bulusma.containsMatchIn(kucuk))
            val yeni = Taslak(baslik, mutableListOf(), an, if (dogrudan) an else an.minusMinutes(onceDk.toLong()), bl.a)
            taslaklar += yeni
            acik = yeni
            bekleyen = null
        }
        for (o in onceler) {
            val h = taslaklar.lastOrNull { it.yer <= o.yer } ?: taslaklar.firstOrNull() ?: continue
            h.hatirlat = h.zaman.minusMinutes(o.dk)
        }
        return Cozum(
            taslaklar.filter { it.zaman.isAfter(simdi) }.map {
                // Öncesi çoktan geçtiyse olay anında haber ver.
                Olay(it.baslik, it.detay.joinToString(" · "), it.zaman, if (it.hatirlat.isAfter(simdi)) it.hatirlat else it.zaman)
            },
            onemli.distinct(),
        )
    }

    /** Dönen çiftin ikincisi: saat söylenmedi, yalnız gün biliniyor. */
    private fun zamanBul(g: Grup, simdi: LocalDateTime, gunluk: LocalTime): Pair<LocalDateTime, Boolean>? {
        val td = g.tarihli
        if (td?.gecmis == true) return null
        td?.an?.let { return it to false }
        val bugun = simdi.toLocalDate()
        val saat = g.saatli?.saat
        val dilim = g.saatli?.dilimSaati ?: td?.dilimSaati
        val tarih = td?.tarih ?: g.miras
        if (saat == null) {
            if (tarih == null) return null
            if (tarih == bugun && dilim == null) return null
            return tarih.atTime(dilim ?: gunluk) to (dilim == null)
        }
        var an = (tarih ?: bugun).atTime(saat)
        if (!an.isAfter(simdi) && (tarih == null || tarih == bugun)) {
            if (td?.gunAdi == true) an = an.plusWeeks(1)
            else if (!g.saatli!!.saatKesin && saat.hour < 12 && an.plusHours(12).isAfter(simdi)) an = an.plusHours(12)
            else if (tarih == null) an = an.plusDays(1)
        }
        return an to false
    }

    private fun saatYorumla(s: Int, d: Int, dilim: String, kesin: Boolean): Pair<LocalTime, Boolean> {
        if (kesin) return LocalTime.of(s, d) to true
        return when {
            dilim == "sabah" || dilim == "öğleden önce" -> LocalTime.of(s, d) to true
            dilim == "gece" -> LocalTime.of(if (s in 7..11) s + 12 else if (s == 12) 0 else s, d) to true
            dilim.startsWith("öğle") && dilim != "öğleden sonra" -> LocalTime.of(if (s in 1..5) s + 12 else s, d) to true
            dilim.isNotEmpty() -> LocalTime.of(if (s in 1..11) s + 12 else s, d) to true
            // Dilim söylenmediyse gündüz varsay: 1-7 öğleden sonra, 8-12 olduğu gibi.
            s in 1..7 -> LocalTime.of(s + 12, d) to false
            else -> LocalTime.of(s, d) to false
        }
    }

    private fun dilimSaati(d: String): LocalTime = LocalTime.of(
        when (d) { "sabah" -> 9; "öğleden önce" -> 10; "öğle", "öğlen" -> 12; "öğleden sonra" -> 14; "akşamüstü" -> 17; "akşam" -> 19; else -> 21 }, 0,
    )

    private fun sayi(s: String): Int {
        s.toIntOrNull()?.let { return it }
        sayilar[s]?.let { return it }
        val onluk = listOf("on", "yirmi", "otuz", "kırk", "elli").first { s.startsWith(it) }
        return sayilar.getValue(onluk) + (sayilar[s.removePrefix(onluk).trim()] ?: 0)
    }

    private fun sureDk(miktar: String, birim: String): Long? {
        val carpan = when (birim) { "saat" -> 60L; "gün" -> 1440L; else -> 1L }
        return when {
            miktar == "yarım" -> carpan / 2
            miktar == "çeyrek" -> carpan / 4
            miktar.endsWith("buçuk") -> sayi(miktar.removeSuffix("buçuk").trim()) * carpan + carpan / 2
            else -> sayi(miktar) * carpan
        }.takeIf { it > 0 }
    }

    private fun tarihYap(y: Int, a: Int, g: Int): LocalDate? = runCatching { LocalDate.of(y, a, g) }.getOrNull()

    /** Yıl söylenmediyse: yakın geçmişteyse geçmiş kalır, çok gerideyse gelecek yıl kastedilmiştir. */
    private fun yilsiz(ay: Int, gun: Int, bugun: LocalDate): LocalDate? {
        val d = tarihYap(bugun.year, ay, gun) ?: return null
        return if (d.isBefore(bugun.minusDays(60))) d.plusYears(1) else d
    }

    private fun duzelt(s: String): String {
        val x = s.replace(Regex("\\s+"), " ").replace(Regex("\\s+([,.!?])"), "$1").trim()
            .replace(basBaglac, "").trim().trimEnd(',', '.', ';', ':', ' ')
        return x.replaceFirstChar { it.toString().uppercase(TR) }
    }
}
