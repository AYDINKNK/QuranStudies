#!/usr/bin/env npx ts-node
/**
 * Quran Text Verification Script
 * Verifies that all 6236 ayahs have correct SHA-256 checksums
 * Compares local data against Tanzil.net verified data
 */

import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = path.join(__dirname, '..', 'src', 'data', 'quran');

interface Verse {
  id: number;
  text: string;
  text_simple?: string;
}

interface Surah {
  id: number;
  name: string;
  transliteration: string;
  total_verses: number;
  verses: Verse[];
}

interface Checksums {
  version: string;
  source: string;
  generated: string;
  total_verses: number;
  total_surahs: number;
  checksums: Record<string, { uthmani: string; simple: string }>;
}

function sha256(text: string): string {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function loadJSON<T>(filePath: string): T {
  const content = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(content);
}

function verifyChecksums(): { passed: number; failed: number; errors: string[] } {
  console.log('=== Kuran Metni Dogrulama ===\n');

  const quranPath = path.join(DATA_DIR, 'quran_arabic.json');
  const checksumsPath = path.join(DATA_DIR, 'checksums.json');

  if (!fs.existsSync(quranPath)) {
    console.error('HATA: quran_arabic.json bulunamadi!');
    return { passed: 0, failed: 0, errors: ['quran_arabic.json not found'] };
  }

  if (!fs.existsSync(checksumsPath)) {
    console.error('HATA: checksums.json bulunamadi!');
    console.log('Once download-tanzil-quran.js scriptini calistirin.');
    return { passed: 0, failed: 0, errors: ['checksums.json not found'] };
  }

  const quranData = loadJSON<Surah[]>(quranPath);
  const checksumData = loadJSON<Checksums>(checksumsPath);

  let passed = 0;
  let failed = 0;
  const errors: string[] = [];

  console.log(`Kaynak: ${checksumData.source}`);
  console.log(`Versiyon: ${checksumData.version}`);
  console.log(`Olusturulma: ${checksumData.generated}`);
  console.log(`Beklenen ayet sayisi: ${checksumData.total_verses}\n`);

  // Verify total structure
  if (quranData.length !== 114) {
    errors.push(`Sure sayisi hatasi: ${quranData.length} (beklenen: 114)`);
  }

  let totalVerses = 0;

  for (const surah of quranData) {
    let surahPassed = 0;
    let surahFailed = 0;

    for (const verse of surah.verses) {
      const key = `${surah.id}:${verse.id}`;
      const expectedChecksum = checksumData.checksums[key];

      if (!expectedChecksum) {
        errors.push(`Checksum bulunamadi: ${key}`);
        failed++;
        continue;
      }

      const uthmaniHash = sha256(verse.text);

      if (uthmaniHash === expectedChecksum.uthmani) {
        passed++;
        surahPassed++;
      } else {
        failed++;
        surahFailed++;
        errors.push(
          `Checksum hatasi: ${key}\n` +
          `  Beklenen: ${expectedChecksum.uthmani}\n` +
          `  Bulunan:  ${uthmaniHash}`
        );
      }

      // Also verify simple text if available
      if (verse.text_simple && expectedChecksum.simple) {
        const simpleHash = sha256(verse.text_simple);
        if (simpleHash !== expectedChecksum.simple) {
          errors.push(`Simple text checksum hatasi: ${key}`);
        }
      }

      totalVerses++;
    }

    const status = surahFailed === 0 ? '✓' : '✗';
    if (surahFailed > 0) {
      console.log(`  ${status} Sure ${surah.id} (${surah.transliteration}): ${surahFailed} hata`);
    }
  }

  // Verify total verse count
  if (totalVerses !== 6236) {
    errors.push(`Toplam ayet sayisi hatasi: ${totalVerses} (beklenen: 6236)`);
  }

  console.log('\n=== Sonuclar ===');
  console.log(`Basarili: ${passed}`);
  console.log(`Basarisiz: ${failed}`);
  console.log(`Toplam: ${totalVerses}`);

  if (errors.length > 0) {
    console.log(`\nHatalar (${errors.length}):`);
    errors.forEach((e, i) => console.log(`  ${i + 1}. ${e}`));
  } else {
    console.log('\n✓ Tum ayetler dogrulanmistir!');
  }

  return { passed, failed, errors };
}

// Run verification
verifyChecksums();
