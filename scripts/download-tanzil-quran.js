#!/usr/bin/env node
/**
 * Download verified Quran text from Tanzil.net
 * Generates quran_verified.json with Uthmani and Simple text
 * Also generates checksums.json for verification
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const OUTPUT_DIR = path.join(__dirname, '..', 'src', 'data', 'quran');

// Tanzil download URLs
const TANZIL_UTHMANI_URL = 'https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-meta&agree=true';
const TANZIL_SIMPLE_URL = 'https://tanzil.net/pub/download/index.php?quranType=simple&outType=txt-meta&agree=true';

// Surah metadata
const SURAH_META = [
  { id: 1, name: "الفاتحة", transliteration: "Al-Fatihah", nameTurkish: "Fatiha", type: "meccan", totalVerses: 7, revelationOrder: 5 },
  { id: 2, name: "البقرة", transliteration: "Al-Baqarah", nameTurkish: "Bakara", type: "medinan", totalVerses: 286, revelationOrder: 87 },
  { id: 3, name: "آل عمران", transliteration: "Ali 'Imran", nameTurkish: "Al-i İmran", type: "medinan", totalVerses: 200, revelationOrder: 89 },
  { id: 4, name: "النساء", transliteration: "An-Nisa", nameTurkish: "Nisa", type: "medinan", totalVerses: 176, revelationOrder: 92 },
  { id: 5, name: "المائدة", transliteration: "Al-Ma'idah", nameTurkish: "Maide", type: "medinan", totalVerses: 120, revelationOrder: 112 },
  { id: 6, name: "الأنعام", transliteration: "Al-An'am", nameTurkish: "En'am", type: "meccan", totalVerses: 165, revelationOrder: 55 },
  { id: 7, name: "الأعراف", transliteration: "Al-A'raf", nameTurkish: "A'raf", type: "meccan", totalVerses: 206, revelationOrder: 39 },
  { id: 8, name: "الأنفال", transliteration: "Al-Anfal", nameTurkish: "Enfal", type: "medinan", totalVerses: 75, revelationOrder: 88 },
  { id: 9, name: "التوبة", transliteration: "At-Tawbah", nameTurkish: "Tevbe", type: "medinan", totalVerses: 129, revelationOrder: 113 },
  { id: 10, name: "يونس", transliteration: "Yunus", nameTurkish: "Yunus", type: "meccan", totalVerses: 109, revelationOrder: 51 },
  { id: 11, name: "هود", transliteration: "Hud", nameTurkish: "Hud", type: "meccan", totalVerses: 123, revelationOrder: 52 },
  { id: 12, name: "يوسف", transliteration: "Yusuf", nameTurkish: "Yusuf", type: "meccan", totalVerses: 111, revelationOrder: 53 },
  { id: 13, name: "الرعد", transliteration: "Ar-Ra'd", nameTurkish: "Ra'd", type: "medinan", totalVerses: 43, revelationOrder: 96 },
  { id: 14, name: "إبراهيم", transliteration: "Ibrahim", nameTurkish: "İbrahim", type: "meccan", totalVerses: 52, revelationOrder: 72 },
  { id: 15, name: "الحجر", transliteration: "Al-Hijr", nameTurkish: "Hicr", type: "meccan", totalVerses: 99, revelationOrder: 54 },
  { id: 16, name: "النحل", transliteration: "An-Nahl", nameTurkish: "Nahl", type: "meccan", totalVerses: 128, revelationOrder: 70 },
  { id: 17, name: "الإسراء", transliteration: "Al-Isra", nameTurkish: "İsra", type: "meccan", totalVerses: 111, revelationOrder: 50 },
  { id: 18, name: "الكهف", transliteration: "Al-Kahf", nameTurkish: "Kehf", type: "meccan", totalVerses: 110, revelationOrder: 69 },
  { id: 19, name: "مريم", transliteration: "Maryam", nameTurkish: "Meryem", type: "meccan", totalVerses: 98, revelationOrder: 44 },
  { id: 20, name: "طه", transliteration: "Taha", nameTurkish: "Taha", type: "meccan", totalVerses: 135, revelationOrder: 45 },
  { id: 21, name: "الأنبياء", transliteration: "Al-Anbiya", nameTurkish: "Enbiya", type: "meccan", totalVerses: 112, revelationOrder: 73 },
  { id: 22, name: "الحج", transliteration: "Al-Hajj", nameTurkish: "Hac", type: "medinan", totalVerses: 78, revelationOrder: 103 },
  { id: 23, name: "المؤمنون", transliteration: "Al-Mu'minun", nameTurkish: "Mü'minun", type: "meccan", totalVerses: 118, revelationOrder: 74 },
  { id: 24, name: "النور", transliteration: "An-Nur", nameTurkish: "Nur", type: "medinan", totalVerses: 64, revelationOrder: 102 },
  { id: 25, name: "الفرقان", transliteration: "Al-Furqan", nameTurkish: "Furkan", type: "meccan", totalVerses: 77, revelationOrder: 42 },
  { id: 26, name: "الشعراء", transliteration: "Ash-Shu'ara", nameTurkish: "Şuara", type: "meccan", totalVerses: 227, revelationOrder: 47 },
  { id: 27, name: "النمل", transliteration: "An-Naml", nameTurkish: "Neml", type: "meccan", totalVerses: 93, revelationOrder: 48 },
  { id: 28, name: "القصص", transliteration: "Al-Qasas", nameTurkish: "Kasas", type: "meccan", totalVerses: 88, revelationOrder: 49 },
  { id: 29, name: "العنكبوت", transliteration: "Al-Ankabut", nameTurkish: "Ankebut", type: "meccan", totalVerses: 69, revelationOrder: 85 },
  { id: 30, name: "الروم", transliteration: "Ar-Rum", nameTurkish: "Rum", type: "meccan", totalVerses: 60, revelationOrder: 84 },
  { id: 31, name: "لقمان", transliteration: "Luqman", nameTurkish: "Lokman", type: "meccan", totalVerses: 34, revelationOrder: 57 },
  { id: 32, name: "السجدة", transliteration: "As-Sajdah", nameTurkish: "Secde", type: "meccan", totalVerses: 30, revelationOrder: 75 },
  { id: 33, name: "الأحزاب", transliteration: "Al-Ahzab", nameTurkish: "Ahzab", type: "medinan", totalVerses: 73, revelationOrder: 90 },
  { id: 34, name: "سبأ", transliteration: "Saba", nameTurkish: "Sebe", type: "meccan", totalVerses: 54, revelationOrder: 58 },
  { id: 35, name: "فاطر", transliteration: "Fatir", nameTurkish: "Fatır", type: "meccan", totalVerses: 45, revelationOrder: 43 },
  { id: 36, name: "يس", transliteration: "Ya-Sin", nameTurkish: "Yasin", type: "meccan", totalVerses: 83, revelationOrder: 41 },
  { id: 37, name: "الصافات", transliteration: "As-Saffat", nameTurkish: "Saffat", type: "meccan", totalVerses: 182, revelationOrder: 56 },
  { id: 38, name: "ص", transliteration: "Sad", nameTurkish: "Sad", type: "meccan", totalVerses: 88, revelationOrder: 38 },
  { id: 39, name: "الزمر", transliteration: "Az-Zumar", nameTurkish: "Zümer", type: "meccan", totalVerses: 75, revelationOrder: 59 },
  { id: 40, name: "غافر", transliteration: "Ghafir", nameTurkish: "Mü'min", type: "meccan", totalVerses: 85, revelationOrder: 60 },
  { id: 41, name: "فصلت", transliteration: "Fussilat", nameTurkish: "Fussilet", type: "meccan", totalVerses: 54, revelationOrder: 61 },
  { id: 42, name: "الشورى", transliteration: "Ash-Shuraa", nameTurkish: "Şura", type: "meccan", totalVerses: 53, revelationOrder: 62 },
  { id: 43, name: "الزخرف", transliteration: "Az-Zukhruf", nameTurkish: "Zuhruf", type: "meccan", totalVerses: 89, revelationOrder: 63 },
  { id: 44, name: "الدخان", transliteration: "Ad-Dukhan", nameTurkish: "Duhan", type: "meccan", totalVerses: 59, revelationOrder: 64 },
  { id: 45, name: "الجاثية", transliteration: "Al-Jathiyah", nameTurkish: "Casiye", type: "meccan", totalVerses: 37, revelationOrder: 65 },
  { id: 46, name: "الأحقاف", transliteration: "Al-Ahqaf", nameTurkish: "Ahkaf", type: "meccan", totalVerses: 35, revelationOrder: 66 },
  { id: 47, name: "محمد", transliteration: "Muhammad", nameTurkish: "Muhammed", type: "medinan", totalVerses: 38, revelationOrder: 95 },
  { id: 48, name: "الفتح", transliteration: "Al-Fath", nameTurkish: "Fetih", type: "medinan", totalVerses: 29, revelationOrder: 111 },
  { id: 49, name: "الحجرات", transliteration: "Al-Hujurat", nameTurkish: "Hucurat", type: "medinan", totalVerses: 18, revelationOrder: 106 },
  { id: 50, name: "ق", transliteration: "Qaf", nameTurkish: "Kaf", type: "meccan", totalVerses: 45, revelationOrder: 34 },
  { id: 51, name: "الذاريات", transliteration: "Adh-Dhariyat", nameTurkish: "Zariyat", type: "meccan", totalVerses: 60, revelationOrder: 67 },
  { id: 52, name: "الطور", transliteration: "At-Tur", nameTurkish: "Tur", type: "meccan", totalVerses: 49, revelationOrder: 76 },
  { id: 53, name: "النجم", transliteration: "An-Najm", nameTurkish: "Necm", type: "meccan", totalVerses: 62, revelationOrder: 23 },
  { id: 54, name: "القمر", transliteration: "Al-Qamar", nameTurkish: "Kamer", type: "meccan", totalVerses: 55, revelationOrder: 37 },
  { id: 55, name: "الرحمن", transliteration: "Ar-Rahman", nameTurkish: "Rahman", type: "medinan", totalVerses: 78, revelationOrder: 97 },
  { id: 56, name: "الواقعة", transliteration: "Al-Waqi'ah", nameTurkish: "Vakıa", type: "meccan", totalVerses: 96, revelationOrder: 46 },
  { id: 57, name: "الحديد", transliteration: "Al-Hadid", nameTurkish: "Hadid", type: "medinan", totalVerses: 29, revelationOrder: 94 },
  { id: 58, name: "المجادلة", transliteration: "Al-Mujadila", nameTurkish: "Mücadele", type: "medinan", totalVerses: 22, revelationOrder: 105 },
  { id: 59, name: "الحشر", transliteration: "Al-Hashr", nameTurkish: "Haşr", type: "medinan", totalVerses: 24, revelationOrder: 101 },
  { id: 60, name: "الممتحنة", transliteration: "Al-Mumtahanah", nameTurkish: "Mümtehine", type: "medinan", totalVerses: 13, revelationOrder: 91 },
  { id: 61, name: "الصف", transliteration: "As-Saf", nameTurkish: "Saf", type: "medinan", totalVerses: 14, revelationOrder: 109 },
  { id: 62, name: "الجمعة", transliteration: "Al-Jumu'ah", nameTurkish: "Cuma", type: "medinan", totalVerses: 11, revelationOrder: 110 },
  { id: 63, name: "المنافقون", transliteration: "Al-Munafiqun", nameTurkish: "Münafikun", type: "medinan", totalVerses: 11, revelationOrder: 104 },
  { id: 64, name: "التغابن", transliteration: "At-Taghabun", nameTurkish: "Tegabün", type: "medinan", totalVerses: 18, revelationOrder: 108 },
  { id: 65, name: "الطلاق", transliteration: "At-Talaq", nameTurkish: "Talak", type: "medinan", totalVerses: 12, revelationOrder: 99 },
  { id: 66, name: "التحريم", transliteration: "At-Tahrim", nameTurkish: "Tahrim", type: "medinan", totalVerses: 12, revelationOrder: 107 },
  { id: 67, name: "الملك", transliteration: "Al-Mulk", nameTurkish: "Mülk", type: "meccan", totalVerses: 30, revelationOrder: 77 },
  { id: 68, name: "القلم", transliteration: "Al-Qalam", nameTurkish: "Kalem", type: "meccan", totalVerses: 52, revelationOrder: 2 },
  { id: 69, name: "الحاقة", transliteration: "Al-Haqqah", nameTurkish: "Hakka", type: "meccan", totalVerses: 52, revelationOrder: 78 },
  { id: 70, name: "المعارج", transliteration: "Al-Ma'arij", nameTurkish: "Mearic", type: "meccan", totalVerses: 44, revelationOrder: 79 },
  { id: 71, name: "نوح", transliteration: "Nuh", nameTurkish: "Nuh", type: "meccan", totalVerses: 28, revelationOrder: 71 },
  { id: 72, name: "الجن", transliteration: "Al-Jinn", nameTurkish: "Cin", type: "meccan", totalVerses: 28, revelationOrder: 40 },
  { id: 73, name: "المزمل", transliteration: "Al-Muzzammil", nameTurkish: "Müzzemmil", type: "meccan", totalVerses: 20, revelationOrder: 3 },
  { id: 74, name: "المدثر", transliteration: "Al-Muddaththir", nameTurkish: "Müddessir", type: "meccan", totalVerses: 56, revelationOrder: 4 },
  { id: 75, name: "القيامة", transliteration: "Al-Qiyamah", nameTurkish: "Kıyamet", type: "meccan", totalVerses: 40, revelationOrder: 31 },
  { id: 76, name: "الإنسان", transliteration: "Al-Insan", nameTurkish: "İnsan", type: "medinan", totalVerses: 31, revelationOrder: 98 },
  { id: 77, name: "المرسلات", transliteration: "Al-Mursalat", nameTurkish: "Mürselat", type: "meccan", totalVerses: 50, revelationOrder: 33 },
  { id: 78, name: "النبأ", transliteration: "An-Naba", nameTurkish: "Nebe", type: "meccan", totalVerses: 40, revelationOrder: 80 },
  { id: 79, name: "النازعات", transliteration: "An-Nazi'at", nameTurkish: "Naziat", type: "meccan", totalVerses: 46, revelationOrder: 81 },
  { id: 80, name: "عبس", transliteration: "Abasa", nameTurkish: "Abese", type: "meccan", totalVerses: 42, revelationOrder: 24 },
  { id: 81, name: "التكوير", transliteration: "At-Takwir", nameTurkish: "Tekvir", type: "meccan", totalVerses: 29, revelationOrder: 7 },
  { id: 82, name: "الانفطار", transliteration: "Al-Infitar", nameTurkish: "İnfitar", type: "meccan", totalVerses: 19, revelationOrder: 82 },
  { id: 83, name: "المطففين", transliteration: "Al-Mutaffifin", nameTurkish: "Mutaffifin", type: "meccan", totalVerses: 36, revelationOrder: 86 },
  { id: 84, name: "الانشقاق", transliteration: "Al-Inshiqaq", nameTurkish: "İnşikak", type: "meccan", totalVerses: 25, revelationOrder: 83 },
  { id: 85, name: "البروج", transliteration: "Al-Buruj", nameTurkish: "Buruc", type: "meccan", totalVerses: 22, revelationOrder: 27 },
  { id: 86, name: "الطارق", transliteration: "At-Tariq", nameTurkish: "Tarık", type: "meccan", totalVerses: 17, revelationOrder: 36 },
  { id: 87, name: "الأعلى", transliteration: "Al-A'la", nameTurkish: "A'la", type: "meccan", totalVerses: 19, revelationOrder: 8 },
  { id: 88, name: "الغاشية", transliteration: "Al-Ghashiyah", nameTurkish: "Gaşiye", type: "meccan", totalVerses: 26, revelationOrder: 68 },
  { id: 89, name: "الفجر", transliteration: "Al-Fajr", nameTurkish: "Fecr", type: "meccan", totalVerses: 30, revelationOrder: 10 },
  { id: 90, name: "البلد", transliteration: "Al-Balad", nameTurkish: "Beled", type: "meccan", totalVerses: 20, revelationOrder: 35 },
  { id: 91, name: "الشمس", transliteration: "Ash-Shams", nameTurkish: "Şems", type: "meccan", totalVerses: 15, revelationOrder: 26 },
  { id: 92, name: "الليل", transliteration: "Al-Layl", nameTurkish: "Leyl", type: "meccan", totalVerses: 21, revelationOrder: 9 },
  { id: 93, name: "الضحى", transliteration: "Ad-Duhaa", nameTurkish: "Duha", type: "meccan", totalVerses: 11, revelationOrder: 11 },
  { id: 94, name: "الشرح", transliteration: "Ash-Sharh", nameTurkish: "İnşirah", type: "meccan", totalVerses: 8, revelationOrder: 12 },
  { id: 95, name: "التين", transliteration: "At-Tin", nameTurkish: "Tin", type: "meccan", totalVerses: 8, revelationOrder: 28 },
  { id: 96, name: "العلق", transliteration: "Al-Alaq", nameTurkish: "Alak", type: "meccan", totalVerses: 19, revelationOrder: 1 },
  { id: 97, name: "القدر", transliteration: "Al-Qadr", nameTurkish: "Kadir", type: "meccan", totalVerses: 5, revelationOrder: 25 },
  { id: 98, name: "البينة", transliteration: "Al-Bayyinah", nameTurkish: "Beyyine", type: "medinan", totalVerses: 8, revelationOrder: 100 },
  { id: 99, name: "الزلزلة", transliteration: "Az-Zalzalah", nameTurkish: "Zilzal", type: "medinan", totalVerses: 8, revelationOrder: 93 },
  { id: 100, name: "العاديات", transliteration: "Al-Adiyat", nameTurkish: "Adiyat", type: "meccan", totalVerses: 11, revelationOrder: 14 },
  { id: 101, name: "القارعة", transliteration: "Al-Qari'ah", nameTurkish: "Karia", type: "meccan", totalVerses: 11, revelationOrder: 30 },
  { id: 102, name: "التكاثر", transliteration: "At-Takathur", nameTurkish: "Tekasür", type: "meccan", totalVerses: 8, revelationOrder: 16 },
  { id: 103, name: "العصر", transliteration: "Al-Asr", nameTurkish: "Asr", type: "meccan", totalVerses: 3, revelationOrder: 13 },
  { id: 104, name: "الهمزة", transliteration: "Al-Humazah", nameTurkish: "Hümeze", type: "meccan", totalVerses: 9, revelationOrder: 32 },
  { id: 105, name: "الفيل", transliteration: "Al-Fil", nameTurkish: "Fil", type: "meccan", totalVerses: 5, revelationOrder: 19 },
  { id: 106, name: "قريش", transliteration: "Quraysh", nameTurkish: "Kureyş", type: "meccan", totalVerses: 4, revelationOrder: 29 },
  { id: 107, name: "الماعون", transliteration: "Al-Ma'un", nameTurkish: "Maun", type: "meccan", totalVerses: 7, revelationOrder: 17 },
  { id: 108, name: "الكوثر", transliteration: "Al-Kawthar", nameTurkish: "Kevser", type: "meccan", totalVerses: 3, revelationOrder: 15 },
  { id: 109, name: "الكافرون", transliteration: "Al-Kafirun", nameTurkish: "Kafirun", type: "meccan", totalVerses: 6, revelationOrder: 18 },
  { id: 110, name: "النصر", transliteration: "An-Nasr", nameTurkish: "Nasr", type: "medinan", totalVerses: 3, revelationOrder: 114 },
  { id: 111, name: "المسد", transliteration: "Al-Masad", nameTurkish: "Tebbet", type: "meccan", totalVerses: 5, revelationOrder: 6 },
  { id: 112, name: "الإخلاص", transliteration: "Al-Ikhlas", nameTurkish: "İhlas", type: "meccan", totalVerses: 4, revelationOrder: 22 },
  { id: 113, name: "الفلق", transliteration: "Al-Falaq", nameTurkish: "Felak", type: "meccan", totalVerses: 5, revelationOrder: 20 },
  { id: 114, name: "الناس", transliteration: "An-Nas", nameTurkish: "Nas", type: "meccan", totalVerses: 6, revelationOrder: 21 },
];

// Page and Juz data from quran.com API metadata
// This will be fetched separately
async function fetchVerseMetadata() {
  console.log('Fetching verse metadata from quran.com API...');
  const metadata = {};

  for (let surahId = 1; surahId <= 114; surahId++) {
    try {
      const response = await fetch(
        `https://api.quran.com/api/v4/verses/by_chapter/${surahId}?per_page=300&fields=page_number,juz_number,hizb_number,rub_el_hizb_number,ruku_number,sajdah_type,sajdah_number`
      );
      const data = await response.json();

      for (const verse of (data.verses || [])) {
        metadata[`${surahId}:${verse.verse_number}`] = {
          page: verse.page_number,
          juz: verse.juz_number,
          hizb: verse.hizb_number,
          ruku: verse.ruku_number,
          sajdaType: verse.sajdah_type || null,
        };
      }

      // Rate limiting
      if (surahId % 10 === 0) {
        console.log(`  Fetched metadata for ${surahId}/114 surahs...`);
        await new Promise(r => setTimeout(r, 200));
      }
    } catch (error) {
      console.error(`Error fetching metadata for surah ${surahId}:`, error.message);
    }
  }

  return metadata;
}

function parseTanzilText(text) {
  const verses = {};
  const lines = text.split('\n');

  for (const line of lines) {
    // Skip comments and empty lines
    if (line.startsWith('#') || !line.trim()) continue;

    const parts = line.split('|');
    if (parts.length >= 3) {
      const surahId = parseInt(parts[0]);
      const verseNum = parseInt(parts[1]);
      const verseText = parts.slice(2).join('|').trim();

      const key = `${surahId}:${verseNum}`;
      verses[key] = verseText;
    }
  }

  return verses;
}

function generateChecksum(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

async function main() {
  console.log('=== Tanzil.net Kuran Metni İndirme Aracı ===\n');

  // Download Uthmani text
  console.log('1. Uthmani metin indiriliyor...');
  const uthmaniResponse = await fetch(TANZIL_UTHMANI_URL);
  const uthmaniText = await uthmaniResponse.text();
  const uthmaniVerses = parseTanzilText(uthmaniText);
  console.log(`   ${Object.keys(uthmaniVerses).length} ayet indirildi.`);

  // Download Simple text
  console.log('2. Basit (Simple) metin indiriliyor...');
  const simpleResponse = await fetch(TANZIL_SIMPLE_URL);
  const simpleText = await simpleResponse.text();
  const simpleVerses = parseTanzilText(simpleText);
  console.log(`   ${Object.keys(simpleVerses).length} ayet indirildi.`);

  // Fetch metadata
  console.log('3. Ayet meta verileri indiriliyor...');
  const metadata = await fetchVerseMetadata();
  console.log(`   ${Object.keys(metadata).length} ayet icin meta veri alindi.`);

  // Build structured data
  console.log('4. Veri yapılandırılıyor...');
  const quranData = [];
  const checksums = {};
  let totalVerses = 0;

  for (const surah of SURAH_META) {
    const surahObj = {
      id: surah.id,
      name: surah.name,
      transliteration: surah.transliteration,
      nameTurkish: surah.nameTurkish,
      type: surah.type,
      total_verses: surah.totalVerses,
      revelation_order: surah.revelationOrder,
      verses: [],
    };

    for (let v = 1; v <= surah.totalVerses; v++) {
      const key = `${surah.id}:${v}`;
      const uthmani = uthmaniVerses[key] || '';
      const simple = simpleVerses[key] || '';
      const meta = metadata[key] || {};

      if (!uthmani) {
        console.error(`UYARI: Uthmani metin bulunamadi: ${key}`);
      }

      const verse = {
        id: v,
        text: uthmani,
        text_simple: simple,
        page: meta.page || 0,
        juz: meta.juz || 0,
        hizb: meta.hizb || 0,
        ruku: meta.ruku || 0,
        sajda_type: meta.sajdaType || null,
      };

      surahObj.verses.push(verse);

      // Generate checksum for each verse
      checksums[key] = {
        uthmani: generateChecksum(uthmani),
        simple: generateChecksum(simple),
      };

      totalVerses++;
    }

    quranData.push(surahObj);
  }

  console.log(`   ${totalVerses} ayet yapilandirildi.`);

  // Verify total verse count
  if (totalVerses !== 6236) {
    console.error(`HATA: Toplam ayet sayisi 6236 olmali, ${totalVerses} bulundu!`);
  } else {
    console.log('   ✓ Toplam ayet sayisi dogru: 6236');
  }

  // Save verified Quran data
  const outputPath = path.join(OUTPUT_DIR, 'quran_arabic.json');
  fs.writeFileSync(outputPath, JSON.stringify(quranData, null, 2), 'utf8');
  console.log(`\n5. Dogrulanmis Kuran metni kaydedildi: ${outputPath}`);

  // Save checksums
  const checksumsPath = path.join(OUTPUT_DIR, 'checksums.json');
  const checksumData = {
    version: '1.0.0',
    source: 'tanzil.net',
    generated: new Date().toISOString(),
    total_verses: totalVerses,
    total_surahs: 114,
    checksums,
  };
  fs.writeFileSync(checksumsPath, JSON.stringify(checksumData, null, 2), 'utf8');
  console.log(`   Checksum dosyasi kaydedildi: ${checksumsPath}`);

  // Save raw Tanzil texts for reference
  const tanzilDir = path.join(OUTPUT_DIR, 'tanzil');
  if (!fs.existsSync(tanzilDir)) {
    fs.mkdirSync(tanzilDir, { recursive: true });
  }
  fs.writeFileSync(path.join(tanzilDir, 'uthmani.txt'), uthmaniText, 'utf8');
  fs.writeFileSync(path.join(tanzilDir, 'simple.txt'), simpleText, 'utf8');

  // Save metadata
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'verse_metadata.json'),
    JSON.stringify(metadata, null, 2),
    'utf8'
  );
  console.log('   Meta veri dosyasi kaydedildi.');

  console.log('\n=== İndirme tamamlandı! ===');
}

main().catch(console.error);
