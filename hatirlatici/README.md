# Not Hatırlatıcı (Android)

Yazılan ya da konuşulan Türkçe nottan tarih ve saati bulur, olaydan önce bildirim gönderir.

- `Cozumleyici.kt`: metinden tarih, saat, tutar ve önemli cümleleri çıkarır (telefonda, internetsiz)
- `Alarmlar.kt`: alarm kurma, bildirim, ses kanalı, erteleme
- `SesliYazim.kt`: telefonun ses tanıma hizmetiyle Türkçe yazıya çevirme
- `Depo.kt`: notların ve ayarların saklanması

Android 8.0 ve üstü.

## Derleme

    gradle :app:testDebugUnitTest :app:assembleRelease

Release imzası için bu klasöre `imza.jks` ve `imza.properties` (`dosya`, `ad`, `parola`) konur.
İkisi de depoya eklenmez. Yeni sürümün eskisinin üstüne kurulabilmesi için hep aynı anahtar kullanılmalıdır.
