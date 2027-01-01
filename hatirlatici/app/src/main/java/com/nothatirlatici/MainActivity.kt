package com.nothatirlatici

import android.Manifest
import android.app.Activity
import android.app.DatePickerDialog
import android.app.NotificationManager
import android.app.TimePickerDialog
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts.RequestPermission
import androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import java.time.LocalDateTime
import java.time.temporal.ChronoUnit

class MainActivity : ComponentActivity() {
    private var izinTazele by mutableIntStateOf(0)

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        enableEdgeToEdge()
        Alarmlar.hepsiniKur(this)
        setContent { Tema { Uygulama(izinTazele) } }
    }

    override fun onResume() {
        super.onResume()
        izinTazele++
    }
}

private val acikRenkler = lightColorScheme(
    primary = Color(0xFF0F4C5C), onPrimary = Color.White,
    primaryContainer = Color(0xFFCFE6EC), onPrimaryContainer = Color(0xFF06262F),
    secondaryContainer = Color(0xFFDDE8EB), onSecondaryContainer = Color(0xFF1B3138),
    tertiary = Color(0xFF9A4A12), tertiaryContainer = Color(0xFFFCE3D0), onTertiaryContainer = Color(0xFF3B1A03),
    background = Color(0xFFF6F8F9), surface = Color(0xFFF6F8F9), surfaceContainerLow = Color.White,
)
private val koyuRenkler = darkColorScheme(
    primary = Color(0xFF8CCBDB), onPrimary = Color(0xFF04303B),
    primaryContainer = Color(0xFF164754), onPrimaryContainer = Color(0xFFCFE6EC),
    tertiary = Color(0xFFF2B48A), tertiaryContainer = Color(0xFF5A2E10), onTertiaryContainer = Color(0xFFFCE3D0),
)

@Composable
private fun Tema(icerik: @Composable () -> Unit) =
    MaterialTheme(if (isSystemInDarkTheme()) koyuRenkler else acikRenkler, content = icerik)

@Composable
private fun Uygulama(izinTazele: Int) {
    // "liste", "ayar", "yeni" ya da "not:<id>"
    var ekran by rememberSaveable { mutableStateOf("liste") }
    val don = { ekran = "liste" }
    if (ekran != "liste" && ekran != "ayar") {
        NotEkrani(ekran.removePrefix("not:").toLongOrNull(), don)
    } else if (ekran == "ayar") {
        BackHandler(onBack = don)
        AyarEkrani(don)
    } else {
        ListeEkrani(izinTazele, { ekran = it })
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ListeEkrani(izinTazele: Int, git: (String) -> Unit) {
    val c = LocalContext.current
    var sekme by rememberSaveable { mutableIntStateOf(0) }
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Not Hatırlatıcı", fontWeight = FontWeight.SemiBold) },
                actions = { IconButton({ git("ayar") }) { Icon(Icons.Default.Settings, "Ayarlar") } },
            )
        },
        floatingActionButton = {
            ExtendedFloatingActionButton({ git("yeni") }, containerColor = MaterialTheme.colorScheme.primary) {
                Icon(Icons.Default.Add, null); Spacer(Modifier.width(8.dp)); Text("Yeni not")
            }
        },
    ) { ic ->
        Column(Modifier.padding(ic)) {
            IzinUyarisi(izinTazele)
            TabRow(sekme) {
                Tab(sekme == 0, { sekme = 0 }, text = { Text("Hatırlatmalar") })
                Tab(sekme == 1, { sekme = 1 }, text = { Text("Notlar") })
            }
            LazyColumn(
                Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp, 16.dp, 16.dp, 96.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                if (sekme == 0) {
                    val (bekleyen, gecen) = Depo.hatirlatmalar.partition { !it.calindi }
                    if (bekleyen.isEmpty()) item {
                        Bos("Bekleyen hatırlatma yok", "Örneğin “Yarın saat 2'de müvekkil Ali ile toplantım var” yazın ya da söyleyin.")
                    }
                    bekleyen.sortedBy { it.hatirlat }.groupBy { it.zaman.toLocalDate() }.toSortedMap().forEach { (gun, hs) ->
                        item(key = "g$gun") { GunBasligi(Bicim.gun(gun)) }
                        items(hs, key = { it.id }) { h -> HatirlatmaKarti(c, h) { git("not:${h.notId}") } }
                    }
                    if (gecen.isNotEmpty()) {
                        item { GunBasligi("Bildirimi gönderilenler") }
                        items(gecen.sortedByDescending { it.hatirlat }, key = { it.id }) { h ->
                            HatirlatmaKarti(c, h) { git("not:${h.notId}") }
                        }
                    }
                } else {
                    if (Depo.notlar.isEmpty()) item { Bos("Henüz not yok", "“Yeni not” ile yazarak ya da konuşarak başlayın.") }
                    items(Depo.notlar, key = { it.id }) { n -> NotKarti(n) { git("not:${n.id}") } }
                }
            }
        }
    }
}

