package com.nothatirlatici

import java.time.LocalDate
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale

object Bicim {
    private val TR = Locale("tr", "TR")
    private val SAAT = DateTimeFormatter.ofPattern("HH:mm", TR)
    private val GUN = DateTimeFormatter.ofPattern("d MMMM EEEE", TR)
    private val GUN_YIL = DateTimeFormatter.ofPattern("d MMMM yyyy EEEE", TR)

    fun saat(z: LocalDateTime): String = z.format(SAAT)

    fun gun(d: LocalDate, bugun: LocalDate = LocalDate.now()): String = when {
        d == bugun -> "Bugün"
        d == bugun.plusDays(1) -> "Yarın"
        d.year == bugun.year -> d.format(GUN)
        else -> d.format(GUN_YIL)
    }

    fun an(z: LocalDateTime) = "${gun(z.toLocalDate())} ${saat(z)}"

    fun once(dk: Int) = when {
        dk == 0 -> "Tam vaktinde"
        dk == 1440 -> "1 gün önce"
        dk % 60 == 0 -> "${dk / 60} saat önce"
        else -> "$dk dakika önce"
    }
}
