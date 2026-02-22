# OCR Text Cleaning Skill

Bu skill, OCR kaynaklı metinlerdeki bozuk dipnot işaretlerini ve artifact'leri tespit edip temizler.

## Referans Dosyalar
- Reusable modül: `skills/ocr-text-cleaning/clean-ocr-text.js`
- Dokümantasyon: `skills/ocr-text-cleaning/README.md`
- Mevcut entegrasyon: `src/services/quranLocal.ts` → `cleanClearQuranText()`

## Görev
Kullanıcının belirttiği dosya veya metindeki OCR artifact'lerini tespit et ve temizle.

### Adımlar:
1. **Analiz**: Hedef dosyayı oku, `analyzeArtifacts` mantığıyla artifact kalıplarını tara
2. **Rapor**: Bulunan kalıpları, etkilenen kayıt sayısını ve örnekleri göster
3. **Temizleme**: `skills/ocr-text-cleaning/clean-ocr-text.js` içindeki ARTIFACT_PATTERNS'ı referans alarak temizleme fonksiyonu yaz veya mevcut fonksiyonu güncelle
4. **Doğrulama**: Temizleme sonrası kalan artifact sayısını kontrol et, 0 olana kadar iterasyon yap
5. **Sonuç**: Kaç kayıt düzeltildiğini raporla

### Önemli Notlar:
- Smart quotes (U+2018/2019/201C) ve ASCII quotes ayrı — regex'lerde hepsini kapsa
- Özel karakterler (®°©™£) çoklu kombinasyonda gelebilir
- Her turda byte-level analiz yap (codepoint dump) kalan sorunlar için
- Orijinal veriyi değiştirme, runtime temizleme fonksiyonu kullan

$ARGUMENTS