@Composable
private fun Bos(baslik: String, metin: String) = Column(Modifier.fillMaxWidth().padding(vertical = 40.dp, horizontal = 16.dp)) {
    Text(baslik, style = MaterialTheme.typography.titleMedium)
    Spacer(Modifier.height(6.dp))
    Text(metin, color = MaterialTheme.colorScheme.onSurfaceVariant)
}

@Composable
private fun GunBasligi(s: String) =
    Text(s, Modifier.padding(top = 6.dp), style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.primary)

@Composable
private fun Kart(tikla: () -> Unit, icerik: @Composable ColumnScope.() -> Unit) = Card(
    Modifier.fillMaxWidth().clickable(onClick = tikla),
    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLow),
) { Column(Modifier.padding(16.dp), content = icerik) }

@Composable
private fun HatirlatmaKarti(c: Context, h: Hatirlatma, tikla: () -> Unit) = Kart(tikla) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(if (h.calindi) Bicim.an(h.zaman) else Bicim.saat(h.zaman), style = MaterialTheme.typography.headlineSmall)
            Text(h.baslik, fontWeight = FontWeight.Medium)
        }
        if (!h.calindi) Switch(h.acik, { Depo.guncelle(c, h.copy(acik = it)) })
    }
    if (h.detay.isNotBlank()) Onemli(h.detay)
    if (!h.calindi) Text(
        if (h.acik) "Bildirim: ${Bicim.an(h.hatirlat)}" else "Bildirim kapalı", Modifier.padding(top = 8.dp),
        style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant,
    )
}

@Composable
private fun Onemli(s: String) = Surface(
    Modifier.padding(top = 8.dp), shape = MaterialTheme.shapes.small, color = MaterialTheme.colorScheme.tertiaryContainer,
) { Text(s, Modifier.padding(10.dp, 6.dp), style = MaterialTheme.typography.bodyMedium) }

@Composable
private fun NotKarti(n: Not, tikla: () -> Unit) = Kart(tikla) {
    Text(n.metin, maxLines = 4, overflow = TextOverflow.Ellipsis)
    n.onemli.forEach { Onemli(it) }
    val adet = Depo.hatirlatmalar.count { it.notId == n.id }
    Text(
        Bicim.an(n.olusturma) + if (adet > 0) " · $adet hatırlatma" else "", Modifier.padding(top = 8.dp),
        style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant,
    )
}

