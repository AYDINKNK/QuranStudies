// Local Quran data service - uses downloaded JSON files
// Data source: Tanzil.net verified Uthmani text + multiple translations

import quranArabic from "../data/quran/quran_arabic.json";
import quranTurkish from "../data/quran/quran_turkish.json";
import quranEnglish from "../data/quran/quran_english.json";
import quranHaleem from "../data/quran/quran_haleem.json";
import quranClearQuran from "../data/quran/quran_clearquran.json";
import quranStudyQuran from "../data/quran/quran_studyquran.json";
import studyQuranCommentary from "../data/quran/studyquran_commentary.json";
import kuranYoluCommentary from "../data/quran/kuranyolu_commentary.json";
import diyanetRanges from "../data/quran/diyanet_ranges.json";
import hayratMeal from "../data/quran/hayrat_meal.json";
import sabuniTefsir from "../data/quran/sabuni_tefsir.json";
import derzeveTefsir from "../data/quran/derveze_tefsir.json";

// Elmalılı tefsir - lazy loaded due to large file size (12.8 MB)
let elmaliliTefsirData: Record<string, ElmaliliSurahData> | null = null;
let elmaliliTefsirLoading: Promise<Record<string, ElmaliliSurahData>> | null = null;

interface ElmaliliSurahData {
  surah_id: number;
  surah_name: string;
  pages: string[];
  tefsir: string;
}

async function loadElmaliliTefsir(): Promise<Record<string, ElmaliliSurahData>> {
  if (elmaliliTefsirData) return elmaliliTefsirData;

  // Return existing loading promise if already in progress
  if (elmaliliTefsirLoading) return elmaliliTefsirLoading;

  elmaliliTefsirLoading = (async () => {
    try {
      // Use require for Node.js/bundler or fetch for browser
      if (typeof require !== 'undefined') {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const data = require("../data/quran/elmalili_tefsir.json");
        elmaliliTefsirData = data.surahs || {};
      } else {
        // Browser environment - fetch from public
        const response = await fetch('/data/quran/elmalili_tefsir.json');
        const data = await response.json();
        elmaliliTefsirData = data.surahs || {};
      }
      return elmaliliTefsirData;
    } catch (error) {
      console.warn("Elmalılı tefsir yüklenemedi:", error);
      elmaliliTefsirData = {};
      return {};
    }
  })();

  return elmaliliTefsirLoading;
}

function getElmaliliTefsirSync(): Record<string, ElmaliliSurahData> {
  return elmaliliTefsirData || {};
}

