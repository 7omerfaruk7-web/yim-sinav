package com.nothatirlatici

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

/**
 * Konuşmayı Türkçe metne çevirir. Android tanıyıcısı her duraklamada biter;
 * kullanıcı durdurana kadar yeniden başlatılır ki uzun notlar bölünmesin.
 */
class SesliYazim(private val c: Context, private val ekle: (String) -> Unit) : RecognitionListener {
    var dinliyor by mutableStateOf(false); private set
    var ara by mutableStateOf(""); private set
    var hata by mutableStateOf<String?>(null); private set
    private var tanima: SpeechRecognizer? = null
    private var bosTur = 0

    fun basla() {
        hata = null
        if (!SpeechRecognizer.isRecognitionAvailable(c)) {
            hata = "Bu telefonda ses tanıma yok. Play Store'dan Google uygulamasını kurup tekrar deneyin."
            return
        }
        dinliyor = true
        bosTur = 0
        tanima = SpeechRecognizer.createSpeechRecognizer(c).also { it.setRecognitionListener(this) }
        dinle()
    }

    private fun dinle() {
        tanima?.startListening(
            Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "tr-TR")
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true),
        )
    }

    /** Henüz kesinleşmemiş sözler de kaybolmasın diye metne eklenir. */
    fun bitir() {
        if (ara.isNotBlank()) ekle(ara)
        kapat()
    }

    fun kapat() {
        ara = ""
        dinliyor = false
        tanima?.destroy()
        tanima = null
    }

    private fun Bundle?.metin() = this?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty()

    override fun onPartialResults(b: Bundle?) { b.metin().let { if (it.isNotBlank()) ara = it } }

    override fun onResults(b: Bundle?) {
        if (!dinliyor) return
        val m = b.metin().ifBlank { ara }
        ara = ""
        if (m.isNotBlank()) { bosTur = 0; ekle(m) }
        dinle()
    }

    override fun onError(kod: Int) {
        if (!dinliyor) return
        val sessizlik = kod == SpeechRecognizer.ERROR_NO_MATCH || kod == SpeechRecognizer.ERROR_SPEECH_TIMEOUT
        if (ara.isNotBlank()) { ekle(ara); ara = "" }
        if (sessizlik && ++bosTur < 3) { dinle(); return }
        kapat()
        hata = when (kod) {
            SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "Ses gelmeyince dinleme durdu."
            SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT, SpeechRecognizer.ERROR_SERVER,
            -> "Ses tanıma internete ulaşamadı. Bağlantıyı kontrol edin ya da notu yazın."
            SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "Mikrofon izni gerekiyor."
            12, 13 -> "Türkçe ses paketi yüklü değil. Google uygulamasının ses ayarlarından Türkçeyi ekleyin."
            else -> "Ses tanıma durdu (kod $kod). Tekrar deneyin."
        }
    }

    override fun onReadyForSpeech(b: Bundle?) {}
    override fun onBeginningOfSpeech() {}
    override fun onRmsChanged(v: Float) {}
    override fun onBufferReceived(b: ByteArray?) {}
    override fun onEndOfSpeech() {}
    override fun onEvent(t: Int, b: Bundle?) {}
}