@Composable
private fun IzinUyarisi(tazele: Int) {
    val c = LocalContext.current
    var sonuc by remember { mutableIntStateOf(0) }
    val bildirimVar = remember(tazele, sonuc) { c.getSystemService(NotificationManager::class.java).areNotificationsEnabled() }
    val alarmVar = remember(tazele) { Alarmlar.izinVar(c) }
    LaunchedEffect(alarmVar) { if (alarmVar) Alarmlar.hepsiniKur(c) }
    val paket = Uri.fromParts("package", c.packageName, null)
    val iste = rememberLauncherForActivityResult(RequestPermission()) { sonuc++ }
    LaunchedEffect(Unit) { if (!bildirimVar && Build.VERSION.SDK_INT >= 33) iste.launch(Manifest.permission.POST_NOTIFICATIONS) }
    if (bildirimVar && alarmVar) return
    Surface(color = MaterialTheme.colorScheme.errorContainer) {
        Row(Modifier.fillMaxWidth().padding(16.dp, 8.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(
                if (!bildirimVar) "Bildirim izni kapalı; hatırlatmalar gelmez." else "Alarm izni kapalı; bildirimler gecikebilir.",
                Modifier.weight(1f),
            )
            TextButton({
                c.startActivity(
                    if (!bildirimVar) Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, c.packageName)
                    else Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, paket),
                )
            }) { Text("İzin ver") }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun NotEkrani(notId: Long?, don: () -> Unit) {
    val c = LocalContext.current
    val eski = remember { Depo.notlar.firstOrNull { it.id == notId } }
    var metin by rememberSaveable { mutableStateOf(eski?.metin.orEmpty()) }
    // null: metin değişti, yeniden çözülecek
    var liste by remember { mutableStateOf(if (eski != null) Depo.hatirlatmalar.filter { it.notId == notId } else null) }
    var silSor by remember { mutableStateOf(false) }
    var cikSor by remember { mutableStateOf(false) }
    var elle by remember { mutableStateOf(false) }

    fun yaz(s: String) { metin = s; elle = false; liste = null }
    val ses = remember { SesliYazim(c) { yaz((metin.trimEnd() + " " + it).trim()) } }
    DisposableEffect(Unit) { onDispose { ses.kapat() } }
    val mikrofon = rememberLauncherForActivityResult(RequestPermission()) { if (it) ses.basla() }

    val cozum = remember(metin) { Cozumleyici.coz(metin, LocalDateTime.now(), Depo.ayarlar.onceDk) }
    val gosterilen = liste ?: cozum.olaylar.mapIndexed { i, o -> Hatirlatma(-1 - i, 0, o.baslik, o.detay, o.zaman, o.hatirlat) }
    val degisti = metin != eski?.metin.orEmpty() || elle
    val cik = { if (degisti || ses.dinliyor) cikSor = true else don() }
    BackHandler(onBack = cik)

    fun degistir(i: Int, h: Hatirlatma?) {
        elle = true
        liste = gosterilen.mapIndexedNotNull { j, x -> if (j == i) h else x }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(if (eski == null) "Yeni not" else "Not") },
                navigationIcon = { IconButton(cik) { Icon(Icons.AutoMirrored.Filled.ArrowBack, "Geri") } },
                actions = {
                    if (eski != null) IconButton({ silSor = true }) { Icon(Icons.Default.Delete, "Notu sil") }
                    TextButton({
                        ses.bitir()
                        val son = metin.trim()
                        // Ses bitirilirken metin değişmiş olabilir; kaydedilen her zaman son metnin çözümüdür.
                        val coz = Cozumleyici.coz(son, LocalDateTime.now(), Depo.ayarlar.onceDk)
                        val hs = liste ?: coz.olaylar.map { Hatirlatma(0, 0, it.baslik, it.detay, it.zaman, it.hatirlat) }
                        Depo.kaydet(c, Not(eski?.id ?: System.currentTimeMillis(), son, eski?.olusturma ?: LocalDateTime.now(), coz.onemli), hs)
                        don()
                    }, enabled = metin.isNotBlank() || ses.ara.isNotBlank()) { Text("Kaydet", fontWeight = FontWeight.Bold) }
                },
            )
        },
    ) { ic ->
        Column(
            Modifier.padding(ic).imePadding().verticalScroll(rememberScrollState()).padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            OutlinedTextField(
                if (ses.ara.isBlank()) metin else (metin.trimEnd() + " " + ses.ara).trim(), { yaz(it) },
                Modifier.fillMaxWidth().heightIn(min = 150.dp), readOnly = ses.dinliyor,
                placeholder = { Text("Yarın saat 2'de müvekkil Ali ile toplantım var, 15 bin lira ödeme yapması gerekiyor") },
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
            )
            Button(
                {
                    if (ses.dinliyor) ses.bitir()
                    else if (c.checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) ses.basla()
                    else mikrofon.launch(Manifest.permission.RECORD_AUDIO)
                },
                Modifier.fillMaxWidth().height(52.dp),
                colors = if (ses.dinliyor) ButtonDefaults.buttonColors(MaterialTheme.colorScheme.error) else ButtonDefaults.buttonColors(),
            ) {
                Icon(if (ses.dinliyor) Icons.Default.Stop else Icons.Default.Mic, null)
                Spacer(Modifier.width(8.dp))
                Text(if (ses.dinliyor) "Dinliyorum, bitirmek için dokunun" else "Konuşarak yaz")
            }
            ses.hata?.let { Text(it, color = MaterialTheme.colorScheme.error) }

            if (gosterilen.isNotEmpty()) GunBasligi("Kurulacak hatırlatmalar")
            gosterilen.forEachIndexed { i, h -> key(h.id) { Duzenle(h, { degistir(i, it) }, { degistir(i, null) }) } }
            if (cozum.onemli.isNotEmpty()) {
                GunBasligi("Önemli")
                cozum.onemli.forEach { Onemli(it) }
            }
            if (metin.isNotBlank()) {
                if (gosterilen.isEmpty()) Text(
                    "Bu notta ileri bir tarih ya da saat bulunamadı.", color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                OutlinedButton({
                    val z = LocalDateTime.now().plusHours(1).truncatedTo(ChronoUnit.MINUTES)
                    elle = true
                    liste = gosterilen + Hatirlatma(-1000 - gosterilen.size, 0, metin.trim().take(80), "", z, z)
                }) { Icon(Icons.Default.AddAlarm, null); Spacer(Modifier.width(8.dp)); Text("Hatırlatma ekle") }
            }
        }
    }

    if (silSor) Sor("Not ve hatırlatmaları silinsin mi?", "Sil", { silSor = false }) { Depo.sil(c, eski!!.id); don() }
    if (cikSor) Sor("Kaydetmeden çıkılsın mı?", "Çık", { cikSor = false }, don)
}