// Clean Clear Quran text - remove garbled footnote markers from OCR
function cleanClearQuranText(text: string): string {
  if (!text) return "";
  return text
    // Apostrophe/comma + optional special chars + digits + delimiter (! / ])
    // e.g. '2!, '422!, '®2!, '~44!, '*2!, '4/—a, '235], ,46!
    .replace(/[',\u2018\u2019\u201C,][?*#@%=&~^_/\\\u00A3\u00A9\u00AE\u00B0\u2122]?[0-9A-Z\u00AE\u00A3\u00A5\u20AC\u2122\u00B0\u00A9]*[0-9]+[\u00AE\u00B0\u00A9\u2122]*[!/\]]/g, '')
    // Same but ending with /— (em-dash): '4/—a
    .replace(/[',\u2018\u2019][0-9]+\/(?=\u2014)/g, '')
    // Standalone £! °£! or similar
    .replace(/[\u00B0\u00AE\u00A9\u2122]*\u00A3[\u00B0\u00AE\u00A9\u2122]*[0-9]*!/g, '')
    // Pipe + mixed chars + delimiter (! or ])
    .replace(/\|[0-9A-Z\u00AE\u00A3\u00A5\u20AC\u2122\u00B0\u00A9#%=@&*~/]+[!\]]/g, '')
    // Excl-delimited markers: !stuff! and !stuff] (expanded char class)
    .replace(/![0-9A-Z\u00AE\u00A3\u00A5\u20AC\u2122\u00B0\u00A9#%=@&*~/]+[!\]]/g, '')
    // Garbled words: digits+] fused into words (OCR artifact)
    // e.g. youll228], Hel4230], wel263]
    .replace(/(?<=[a-z])\d+\]/g, '')
    // Standalone footnote refs: digits + ] after whitespace/punctuation/quotes
    .replace(/(?<=[\s.,;:!?\u201D"/])\d+\]/g, '')
    // Double/triple exclamation marks
    .replace(/!{2,}/g, '')
    // Pipe misread as capital I (OCR artifact): "| have" -> "I have"
    .replace(/\| (?=[a-z])/g, 'I ')
    // Specific garbled pattern: 1°99 (appears 12 times)
    .replace(/1°99/g, '')
    // Underscore artifacts: _scolding, __and
    .replace(/_+(?=[a-z\s])/g, '')
    // Curly braces and their contents: {222, Lawy{ul
    .replace(/\{[^}]*\}|\{|\}/g, '')
    // Guillemets, section sign, dollar+digit
    .replace(/[«»§]/g, '')
    .replace(/\$(?=\d)/g, '')
    // Slash-tilde patterns: /~-)
    .replace(/\/~[-0-9)]*\s?/g, '')
    // Orphaned asterisks after words: easily* -> easily
    .replace(/(?<=[a-zA-Z])\*(?=[\s,.])/g, '')
    // Remove remaining isolated OCR artifact characters
    .replace(/[\u00AE\u2122\u00B0\u00A9\u00A3]/g, '')
    // Collapse multiple spaces and trim
    .replace(/\s+/g, ' ')
    .trim();
}

// Haleem, Clear Quran, Study Quran format: { "surahId": { "verseId": "text" } }
const haleemData = quranHaleem as Record<string, Record<string, string>>;
const clearQuranData = quranClearQuran as Record<string, Record<string, string>>;
const studyQuranData = quranStudyQuran as Record<string, Record<string, string>>;

// Study Quran Commentary format: { "commentary": { "surah:verse": "text" } }
const commentaryData = (studyQuranCommentary as { commentary: Record<string, string> }).commentary;

// Kur'an Yolu Commentary format: { "commentary": { "surah:verse": "text" } }
// Keys can be single verses like "2:14" or ranges like "2:14-16"
const kuranYoluData = (kuranYoluCommentary as { commentary: Record<string, string> }).commentary;

// Hayrat Meal format: { "translations": { "surah:verse": "text" }, "tafsir": { "surah:verse": "text" } }
const hayratData = hayratMeal as {
  translations: Record<string, string>;
  tafsir: Record<string, string>;
};


// Sâbûnî tefsir format: { "commentary": { "surah:verse": "text" } }
const sabuniData = (sabuniTefsir as { commentary: Record<string, string> }).commentary;

// Derveze tefsir format: { "commentary": { "surah:verse": "text" } }
const derzeveData = (derzeveTefsir as { commentary: Record<string, string> }).commentary;

// Diyanet ranges format: { "ranges": { "surahId:start-end": { surahId, startVerse, endVerse, verseCount } } }
// These are verses where the translator combined multiple Arabic verses into one Turkish translation
interface DiyanetRange {
  surahId: number;
  startVerse: number;
  endVerse: number;
  verseCount: number;
}
const diyanetRangesData = (diyanetRanges as { ranges: Record<string, DiyanetRange> }).ranges;

// Helper function to find Diyanet range for a verse
function findDiyanetRange(surahId: number, verseNum: number): {
  rangeKey: string;
  startVerse: number;
  endVerse: number;
} | null {
  // Search for range keys that include this verse
  for (const [key, range] of Object.entries(diyanetRangesData)) {
    if (range.surahId === surahId && verseNum >= range.startVerse && verseNum <= range.endVerse) {
      return {
        rangeKey: key,
        startVerse: range.startVerse,
        endVerse: range.endVerse,
      };
    }
  }
  return null;
}

// Helper function to find Kur'an Yolu commentary for a verse
// Returns { text, rangeKey, startVerse, endVerse } or null
function findKuranYoluCommentary(surahId: number, verseNum: number): {
  text: string;
  rangeKey: string;
  startVerse: number;
  endVerse: number;
} | null {
  // First try exact match
  const exactKey = `${surahId}:${verseNum}`;
  if (kuranYoluData[exactKey]) {
    return {
      text: kuranYoluData[exactKey],
      rangeKey: exactKey,
      startVerse: verseNum,
      endVerse: verseNum,
    };
  }

  // Search for range keys that include this verse
  for (const key of Object.keys(kuranYoluData)) {
    if (!key.startsWith(`${surahId}:`)) continue;

    const versePart = key.split(":")[1];
    if (versePart.includes("-")) {
      const [start, end] = versePart.split("-").map(Number);
      if (verseNum >= start && verseNum <= end) {
        return {
          text: kuranYoluData[key],
          rangeKey: key,
          startVerse: start,
          endVerse: end,
        };
      }
    }
  }

  return null;
}

export interface LocalVerse {
  id: number;
  verseNumber: number;
  verseKey: string;
  textArabic: string;
  textSimple: string;
  translationTurkish: string;
  translationEnglish: string;
  translationHaleem: string;
  translationClearQuran: string;
  translationStudyQuran: string;
  translationHayrat: string;
  commentaryStudyQuran: string;
  commentaryKuranYolu: string;
  commentaryHayrat: string;
  commentarySabuni: string;
  commentaryDerveze: string;
  // Verse metadata (from Tanzil/Quran.com)
  pageNumber: number;
  juzNumber: number;
  hizbQuarter: number;
  ruku: number;
  sajdaType: string | null;
  // Kur'an Yolu tefsir range info (for grouped verses)
  kuranYoluRangeKey?: string;
  kuranYoluStartVerse?: number;
  kuranYoluEndVerse?: number;
  // Diyanet translation range info (for combined verse translations)
  diyanetRangeKey?: string;
  diyanetStartVerse?: number;
  diyanetEndVerse?: number;
}

export interface LocalSurah {
  id: number;
  nameArabic: string;
  nameTransliteration: string;
  nameTurkish: string;
  type: "meccan" | "medinan";
  totalVerses: number;
  verses: LocalVerse[];
  elmaliliTefsir?: string; // Sure bazlı Elmalılı tefsiri
}

interface QuranJsonSurah {
  id: number;
  name: string;
  transliteration: string;
  translation?: string;
  nameTurkish?: string;
  type: string;
  total_verses: number;
  revelation_order?: number;
  verses: Array<{
    id: number;
    text: string;
    text_simple?: string;
    translation?: string;
    page?: number;
    juz?: number;
    hizb?: number;
    ruku?: number;
    sajda_type?: string | null;
  }>;
}

const arabicData = quranArabic as QuranJsonSurah[];
const turkishData = quranTurkish as QuranJsonSurah[];
const englishData = quranEnglish as QuranJsonSurah[];

export function getLocalSurah(surahId: number): LocalSurah | null {
  const arabicSurah = arabicData.find((s) => s.id === surahId);
  const turkishSurah = turkishData.find((s) => s.id === surahId);
  const englishSurah = englishData.find((s) => s.id === surahId);
  const haleemSurah = haleemData[String(surahId)] || {};
  const clearQuranSurah = clearQuranData[String(surahId)] || {};
  const studyQuranSurah = studyQuranData[String(surahId)] || {};

  if (!arabicSurah) return null;

  const verses: LocalVerse[] = arabicSurah.verses.map((verse, index) => {
    const verseKey = `${surahId}:${verse.id}`;
    const kuranYolu = findKuranYoluCommentary(surahId, verse.id);
    const diyanetRange = findDiyanetRange(surahId, verse.id);

    return {
      id: verse.id,
      verseNumber: verse.id,
      verseKey,
      textArabic: verse.text,
      textSimple: verse.text_simple || "",
      translationTurkish: turkishSurah?.verses[index]?.translation || "",
      translationEnglish: englishSurah?.verses[index]?.translation || "",
      translationHaleem: haleemSurah[String(verse.id)] || "",
      translationClearQuran: cleanClearQuranText(clearQuranSurah[String(verse.id)] || ""),
      translationStudyQuran: studyQuranSurah[String(verse.id)] || "",
      translationHayrat: hayratData.translations[verseKey] || "",
      commentaryStudyQuran: commentaryData[verseKey] || "",
      commentaryKuranYolu: kuranYolu?.text || "",
      commentaryHayrat: hayratData.tafsir[verseKey] || "",
      commentarySabuni: sabuniData[verseKey] || "",
      commentaryDerveze: derzeveData[verseKey] || "",
      pageNumber: verse.page || 0,
      juzNumber: verse.juz || 0,
      hizbQuarter: verse.hizb || 0,
      ruku: verse.ruku || 0,
      sajdaType: verse.sajda_type || null,
      kuranYoluRangeKey: kuranYolu?.rangeKey,
      kuranYoluStartVerse: kuranYolu?.startVerse,
      kuranYoluEndVerse: kuranYolu?.endVerse,
      diyanetRangeKey: diyanetRange?.rangeKey,
      diyanetStartVerse: diyanetRange?.startVerse,
      diyanetEndVerse: diyanetRange?.endVerse,
    };
  });

  // Get Elmalılı tefsir for this surah (if loaded)
  const elmaliliSurah = getElmaliliTefsirSync()[String(surahId)];

  return {
    id: surahId,
    nameArabic: arabicSurah.name,
    nameTransliteration: arabicSurah.transliteration,
    nameTurkish: turkishSurah?.translation || arabicSurah.transliteration,
    type: arabicSurah.type === "meccan" ? "meccan" : "medinan",
    totalVerses: arabicSurah.total_verses,
    verses,
    elmaliliTefsir: elmaliliSurah?.tefsir || "",
  };
}

export function getLocalVersesByChapter(chapterId: number): LocalVerse[] {
  const surah = getLocalSurah(chapterId);
  return surah?.verses || [];
}

export function getAllSurahs(): Array<{
  id: number;
  nameArabic: string;
  nameTransliteration: string;
  nameTurkish: string;
  type: string;
  totalVerses: number;
}> {
  return arabicData.map((surah) => {
    const turkishSurah = turkishData.find((s) => s.id === surah.id);
    return {
      id: surah.id,
      nameArabic: surah.name,
      nameTransliteration: surah.transliteration,
      nameTurkish: turkishSurah?.translation || surah.transliteration,
      type: surah.type,
      totalVerses: surah.total_verses,
    };
  });
}

// Get Elmalılı tefsir for a specific surah (sure bazlı)
export function getSurahElmaliliTefsir(surahId: number): string {
  const surahData = getElmaliliTefsirSync()[String(surahId)];
  return surahData?.tefsir || "";
}

// Get Elmalılı tefsir for a specific surah (async version)
export async function getSurahElmaliliTefsirAsync(surahId: number): Promise<string> {
  const data = await loadElmaliliTefsir();
  return data[String(surahId)]?.tefsir || "";
}

// Get Elmalılı tefsir metadata
export function getElmaliliTefsirInfo(surahId: number): {
  surahName: string;
  hasTefsir: boolean;
  tefsirLength: number;
} {
  const surahData = getElmaliliTefsirSync()[String(surahId)];
  return {
    surahName: surahData?.surah_name || "",
    hasTefsir: !!surahData?.tefsir,
    tefsirLength: surahData?.tefsir?.length || 0,
  };
}

// Preload Elmalılı tefsir data
export async function preloadElmaliliTefsir(): Promise<void> {
  await loadElmaliliTefsir();
}
