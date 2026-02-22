# OCR Text Cleaning Skill

## Ne Yapar?
OCR (Optical Character Recognition) ile taranmış metinlerdeki bozuk dipnot işaretlerini, özel karakter artifactlerini ve garbled text'leri temizler.

## Ne Zaman Kullanılır?
- Archive.org, Google Books vb. kaynaklardan DJVU/PDF → text dönüşümü yapıldığında
- Dini/akademik metinlerdeki dipnot numaraları metne karışmışsa
- OCR çıktısında `®`, `°`, `©`, `™`, `£` gibi anlamsız karakterler varsa
- Kelimeler rakamlarla birleşmişse (`youll228]`, `Hel4230]`)

## Kullanım

```javascript
const { cleanOCRText, analyzeArtifacts, verifyClean } = require('./clean-ocr-text');

// Tek metin temizleme
const cleaned = cleanOCRText("This is the Book!'4/—a guide for those mindful");
// → "This is the Book!—a guide for those mindful"

// Toplu analiz (JSON: { groupId: { itemId: "text" } })
const data = JSON.parse(fs.readFileSync('quran_clearquran.json'));
const report = analyzeArtifacts(data);
console.log(report);
// { totalItems: 6236, affectedItems: 691, affectedPercent: '11.1%', ... }

// Temizleme sonrası doğrulama
const issues = verifyClean(data);
console.log(`Kalan sorun: ${issues.length}`); // 0 olmalı
```

## Tespit Edilen 18 Artifact Kalıbı

| # | Kalıp | Örnek | Açıklama |
|---|-------|-------|----------|
| 1 | `'digits!` / `'digits]` | `'422!`, `'235]` | Dipnot numarası |
| 2 | `'digits/—` | `'4/—a` | Dipnot + em-dash |
| 3 | `£!` / `°£!` | `,°£!` | Para birimi artifact |
| 4 | `\|stuff!` / `\|stuff]` | `\|®!`, `\|22]` | Pipe-delimited marker |
| 5 | `!stuff!` / `!stuff]` | `!Z®!`, `!=13]` | Ünlem-delimited marker |
| 6 | `word+digits]` | `youll228]` | Kelimeye yapışık rakam |
| 7 | `punct+digits]` | `.223]` | Bağımsız dipnot ref |
| 8 | `!!` | `!=!!` | Çift ünlem |
| 9 | `\| word` → `I word` | `\| have` | Pipe → I (OCR) |
| 10 | `1°99` | `1°99 worship` | Garbled separator |
| 11 | `_word` | `_scolding` | Alt çizgi artifact |
| 12 | `{...}` | `{222 who` | Küme parantez |
| 13 | `« » §` | `« /~-)` | Guillemet/section sign |
| 14 | `$digit` | `$9 look` | Dolar işareti |
| 15 | `/~...` | `/~-)` | Slash-tilde |
| 16 | `word*` | `easily*` | Yetim asterisk |
| 17 | `® ™ ° © £` | izole | OCR özel karakter |
| 18 | çoklu boşluk | `  ` | Whitespace collapse |

## Alınan Dersler

### 1. OCR Kaynağı Analizi Kritik
- **Önce analiz, sonra temizleme.** `analyzeArtifacts()` ile veriyi tara, kalıpları anla, sonra regex yaz.
- Archive.org DJVU'lar özellikle sorunlu — dipnot numaraları, sayfa başlıkları ve özel karakterler metne karışıyor.

### 2. Smart Quotes vs ASCII Quotes
- OCR çıktıları karışık kullanır: `'` (U+0027), `'` (U+2018), `'` (U+2019), `"` (U+201C)
- Regex'lerde **tüm varyantları** kapsamak şart: `[',\u2018\u2019\u201C]`

### 3. Özel Karakterler Çoklu Kombinasyonda Gelir
- Tek `®` değil, `°®`, `©1°`, `®4°` gibi kombinasyonlar var
- Regex'te `[\u00AE\u00B0\u00A9\u2122]*` ile 0+ tekrara izin ver

### 4. İteratif Yaklaşım Gerekli
- İlk regex seti %41.5 yakaladı → genişletildi → %99.5 → son 1 ayet de düzeltildi → %100
- Her turda `verifyClean()` ile doğrulama yap, kalan sorunları analiz et

### 5. Mevcut Kodu Kırma
- Temizleme fonksiyonu runtime'da çalışır, kaynak JSON'a dokunmaz
- Bu sayede orijinal veri korunur, temizleme mantığı iyileştirilebilir

### 6. Test Methodology
```
1. analyzeArtifacts(data) → kaç ayet etkileniyor, hangi kalıplar
2. cleanOCRText() regex'lerini yaz
3. verifyClean(data) → kalan sorun sayısı
4. Kalan sorunların byte-level analizi (codepoint dump)
5. Regex güncelle, tekrar doğrula
6. 0 sorun kalana kadar tekrarla
```

## Dosyalar
- `clean-ocr-text.js` — Reusable temizleme modülü (cleanOCRText, analyzeArtifacts, verifyClean)
- `README.md` — Bu dosya

## Entegrasyon Örneği (Clear Quran)
```
Kaynak: quranLocal.ts → cleanClearQuranText()
Veri:   src/data/quran/quran_clearquran.json (6236 ayet)
Sonuç:  691 bozuk ayet → 0 bozuk ayet
```