@Composable
private fun Sor(soru: String, evet: String, kapat: () -> Unit, yap: () -> Unit) = AlertDialog(
    kapat, { TextButton({ kapat(); yap() }) { Text(evet) } },
    dismissButton = { TextButton(kapat) { Text("Vazgeç") } }, title = { Text(soru) },
)

private fun anSec(c: Context, ilk: LocalDateTime, sec: (LocalDateTime) -> Unit) {
    DatePickerDialog(c, { _, y, a, g ->
        TimePickerDialog(c, { _, s, d -> sec(LocalDateTime.of(y, a + 1, g, s, d)) }, ilk.hour, ilk.minute, true).show()
    }, ilk.year, ilk.monthValue - 1, ilk.dayOfMonth).show()
}

@Composable
private fun Duzenle(h: Hatirlatma, degis: (Hatirlatma) -> Unit, sil: () -> Unit) {
    val c = LocalContext.current
    fun yeniden(x: Hatirlatma) = degis(x.copy(calindi = !x.hatirlat.isAfter(LocalDateTime.now())))
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLow)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Row(verticalAlignment = Alignment.Top) {
                OutlinedTextField(h.baslik, { degis(h.copy(baslik = it)) }, Modifier.weight(1f), label = { Text("Başlık") })
                IconButton(sil) { Icon(Icons.Default.Close, "Hatırlatmayı kaldır") }
            }
            if (h.detay.isNotBlank()) Onemli(h.detay)
            Satir(Icons.Default.Event, "Zaman", Bicim.an(h.zaman)) {
                anSec(c, h.zaman) {
                    // Aradaki süre korunur: toplantı kayınca bildirim de kayar.
                    yeniden(h.copy(zaman = it, hatirlat = it.minusMinutes(ChronoUnit.MINUTES.between(h.hatirlat, h.zaman))))
                }
            }
            Satir(Icons.Default.Notifications, "Bildirim", Bicim.an(h.hatirlat)) { anSec(c, h.hatirlat) { yeniden(h.copy(hatirlat = it)) } }
            if (!h.hatirlat.isAfter(LocalDateTime.now())) Text(
                "Bildirim saati geçmişte, çalmaz.", color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall,
            )
        }
    }
}

@Composable
private fun Satir(ikon: androidx.compose.ui.graphics.vector.ImageVector, ad: String, deger: String, tikla: () -> Unit) =
    Row(Modifier.fillMaxWidth().clickable(onClick = tikla).padding(vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(ikon, null, tint = MaterialTheme.colorScheme.primary)
        Spacer(Modifier.width(12.dp))
        Text(ad, Modifier.weight(1f))
        Text(deger, fontWeight = FontWeight.Medium, color = MaterialTheme.colorScheme.primary)
    }

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun AyarEkrani(don: () -> Unit) {
    val c = LocalContext.current
    val a = Depo.ayarlar
    var sureAcik by remember { mutableStateOf(false) }
    val sesAdi = remember(a.ses) {
        when (a.ses) {
            null -> "Telefonun varsayılanı"
            "" -> "Sessiz"
            else -> runCatching { RingtoneManager.getRingtone(c, Uri.parse(a.ses)).getTitle(c) }.getOrNull() ?: "Seçilen ses"
        }
    }
    val sesSec = rememberLauncherForActivityResult(StartActivityForResult()) { r ->
        if (r.resultCode == Activity.RESULT_OK) {
            @Suppress("DEPRECATION")
            val u = r.data?.getParcelableExtra<Uri>(RingtoneManager.EXTRA_RINGTONE_PICKED_URI)
            Depo.ayarla(a.copy(ses = when { u == null -> ""; u == Settings.System.DEFAULT_NOTIFICATION_URI -> null; else -> u.toString() }))
        }
    }
    Scaffold(topBar = {
        TopAppBar({ Text("Ayarlar") }, navigationIcon = { IconButton(don) { Icon(Icons.AutoMirrored.Filled.ArrowBack, "Geri") } })
    }) { ic ->
        Column(Modifier.padding(ic).verticalScroll(rememberScrollState())) {
            Ayar("Bildirim sesi", sesAdi) {
                sesSec.launch(
                    Intent(RingtoneManager.ACTION_RINGTONE_PICKER)
                        .putExtra(RingtoneManager.EXTRA_RINGTONE_TYPE, RingtoneManager.TYPE_NOTIFICATION)
                        .putExtra(RingtoneManager.EXTRA_RINGTONE_TITLE, "Bildirim sesi")
                        .putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_DEFAULT, true)
                        .putExtra(RingtoneManager.EXTRA_RINGTONE_SHOW_SILENT, true)
                        .putExtra(RingtoneManager.EXTRA_RINGTONE_DEFAULT_URI, Settings.System.DEFAULT_NOTIFICATION_URI)
                        .putExtra(RingtoneManager.EXTRA_RINGTONE_EXISTING_URI, Alarmlar.sesUri()),
                )
            }
            Box {
                Ayar("Ne kadar önce haber verilsin", Bicim.once(a.onceDk)) { sureAcik = true }
                DropdownMenu(sureAcik, { sureAcik = false }) {
                    listOf(0, 10, 15, 30, 60, 120, 1440).forEach {
                        DropdownMenuItem({ Text(Bicim.once(it)) }, { sureAcik = false; Depo.ayarla(a.copy(onceDk = it)) })
                    }
                }
            }
            ListItem(
                { Text("Alarm gibi çal") }, Modifier.clickable { Depo.ayarla(a.copy(israrli = !a.israrli)) },
                supportingContent = { Text("Ses siz kapatana kadar tekrarlar ve alarm ses düzeyini kullanır.") },
                trailingContent = { Switch(a.israrli, { Depo.ayarla(a.copy(israrli = it)) }) },
            )
            Ayar("Deneme bildirimi gönder", "Seçtiğiniz sesi duyun") { Alarmlar.dene(c) }
            HorizontalDivider()
            Ayar("Pil kısıtlamasını kaldır", "Xiaomi, Samsung, Huawei gibi telefonlarda bildirim gelmezse uygulamayı “Kısıtlama yok” yapın.") {
                c.startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", c.packageName, null)))
            }
        }
    }
}

@Composable
private fun Ayar(ad: String, aciklama: String, tikla: () -> Unit) =
    ListItem({ Text(ad) }, Modifier.clickable(onClick = tikla), supportingContent = { Text(aciklama) })
